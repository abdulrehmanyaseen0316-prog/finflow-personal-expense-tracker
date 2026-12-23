import { useState } from 'react';

export default function ItemForm({ item, onSave, onClose }) {
  const [form, setForm] = useState({ title: '', amount: '', type: 'Expense', category: 'Food', date: new Date().toLocaleDateString('en-CA'), ...item });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = e => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const err = {};
    if (!form.title.trim()) err.title = 'Title is required';
    if (!(Number(form.amount) > 0)) err.amount = 'Amount must be greater than 0';
    if (!form.date) err.date = 'Please select a date';
    setErrors(err);
    if (Object.keys(err).length) return;
    setSaving(true);
    try { await onSave(form); }
    catch { setErrors({ api: 'Could not save the record. Please try again.' }); setSaving(false); }
  }
  const field = (name, label, type) => (
    <label className="block text-sm font-medium">{label}
      <input className="input" name={name} type={type} step="0.01" value={form[name]} onChange={set} />
      {errors[name] && <span className="text-rose-600 text-xs">{errors[name]}</span>}
    </label>
  );
  const select = (name, label, options) => (
    <label className="block text-sm font-medium">{label}
      <select className="input" name={name} value={form[name]} onChange={set}>{options.map(o => <option key={o}>{o}</option>)}</select>
    </label>
  );
  return (
    <div className="fixed inset-0 z-10 bg-slate-900/40 flex items-center justify-center p-4">
      <form noValidate onSubmit={submit} className="card w-full max-w-md space-y-3 max-h-full overflow-y-auto">
        <h3 className="font-bold">{item.id ? 'Edit Transaction' : 'Add Transaction'}</h3>
        {select('type', 'Type', ['Income', 'Expense'])}
        {field('title', 'Title', 'text')}
        {field('amount', 'Amount ($)', 'number')}
        {field('date', 'Date', 'date')}
        {select('category', 'Category', ['Food', 'Travel', 'Bills', 'Other'])}
        {errors.api && <p className="text-rose-600 text-sm">{errors.api}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn dark" disabled={saving}>{saving ? 'Saving...' : 'Save Record'}</button>
        </div>
      </form>
    </div>
  );
}
