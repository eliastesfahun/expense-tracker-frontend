import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.container}>
      <div className={styles.box}>
        <h1 className={styles.title}>Home Page</h1>
        <Link href="/login">
          <button className={styles.button}>Go to Login</button>
        </Link>
        <Link href="/register">
          <button className={styles.button}>Register</button>
        </Link>
      </div>
    </div>
  );
}
