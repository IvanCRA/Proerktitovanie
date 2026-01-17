import React from "react";
import { Link, Route, Routes, useNavigate } from "react-router-dom";
import { clearToken, getToken } from "./api";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Home from "./pages/Home.jsx";
import Lots from "./pages/Lots.jsx";
import LotDetails from "./pages/LotDetails.jsx";
import MyLots from "./pages/MyLots.jsx";

export default function App() {
  const nav = useNavigate();
  const authed = !!getToken();

  return (
    <div>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">Онлайн-Аукцион</div>
          <nav className="nav">
            <Link to="/lots">Лоты</Link>
            {authed ? <Link to="/me/lots">Мой аккаунт</Link> : null}
            {!authed ? <Link to="/login">Войти</Link> : null}
            {!authed ? <Link to="/register">Регистрация</Link> : null}
            {authed ? (
              <button
                className="btn btn-primary"
                onClick={() => {
                  clearToken();
                  nav("/login");
                }}
              >
                Выйти
              </button>
            ) : null}
          </nav>
        </div>
      </header>

      <div className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/lots" element={<Lots />} />
          <Route path="/lots/:id" element={<LotDetails />} />
          <Route path="/me/lots" element={<MyLots />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </div>
    </div>
  );
}
