import { Wallet } from 'lucide-react';
const menus = { user: ['Dashboard', 'Transactions', 'Settings'], admin: ['Overview', 'Users', 'API Monitor'] };

export default function Sidebar({ mode, onModeChange, page, setPage }) {
  return (
    <aside className="bg-white border-b md:border-r md:w-64 p-4 space-y-4">
      <div className="flex items-center gap-2 font-bold"><span className="dark rounded-xl p-2"><Wallet size={18} /></span>FinFlow</div>
      <div className="grid grid-cols-2 gap-1 bg-slate-100 rounded-xl p-1">
        {Object.keys(menus).map(m => (
          <button key={m} onClick={() => onModeChange(m)} className={`rounded-lg py-2 text-xs font-semibold ${m === mode ? 'bg-white shadow' : 'text-slate-500'}`}>{m === 'user' ? 'User App' : 'Admin'}</button>
        ))}
      </div>
      <nav className="flex flex-wrap md:flex-col gap-1">
        {menus[mode].map(p => (
          <button key={p} onClick={() => setPage(p)} className={`text-left rounded-xl px-3 py-2 text-sm font-medium ${p === page ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600'}`}>{p}</button>
        ))}
      </nav>
    </aside>
  );
}
