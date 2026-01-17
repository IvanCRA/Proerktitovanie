from fastapi import APIRouter, Depends, HTTPException, Query
from uuid import UUID

from app.api.deps import get_current_user
from app.db.pool import get_pool

router = APIRouter(tags=["lots"])


@router.get("/lots")
def list_lots(
    q: str | None = None,
    state: str | None = None,
    order_by: str = "created_at",
    limit: int = Query(30, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    # whitelist сортировок
    if order_by not in ("created_at", "active_till"):
        order_by = "created_at"

    conn = get_pool()
    with conn.cursor() as cur:
        where = []
        params = []

        if state:
            where.append("l.state = %s::lot_state")
            params.append(state)

        if q:
            where.append("(l.name ILIKE %s OR COALESCE(l.description,'') ILIKE %s)")
            like = f"%{q}%"
            params.extend([like, like])

        where_sql = ("WHERE " + " AND ".join(where)) if where else ""
        order_sql = "l.created_at DESC" if order_by == "created_at" else "l.active_till ASC NULLS LAST"

        sql = f"""
            SELECT
              l.id, l.name, l.description, l.state, l.seller_id,
              l.created_at, l.updated_at, l.active_till, l.minimum_bet_amount,
              u.name as seller_name, u.surname as seller_surname,
              COALESCE(MAX(b.amount), NULL) as current_bid
            FROM lot l
            JOIN "user" u ON u.id = l.seller_id
            LEFT JOIN bid b ON b.lot_id = l.id
            {where_sql}
            GROUP BY l.id, u.name, u.surname
            ORDER BY {order_sql}
            LIMIT %s OFFSET %s
        """
        params.extend([limit, offset])

        cur.execute(sql, params)
        return cur.fetchall()


@router.get("/lots/{lot_id}")
def get_lot(lot_id: UUID):
    conn = get_pool()
    with conn.cursor() as cur:
        cur.execute(
            """
            SELECT
              l.id, l.name, l.description, l.state, l.seller_id,
              l.created_at, l.updated_at, l.active_till, l.minimum_bet_amount,
              u.name as seller_name, u.surname as seller_surname
            FROM lot l
            JOIN "user" u ON u.id = l.seller_id
            WHERE l.id = %s
            """,
            (str(lot_id),),
        )
        row = cur.fetchone()
        if not row:
            raise HTTPException(404, "Lot not found")
        return row


@router.post("/lots")
def create_lot(data: dict, user=Depends(get_current_user)):
    # создаём ВСЕГДА как DRAFT (чтобы была логика "черновик -> publish")
    conn = get_pool()
    with conn.cursor() as cur:
        cur.execute(
            """
            INSERT INTO lot(name, description, state, seller_id, active_till, minimum_bet_amount)
            VALUES (%s, %s, 'DRAFT'::lot_state, %s, %s, %s)
            RETURNING *
            """,
            (
                data["name"],
                data.get("description"),
                user["id"],
                data.get("active_till"),
                data["minimum_bet_amount"],
            ),
        )
        row = cur.fetchone()
        conn.commit()
        return row


@router.patch("/lots/{lot_id}")
def update_lot(lot_id: UUID, data: dict, user=Depends(get_current_user)):
    """
    Редактирование лота: только владелец и только пока DRAFT.
    """
    conn = get_pool()
    with conn.cursor() as cur:
        cur.execute("SELECT seller_id, state FROM lot WHERE id=%s", (str(lot_id),))
        lot = cur.fetchone()
        if not lot:
            raise HTTPException(404, "Lot not found")
        if str(lot["seller_id"]) != str(user["id"]):
            raise HTTPException(403, "Not your lot")
        if lot["state"] != "DRAFT":
            raise HTTPException(400, "Only DRAFT lots can be edited")

        allowed = {"name", "description", "active_till", "minimum_bet_amount"}
        fields = []
        params = []
        for k, v in (data or {}).items():
            if k in allowed:
                fields.append(f"{k}=%s")
                params.append(v)

        if not fields:
            raise HTTPException(400, "No fields to update")

        params.append(str(lot_id))
        sql = f"UPDATE lot SET {', '.join(fields)}, updated_at=now() WHERE id=%s RETURNING *"
        cur.execute(sql, params)
        conn.commit()
        return cur.fetchone()


@router.post("/lots/{lot_id}/publish")
def publish_lot(lot_id: UUID, user=Depends(get_current_user)):
    """
    Публикация: перевод DRAFT -> ACTIVE (только владелец).
    """
    conn = get_pool()
    with conn.cursor() as cur:
        cur.execute("SELECT seller_id, state FROM lot WHERE id=%s", (str(lot_id),))
        lot = cur.fetchone()
        if not lot:
            raise HTTPException(404, "Lot not found")
        if str(lot["seller_id"]) != str(user["id"]):
            raise HTTPException(403, "Not your lot")
        if lot["state"] != "DRAFT":
            raise HTTPException(400, "Lot is not in DRAFT")

        cur.execute(
            "UPDATE lot SET state='ACTIVE', updated_at=now() WHERE id=%s RETURNING id, state",
            (str(lot_id),),
        )
        conn.commit()
        return cur.fetchone()


@router.delete("/lots/{lot_id}")
def delete_lot(lot_id: UUID, user=Depends(get_current_user)):
    conn = get_pool()
    with conn.cursor() as cur:
        cur.execute("SELECT seller_id FROM lot WHERE id=%s", (str(lot_id),))
        row = cur.fetchone()
        if not row:
            raise HTTPException(404, "Lot not found")
        if str(row["seller_id"]) != str(user["id"]):
            raise HTTPException(403, "Not your lot")

        cur.execute("DELETE FROM lot WHERE id=%s", (str(lot_id),))
        conn.commit()
        return {"status": "deleted"}
