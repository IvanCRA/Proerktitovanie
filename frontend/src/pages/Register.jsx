import React, { useState } from "react";
import { api } from "../api";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const nav = useNavigate();
  const [form, setForm] = useState({
    name: "", surname: "", email: "", phone_number: "", birthday_date: "", password: ""
  });
  const [msg, setMsg] = useState("");

  function setField(k, v) {
    setForm((p)=>({ ...p, [k]: v }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setMsg("");
    try {
      await api.post("/auth/register", form);
      nav("/login");
    } catch (e2) {
      setMsg(e2?.response?.data?.detail || "Register failed");
    }
  }

  return (
    <div className="page-center">
      <div className="card" style={{ maxWidth: 520, width: "100%" }}>
        <h1 className="card-title">Регистрация пользователя</h1>

        <form onSubmit={onSubmit} className="form">
          <div className="form-group">
            <label>Имя</label>
            <input className="input" value={form.name} onChange={(e)=>setField("name", e.target.value)} />
          </div>

          <div className="form-group">
            <label>Фамилия</label>
            <input className="input" value={form.surname} onChange={(e)=>setField("surname", e.target.value)} />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input className="input" value={form.email} onChange={(e)=>setField("email", e.target.value)} />
          </div>

          <div className="form-group">
            <label>Номер телефона</label>
            <input className="input" value={form.phone_number} onChange={(e)=>setField("phone_number", e.target.value)} />
          </div>

          <div className="form-group">
            <label>Пароль</label>
            <input className="input" type="password" value={form.password} onChange={(e)=>setField("password", e.target.value)} />
          </div>

          <div className="form-group">
            <label>Дата рождения</label>
            <input className="input" type="date" value={form.birthday_date} onChange={(e)=>setField("birthday_date", e.target.value)} />
          </div>

          <button className="btn btn-primary btn-full" type="submit">Зарегистрироваться</button>

          <div className="small" style={{ textAlign: "center" }}>
            Уже есть аккаунт? <Link to="/login" style={{ textDecoration: "underline" }}>Войти</Link>
          </div>
        </form>

        {msg ? <div className="err">{msg}</div> : null}
      </div>
    </div>
  );
}
