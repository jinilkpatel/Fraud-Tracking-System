import time

from sqlalchemy import select

from app.db.session import SessionLocal
from app.models.transaction import Transaction, TransactionStatus
from app.services.fraud_scoring import fraud_scorer

POLL_SECONDS = 2


def run() -> None:
    print("Fraud scoring worker started")
    while True:
        with SessionLocal() as db:
            stmt = (
                select(Transaction)
                .where(Transaction.status == TransactionStatus.pending)
                .order_by(Transaction.id.asc())
                .limit(50)
            )
            pending = db.scalars(stmt).all()
            for tx in pending:
                score, is_fraud = fraud_scorer.score(tx)
                tx.score = score
                tx.is_fraud = is_fraud
                tx.status = TransactionStatus.scored
                print(
                    f"scored tx={tx.id} amount={tx.amount:.2f} "
                    f"score={score:.5f} fraud={is_fraud}"
                )
                db.add(tx)
            db.commit()
        time.sleep(POLL_SECONDS)


if __name__ == "__main__":
    run()
