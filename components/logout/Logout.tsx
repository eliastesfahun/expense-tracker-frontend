"use client";

import { useRouter } from "next/navigation";
import styles from "../logout/logout.module.css";


export const LogoutForm = () => {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const res = await fetch("http://localhost:5002/logout", {
        method: "POST",
        credentials: "include", // this line to send the cookies with my request
      });

      const data = await res.json();

      if (res.ok) {
        alert(data.message);  
        router.push("/login");
      } else {
        alert(data.message || "Logout failed");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    }
  };

  return (
    <div>
        <span className={styles.logoutButton} onClick={handleLogout}>
        <img src="/logout.png" alt="income" className={styles.icons} />
          Logout
        </span >
    </div>
  );
};
