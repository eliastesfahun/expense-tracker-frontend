"use client";

import Link from "next/link";
import { useState } from "react";
import "./register.css";

export const RegisterForm = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");

  const handleRegister = async () => {
    try {
      const res = await fetch("http://localhost:5002/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password, rePassword }),
      });

      const data = await res.json();

      if (res.ok) {
        alert("User registered successfully!");

        setUsername("");
        setEmail("");
        setPassword("");
        setRePassword("");
      } else {
        alert(data.message || "Registration failed");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    }
  };

  return (
    <div className="register-page">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleRegister();
        }}
      >
        <h1>REGISTER</h1>

        <label>Username:</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} />

        <label>Email:</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} />

        <label>Password:</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />

        <label>rePassword:</label>
        <input type="password" value={rePassword} onChange={(e) => setRePassword(e.target.value)} />

        <button type="submit">Submit</button>
        <Link href={"/login"}>Go to Login</Link>
      </form>
    </div>
  );
};
