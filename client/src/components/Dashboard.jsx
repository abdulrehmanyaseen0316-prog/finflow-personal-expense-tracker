import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';
import { money } from '../api';
const sum = list => list.reduce((s, t) => s + t.amount, 0);

export default function Dashboard({ items, onAdd, onNavigate }) {
  const expenses = items.filter(t => t.type === 'Expense');
  const income = sum(items.filter(t => t.type === 'Income'));
  const expense = sum(expenses);
  const recent = [...items].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  return (
    <div className="space-y-6">
      <section className="grid sm:grid-cols-3 gap-4">
        <div className="card bg-slate-900 text-white">
          <p className="text-sm text-slate-300">Personal balance</p>
          <p className="mt-2 text-2xl font-bold">{money(income - expense)}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Income</p>
          <p className="mt-2 text-2xl font-bold text-emerald-600">{money(income)}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Spending</p>
          <p className="mt-2 text-2xl font-bold text-rose-600">{money(expense)}</p>
        </div>
      </section>

      <section className="card">
        <h2 className="font-bold">Quick actions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn dark" onClick={() => onAdd('Income')}><ArrowDownRight size={16} className="inline mr-1" />Add income</button>
          <button className="btn" onClick={() => onAdd('Expense')}><ArrowUpRight size={16} className="inline mr-1" />Add expense</button>
        </div>
      </section>

      <section className="card">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-bold">Recent transactions</h2>
          <button className="text-sm font-semibold text-indigo-600" onClick={() => onNavigate('Transactions')}>View all <ArrowRight size={14} className="inline" /></button>
        </div>
        <div className="mt-3 divide-y">
          {recent.map(t => (
            <div key={t.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate font-medium">{t.title}</p>
                <p className="text-xs text-slate-500">{t.category} · {t.date}</p>
              </div>
              <p className={`whitespace-nowrap font-semibold ${t.type === 'Income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                {t.type === 'Income' ? '+' : '-'}{money(t.amount)}
              </p>
            </div>
          ))}
          {!recent.length && <p className="py-4 text-sm text-slate-500">No transactions yet. Add income or an expense to get started.</p>}
        </div>
      </section>
    </div>
  );
}
