import express from 'express';
import cors from 'cors';
import { readFileSync } from 'fs';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const key = JSON.parse(readFileSync(new URL('./serviceAccountKey.json', import.meta.url)));
initializeApp({ credential: cert(key) });
const db = getFirestore();
const txs = db.collection('transactions');
const users = db.collection('users');
const logs = [];

const app = express();
app.use(cors(), express.json());

// Audit log (cleared when the server restarts)
app.use((req, res, next) => {
  res.on('finish', () => {
    if (req.method === 'GET') return;
    logs.unshift({ method: req.method, url: req.originalUrl, status: res.statusCode, time: new Date().toISOString() });
    logs.length = Math.min(logs.length, 30);
  });
  next();
});

const wrap = fn => (req, res) => fn(req, res).catch(e => { console.error(e); res.status(500).json({ error: 'Server error' }); });
const all = async col => (await col.get()).docs.map(d => ({ ...d.data(), id: d.id }));

function clean({ title, amount, category, type, date }) {
  if (!title?.trim() || !(Number(amount) > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(date)
    || !['Food', 'Travel', 'Bills', 'Other'].includes(category) || !['Income', 'Expense'].includes(type)) return null;
  return { title: title.trim(), amount: Number(amount), category, type, date };
}

app.get('/api/transactions', wrap(async (req, res) =>
  res.json((await all(txs)).sort((a, b) => b.date.localeCompare(a.date)))));

app.post('/api/transactions', wrap(async (req, res) => {
  const data = clean(req.body);
  if (!data) return res.status(400).json({ error: 'Invalid data' });
  const ref = await txs.add(data);
  res.status(201).json({ id: ref.id, ...data });
}));

app.put('/api/transactions/:id', wrap(async (req, res) => {
  const data = clean(req.body);
  if (!data) return res.status(400).json({ error: 'Invalid data' });
  await txs.doc(req.params.id).update(data);
  res.json({ id: req.params.id, ...data });
}));

app.delete('/api/transactions/:id', wrap(async (req, res) => {
  await txs.doc(req.params.id).delete();
  res.json({ ok: true });
}));

app.get('/api/admin/users', wrap(async (req, res) => {
  let list = await all(users);
  if (!list.length) {
    const demo = [['Ayesha Rahman', 'User'], ['Bilal Ahmed', 'User'], ['Sara Khan', 'Admin'], ['Omar Farooq', 'User'], ['Hina Malik', 'User']];
    await Promise.all(demo.map(([name, role], i) => users.doc(String(i + 1)).set(
      { name, role, email: name.split(' ')[0].toLowerCase() + '@finflow.app', status: 'Active' })));
    list = await all(users);
  }
  res.json(list);
}));

app.patch('/api/admin/users/:id', wrap(async (req, res) => {
  const status = req.body.status === 'Suspended' ? 'Suspended' : 'Active';
  await users.doc(req.params.id).update({ status });
  res.json({ ok: true });
}));

app.get('/api/admin/logs', (req, res) => res.json(logs));

app.listen(5000, () => console.log('API: http://localhost:5000'));
