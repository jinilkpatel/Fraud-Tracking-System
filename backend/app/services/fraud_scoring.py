import numpy as np
from sklearn.ensemble import IsolationForest

from app.models.transaction import Transaction


class FraudScorer:
    """
    Small baseline scorer for portfolio use.
    Replace with trained model artifacts later.
    """

    def __init__(self) -> None:
        rng = np.random.default_rng(42)
        normal_samples = rng.normal(loc=100, scale=20, size=(500, 1))
        self.model = IsolationForest(contamination=0.05, random_state=42)
        self.model.fit(normal_samples)

    def score(self, transaction: Transaction) -> tuple[float, bool]:
        amount_arr = np.array([[transaction.amount]])
        raw_score = float(self.model.decision_function(amount_arr)[0])
        prediction = int(self.model.predict(amount_arr)[0])  # 1 normal, -1 anomaly
        is_fraud = prediction == -1
        return raw_score, is_fraud


fraud_scorer = FraudScorer()
