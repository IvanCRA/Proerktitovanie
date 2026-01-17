from pydantic import BaseModel, Field
from uuid import UUID
from datetime import datetime

class BidOut(BaseModel):
    id: UUID
    lot_id: UUID
    bidder_id: UUID
    state: str
    created_at: datetime
    amount: float
    bidder_name: str | None = None
    bidder_surname: str | None = None

class BidPlaceIn(BaseModel):
    lot_id: UUID
    amount: float = Field(gt=0)
