import { useEffect, useMemo, useState } from "react";
import { Bar, Line } from "react-chartjs-2";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from "chart.js";

import { createTransaction, listTransactions, scoreTransaction } from "./api";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
);

const emptyForm = {
  user_id: "",
  amount: "",
  location: "",
  transaction_type: "",
};

function App() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);

  const stats = useMemo(() => {
    const total = transactions.length;
    const scored = transactions.filter((tx) => tx.status === "scored");
    const fraud = scored.filter((tx) => tx.is_fraud).length;
    return {
      total,
      scored: scored.length,
      fraud,
      legit: scored.length - fraud,
    };
  }, [transactions]);

  const fraudChartData = useMemo(
    () => ({
      labels: ["Fraud", "Legit"],
      datasets: [
        {
          label: "Scored Transactions",
          data: [stats.fraud, stats.legit],
          backgroundColor: ["#ef4444", "#22c55e"],
        },
      ],
    }),
    [stats],
  );

  const amountTrendData = useMemo(() => {
    const sorted = [...transactions].sort((a, b) => a.id - b.id).slice(-20);
    return {
      labels: sorted.map((tx) => `#${tx.id}`),
      datasets: [
        {
          label: "Transaction Amount",
          data: sorted.map((tx) => tx.amount),
          borderColor: "#2563eb",
          backgroundColor: "rgba(37, 99, 235, 0.15)",
          tension: 0.3,
        },
      ],
    };
  }, [transactions]);

  async function loadTransactions() {
    setLoading(true);
    setError("");
    try {
      const data = await listTransactions(100);
      setTransactions(data);
    } catch (err) {
      setError(err.message || "Unable to fetch transactions");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTransactions();
    const id = setInterval(loadTransactions, 4000);
    return () => clearInterval(id);
  }, []);

  async function onCreateTransaction(event) {
    event.preventDefault();
    setError("");
    try {
      await createTransaction({
        ...form,
        amount: Number(form.amount),
      });
      setForm(emptyForm);
      await loadTransactions();
    } catch (err) {
      setError(err.message || "Unable to create transaction");
    }
  }

  async function onScoreTransaction(id) {
    setError("");
    try {
      await scoreTransaction(id);
      await loadTransactions();
    } catch (err) {
      setError(err.message || "Unable to score transaction");
    }
  }

  return (
    <main className="container">
      <header className="header">
        <h1>Real-Time Fraud Dashboard</h1>
        <button onClick={loadTransactions} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </header>

      {error ? <p className="error">{error}</p> : null}

      <section className="stats">
        <article className="card">
          <h3>Total Transactions</h3>
          <p>{stats.total}</p>
        </article>
        <article className="card">
          <h3>Scored Transactions</h3>
          <p>{stats.scored}</p>
        </article>
        <article className="card">
          <h3>Fraud Alerts</h3>
          <p>{stats.fraud}</p>
        </article>
      </section>

      <section className="grid-two">
        <article className="panel">
          <h2>Create Transaction</h2>
          <form className="form" onSubmit={onCreateTransaction}>
            <input
              value={form.user_id}
              onChange={(e) => setForm({ ...form, user_id: e.target.value })}
              placeholder="User ID"
              required
            />
            <input
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              placeholder="Amount"
              type="number"
              step="0.01"
              min="0.01"
              required
            />
            <input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Location"
              required
            />
            <input
              value={form.transaction_type}
              onChange={(e) =>
                setForm({ ...form, transaction_type: e.target.value })
              }
              placeholder="Transaction Type"
              required
            />
            <button type="submit">Create</button>
          </form>
        </article>

        <article className="panel chart-wrap">
          <h2>Fraud vs Legit</h2>
          <Bar data={fraudChartData} />
        </article>
      </section>

      <section className="panel chart-wrap">
        <h2>Amount Trend (Last 20)</h2>
        <Line data={amountTrendData} />
      </section>

      <section className="panel">
        <h2>Transactions</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>User</th>
                <th>Amount</th>
                <th>Location</th>
                <th>Type</th>
                <th>Status</th>
                <th>Score</th>
                <th>Fraud</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id}>
                  <td>{tx.id}</td>
                  <td>{tx.user_id}</td>
                  <td>{tx.amount.toFixed(2)}</td>
                  <td>{tx.location}</td>
                  <td>{tx.transaction_type}</td>
                  <td>{tx.status}</td>
                  <td>{tx.score === null ? "-" : tx.score.toFixed(4)}</td>
                  <td>{tx.is_fraud === null ? "-" : tx.is_fraud ? "Yes" : "No"}</td>
                  <td>
                    <button
                      onClick={() => onScoreTransaction(tx.id)}
                      disabled={tx.status === "scored"}
                    >
                      Score
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default App;
