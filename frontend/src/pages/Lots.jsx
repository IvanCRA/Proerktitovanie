import React, { useEffect, useState } from "react";
import { api } from "../api";
import { Link } from "react-router-dom";

export default function Lots() {
  const [lots, setLots] = useState([]);
  const [q, setQ] = useState("");
  const [state, setState] = useState("");
  const [order, setOrder] = useState("created_at");
  const [msg, setMsg] = useState("");

  async function load() {
    setMsg("");
    try {
      const res = await api.get("/lots", { params: { q: q || null, state: state || null, order_by: order }});
      setLots(res.data);
    } catch (e) {
      setMsg(e?.response?.data?.detail || "Failed to load lots");
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <div>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Аукционы</h2>
        <div className="filters">
          <input className="input" placeholder="Поиск..." value={q} onChange={(e)=>setQ(e.target.value)} />
          <select className="select" value={state} onChange={(e)=>setState(e.target.value)}>
            <option value="">Любой статус</option>
            <option value="DRAFT">DRAFT</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="CLOSED">CLOSED</option>
          </select>
          <select className="select" value={order} onChange={(e)=>setOrder(e.target.value)}>
            <option value="created_at">Сначала новые</option>
            <option value="active_till">Скоро завершатся</option>
          </select>
          <button className="btn btn-primary" onClick={load}>Применить</button>
        </div>
        {msg ? <div className="err">{msg}</div> : null}
      </div>

      {lots.map((l)=>(
        <div className="card" key={l.id}>
          <div className="lot-item">
            <div className="lot-image" />
            <div>
              <div style={{fontWeight:900, fontSize:18}}>
                <Link to={`/lots/${l.id}`}>{l.name}</Link>
              </div>
              <div className="small">
                Состояние: {l.state} • Продавец: {l.seller_name} {l.seller_surname}
              </div>
              <div className="small">
                Минимальная ставка: {l.minimum_bet_amount} • Текущая: {l.current_bid ?? "-"}
              </div>
            </div>
          </div>
          {l.description ? <div className="small">{l.description}</div> : null}
        </div>
      ))}
    </div>
  );
}
