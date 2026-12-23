import { useEffect, useState } from 'react';
import { api, money } from '../api';

export default function Admin({ page, items }) {
  const [users, setUsers] = useState(null);
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState('');
  const load = () => Promise.all([api('/admin/users'), api('/admin/logs')])
    .then(([u, l]) => { setUsers(u); setLogs(l); })
    .catch(() => setError('Could not load admin data.'));
  useEffect(() => { load(); }, []);

  async function toggle(u) {
    try { await api('/admin/users/' + u.id, 'PATCH', { status: u.status === 'Active' ? 'Suspended' : 'Active' }); load(); }
    catch { setError('Could not change the status.'); }
  }
  if (error) return <p className="card text-rose-600">{error}</p>;
  if (!users) return <p>Loading...</p>;

  if (page === 'Overview') return (
    <div className="grid sm:grid-cols-3 gap-4">
      {[['Registered Users', users.length], ['Transactions Tracked', items.length], ['Gross Volume', money(items.reduce((s, t) => s + t.amount, 0))]].map(([l, v]) => (
        <div className="card" key={l}><p className="text-sm text-slate-500">{l}</p><p className="text-2xl font-bold">{v}</p></div>
      ))}
    </div>
  );
  if (page === 'Users') return (
    <div className="card overflow-x-auto"><table className="w-full text-sm text-left"><tbody>
      {users.map(u => (
        <tr key={u.id} className="border-b">
          <td className="p-2"><b>{u.name}</b><br /><span className="text-slate-500">{u.email}</span></td>
          <td className="p-2">{u.role}</td>
          <td className={`p-2 ${u.status === 'Active' ? 'text-emerald-600' : 'text-rose-600'}`}>{u.status}</td>
          <td className="p-2"><button className="btn" onClick={() => toggle(u)}>{u.status === 'Active' ? 'Suspend' : 'Activate'}</button></td>
        </tr>
      ))}
    </tbody></table></div>
  );
  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="card text-sm font-mono space-y-2"><h3 className="font-bold">Endpoints</h3>
        {['GET /api/transactions', 'POST /api/transactions', 'PUT /api/transactions/:id', 'DELETE /api/transactions/:id'].map(e => <p key={e}>{e}</p>)}
      </div>
      <div className="card text-sm space-y-2"><h3 className="font-bold">Audit Log</h3>
        {logs.map((l, i) => <p key={i} className="break-all">{l.method} {l.url} ({l.status}) {new Date(l.time).toLocaleTimeString()}</p>)}
        {!logs.length && <p className="text-slate-500">No activity yet.</p>}
      </div>
    </div>
  );
}
