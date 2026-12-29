import { useEffect, useState } from 'react';
import {
  createWallet,
  creditWallet,
  debitWallet,
  getBalance,
  getTransactions,
} from './api/walletApi';

export default function App() {
  const [walletId, setWalletId] = useState('1');
  const [balance, setBalance] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [page, setPage] = useState(0);

  const [amount, setAmount] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  async function refresh(targetId = walletId, targetPage = page) {
    if (!targetId) return;
    setError('');
    try {
      const [bal, txns] = await Promise.all([
        getBalance(targetId),
        getTransactions(targetId, targetPage),
      ]);
      setBalance(bal);
      setTransactions(Array.isArray(txns) ? txns : []);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    refresh(walletId, page);
  }, [walletId, page]);

  async function handleCreateWallet() {
    setError('');
    try {
      // Replace with the exact fields your CreateWalletRequest expects
      const created = await createWallet({});
      const newId = String(created?.walletId ?? created?.id ?? '');
      if (newId) setWalletId(newId);
      setStatus(`Created wallet: ${JSON.stringify(created)}`);
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleMutation(actionFn, label) {
    setError('');
    try {
      const msg = await actionFn(walletId, { amount: Number(amount) }, idempotencyKey);
      setStatus(`${label}: ${typeof msg === 'string' ? msg : JSON.stringify(msg)}`);
      await refresh(walletId, 0);
      setPage(0);
    } catch (e) {
      setError(`${label} failed (${e.status ?? ''}): ${e.message}`);
    }
  }

  return (
    <main style={{ maxWidth: 760, margin: '2rem auto', fontFamily: 'sans-serif' }}>
      <h1>OnceWallet Console</h1>

      <section style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input
          value={walletId}
          onChange={(e) => setWalletId(e.target.value)}
          placeholder="Wallet ID"
        />
        <button onClick={() => refresh(walletId, page)}>Load</button>
        <button onClick={handleCreateWallet}>New Wallet</button>
      </section>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      {status && <p style={{ color: 'seagreen' }}>{status}</p>}

      <section style={{ marginBottom: 16 }}>
        <h2>Balance</h2>
        <pre>{balance ? JSON.stringify(balance, null, 2) : 'No data'}</pre>
      </section>

      <section style={{ marginBottom: 16 }}>
        <h2>Credit / Debit</h2>
        <input
          type="number"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount"
        />
        <input
          value={idempotencyKey}
          onChange={(e) => setIdempotencyKey(e.target.value)}
          style={{ width: 280, marginLeft: 8 }}
        />
        <button onClick={() => setIdempotencyKey(crypto.randomUUID())} style={{ marginLeft: 4 }}>
          New Key
        </button>
        <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
          <button onClick={() => handleMutation(creditWallet, 'Credit')}>Credit</button>
          <button onClick={() => handleMutation(debitWallet, 'Debit')}>Debit</button>
        </div>
      </section>

      <section>
        <h2>Transactions (Page {page})</h2>
        <div style={{ marginBottom: 8, display: 'flex', gap: 8 }}>
          <button disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
            Prev
          </button>
          <button onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
        <pre>{JSON.stringify(transactions, null, 2)}</pre>
      </section>
    </main>
  );
}
