import React from "react";
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="page-center">
      <div className="card" style={{ maxWidth: 720, width: "100%", padding: 36 }}>
        <h1 className="card-title" style={{ marginBottom: 10 }}>
          Добро пожаловать на
          <br />
          Аукцион Битых Машин!
        </h1>
        <div className="card-subtitle">
          Пожалуйста, зарегистрируйтесь или авторизуйтесь, чтобы участвовать в торгах.
        </div>

        <div style={{ display: "grid", gap: 14 }}>
          <Link to="/register" className="btn btn-primary btn-full" style={{ textAlign: "center" }}>
            Зарегистрироваться
          </Link>
          <Link to="/login" className="btn btn-primary btn-full" style={{ textAlign: "center" }}>
            Войти
          </Link>
        </div>
      </div>
    </div>
  );
}
