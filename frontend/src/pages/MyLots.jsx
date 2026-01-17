import React, { useEffect, useState } from "react";
import { api, getToken } from "../api";
import { Link, useNavigate } from "react-router-dom";

export default function MyLots() {
  const nav = useNavigate();
  const [me, setMe] = useState(null);
  const [lots, setLots] = useState([]);
  const [msg, setMsg] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    active_till: "",
    minimum_bet_amount: 1
  });

  function setField(k, v) {
    setForm((p) => ({ ...p, [k]: v }));
  }

  async function loadMeAndLots() {
    setMsg("");
    if (!getToken()) {
      nav("/login");
      return;
    }
    try {
      const meRes = await api.get("/users/me");
      setMe(meRes.data);

      // в бекенде нет seller_id фильтра, поэтому берём все и фильтруем на фронте (для MVP ок)
      const lotsRes = await api.get("/lots", { params: { limit: 200, offset: 0 } });
      const my = lotsRes.data.filter((l) => l.seller_id === meRes.data.id);
      setLots(my);
    } catch (e) {
      setMsg(e?.response?.data?.detail || "Failed to load");
    }
  }

  useEffect(() => { loadMeAndLots(); }, []);

  async function createLot() {
    setMsg("");
    try {
      const payload = {
        name: form.name,
        description: form.description || null,
        active_till: form.active_till ? new Date(form.active_till).toISOString() : null,
        minimum_bet_amount: Number(form.minimum_bet_amount)
      };
      const res = await api.post("/lots", payload);
      setForm({ name: "", description: "", active_till: "", minimum_bet_amount: 1 });
      await loadMeAndLots();
      setMsg(`Created lot: ${res.data.id}`);
    } catch (e) {
      setMsg(e?.response?.data?.detail || "Failed to create lot");
    }
  }

  async function publishLot(id) {
    setMsg("");
    try {
      await api.post(`/lots/${id}/publish`);
      await loadMeAndLots();
      setMsg("Лот опубликован (ACTIVE)");
    } catch (e) {
      setMsg(e?.response?.data?.detail || "Failed to publish lot");
    }
  }

  async function deleteLot(id) {
    setMsg("");
    try {
      await api.delete(`/lots/${id}`);
      await loadMeAndLots();
    } catch (e) {
      setMsg(e?.response?.data?.detail || "Failed to delete lot");
    }
  }

  return (
    <div>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Мой кабинет</h2>
        {msg ? <div className={msg.startsWith("Created") || msg.includes("опубликован") ? "ok" : "err"}>{msg}</div> : null}
        {me ? <div className="small">Вы вошли как: {me.email}</div> : null}
      </div>

      <div className="two-col">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Мои лоты</h3>
          {lots.length === 0 ? <div className="small">Пока нет лотов</div> : null}
          {lots.map((l) => (
            <div key={l.id} className="lot-item">
              <div className="lot-image" />
              <div>
                <div style={{ fontWeight: 900 }}>
                  <Link to={`/lots/${l.id}`}>{l.name}</Link>
                </div>
                <div className="small">
                  Состояние: <b>{l.state}</b> • Мин. ставка: {l.minimum_bet_amount} • Текущая: {l.current_bid ?? "-"}
                </div>
              </div>

              <div className="lot-actions">
                {l.state === "DRAFT" ? (
                  <button className="btn btn-primary" onClick={() => publishLot(l.id)}>Опубликовать</button>
                ) : null}
                <button className="btn btn-danger" onClick={() => deleteLot(l.id)}>Удалить</button>
              </div>
            </div>
          ))}
        </div>

        <div>
          <div className="card">
            <h3 style={{ marginTop: 0, textAlign: "center" }}>Создание лота</h3>
            <div className="form">
              <div className="form-group">
                <label>Название</label>
                <input className="input" value={form.name} onChange={(e) => setField("name", e.target.value)} />
              </div>

              <div className="form-group">
                <label>Описание</label>
                <textarea rows={4} value={form.description} onChange={(e) => setField("description", e.target.value)} />
              </div>

              <div className="form-group">
                <label>Активен до</label>
                <input
                  className="input"
                  placeholder="YYYY-MM-DDTHH:MM (или выбери в браузере)"
                  value={form.active_till}
                  onChange={(e) => setField("active_till", e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Минимальная сумма ставки</label>
                <input
                  className="input"
                  type="number"
                  value={form.minimum_bet_amount}
                  onChange={(e) => setField("minimum_bet_amount", e.target.value)}
                />
              </div>

              <button className="btn btn-primary btn-full" onClick={createLot}>Создать (DRAFT)</button>
              <div className="small" style={{ marginTop: 8 }}>
                Лот создаётся как <b>DRAFT</b>. Затем нажми <b>Опубликовать</b>, чтобы он стал <b>ACTIVE</b> и по нему можно было делать ставки.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
