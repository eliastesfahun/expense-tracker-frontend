'use client';

import ExpensesBarChart from '@/components/charts/ExpBarChart';
import { useEffect, useState } from 'react';

type Expense = {
  _id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  userId: string;
};

type User = {
  _id: string;
  username: string;
  email: string;
};

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [form, setForm] = useState({
    amount: '',
    category: 'Food',
    description: '',
    date: '',
  });
  const [user, setUser] = useState<User | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [sortConfig, setSortConfig] = useState<{ key: keyof Expense; direction: 'asc' | 'desc' } | null>(null);

  useEffect(() => {
    fetch('http://localhost:5002/dashboard', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.user) setUser(data.user);
      })
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    fetch('http://localhost:5002/expenses', { credentials: 'include' })
      .then(res => res.json())
      .then(data => setExpenses(data || []))
      .catch(err => console.error(err));
  }, []);

  // adding and editing
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      alert('User not loaded yet');
      return;
    }

    const expenseData = {
      ...form,
      amount: Number(form.amount),
      userId: user._id,
    };

    if (editingId) {
      const res = await fetch(`http://localhost:5002/expenses/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(expenseData),
      });

      const data = await res.json();
      if (res.ok) {
        setExpenses(expenses.map(exp => (exp._id === editingId ? { ...exp, ...expenseData } : exp)));
        setEditingId(null);
        setForm({ amount: '', category: 'Food', description: '', date: '' });
      } else {
        alert(data.message || 'Error updating expense');
      }
    } else {
      const res = await fetch('http://localhost:5002/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(expenseData),
      });

      const data = await res.json();
      if (res.ok) {
        setExpenses([...expenses, data]);
        setForm({ amount: '', category: 'Food', description: '', date: '' });
      } else {
        alert(data.message || 'Error adding expense');
      }
    }
  };

  // Delete expense
  const handleDelete = async (id: string) => {
    const res = await fetch(`http://localhost:5002/expenses/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    const data = await res.json();
    if (res.ok) {
      setExpenses(expenses.filter(exp => exp._id !== id));
    } else {
      alert(data.message || 'Error deleting expense');
    }
  };

  const startEdit = (exp: Expense) => {
    setEditingId(exp._id);
    setForm({
      amount: String(exp.amount),
      category: exp.category,
      description: exp.description,
      date: exp.date ? exp.date.split('T')[0] : '',
    });
  };

  // sort
  const sortedExpenses = [...expenses].sort((a, b) => {
    if (!sortConfig) return 0;
    const { key, direction } = sortConfig;

    let valA: number | string;
    let valB: number | string;

    if (key === 'amount') {
      valA = Number(a.amount);
      valB = Number(b.amount);
    } else if (key === 'date') {
      valA = new Date(a.date).getTime();
      valB = new Date(b.date).getTime();
    } else {
      valA = String(a[key]);
      valB = String(b[key]);
    }

    if (valA < valB) return direction === 'asc' ? -1 : 1;
    if (valA > valB) return direction === 'asc' ? 1 : -1;
    return 0;
  });

  // determine if is it desc or asc
  const requestSort = (key: keyof Expense) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortArrow = (key: keyof Expense) => {
    if (!sortConfig || sortConfig.key !== key) return '';
    return sortConfig.direction === 'asc' ? ' ↑' : ' ↓';
  };

  return (
    <div>
      <h1>Expenses</h1>

      {user && <p>Welcome, {user.username}!</p>}

      <form onSubmit={handleSubmit} style={{ marginBottom: '20px' }}>
        <input
          type="number"
          placeholder="Amount"
          value={form.amount}
          onChange={e => setForm({ ...form, amount: e.target.value })}
          required
        />

        <select
          value={form.category}
          onChange={e => setForm({ ...form, category: e.target.value })}
          required
        >
          <option value="Food">🍔 Food</option>
          <option value="Transport">🚗 Transport</option>
          <option value="Bills">💡 Bills</option>
          <option value="Shopping">🛍️ Shopping</option>
          <option value="Other">✨ Other</option>
        </select>

        <input
          type="text"
          placeholder="Description"
          value={form.description || ''}
          onChange={e => setForm({ ...form, description: e.target.value })}
        />

        <input
          type="date"
          value={form.date}
          onChange={e => setForm({ ...form, date: e.target.value })}
          required
        />

        <button type="submit">{editingId ? 'Update Expense' : 'Add Expense'}</button>
      </form>

      <table border={1} cellPadding={10}>
        <thead>
          <tr>
            <th onClick={() => requestSort('amount')}>Amount{getSortArrow('amount')}</th>
            <th onClick={() => requestSort('category')}>Category{getSortArrow('category')}</th>
            <th onClick={() => requestSort('description')}>Description{getSortArrow('description')}</th>
            <th onClick={() => requestSort('date')}>Date{getSortArrow('date')}</th>
            <th>Modify</th>
          </tr>
        </thead>
        <tbody>
          {sortedExpenses.map(exp => (
            <tr key={exp._id}>
              <td>{exp.amount}</td>
              <td>{exp.category}</td>
              <td>{exp.description}</td>
              <td>{exp.date ? new Date(exp.date).toLocaleDateString() : '-'}</td>
              <td>
                <button onClick={() => startEdit(exp)}>Edit</button>
                <button onClick={() => handleDelete(exp._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ExpensesBarChart expenses={expenses} />
    </div>
  );
}
