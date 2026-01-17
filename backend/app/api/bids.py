from fastapi import APIRouter, Depends, HTTPException
from uuid import UUID

from app.api.deps import get_current_user
from app.db.pool import get_pool

router = APIRouter(tags=["bids"])


@router.get("/lots/{lot_id}/bids")
def list_bids(lot_id: UUID):
    conn = get_pool()
    with conn.cursor() as cur:
        cur.execute(
            """
            SELECT
              b.id, b.lot_id, b.bidder_id, b.state, b.created_at, b.amount,
              u.name as bidder_name, u.surname as bidder_surname
            FROM bid b
            JOIN "user" u ON u.id = b.bidder_id
            WHERE b.lot_id = %s
            ORDER BY b.created_at DESC
            """,
            (str(lot_id),),
        )
        return cur.fetchall()


@router.post("/lots/{lot_id}/bids")
def place_bid(lot_id: UUID, data: dict, user=Depends(get_current_user)):
    amount = data.get("amount")
    if amount is None:
        raise HTTPException(400, "amount is required")

    conn = get_pool()
    with conn.cursor() as cur:
        # 1) лот существует?
        cur.execute(
            "SELECT id, state, minimum_bet_amount FROM lot WHERE id=%s",
            (str(lot_id),),
        )
        lot = cur.fetchone()
        if not lot:
            raise HTTPException(404, "Lot not found")

        # 2) только ACTIVE
        if lot["state"] != "ACTIVE":
            raise HTTPException(400, "Lot is not active")

        # 3) проверим текущую макс ставку
        cur.execute("SELECT COALESCE(MAX(amount), 0) AS max_amount FROM bid WHERE lot_id=%s", (str(lot_id),))
        max_bid = cur.fetchone()["max_amount"]

        min_allowed = max(float(lot["minimum_bet_amount"]), float(max_bid) + 1)
        if float(amount) < float(min_allowed):
            raise HTTPException(400, f"Bid too low. Minimum allowed: {min_allowed}")

        # 4) вставка ставки
        cur.execute(
            """
            INSERT INTO bid(lot_id, bidder_id, amount)
            VALUES (%s, %s, %s)
            RETURNING id, lot_id, bidder_id, state, created_at, amount
            """,
            (str(lot_id), str(user["id"]), amount),
        )
        bid = cur.fetchone()

        # если autocommit=False, нужен conn.commit()
        # но у тебя autocommit=True, так что не обязательно
        return bid
