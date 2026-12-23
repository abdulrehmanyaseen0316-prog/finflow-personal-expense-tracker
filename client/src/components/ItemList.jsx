import { useState } from 'react';
import { money } from '../api';

export default function ItemList({ items, onEdit, onDelete }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const shown = items.filter(t => t.title.toLowerCase().includes(search.toLowerCase()) && (category === 'All' || t.category === category));

  function exportCsv() {
    const rows = [['Title', 'Category', 'Type', 'Date', 'Amount'], ...shown.map(t => [t.title, t.category, t.type, t.date, t.amount])];
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'transactions.csv';
    a.click();
  }
  return (
    <div className="card space-y-3">
      <div className="flex flex-col sm:flex-row gap-2">
        <input className="input" placeholder="Search by title" value={search} onChange={e => setSearch(e.target.value)} />
        <select className="input sm:w-40" value={category} onChange={e => setCategory(e.target.value)}>
          {['All', 'Food', 'Travel', 'Bills', 'Other'].map(c => <option key={c}>{c}</option>)}
        </select>
        <button className="btn whitespace-nowrap" onClick={exportCsv}>Export CSV</button>
      </div>
      <div className="overflow-x-auto"><table className="w-full text-sm text-left whitespace-nowrap">
        <thead className="text-slate-500"><tr>{['Title', 'Category', 'Date', 'Amount', 'Actions'].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
        <tbody>{shown.map(t => (
          <tr key={t.id} className="border-t">
            <td className="p-2 font-medium">{t.title}</td><td className="p-2">{t.category}</td><td className="p-2">{t.date}</td>
            <td className={`p-2 font-semibold ${t.type === 'Income' ? 'text-emerald-600' : 'text-rose-600'}`}>{t.type === 'Income' ? '+' : '-'}{money(t.amount)}</td>
            <td className="p-2 space-x-3"><button className="text-indigo-600" onClick={() => onEdit(t)}>Edit</button><button className="text-rose-600" onClick={() => onDelete(t)}>Delete</button></td>
          </tr>
        ))}</tbody>
      </table></div>
      {!shown.length && <p className="text-sm text-slate-500">No records found. Use "+ Add Record" to add one.</p>}
    </div>
  );
}
