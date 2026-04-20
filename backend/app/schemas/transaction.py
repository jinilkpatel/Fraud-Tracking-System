from datetime import datetime

from pydantic import BaseModel, Field

from app.models.transaction import TransactionStatus


class TransactionCreate(BaseModel):
    user_id: str = Field(min_length=1, max_length=64)
    amount: float = Field(gt=0)
    location: str = Field(min_length=2, max_length=120)
    transaction_type: str = Field(min_length=2, max_length=64)


class TransactionResponse(BaseModel):
    id: int
    user_id: str
    amount: float
    location: str
    transaction_type: str
    score: float | None
    is_fraud: bool | None
    status: TransactionStatus
    created_at: datetime

    class Config:
        from_attributes = True
