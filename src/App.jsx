import { useState } from 'react';
import {
  createWallet,
  getBalance,
  getTransactions,
  creditWallet,
  debitWallet,
} from './api/walletApi';

export default function App() {
  const [walletId, setWalletId] = useState('1');
  const [holderName, setHolderName] = useState('');
  const [amount, setAmount] = useState('');
  const [balance, setBalance] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function load(id = walletId) {
    setError('');
    try {
      const [bal, txns] = await Promise.all([getBalance(id), getTransactions(id, 0)]);
      setBalance(bal);
      setTransactions(Array.isArray(txns) ? txns : []);
    } catch (e) {
      setError(`Load failed (${e.status ?? ''}): ${e.message}`);
    }
  }

  async function handleCreate() {
    setError('');
    setMessage('');
    try {
      const created = await createWallet(holderName);
      setWalletId(String(created.walletId));
      setMessage(`Created wallet ${created.walletId} for ${created.holderName}`);
      await load(String(created.walletId));
    } catch (e) {
      setError(`Create failed (${e.status ?? ''}): ${e.message}`);
    }
  }

  async function handleMoney(action, label) {
    setError('');
    setMessage('');
    try {
      const result = await action(walletId, amount);
      setMessage(`${label}: ${typeof result === 'string' ? result : JSON.stringify(result)}`);
      await load();
    } catch (e) {
      setError(`${label} failed (${e.status ?? ''}): ${e.message}`);
    }
  }

  return (
    <main style={{ maxWidth: 760, margin: '2rem auto', fontFamily: 'sans-serif' }}>
      <h1>OnceWallet Console</h1>

      <section>
        <h2>Wallet</h2>
        <input value={walletId} onChange={(e) => setWalletId(e.target.value)} placeholder="Wallet ID" />
        <button onClick={() => load()}>Load</button>
      </section>

      <section>
        <h2>New wallet</h2>
        <input value={holderName} onChange={(e) => setHolderName(e.target.value)} placeholder="Holder name" />
        <button onClick={handleCreate}>Create</button>
      </section>

      <section>
        <h2>Money</h2>
        <input
          type="number"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount"
        />
        <button onClick={() => handleMoney(creditWallet, 'Credit')}>Credit</button>
        <button onClick={() => handleMoney(debitWallet, 'Debit')}>Debit</button>
      </section>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      {message && <p style={{ color: 'seagreen' }}>{message}</p>}

      <section>
        <h2>Balance</h2>
        <pre>{balance ? JSON.stringify(balance, null, 2) : 'No data'}</pre>
      </section>

      <section>
        <h2>Transactions</h2>
        <ul>
          {transactions.map((t) => (
            <li key={t.ledgerId}>
              {t.type} {t.amount} at {t.createdAt}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
