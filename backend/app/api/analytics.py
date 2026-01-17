from fastapi import APIRouter, Query

from app.db.pool import get_pool
from app.db.queries import Q_AVG_LOT_PRICE, Q_TOP_LOTS, Q_TOP_SELLERS

router = APIRouter(tags=["analytics"])


@router.get("/analytics/avg-lot-price")
def avg_lot_price():
    conn = get_pool()
    with conn.cursor() as cur:
        cur.execute(Q_AVG_LOT_PRICE)
        row = cur.fetchone()
        # row может быть None, но обычно всегда вернется строка
        return row or {"avg_price": None}


@router.get("/analytics/top-lots")
def top_lots(limit: int = Query(10, ge=1, le=100)):
    conn = get_pool()
    with conn.cursor() as cur:
        cur.execute(Q_TOP_LOTS, (limit,))
        return cur.fetchall()


@router.get("/analytics/top-sellers")
def top_sellers(limit: int = Query(10, ge=1, le=100)):
    conn = get_pool()
    with conn.cursor() as cur:
        cur.execute(Q_TOP_SELLERS, (limit,))
        return cur.fetchall()
