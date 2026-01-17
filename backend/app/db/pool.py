import psycopg
from psycopg.rows import dict_row
from app.core.config import settings

_conn = None

def get_pool():
    global _conn
    if _conn is None:
        _conn = psycopg.connect(settings.DATABASE_URL, row_factory=dict_row)
        _conn.autocommit = True
        with _conn.cursor() as cur:
            cur.execute("SET search_path TO public")
    return _conn
