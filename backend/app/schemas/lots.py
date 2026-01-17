from pydantic import BaseModel, Field
from uuid import UUID
from datetime import datetime

class LotOut(BaseModel):
    id: UUID
    name: str
    description: str | None
    state: str
    seller_id: UUID
    seller_name: str
    seller_surname: str
    created_at: datetime
    updated_at: datetime | None
    active_till: datetime | None
    minimum_bet_amount: float
    current_bid: float | None = None

class LotCreateIn(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    description: str | None = None
    state: str = "DRAFT"          # enum lot_state
    active_till: datetime | None = None
    minimum_bet_amount: float = Field(gt=0)

class LotUpdateIn(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    description: str | None = None
    state: str
    active_till: datetime | None = None
    minimum_bet_amount: float = Field(gt=0)
