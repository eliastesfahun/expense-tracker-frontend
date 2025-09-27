'use client';

import ExpensesBarChart from "@/components/charts/ExpBarChart";
import IncomesBarChart from "@/components/charts/IncomeBarChart";
import { useEffect, useState } from "react";
import styles from "./reports.module.css";

type Income = {
  _id: string;
  amount: number;
  source: string;
  date: string;
  userId: string;
};

type Expense = {
  _id: string;
  amount: number;
  category: string;
  date: string;
  userId: string;
};

type User = {
  _id: string;
  username: string;
};

export default function ReportsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filter, setFilter] = useState<"day" | "week" | "month" | "year" | "custom">("day");
  const [customRange, setCustomRange] = useState<{ start: string; end: string }>({ start: "", end: "" });

  useEffect(() => {
    fetch("http://localhost:5002/dashboard", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => setUser(data.user || null))
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        const [incomeRes, expenseRes] = await Promise.all([
          fetch(`http://localhost:5002/income/user/${user._id}`, { credentials: "include" }),
          fetch(`http://localhost:5002/expenses/user/${user._id}`, { credentials: "include" }),
        ]);

        const incomeData = await incomeRes.json();
        const expenseData = await expenseRes.json();

        setIncomes(Array.isArray(incomeData) ? incomeData : []);
        setExpenses(Array.isArray(expenseData) ? expenseData : []);
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
  }, [user]);

  const filterByDate = (items: (Income | Expense)[]) => {
    const now = new Date();
    let startDate: Date;

    switch (filter) {
      case "day":
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 1);
        break;
      case "week":
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 7);
        break;
      case "month":
        startDate = new Date(now);
        startDate.setMonth(now.getMonth() - 1);
        break;
      case "year":
        startDate = new Date(now);
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      case "custom":
        startDate = new Date(customRange.start);
        const endDate = new Date(customRange.end);
        return items.filter((item) => {
          const itemDate = new Date(item.date);
          return itemDate >= startDate && itemDate <= endDate;
        });
      default:
        return items;
    }

    return items.filter((item) => new Date(item.date) >= startDate);
  };

  const filteredIncomes = filterByDate(incomes);
  const filteredExpenses = filterByDate(expenses);

  const totalIncome = filteredIncomes.reduce((sum, inc) => sum + Number(inc.amount), 0);
  const totalExpenses = filteredExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0);
  const balance = totalIncome - totalExpenses;

  return (
    <div className={styles.reportsContainer}>
      <h1>Reports</h1>
      <p>Balance: ${balance}</p>
      <p>Income: ${totalIncome}</p>
      <p>Expenses: ${totalExpenses}</p>

      <div style={{ marginBottom: "20px" }}>
        <button onClick={() => setFilter("day")}>Day</button>
        <button onClick={() => setFilter("week")}>Week</button>
        <button onClick={() => setFilter("month")}>Month</button>
        <button onClick={() => setFilter("year")}>Year</button>
        <button onClick={() => setFilter("custom")}>Custom</button>
        {filter === "custom" && (
          <div>
            <input
              type="date"
              value={customRange.start}
              onChange={(e) => setCustomRange({ ...customRange, start: e.target.value })}
            />
            <input
              type="date"
              value={customRange.end}
              onChange={(e) => setCustomRange({ ...customRange, end: e.target.value })}
            />
          </div>
        )}
      </div>

      <table border={1} cellPadding={10}>
        <thead>
          <tr>
            <th>Income</th>
            <th>Expenses</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {filteredIncomes.map((inc) => (
            <tr key={`income-${inc._id}`}>
              <td>{`+ ${inc.amount} $`}</td>
              <td></td>
              <td>{new Date(inc.date).toLocaleDateString()}</td>
            </tr>
          ))}
          {filteredExpenses.map((exp) => (
            <tr key={`expense-${exp._id}`}>
              <td></td>
              <td>{`- ${exp.amount} $`}</td>
              <td>{new Date(exp.date).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className={styles.chartsContainer}>
        <div>
          <IncomesBarChart incomes={incomes} />
        </div>
        <div>
          <ExpensesBarChart expenses={expenses} />
        </div>
      </div>
    </div>
  );
}
