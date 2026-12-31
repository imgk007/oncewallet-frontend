const BASE = import.meta.env.VITE_API_BASE_URL;

async function request(url, options = {}) {
  const res = await fetch(url, options);
  const text = await res.text();
  let data = text;
  try {
    data = JSON.parse(text);
  } catch {
    // not JSON, keep the plain text
  }
  if (!res.ok) {
    const message = (data && data.message) || (data && data.error) || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return data;
}

function postJson(url, body) {
  return request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export const createWallet = (holderName) => postJson(BASE, { holderName });
export const getBalance = (id) => request(`${BASE}/${id}/balance`);
export const getTransactions = (id, page = 0) => request(`${BASE}/${id}/transactions?page=${page}`);
export const creditWallet = (id, amount) => postJson(`${BASE}/${id}/credit`, { amount });
export const debitWallet = (id, amount) => postJson(`${BASE}/${id}/debit`, { amount });
