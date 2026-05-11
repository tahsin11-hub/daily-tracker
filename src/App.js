import React, { useState, useEffect } from "react";

const SALAH_PRAYERS = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
const READING_GOALS = ["Quran", "Book", "Articles"];

const getTodayKey = () => new Date().toISOString().split("T")[0];

const getWeekDays = () => {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split("T")[0]);
  }
  return days;
};

const initialDayData = () => ({
  salah: {},
  reading: {},
  todos: [],
});

const loadData = () => {
  try {
    return JSON.parse(localStorage.getItem("dailyTracker") || "{}");
  } catch {
    return {};
  }
};

const saveData = (data) => {
  localStorage.setItem("dailyTracker", JSON.stringify(data));
};

export default function App() {
  const [tab, setTab] = useState("today");
  const [allData, setAllData] = useState(loadData);
  const [newTodo, setNewTodo] = useState("");
  const today = getTodayKey();

  const todayData = allData[today] || initialDayData();

  const updateToday = (fn) => {
    setAllData((prev) => {
      const updated = {
        ...prev,
        [today]: fn(prev[today] || initialDayData()),
      };
      saveData(updated);
      return updated;
    });
  };

  const toggleSalah = (prayer) => {
    updateToday((d) => ({
      ...d,
      salah: { ...d.salah, [prayer]: !d.salah[prayer] },
    }));
  };

  const toggleReading = (type) => {
    updateToday((d) => ({
      ...d,
      reading: { ...d.reading, [type]: !d.reading[type] },
    }));
  };

  const addTodo = () => {
    if (!newTodo.trim()) return;
    updateToday((d) => ({
      ...d,
      todos: [...(d.todos || []), { text: newTodo.trim(), done: false, id: Date.now() }],
    }));
    setNewTodo("");
  };

  const toggleTodo = (id) => {
    updateToday((d) => ({
      ...d,
      todos: (d.todos || []).map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }));
  };

  const deleteTodo = (id) => {
    updateToday((d) => ({
      ...d,
      todos: (d.todos || []).filter((t) => t.id !== id),
    }));
  };

  const salahCount = SALAH_PRAYERS.filter((p) => todayData.salah?.[p]).length;
  const readingCount = READING_GOALS.filter((r) => todayData.reading?.[r]).length;
  const todosDone = (todayData.todos || []).filter((t) => t.done).length;
  const todosTotal = (todayData.todos || []).length;

  const weekDays = getWeekDays();
  const weekStats = weekDays.map((day) => {
    const d = allData[day] || initialDayData();
    const salah = SALAH_PRAYERS.filter((p) => d.salah?.[p]).length;
    const reading = READING_GOALS.filter((r) => d.reading?.[r]).length;
    const todos = (d.todos || []).filter((t) => t.done).length;
    const totalTodos = (d.todos || []).length;
    return { day, salah, reading, todos, totalTodos };
  });

  const dayLabel = (iso) => {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-US", { weekday: "short" });
  };

  return (
    <div style={{ fontFamily: "'Amiri', serif", minHeight: "100vh", background: "#0d1117", color: "#e8dcc8" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cinzel:wght@400;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #0d1117; } ::-webkit-scrollbar-thumb { background: #3a2e1e; border-radius: 3px; }
        body { background: #0d1117; }
        .tab-btn { background: none; border: none; cursor: pointer; font-family: 'Cinzel', serif; font-size: 0.78rem; letter-spacing: 0.12em; padding: 8px 18px; border-radius: 20px; transition: all 0.25s; color: #7a6a52; }
        .tab-btn.active { background: linear-gradient(135deg, #c9a84c, #8a6a2a); color: #fff; box-shadow: 0 2px 12px #c9a84c44; }
        .tab-btn:hover:not(.active) { color: #c9a84c; }
        .card { background: linear-gradient(135deg, #161b22 0%, #1a1f2e 100%); border: 1px solid #2a2416; border-radius: 16px; padding: 22px; box-shadow: 0 4px 24px #00000044; }
        .prayer-btn { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 10px; border: 1px solid #2a2416; background: #0d1117; cursor: pointer; transition: all 0.22s; width: 100%; text-align: left; color: #e8dcc8; font-family: 'Amiri', serif; font-size: 1rem; }
        .prayer-btn.done { background: linear-gradient(135deg, #1a2a1a, #1e3a1e); border-color: #2d5a2d; }
        .prayer-btn:hover { border-color: #c9a84c66; transform: translateX(3px); }
        .check { width: 22px; height: 22px; border-radius: 50%; border: 2px solid #3a3020; display: flex; align-items: center; justify-content: center; font-size: 12px; flex-shrink: 0; transition: all 0.22s; }
        .check.done { background: #3a7a3a; border-color: #3a7a3a; }
        .read-btn { padding: 10px 20px; border-radius: 8px; border: 1px solid #2a2416; background: #0d1117; cursor: pointer; color: #e8dcc8; font-family: 'Amiri', serif; font-size: 0.95rem; transition: all 0.22s; }
        .read-btn.done { background: linear-gradient(135deg, #1a2a2a, #1a3535); border-color: #2d5555; color: #7ae8e8; }
        .read-btn:hover { border-color: #c9a84c66; }
        .todo-input { background: #0d1117; border: 1px solid #2a2416; border-radius: 8px; color: #e8dcc8; font-family: 'Amiri', serif; font-size: 0.95rem; padding: 10px 14px; outline: none; flex: 1; transition: border-color 0.2s; }
        .todo-input:focus { border-color: #c9a84c66; }
        .add-btn { background: linear-gradient(135deg, #c9a84c, #8a6a2a); border: none; color: #fff; border-radius: 8px; padding: 10px 18px; cursor: pointer; font-family: 'Cinzel', serif; font-size: 0.8rem; letter-spacing: 0.08em; transition: opacity 0.2s; }
        .add-btn:hover { opacity: 0.85; }
        .todo-item { display: flex; align-items: center; gap: 10px; padding: 10px 0; border-bottom: 1px solid #1a1a1a; }
        .todo-check { width: 18px; height: 18px; border-radius: 4px; border: 1.5px solid #3a3020; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: all 0.2s; }
        .todo-check.done { background: #c9a84c; border-color: #c9a84c; }
        .del-btn { background: none; border: none; color: #4a3a2a; cursor: pointer; font-size: 16px; padding: 2px 6px; border-radius: 4px; transition: color 0.2s; margin-left: auto; }
        .del-btn:hover { color: #c94c4c; }
        .stat-bar { height: 6px; border-radius: 3px; background: #1a1a1a; overflow: hidden; }
        .stat-fill { height: 100%; border-radius: 3px; transition: width 0.5s ease; }
        .week-day { display: flex; flex-direction: column; align-items: center; gap: 6px; flex: 1; }
        .day-col { display: flex; flex-direction: column; gap: 3px; align-items: center; }
        .day-pip { width: 10px; height: 10px; border-radius: 2px; }
        .section-title { font-family: 'Cinzel', serif; font-size: 0.72rem; letter-spacing: 0.18em; color: #7a6a52; text-transform: uppercase; margin-bottom: 14px; }
        .streak-badge { background: linear-gradient(135deg, #2a1a0a, #3a2a10); border: 1px solid #c9a84c44; border-radius: 8px; padding: 10px 16px; display: flex; align-items: center; gap: 10px; }
      `}</style>

      {/* Header */}
      <div style={{ background: "linear-gradient(180deg, #0d1117 0%, #161b22 100%)", borderBottom: "1px solid #2a2416", padding: "20px 20px 0" }}>
        <div style={{ maxWidth: 480, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
            <div>
              <div style={{ fontFamily: "'Cinzel', serif", fontSize: "1.3rem", color: "#c9a84c", letterSpacing: "0.08em" }}>يوميات</div>
              <div style={{ fontSize: "0.72rem", color: "#5a4a32", letterSpacing: "0.2em", fontFamily: "Cinzel" }}>DAILY TRACKER</div>
            </div>
            <div style={{ textAlign: "right", fontSize: "0.78rem", color: "#5a4a32" }}>
              {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            </div>
          </div>
          <div style={{ display: "flex", gap: 4, paddingBottom: 2 }}>
            {["today", "dashboard"].map((t) => (
              <button key={t} className={`tab-btn ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
                {t === "today" ? "Today" : "Dashboard"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 480, margin: "0 auto", padding: "20px 16px 40px" }}>

        {tab === "today" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Quick Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
              {[
                { label: "Salah", val: salahCount, max: 5, color: "#c9a84c" },
                { label: "Reading", val: readingCount, max: 3, color: "#4c9ac9" },
                { label: "Tasks", val: todosDone, max: todosTotal || 1, color: "#4ac98a" },
              ].map((s) => (
                <div key={s.label} className="card" style={{ padding: "14px 14px 12px" }}>
                  <div style={{ fontSize: "1.5rem", fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.val}<span style={{ fontSize: "0.9rem", color: "#3a3020" }}>/{s.max}</span></div>
                  <div style={{ fontSize: "0.7rem", color: "#5a4a32", fontFamily: "Cinzel", letterSpacing: "0.1em", marginTop: 4, marginBottom: 8 }}>{s.label.toUpperCase()}</div>
                  <div className="stat-bar"><div className="stat-fill" style={{ width: `${(s.val / s.max) * 100}%`, background: s.color + "88" }} /></div>
                </div>
              ))}
            </div>

            {/* Salah */}
            <div className="card">
              <div className="section-title">🕌 Salah</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {SALAH_PRAYERS.map((p) => (
                  <button key={p} className={`prayer-btn ${todayData.salah?.[p] ? "done" : ""}`} onClick={() => toggleSalah(p)}>
                    <div className={`check ${todayData.salah?.[p] ? "done" : ""}`}>{todayData.salah?.[p] ? "✓" : ""}</div>
                    <span>{p}</span>
                    {todayData.salah?.[p] && <span style={{ marginLeft: "auto", fontSize: "0.78rem", color: "#4a9a4a" }}>✓ Completed</span>}
                  </button>
                ))}
              </div>
              {salahCount === 5 && (
                <div style={{ marginTop: 12, textAlign: "center", color: "#c9a84c", fontSize: "0.85rem", fontFamily: "Cinzel", letterSpacing: "0.1em" }}>
                  ✨ All prayers completed. Alhamdulillah!
                </div>
              )}
            </div>

            {/* Reading */}
            <div className="card">
              <div className="section-title">📖 Reading</div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {READING_GOALS.map((r) => (
                  <button key={r} className={`read-btn ${todayData.reading?.[r] ? "done" : ""}`} onClick={() => toggleReading(r)}>
                    {todayData.reading?.[r] ? "✓ " : ""}{r}
                  </button>
                ))}
              </div>
            </div>

            {/* Todo List */}
            <div className="card">
              <div className="section-title">✅ To-Do List</div>
              <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                <input
                  className="todo-input"
                  placeholder="Add a task..."
                  value={newTodo}
                  onChange={(e) => setNewTodo(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addTodo()}
                />
                <button className="add-btn" onClick={addTodo}>ADD</button>
              </div>
              {(todayData.todos || []).length === 0 && (
                <div style={{ color: "#3a3020", textAlign: "center", padding: "16px 0", fontSize: "0.85rem" }}>No tasks yet. Add one above.</div>
              )}
              {(todayData.todos || []).map((todo) => (
                <div key={todo.id} className="todo-item">
                  <div className={`todo-check ${todo.done ? "done" : ""}`} onClick={() => toggleTodo(todo.id)}>
                    {todo.done && <span style={{ color: "#0d1117", fontSize: 11 }}>✓</span>}
                  </div>
                  <span style={{ flex: 1, textDecoration: todo.done ? "line-through" : "none", color: todo.done ? "#3a3020" : "#e8dcc8", fontSize: "0.95rem" }}>{todo.text}</span>
                  <button className="del-btn" onClick={() => deleteTodo(todo.id)}>✕</button>
                </div>
              ))}
              {todosTotal > 0 && (
                <div style={{ marginTop: 10, fontSize: "0.75rem", color: "#5a4a32", fontFamily: "Cinzel", letterSpacing: "0.08em" }}>
                  {todosDone}/{todosTotal} TASKS DONE
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "dashboard" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Weekly Overview */}
            <div className="card">
              <div className="section-title">📊 7-Day Overview</div>
              <div style={{ display: "flex", gap: 6 }}>
                {weekStats.map((ws, i) => (
                  <div key={ws.day} className="week-day">
                    <div className="day-col">
                      {/* Salah bar */}
                      <div title={`Salah: ${ws.salah}/5`} style={{ width: 28, height: Math.max(4, (ws.salah / 5) * 60), background: `rgba(201,168,76,${0.3 + (ws.salah / 5) * 0.7})`, borderRadius: 4, transition: "height 0.4s" }} />
                    </div>
                    <div style={{ fontSize: "0.65rem", color: ws.day === today ? "#c9a84c" : "#5a4a32", fontFamily: "Cinzel", letterSpacing: "0.05em" }}>{dayLabel(ws.day)}</div>
                    {ws.day === today && <div style={{ width: 4, height: 4, background: "#c9a84c", borderRadius: "50%" }} />}
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 12, display: "flex", gap: 16, fontSize: "0.7rem", color: "#5a4a32", fontFamily: "Cinzel" }}>
                <span>🟨 Salah progress</span>
              </div>
            </div>

            {/* Streaks & Stats */}
            <div className="card">
              <div className="section-title">🔥 This Week</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {[
                  { label: "Salah", color: "#c9a84c", vals: weekStats.map(w => w.salah), max: 5 },
                  { label: "Reading", color: "#4c9ac9", vals: weekStats.map(w => w.reading), max: 3 },
                ].map((s) => {
                  const avg = (s.vals.reduce((a, b) => a + b, 0) / 7).toFixed(1);
                  const best = Math.max(...s.vals);
                  return (
                    <div key={s.label}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: "0.78rem" }}>
                        <span style={{ color: s.color, fontFamily: "Cinzel", letterSpacing: "0.08em" }}>{s.label}</span>
                        <span style={{ color: "#5a4a32" }}>avg {avg} · best {best}/{s.max}</span>
                      </div>
                      <div style={{ display: "flex", gap: 4 }}>
                        {s.vals.map((v, i) => (
                          <div key={i} style={{ flex: 1, height: 8, borderRadius: 2, background: `rgba(${s.color === "#c9a84c" ? "201,168,76" : "76,154,201"},${0.15 + (v / s.max) * 0.85})` }} />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* All-time summary */}
            <div className="card">
              <div className="section-title">📅 All-Time Summary</div>
              {(() => {
                const days = Object.keys(allData);
                const totalDays = days.length;
                const totalSalah = days.reduce((acc, d) => acc + SALAH_PRAYERS.filter(p => allData[d]?.salah?.[p]).length, 0);
                const perfectDays = days.filter(d => SALAH_PRAYERS.filter(p => allData[d]?.salah?.[p]).length === 5).length;
                const totalTodos = days.reduce((acc, d) => acc + (allData[d]?.todos || []).filter(t => t.done).length, 0);
                return (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    {[
                      { label: "Days Tracked", val: totalDays, icon: "📆" },
                      { label: "Prayers Done", val: totalSalah, icon: "🕌" },
                      { label: "Perfect Salah Days", val: perfectDays, icon: "⭐" },
                      { label: "Tasks Completed", val: totalTodos, icon: "✅" },
                    ].map((s) => (
                      <div key={s.label} style={{ background: "#0d1117", borderRadius: 10, padding: "12px 14px", border: "1px solid #1a1a1a" }}>
                        <div style={{ fontSize: "1.4rem" }}>{s.icon}</div>
                        <div style={{ fontSize: "1.6rem", color: "#c9a84c", fontWeight: 700, lineHeight: 1.2 }}>{s.val}</div>
                        <div style={{ fontSize: "0.68rem", color: "#5a4a32", fontFamily: "Cinzel", letterSpacing: "0.08em", marginTop: 4 }}>{s.label.toUpperCase()}</div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

          </div>
        )}
      </div>
    </div>
  );
}





























































































































