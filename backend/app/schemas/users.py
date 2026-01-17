from pydantic import BaseModel, EmailStr
from uuid import UUID
from datetime import date, datetime

class UserOut(BaseModel):
    id: UUID
    name: str
    surname: str
    email: EmailStr
    phone_number: str | None
    birthday_date: date | None
    created_at: datetime
