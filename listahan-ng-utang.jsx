import { useState, useEffect } from "react";

const initialData = [];

const formatPeso = (amount) =>
  `₱${Number(amount).toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;

const generateId = () => Math.random().toString(36).substr(2, 9);

export default function ListahanNgUtang() {
  const [utangs, setUtangs] = useState(initialData);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("lahat");

  const [form, setForm] = useState({
    pangalan: "",
    items: [{ id: generateId(), produkto: "", presyo: "", qty: 1 }],
    bayad: "",
    petsa: new Date().toISOString().split("T")[0],
    nota: "",
  });

  const totalForm = form.items.reduce(
    (sum, i) => sum + (parseFloat(i.presyo) || 0) * (parseInt(i.qty) || 1),
    0
  );
  const bayadForm = parseFloat(form.bayad) || 0;
  const natitiraForm = totalForm - bayadForm;

  const resetForm = () => {
    setForm({
      pangalan: "",
      items: [{ id: generateId(), produkto: "", presyo: "", qty: 1 }],
      bayad: "",
      petsa: new Date().toISOString().split("T")[0],
      nota: "",
    });
    setEditingId(null);
  };

  const openAdd = () => {
    resetForm();
    setShowModal(true);
  };

  const openEdit = (utang) => {
    setForm({
      pangalan: utang.pangalan,
      items: utang.items.map((i) => ({ ...i })),
      bayad: utang.bayad,
      petsa: utang.petsa,
      nota: utang.nota || "",
    });
    setEditingId(utang.id);
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.pangalan.trim()) return;
    const validItems = form.items.filter((i) => i.produkto.trim());
    if (validItems.length === 0) return;

    const total = validItems.reduce(
      (sum, i) => sum + (parseFloat(i.presyo) || 0) * (parseInt(i.qty) || 1),
      0
    );
    const bayad = parseFloat(form.bayad) || 0;
    const natitira = total - bayad;

    const entry = {
      id: editingId || generateId(),
      pangalan: form.pangalan.trim(),
      items: validItems,
      total,
      bayad,
      natitira,
      petsa: form.petsa,
      nota: form.nota,
      status: natitira <= 0 ? "bayad" : bayad > 0 ? "partial" : "hindi pa",
    };

    if (editingId) {
      setUtangs((prev) => prev.map((u) => (u.id === editingId ? entry : u)));
    } else {
      setUtangs((prev) => [...prev, entry]);
    }
    setShowModal(false);
    resetForm();
  };

  const handleDelete = (id) => {
    setUtangs((prev) => prev.filter((u) => u.id !== id));
    setDeleteConfirm(null);
  };

  const addItem = () => {
    setForm((f) => ({
      ...f,
      items: [...f.items, { id: generateId(), produkto: "", presyo: "", qty: 1 }],
    }));
  };

  const removeItem = (id) => {
    setForm((f) => ({
      ...f,
      items: f.items.filter((i) => i.id !== id),
    }));
  };

  const updateItem = (id, field, value) => {
    setForm((f) => ({
      ...f,
      items: f.items.map((i) => (i.id === id ? { ...i, [field]: value } : i)),
    }));
  };

  const filtered = utangs
    .filter((u) =>
      u.pangalan.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter((u) => filterStatus === "lahat" || u.status === filterStatus);

  const grandTotal = utangs.reduce((s, u) => s + u.total, 0);
  const grandBayad = utangs.reduce((s, u) => s + u.bayad, 0);
  const grandNatitira = utangs.reduce((s, u) => s + u.natitira, 0);

  const statusBadge = (status) => {
    const map = {
      "bayad": { label: "Bayad Na", color: "#16a34a", bg: "#dcfce7" },
      "partial": { label: "May Bayad", color: "#d97706", bg: "#fef3c7" },
      "hindi pa": { label: "Hindi Pa", color: "#dc2626", bg: "#fee2e2" },
    };
    const s = map[status] || map["hindi pa"];
    return (
      <span style={{
        background: s.bg, color: s.color,
        padding: "2px 10px", borderRadius: 20,
        fontSize: 11, fontWeight: 700, letterSpacing: 0.5,
        fontFamily: "'Lexend', sans-serif",
      }}>{s.label}</span>
    );
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#faf7f2",
      fontFamily: "'Lexend', sans-serif",
      color: "#1a1a2e",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Lexend:wght@300;400;500;600;700;800&family=Playfair+Display:wght@700;800&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%)",
        padding: "28px 24px 20px",
        position: "relative",
        overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: -40, right: -40,
          width: 200, height: 200,
          background: "radial-gradient(circle, rgba(234,179,8,0.15) 0%, transparent 70%)",
          borderRadius: "50%",
        }} />
        <div style={{
          position: "absolute", bottom: -60, left: -20,
          width: 160, height: 160,
          background: "radial-gradient(circle, rgba(99,102,241,0.2) 0%, transparent 70%)",
          borderRadius: "50%",
        }} />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <span style={{ fontSize: 28 }}>📒</span>
            <h1 style={{
              margin: 0, fontSize: 26, fontWeight: 800, color: "#fff",
              fontFamily: "'Playfair Display', serif",
              letterSpacing: -0.5,
            }}>Listahan ng Utang</h1>
          </div>
          <p style={{ margin: "0 0 20px 38px", color: "rgba(255,255,255,0.5)", fontSize: 13, fontWeight: 300 }}>
            Talaan ng mga dapat bayaran
          </p>

          {/* Summary Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
            {[
              { label: "Kabuuang Utang", value: grandTotal, color: "#6366f1", icon: "💰" },
              { label: "Naibayad Na", value: grandBayad, color: "#22c55e", icon: "✅" },
              { label: "Natitirang Bayad", value: grandNatitira, color: "#f59e0b", icon: "⏳" },
            ].map((c) => (
              <div key={c.label} style={{
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 14, padding: "12px 10px",
                backdropFilter: "blur(10px)",
              }}>
                <div style={{ fontSize: 18, marginBottom: 4 }}>{c.icon}</div>
                <div style={{
                  fontSize: 15, fontWeight: 700, color: c.color,
                  marginBottom: 2, wordBreak: "break-all",
                }}>{formatPeso(c.value)}</div>
                <div style={{ fontSize: 9, color: "rgba(255,255,255,0.45)", fontWeight: 500, textTransform: "uppercase", letterSpacing: 0.5 }}>
                  {c.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div style={{ padding: "16px 20px", display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <input
          placeholder="🔍 Hanapin ang pangalan..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            flex: 1, minWidth: 160,
            padding: "10px 14px", borderRadius: 12,
            border: "2px solid #e5e0d8",
            background: "#fff", fontSize: 13, outline: "none",
            fontFamily: "'Lexend', sans-serif",
            color: "#1a1a2e",
          }}
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          style={{
            padding: "10px 12px", borderRadius: 12,
            border: "2px solid #e5e0d8",
            background: "#fff", fontSize: 13, outline: "none",
            fontFamily: "'Lexend', sans-serif",
            color: "#1a1a2e", cursor: "pointer",
          }}
        >
          <option value="lahat">Lahat</option>
          <option value="hindi pa">Hindi Pa Bayad</option>
          <option value="partial">May Bayad</option>
          <option value="bayad">Bayad Na</option>
        </select>
        <button onClick={openAdd} style={{
          background: "linear-gradient(135deg, #1a1a2e, #0f3460)",
          color: "#fff", border: "none", borderRadius: 12,
          padding: "10px 18px", fontSize: 13, fontWeight: 700,
          cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
          fontFamily: "'Lexend', sans-serif",
          boxShadow: "0 4px 12px rgba(15,52,96,0.3)",
        }}>
          <span style={{ fontSize: 16 }}>+</span> Magdagdag
        </button>
      </div>

      {/* List */}
      <div style={{ padding: "0 20px 100px" }}>
        {filtered.length === 0 ? (
          <div style={{
            textAlign: "center", padding: "60px 20px",
            color: "#aaa",
          }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
            <div style={{ fontSize: 15, fontWeight: 500 }}>Walang nahanap na utang</div>
            <div style={{ fontSize: 12, marginTop: 4, color: "#bbb" }}>
              {utangs.length === 0 ? "Pindutin ang Magdagdag para magsimula" : "Subukan ang ibang filter"}
            </div>
          </div>
        ) : (
          filtered.map((utang, idx) => (
            <div key={utang.id} style={{
              background: "#fff",
              borderRadius: 18, marginBottom: 14,
              boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
              border: "1.5px solid #f0ebe3",
              overflow: "hidden",
              animation: `fadeIn 0.3s ease ${idx * 0.05}s both`,
            }}>
              <style>{`
                @keyframes fadeIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
              `}</style>

              {/* Card Header */}
              <div style={{
                background: utang.status === "bayad"
                  ? "linear-gradient(90deg, #f0fdf4, #dcfce7)"
                  : utang.status === "partial"
                  ? "linear-gradient(90deg, #fffbeb, #fef3c7)"
                  : "linear-gradient(90deg, #fff5f5, #fee2e2)",
                padding: "14px 16px",
                display: "flex", justifyContent: "space-between", alignItems: "center",
                borderBottom: "1px solid rgba(0,0,0,0.04)",
              }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{
                      width: 34, height: 34, borderRadius: "50%",
                      background: "linear-gradient(135deg, #1a1a2e, #0f3460)",
                      color: "#fff", display: "flex", alignItems: "center",
                      justifyContent: "center", fontWeight: 700, fontSize: 13,
                      flexShrink: 0,
                    }}>
                      {utang.pangalan.charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{utang.pangalan}</div>
                      <div style={{ fontSize: 11, color: "#999", marginTop: 1 }}>📅 {utang.petsa}</div>
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                  {statusBadge(utang.status)}
                  <div style={{ fontSize: 17, fontWeight: 800, color: utang.natitira > 0 ? "#dc2626" : "#16a34a" }}>
                    {formatPeso(utang.natitira > 0 ? utang.natitira : utang.total)}
                  </div>
                </div>
              </div>

              {/* Items */}
              <div style={{ padding: "12px 16px" }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: "#999", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 8 }}>
                  Mga Produkto
                </div>
                {utang.items.map((item) => (
                  <div key={item.id} style={{
                    display: "flex", justifyContent: "space-between",
                    padding: "5px 0", borderBottom: "1px dashed #f0ebe3",
                    fontSize: 13,
                  }}>
                    <span style={{ color: "#555" }}>
                      {item.produkto} {parseInt(item.qty) > 1 && <span style={{ color: "#999" }}>×{item.qty}</span>}
                    </span>
                    <span style={{ fontWeight: 600, color: "#1a1a2e" }}>
                      {formatPeso((parseFloat(item.presyo) || 0) * (parseInt(item.qty) || 1))}
                    </span>
                  </div>
                ))}

                {/* Totals */}
                <div style={{ marginTop: 10, background: "#faf7f2", borderRadius: 10, padding: "10px 12px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4, color: "#666" }}>
                    <span>Kabuuan</span>
                    <span style={{ fontWeight: 600 }}>{formatPeso(utang.total)}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4, color: "#22c55e" }}>
                    <span>Naibayad</span>
                    <span style={{ fontWeight: 600 }}>− {formatPeso(utang.bayad)}</span>
                  </div>
                  <div style={{
                    display: "flex", justifyContent: "space-between",
                    fontSize: 14, fontWeight: 800,
                    borderTop: "1px solid #e5e0d8", paddingTop: 6, marginTop: 4,
                    color: utang.natitira > 0 ? "#dc2626" : "#16a34a",
                  }}>
                    <span>Natitirang Utang</span>
                    <span>{formatPeso(utang.natitira > 0 ? utang.natitira : 0)}</span>
                  </div>
                </div>

                {utang.nota && (
                  <div style={{
                    marginTop: 8, fontSize: 12, color: "#888",
                    fontStyle: "italic", display: "flex", gap: 4,
                  }}>
                    <span>📝</span> {utang.nota}
                  </div>
                )}

                {/* Actions */}
                <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                  <button onClick={() => openEdit(utang)} style={{
                    flex: 1, padding: "9px", borderRadius: 10,
                    border: "1.5px solid #1a1a2e", background: "#fff",
                    color: "#1a1a2e", fontSize: 12, fontWeight: 700,
                    cursor: "pointer", fontFamily: "'Lexend', sans-serif",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 4,
                  }}>
                    ✏️ I-Edit
                  </button>
                  <button onClick={() => setDeleteConfirm(utang.id)} style={{
                    flex: 1, padding: "9px", borderRadius: 10,
                    border: "1.5px solid #fee2e2", background: "#fff5f5",
                    color: "#dc2626", fontSize: 12, fontWeight: 700,
                    cursor: "pointer", fontFamily: "'Lexend', sans-serif",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 4,
                  }}>
                    🗑️ Burahin
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 100,
          background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)",
          display: "flex", alignItems: "flex-end",
        }}>
          <div style={{
            background: "#fff", width: "100%", maxWidth: 600,
            margin: "0 auto", borderRadius: "24px 24px 0 0",
            maxHeight: "92vh", overflowY: "auto",
            padding: "24px 20px 32px",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{
                margin: 0, fontSize: 20, fontWeight: 800,
                fontFamily: "'Playfair Display', serif",
              }}>
                {editingId ? "✏️ I-Edit ang Utang" : "➕ Bagong Utang"}
              </h2>
              <button onClick={() => { setShowModal(false); resetForm(); }} style={{
                border: "none", background: "#f0ebe3",
                borderRadius: "50%", width: 32, height: 32,
                cursor: "pointer", fontSize: 16, display: "flex",
                alignItems: "center", justifyContent: "center",
              }}>×</button>
            </div>

            {/* Pangalan */}
            <label style={labelStyle}>Pangalan ng Nagkakautang</label>
            <input
              placeholder="hal. Juan Dela Cruz"
              value={form.pangalan}
              onChange={(e) => setForm((f) => ({ ...f, pangalan: e.target.value }))}
              style={inputStyle}
            />

            {/* Petsa */}
            <label style={labelStyle}>Petsa</label>
            <input
              type="date"
              value={form.petsa}
              onChange={(e) => setForm((f) => ({ ...f, petsa: e.target.value }))}
              style={inputStyle}
            />

            {/* Items */}
            <label style={labelStyle}>Mga Produkto / Serbisyo</label>
            {form.items.map((item, idx) => (
              <div key={item.id} style={{
                background: "#faf7f2", borderRadius: 12,
                padding: "12px", marginBottom: 8,
                border: "1.5px solid #f0ebe3",
              }}>
                <div style={{ display: "flex", gap: 6, marginBottom: 6, alignItems: "center" }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "#999" }}>#{idx + 1}</span>
                  {form.items.length > 1 && (
                    <button onClick={() => removeItem(item.id)} style={{
                      marginLeft: "auto", border: "none", background: "#fee2e2",
                      color: "#dc2626", borderRadius: 6, padding: "2px 8px",
                      fontSize: 11, cursor: "pointer", fontFamily: "'Lexend', sans-serif",
                      fontWeight: 700,
                    }}>Alisin</button>
                  )}
                </div>
                <input
                  placeholder="Produkto o serbisyo..."
                  value={item.produkto}
                  onChange={(e) => updateItem(item.id, "produkto", e.target.value)}
                  style={{ ...inputStyle, marginBottom: 6 }}
                />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                  <div>
                    <label style={{ ...labelStyle, fontSize: 11 }}>Presyo (₱)</label>
                    <input
                      type="number" placeholder="0.00" min="0" step="0.01"
                      value={item.presyo}
                      onChange={(e) => updateItem(item.id, "presyo", e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={{ ...labelStyle, fontSize: 11 }}>Dami</label>
                    <input
                      type="number" placeholder="1" min="1"
                      value={item.qty}
                      onChange={(e) => updateItem(item.id, "qty", e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                </div>
                <div style={{ textAlign: "right", fontSize: 13, fontWeight: 700, color: "#1a1a2e", marginTop: 4 }}>
                  Subtotal: {formatPeso((parseFloat(item.presyo) || 0) * (parseInt(item.qty) || 1))}
                </div>
              </div>
            ))}

            <button onClick={addItem} style={{
              width: "100%", padding: "10px", borderRadius: 12,
              border: "2px dashed #d1c9bc", background: "transparent",
              color: "#888", fontSize: 13, fontWeight: 600,
              cursor: "pointer", marginBottom: 16,
              fontFamily: "'Lexend', sans-serif",
            }}>
              + Magdagdag ng Item
            </button>

            {/* Bayad */}
            <label style={labelStyle}>Naibayad Na (₱)</label>
            <input
              type="number" placeholder="0.00" min="0" step="0.01"
              value={form.bayad}
              onChange={(e) => setForm((f) => ({ ...f, bayad: e.target.value }))}
              style={inputStyle}
            />

            {/* Summary */}
            <div style={{
              background: "linear-gradient(135deg, #1a1a2e, #0f3460)",
              borderRadius: 14, padding: "14px 16px", marginBottom: 16, color: "#fff",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6, opacity: 0.7 }}>
                <span>Kabuuan</span><span>{formatPeso(totalForm)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6, color: "#86efac" }}>
                <span>Naibayad</span><span>− {formatPeso(bayadForm)}</span>
              </div>
              <div style={{
                display: "flex", justifyContent: "space-between",
                fontSize: 16, fontWeight: 800,
                borderTop: "1px solid rgba(255,255,255,0.15)", paddingTop: 8, marginTop: 4,
                color: natitiraForm > 0 ? "#fca5a5" : "#86efac",
              }}>
                <span>Natitirang Utang</span>
                <span>{formatPeso(Math.max(0, natitiraForm))}</span>
              </div>
            </div>

            {/* Nota */}
            <label style={labelStyle}>Nota (opsyonal)</label>
            <textarea
              placeholder="Anumang dagdag na tala..."
              value={form.nota}
              onChange={(e) => setForm((f) => ({ ...f, nota: e.target.value }))}
              rows={2}
              style={{ ...inputStyle, resize: "vertical" }}
            />

            <button
              onClick={handleSave}
              disabled={!form.pangalan.trim() || form.items.every((i) => !i.produkto.trim())}
              style={{
                width: "100%", padding: "14px",
                borderRadius: 14, border: "none",
                background: form.pangalan.trim() && form.items.some((i) => i.produkto.trim())
                  ? "linear-gradient(135deg, #1a1a2e, #0f3460)"
                  : "#ddd",
                color: "#fff", fontSize: 15, fontWeight: 800,
                cursor: form.pangalan.trim() ? "pointer" : "not-allowed",
                fontFamily: "'Lexend', sans-serif",
                boxShadow: "0 4px 16px rgba(15,52,96,0.3)",
                transition: "all 0.2s",
              }}
            >
              {editingId ? "💾 I-Save ang Pagbabago" : "✅ I-Save ang Utang"}
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 200,
          background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)",
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: "0 24px",
        }}>
          <div style={{
            background: "#fff", borderRadius: 20,
            padding: "28px 24px", maxWidth: 340, width: "100%",
            textAlign: "center",
            boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
          }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>⚠️</div>
            <h3 style={{ margin: "0 0 8px", fontFamily: "'Playfair Display', serif", fontSize: 20 }}>
              Sigurado ka ba?
            </h3>
            <p style={{ color: "#666", fontSize: 13, margin: "0 0 20px" }}>
              Mabubura na ang utang na ito at hindi na maibabalik.
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setDeleteConfirm(null)} style={{
                flex: 1, padding: "11px", borderRadius: 12,
                border: "1.5px solid #e5e0d8", background: "#fff",
                fontSize: 13, fontWeight: 700, cursor: "pointer",
                fontFamily: "'Lexend', sans-serif",
              }}>
                Huwag
              </button>
              <button onClick={() => handleDelete(deleteConfirm)} style={{
                flex: 1, padding: "11px", borderRadius: 12,
                border: "none", background: "linear-gradient(135deg, #dc2626, #b91c1c)",
                color: "#fff", fontSize: 13, fontWeight: 700,
                cursor: "pointer", fontFamily: "'Lexend', sans-serif",
              }}>
                🗑️ Burahin
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const labelStyle = {
  display: "block", fontSize: 12, fontWeight: 600,
  color: "#666", marginBottom: 6, marginTop: 12,
  textTransform: "uppercase", letterSpacing: 0.5,
};

const inputStyle = {
  width: "100%", padding: "11px 13px",
  borderRadius: 12, border: "2px solid #e5e0d8",
  background: "#fff", fontSize: 13, outline: "none",
  fontFamily: "'Lexend', sans-serif",
  color: "#1a1a2e", boxSizing: "border-box",
  marginBottom: 0,
};
