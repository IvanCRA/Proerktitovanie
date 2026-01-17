from fastapi import APIRouter, HTTPException
from app.core.security import hash_password, verify_password, create_access_token
from app.core.config import settings
from app.db.pool import get_pool

print("AUTH.PY LOADED FROM:", __file__)


router = APIRouter(tags=["auth"])

@router.post("/auth/register", response_model=dict)
def register(data: dict):
    conn = get_pool()
    with conn.cursor() as cur:
        cur.execute("select current_database(), current_schema(), current_setting('search_path')")
        print("AUTH DB:", cur.fetchone())

        cur.execute('select to_regclass(\'public."user"\') as reg')
        print("AUTH user table:", cur.fetchone())

        cur.execute('select 1 from "user" where email=%s', (data["email"],))
        if cur.fetchone():
            raise HTTPException(400, "Email already exists")

        hashed = hash_password(data["password"])
        cur.execute(
            'insert into "user"(name,surname,email,phone_number,password,birthday_date) '
            'values(%s,%s,%s,%s,%s,%s) returning id',
            (
                data["name"],
                data["surname"],
                data["email"],
                data.get("phone_number"),
                hashed,
                data.get("birthday_date"),
            ),
        )
        user_id = cur.fetchone()["id"]
        cur.execute('insert into wallet(user_id,value,amount) values(%s,0,0)', (user_id,))
        conn.commit()
        return {"id": str(user_id)}

@router.post("/auth/login", response_model=dict)
def login(data: dict):
    conn = get_pool()
    with conn.cursor() as cur:
        cur.execute('select id, password from "user" where email=%s', (data["email"],))
        row = cur.fetchone()
        if not row or not verify_password(data["password"], row["password"]):
            raise HTTPException(401, "Invalid credentials")

        token = create_access_token(str(row["id"]), settings.JWT_SECRET, settings.JWT_TTL_MINUTES)
        return {"access_token": token, "token_type": "bearer"}
