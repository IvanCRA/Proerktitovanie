from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from uuid import UUID

from app.core.config import settings
from app.core.security import decode_token
from app.db.pool import get_pool

oauth2 = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

def get_current_user_id(token: str = Depends(oauth2)) -> UUID:
    try:
        payload = decode_token(token, settings.JWT_SECRET)
        sub = payload.get("sub")
        if not sub:
            raise ValueError("no sub")
        return UUID(sub)
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

def get_current_user(user_id: UUID = Depends(get_current_user_id)):
    conn = get_pool()
    with conn.cursor() as cur:
        cur.execute(
            'select id, name, surname, email, phone_number, birthday_date, created_at '
            'from "user" where id=%s',
            (str(user_id),),
        )
        row = cur.fetchone()
        if not row:
            raise HTTPException(401, "User not found")
        return row
