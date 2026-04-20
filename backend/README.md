# Backend Setup

## Run with Docker

From project root:

```bash
docker compose up --build
```

API docs:
- http://localhost:8000/docs
- Frontend dashboard: http://localhost:5173

## Example API calls

Create transaction:

```bash
curl -X POST http://localhost:8000/api/v1/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "user_id":"u_123",
    "amount": 499.0,
    "location": "NYC",
    "transaction_type": "card_payment"
  }'
```

List transactions:

```bash
curl http://localhost:8000/api/v1/transactions
```

Score a transaction manually:

```bash
curl -X POST http://localhost:8000/api/v1/transactions/1/score
```

## Notes

- The worker auto-scores pending transactions every 2 seconds.
- This is an MVP baseline. You can later swap in Kafka/Kinesis and a trained model artifact.
