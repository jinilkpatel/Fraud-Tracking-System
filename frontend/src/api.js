const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const API_PREFIX = "/api/v1";

export async function listTransactions(limit = 100) {
  const response = await fetch(
    `${API_BASE_URL}${API_PREFIX}/transactions?limit=${limit}`,
  );
  if (!response.ok) {
    throw new Error("Failed to fetch transactions");
  }
  return response.json();
}

export async function createTransaction(payload) {
  const response = await fetch(`${API_BASE_URL}${API_PREFIX}/transactions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error("Failed to create transaction");
  }
  return response.json();
}

export async function scoreTransaction(id) {
  const response = await fetch(`${API_BASE_URL}${API_PREFIX}/transactions/${id}/score`, {
    method: "POST",
  });
  if (!response.ok) {
    throw new Error("Failed to score transaction");
  }
  return response.json();
}
