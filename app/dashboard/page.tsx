"use client";

import { useEffect, useState } from "react";
import DashboardPieChart from "@/components/charts/Charts";

type User = {
  _id: string;
  username: string;
  email: string;
};

type Income = { amount: number };
type Expense = { amount: number };

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // جلب بيانات المستخدم
  useEffect(() => {
    fetch("http://localhost:5002/dashboard", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user);
        else setError("User data not found");
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to load user info");
      });
  }, []);

  // جلب الدخل والمصاريف بعد التأكد من تحميل المستخدم
  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        const [incomeRes, expensesRes] = await Promise.all([
          fetch(`http://localhost:5002/income/user/${user._id}`, { credentials: "include" }),
          fetch(`http://localhost:5002/expenses/user/${user._id}`, { credentials: "include" }),
        ]);

        const incomeData: Income[] = incomeRes.ok ? await incomeRes.json() : [];
        const expensesData: Expense[] = expensesRes.ok ? await expensesRes.json() : [];

        setIncomes(incomeData);
        setExpenses(expensesData);
      } catch (err) {
        console.error(err);
        setError("Failed to load incomes or expenses");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;
  if (!user) return <p>No user info available.</p>;

  const totalIncome = incomes.reduce((sum, inc) => sum + Number(inc.amount || 0), 0);
  const totalExpenses = expenses.reduce((sum, exp) => sum + Number(exp.amount || 0), 0);

  return (
    <div>
      <h1>Welcome {user.username} to your dashboard!</h1>
      <p>Total balance: ${totalIncome - totalExpenses}</p>
      <p>Total incomes: ${totalIncome}</p>
      <p>Total expenses: ${totalExpenses}</p>

      <div>
        <DashboardPieChart incomes={incomes} expenses={expenses} />
      </div>
    </div>
  );
}
