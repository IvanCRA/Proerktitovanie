import React, { useEffect, useMemo, useState } from "react";
import { api, getToken } from "../api";
import { useNavigate, useParams } from "react-router-dom";

export default function LotDetails() {
  const { id } = useParams();
  const nav = useNavigate();

  const [me, setMe] = useState(null);

  const [lot, setLot] = useState(null);
  const [bids, setBids] = useState([]);
  const [amount, setAmount] = useState("");
  const [msg, setMsg] = useState("");

  // форма редактирования
  const [edit, setEdit] = useState({
    name: "",
    description: "",
    active_till: "",
    minimum_bet_amount: 1,
  });

  const wsUrl = useMemo(() => `ws://localhost:8000/ws/lots/${id}`, [id]);

  const isAuthed = !!getToken();
  const isOwner = !!(me && lot && me.id === lot.seller_id);
  const canEdit = isOwner && lot?.state === "DRAFT";

  async function load() {
    setMsg("");
    try {
      // me (опционально)
      if (isAuthed) {
        try {
          const meRes = await api.get("/users/me");
          setMe(meRes.data);
        } catch {
          setMe(null);
        }
      } else {
        setMe(null);
      }

      const lotRes = await api.get(`/lots/${id}`);
      setLot(lotRes.data);

      // подставим данные в edit-форму
      setEdit({
        name: lotRes.data.name ?? "",
        description: lotRes.data.description ?? "",
        active_till: lotRes.data.active_till ? lotRes.data.active_till : "",
        minimum_bet_amount: Number(lotRes.data.minimum_bet_amount ?? 1),
      });

      const bidsRes = await api.get(`/lots/${id}/bids`);
      setBids(bidsRes.data);
    } catch (e) {
      setMsg(e?.response?.data?.detail || "Failed to load lot");
    }
  }

  useEffect(() => { load(); }, [id]);

  // WebSocket realtime (ping раз в 10 сек)
  useEffect(() => {
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => ws.send("ping");
    const t = setInterval(() => {
      if (ws.readyState === 1) ws.send("ping");
    }, 10000);

    ws.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data);
        if (data.type === "bid_created") {
          const bid = data.payload;
          setBids((prev) => [bid, ...prev]);
        }
      } catch {}
    };

    ws.onclose = () => clearInterval(t);
    ws.onerror = () => {};

    return () => {
      clearInterval(t);
      ws.close();
    };
  }, [wsUrl]);

  function setEditField(k, v) {
    setEdit((p) => ({ ...p, [k]: v }));
  }

  async function saveChanges() {
    setMsg("");
    if (!isAuthed) {
      setMsg("Нужна авторизация");
      return;
    }
    if (!canEdit) {
      setMsg("Редактировать можно только свой DRAFT-лот");
      return;
    }

    try {
      const payload = {
        name: edit.name,
        description: edit.description || null,
        minimum_bet_amount: Number(edit.minimum_bet_amount),
        active_till: edit.active_till ? new Date(edit.active_till).toISOString() : null,
      };

      const res = await api.patch(`/lots/${id}`, payload);
      setLot(res.data);
      setMsg("Сохранено ✅");
    } catch (e) {
      setMsg(e?.response?.data?.detail || "Failed to save");
    }
  }

  async function publishLot() {
    setMsg("");
    if (!isAuthed) {
      setMsg("Нужна авторизация");
      return;
    }
    if (!isOwner) {
      setMsg("Это не ваш лот");
      return;
    }
    try {
      await api.post(`/lots/${id}/publish`);
      await load();
      setMsg("Лот опубликован (ACTIVE) ✅");
    } catch (e) {
      setMsg(e?.response?.data?.detail || "Failed to publish");
    }
  }

  async function deleteLot() {
    setMsg("");
    if (!isAuthed) {
      setMsg("Нужна авторизация");
      return;
    }
    if (!isOwner) {
      setMsg("Это не ваш лот");
      return;
    }
    if (!confirm("Удалить лот?")) return;

    try {
      await api.delete(`/lots/${id}`);
      nav("/me"); // или куда у тебя ведёт "Мой аккаунт"
    } catch (e) {
      setMsg(e?.response?.data?.detail || "Failed to delete lot");
    }
  }

  async function placeBid() {
    setMsg("");
    if (!isAuthed) {
      setMsg("Нужна авторизация");
      return;
    }
    if (!lot) return;

    if (lot.state !== "ACTIVE") {
      setMsg("Lot is not active");
      return;
    }
    if (isOwner) {
      setMsg("Нельзя делать ставку на свой лот");
      return;
    }

    const val = Number(amount);
    if (!val || val <= 0) {
      setMsg("Некорректная сумма");
      return;
    }

    try {
      await api.post(`/lots/${id}/bids`, { amount: val });
      setAmount("");
      // список обновится и по WS, но можно и руками обновить:
      const bidsRes = await api.get(`/lots/${id}/bids`);
      setBids(bidsRes.data);
    } catch (e) {
      setMsg(e?.response?.data?.detail || "Failed to place bid");
    }
  }

  return (
    <div>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Информация о лоте</h2>
        {msg ? <div className="err">{msg}</div> : null}

        {!lot ? <div className="small">Загрузка...</div> : (
          <div className="lot-details">
            <div>
              <div style={{ fontWeight: 900, fontSize: 22 }}>{lot.name}</div>
              <div className="small">Состояние: {lot.state}</div>
              <div className="small">Продавец: {lot.seller_name} {lot.seller_surname}</div>
              <div className="small">Минимальная ставка: {lot.minimum_bet_amount}</div>
              {lot.description ? <div className="small" style={{ marginTop: 10 }}>{lot.description}</div> : null}

              {/* Панель владельца */}
              {isOwner ? (
                <div style={{ marginTop: 16 }}>
                  <div className="small" style={{ fontWeight: 900, marginBottom: 6 }}>
                    Управление лотом (ваш лот)
                  </div>

                  {canEdit ? (
                    <div className="form" style={{ maxWidth: 520 }}>
                      <div className="form-group">
                        <label>Название</label>
                        <input className="input" value={edit.name} onChange={(e) => setEditField("name", e.target.value)} />
                      </div>

                      <div className="form-group">
                        <label>Описание</label>
                        <textarea rows={4} value={edit.description} onChange={(e) => setEditField("description", e.target.value)} />
                      </div>

                      <div className="form-group">
                        <label>Активен до</label>
                        <input
                          className="input"
                          placeholder="YYYY-MM-DDTHH:MM"
                          value={edit.active_till}
                          onChange={(e) => setEditField("active_till", e.target.value)}
                        />
                      </div>

                      <div className="form-group">
                        <label>Минимальная ставка</label>
                        <input
                          className="input"
                          type="number"
                          value={edit.minimum_bet_amount}
                          onChange={(e) => setEditField("minimum_bet_amount", e.target.value)}
                        />
                      </div>

                      <div className="row" style={{ marginTop: 10 }}>
                        <button className="btn btn-primary" onClick={saveChanges}>Сохранить</button>
                        <button className="btn btn-primary" onClick={publishLot}>Опубликовать</button>
                        <button className="btn btn-danger" onClick={deleteLot}>Удалить</button>
                      </div>
                    </div>
                  ) : (
                    <div className="row" style={{ marginTop: 10 }}>
                      {lot.state === "DRAFT" ? (
                        <button className="btn btn-primary" onClick={publishLot}>Опубликовать</button>
                      ) : null}
                      <button className="btn btn-danger" onClick={deleteLot}>Удалить</button>
                      <div className="small" style={{ marginLeft: 10 }}>
                        Редактирование доступно только в статусе DRAFT.
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {/* Ставка для НЕ владельца */}
                  <div className="row" style={{ marginTop: 14 }}>
                    <input
                      className="input"
                      placeholder="Введите сумму ставки"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      disabled={lot.state !== "ACTIVE"}
                    />
                    <button className="btn btn-primary" onClick={placeBid} disabled={lot.state !== "ACTIVE"}>
                      Сделать ставку
                    </button>
                  </div>
                  {lot.state !== "ACTIVE" ? (
                    <div className="small" style={{ marginTop: 6 }}>
                      Ставки доступны только когда лот ACTIVE.
                    </div>
                  ) : null}
                </>
              )}
            </div>

            <div>
              <div className="lot-photo" />
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Ставки на лот (realtime)</h3>
        {bids.length === 0 ? <div className="small">Ставок пока нет</div> : null}
        {bids.map((b) => (
          <div key={b.id} className="small" style={{ padding: "8px 0", borderBottom: "1px solid #eee" }}>
            <b>{b.amount}</b> • {b.created_at} • {b.bidder_name ?? b.bidder_id} {b.bidder_surname ?? ""}
          </div>
        ))}
      </div>
    </div>
  );
}
