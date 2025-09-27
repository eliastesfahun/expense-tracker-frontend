"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogoutForm } from "@/components/logout/Logout";
import styles from "./dashboard.module.css";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => setIsOpen(!isOpen);
  useEffect(() => {
    const checkLogin = async () => {
      try {
        const res = await fetch("http://localhost:5002/verify", {
          credentials: "include",
        });

        if (!res.ok) {
          router.push("/login");
        } else {
          setLoading(false);
        }
      } catch {
        router.push("/login");
      }
    };

    checkLogin();
  }, [router]);

  if (loading) return <p>Loading...</p>;

  return (
    <div className={styles.dashboardContainer}>
      <ul
        style={{
          position: "fixed",
          top: 0,
          left: 0,                
          width: isOpen ? "250px" : "20px",
          transition: "0.4s",
          overflowX: "hidden",
          backgroundColor: "#dcd9d9ff",
          height: "100vh",
          color: "#000000ff",
          paddingTop: isOpen ? "20px" : "0",
          listStyleType: "none",
          fontSize: "30px",
          gap: "30px",
          display: "flex",
          flexDirection: "column",
          margin: "0",
          borderRadius: "5px",
        }}
      >
        <span onClick={toggleSidebar} className={styles.menuToggle}>
          ☰
        </span>

        <li className={styles.menuItem}>
          <Link className={styles.iconLink} href="/dashboard">
            <img src="/dashboard.png" alt="Dashboard" className={styles.icons} />
          </Link>
          <Link className={`${styles.menuSelection} ${!isOpen ? styles.open : ""}`} href="/dashboard">
            Dashboard
          </Link>
        </li>
        <li className={styles.menuItem}>
          <Link className={styles.iconLink} href="/dashboard/expenses">
            <img src="/expenses.png" alt="Expenses" className={styles.icons} />
          </Link>
          <Link className={`${styles.menuSelection} ${!isOpen ? styles.open : ""}`} href="/dashboard/expenses">
            Expenses
          </Link>
        </li>
        <li className={styles.menuItem}>
          <Link className={styles.iconLink} href="/dashboard/income">
            <img src="/income.png" alt="income" className={styles.icons} />
          </Link>
          <Link className={`${styles.menuSelection} ${!isOpen ? styles.open : ""}`} href="/dashboard/income">
            Income
          </Link>
        </li>
        <li className={styles.menuItem}>
          <Link className={styles.iconLink} href="/dashboard/reports">
            <img src="/reports.png" alt="income" className={styles.icons} />
          </Link>
          <Link className={`${styles.menuSelection} ${!isOpen ? styles.open : ""}`} href="/dashboard/reports">
            Reports
          </Link>
        </li>
        <li className={styles.menuItem}>
            <span className={`${styles.menuSelection} ${!isOpen ? styles.open : ""}`}>
                <LogoutForm />
            </span>
        </li>
      </ul>
      <main
        style={{
          marginLeft: isOpen ? "300px" : "60px",
          transition: "0.4s",
          padding: "20px",
        }}
      >
        {children}
      </main>
    </div>
  );
}
