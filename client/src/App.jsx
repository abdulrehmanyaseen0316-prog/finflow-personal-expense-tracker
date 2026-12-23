import { useEffect, useState } from 'react';
import { api } from './api';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ItemList from './components/ItemList';
import ItemForm from './components/ItemForm';
import Admin from './components/Admin';

export default function App() {
  const [mode, setMode] = useState('user');
  const [page, setPage] = useState('Dashboard');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null = form closed, {} = new record

  const load = () => api('/transactions').then(d => { setItems(d); setError(''); })
    .catch(() => setError('Could not load records. Please check that the server is running.'))
    .finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  async function save(data) {
    await api('/transactions' + (editing.id ? '/' + editing.id : ''), editing.id ? 'PUT' : 'POST', data);
    setEditing(null);
    load();
  }
  async function remove(t) {
    if (!window.confirm(`Delete "${t.title}"?`)) return;
    try { await api('/transactions/' + t.id, 'DELETE'); load(); }
    catch { setError('Could not delete the record. Please try again.'); }
  }
  const list = <ItemList items={items} onEdit={setEditing} onDelete={remove} />;
  const changeMode = nextMode => {
    setMode(nextMode);
    setPage(nextMode === 'admin' ? 'Overview' : 'Dashboard');
  };

  return (
    <div className="min-h-screen md:flex">
      <Sidebar mode={mode} onModeChange={changeMode} page={page} setPage={setPage} />
      <main className="flex-1 min-w-0 p-4 md:p-8 space-y-6">
        <header className="flex items-center justify-between gap-3">
          <h1 className="text-lg font-bold">{page}</h1>
          <button className="btn dark" onClick={() => setEditing({})}>+ Add Record</button>
        </header>
        {error && <p className="card text-rose-600">{error}</p>}
        {loading ? <p>Loading...</p>
          : mode === 'admin' ? <Admin key={page} page={page} items={items} />
          : page === 'Dashboard' ? <Dashboard items={items} onAdd={type => setEditing({ type })} onNavigate={setPage} />
          : page === 'Transactions' ? list
          : (
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-bold">Personal finance settings</h2>
                <p className="text-sm text-slate-500">Defaults used throughout your FinFlow workspace.</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <section className="card">
                  <h3 className="font-semibold">Display currency</h3>
                  <p className="mt-2 text-slate-600">USD ($)</p>
                </section>
                <section className="card">
                  <h3 className="font-semibold">Transaction categories</h3>
                  <p className="mt-2 text-slate-600">Food, Travel, Bills, and Other</p>
                </section>
              </div>
            </div>
          )}
      </main>
      {editing && <ItemForm item={editing} onSave={save} onClose={() => setEditing(null)} />}
    </div>
  );
}
