from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.transaction import Transaction, TransactionStatus
from app.schemas.transaction import TransactionCreate, TransactionResponse
from app.services.fraud_scoring import fraud_scorer

router = APIRouter(prefix="/transactions", tags=["transactions"])


@router.post("", response_model=TransactionResponse)
def create_transaction(payload: TransactionCreate, db: Session = Depends(get_db)):
    tx = Transaction(**payload.model_dump())
    db.add(tx)
    db.commit()
    db.refresh(tx)
    return tx


@router.get("", response_model=list[TransactionResponse])
def list_transactions(limit: int = 100, db: Session = Depends(get_db)):
    stmt = select(Transaction).order_by(Transaction.id.desc()).limit(limit)
    rows = db.scalars(stmt).all()
    return rows


@router.post("/{transaction_id}/score", response_model=TransactionResponse)
def score_transaction(transaction_id: int, db: Session = Depends(get_db)):
    tx = db.get(Transaction, transaction_id)
    if tx is None:
        raise HTTPException(status_code=404, detail="Transaction not found")

    score, is_fraud = fraud_scorer.score(tx)
    tx.score = score
    tx.is_fraud = is_fraud
    tx.status = TransactionStatus.scored
    db.add(tx)
    db.commit()
    db.refresh(tx)
    return tx
