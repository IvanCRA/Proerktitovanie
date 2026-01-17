import React, { useState } from "react";
import { api, setToken } from "../api";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setMsg("");
    try {
      const res = await api.post("/auth/login", { email, password });
      setToken(res.data.access_token);
      nav("/lots");
    } catch (e2) {
      setMsg(e2?.response?.data?.detail || "Login failed");
    }
  }

  return (
    <div className="page-center">
      <div className="card" style={{ maxWidth: 460, width: "100%" }}>
        <h1 className="card-title">Авторизация пользователя</h1>

        <form onSubmit={onSubmit} className="form">
          <div className="form-group">
            <label>Email</label>
            <input className="input" value={email} onChange={(e)=>setEmail(e.target.value)} />
          </div>

          <div className="form-group">
            <label>Пароль</label>
            <input className="input" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />
          </div>

          <button className="btn btn-primary btn-full" type="submit">Войти</button>

          <div className="small" style={{ textAlign: "center" }}>
            Нет аккаунта? <Link to="/register" style={{ textDecoration: "underline" }}>Регистрация</Link>
          </div>
        </form>

        {msg ? <div className="err">{msg}</div> : null}
      </div>
    </div>
  );
}
