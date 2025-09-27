'use client';

import IncomesBarChart from '@/components/charts/IncomeBarChart';
import { useEffect, useState } from 'react';

type Income = {
  _id: string;
  amount: number;
  source: string;
  description: string;
  date: string;
  userId: string;
};

type User = {
  _id: string;
  username: string;
  email: string;
};

export default function IncomePage() {
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [form, setForm] = useState({
    amount: '',
    source: 'Salary',
    description: '',
    date: '',
  });
  const [user, setUser] = useState<User | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [sortConfig, setSortConfig] = useState<{ key: keyof Income; direction: 'asc' | 'desc' } | null>(null);

  // جلب المستخدم
  useEffect(() => {
    fetch('http://localhost:5002/dashboard', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.user) setUser(data.user);
      })
      .catch(err => console.error(err));
  }, []);

  // جلب كل الدخل
  useEffect(() => {
    fetch('http://localhost:5002/income', { credentials: 'include' })
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch incomes');
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) {
          setIncomes(data);
        } else {
          console.error('API did not return an array', data);
          setIncomes([]);
        }
      })
      .catch(err => {
        console.error(err);
        setIncomes([]);
      });
  }, []);

  // إضافة أو تعديل دخل
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      alert('User not loaded yet');
      return;
    }

    const incomeData = {
      ...form,
      amount: Number(form.amount),
      userId: user._id,
    };

    if (editingId) {
      // تعديل
      const res = await fetch(`http://localhost:5002/income/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(incomeData),
      });

      const data = await res.json();
      if (res.ok) {
        setIncomes(incomes.map(inc => (inc._id === editingId ? { ...inc, ...incomeData } : inc)));
        setEditingId(null);
        setForm({ amount: '', source: 'Salary', description: '', date: '' });
      } else {
        alert(data.message || 'Error updating income');
      }
    } else {
      // إضافة
      const res = await fetch('http://localhost:5002/income', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(incomeData),
      });

      const data = await res.json();
      if (res.ok) {
        setIncomes([...incomes, data]);
        setForm({ amount: '', source: 'Salary', description: '', date: '' });
      } else {
        alert(data.message || 'Error adding income');
      }
    }
  };

  // حذف
  const handleDelete = async (id: string) => {
    const res = await fetch(`http://localhost:5002/income/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    const data = await res.json();
    if (res.ok) {
      setIncomes(incomes.filter(inc => inc._id !== id));
    } else {
      alert(data.message || 'Error deleting income');
    }
  };

  // تجهيز البيانات للتعديل
  const startEdit = (inc: Income) => {
    setEditingId(inc._id);
    setForm({
      amount: String(inc.amount),
      source: inc.source,
      description: inc.description,
      date: inc.date ? inc.date.split('T')[0] : '',
    });
  };

  // الترتيب
  const sortedIncomes = [...incomes].sort((a, b) => {
    if (!sortConfig) return 0;
    const { key, direction } = sortConfig;

    let valA = a[key];
    let valB = b[key];

    if (key === 'amount') {
      valA = Number(valA);
      valB = Number(valB);
    } else if (key === 'date') {
      valA = new Date(valA as string).getTime();
      valB = new Date(valB as string).getTime();
    }

    if (valA < valB) return direction === 'asc' ? -1 : 1;
    if (valA > valB) return direction === 'asc' ? 1 : -1;
    return 0;
  });

  const requestSort = (key: keyof Income) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortArrow = (key: keyof Income) => {
    if (!sortConfig || sortConfig.key !== key) return '';
    return sortConfig.direction === 'asc' ? ' ↑' : ' ↓';
  };

  return (
    <div>
      <h1>Income</h1>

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
          value={form.source}
          onChange={e => setForm({ ...form, source: e.target.value })}
          required
        >
          <option value="Salary">💼 Salary</option>
          <option value="Freelance">🖥 Freelance</option>
          <option value="Investments">📈 Investments</option>
          <option value="Gifts">🎁 Gifts</option>
          <option value="Other">✨ Other</option>
        </select>

        <input
            type="text"
            placeholder="Description"
            value={form?.description || ''}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
        />


        <input
          type="date"
          value={form.date}
          onChange={e => setForm({ ...form, date: e.target.value })}
          required
        />

        <button type="submit">{editingId ? 'Update Income' : 'Add Income'}</button>
      </form>

      <table border={1} cellPadding={10}>
        <thead>
          <tr>
            <th onClick={() => requestSort('amount')}>Amount{getSortArrow('amount')}</th>
            <th onClick={() => requestSort('source')}>Source{getSortArrow('source')}</th>
            <th onClick={() => requestSort('description')}>Description{getSortArrow('description')}</th>
            <th onClick={() => requestSort('date')}>Date{getSortArrow('date')}</th>
            <th>Modify</th>
          </tr>
        </thead>
        <tbody>
          {sortedIncomes.map(inc => (
            <tr key={inc._id}>
              <td>{inc.amount}</td>
              <td>{inc.source}</td>
              <td>{inc.description}</td>
              <td>{inc.date ? new Date(inc.date).toLocaleDateString() : '-'}</td>
              <td>
                <button onClick={() => startEdit(inc)}>Edit</button>
                <button onClick={() => handleDelete(inc._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <IncomesBarChart incomes={incomes}/>
    </div>
  );
}
