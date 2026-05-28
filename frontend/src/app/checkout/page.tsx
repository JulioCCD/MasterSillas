"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCarrito } from "@/context/CarritoContext";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

// ── Tu llave pública de Culqi (modo prueba) ───────────────────────────────────
// Regístrate en culqi.com → Panel → Desarrollo → API Keys → Public Key
const CULQI_PUBLIC_KEY = "pk_test_TU_LLAVE_PUBLICA_AQUI";

// ── Logos SVG oficiales ───────────────────────────────────────────────────────

const LogoCulqi = () => (
  <svg width="60" height="20" viewBox="0 0 120 40" fill="none">
    <rect width="120" height="40" rx="6" fill="#0070BA"/>
    <text x="60" y="28" textAnchor="middle" fill="white"
      fontSize="18" fontWeight="800" fontFamily="Arial">Culqi</text>
  </svg>
);

const LogoVisa = () => (
  <svg width="38" height="24" viewBox="0 0 38 24" fill="none">
    <rect width="38" height="24" rx="4" fill="#1A1F71"/>
    <text x="19" y="17" textAnchor="middle" fill="white"
      fontSize="11" fontWeight="900" fontFamily="Arial" letterSpacing="0.5">VISA</text>
  </svg>
);

const LogoMastercard = () => (
  <svg width="38" height="24" viewBox="0 0 38 24">
    <rect width="38" height="24" rx="4" fill="#252525"/>
    <circle cx="14" cy="12" r="8" fill="#EB001B"/>
    <circle cx="24" cy="12" r="8" fill="#F79E1B"/>
    <path d="M19 5.8a8 8 0 0 1 0 12.4A8 8 0 0 1 19 5.8z" fill="#FF5F00"/>
  </svg>
);

const LogoYape = () => (
  <svg width="28" height="28" viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="50" fill="#6D1FD5"/>
    <text x="50" y="65" textAnchor="middle" fill="white"
      fontSize="42" fontWeight="900" fontFamily="Arial">Y</text>
  </svg>
);

const LogoPlin = () => (
  <svg width="28" height="28" viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="50" fill="#00C2FF"/>
    <text x="50" y="65" textAnchor="middle" fill="white"
      fontSize="32" fontWeight="900" fontFamily="Arial">Plin</text>
  </svg>
);

const LogoBCP = () => (
  <svg width="36" height="20" viewBox="0 0 80 30">
    <rect width="80" height="30" rx="4" fill="#003087"/>
    <text x="40" y="22" textAnchor="middle" fill="white"
      fontSize="14" fontWeight="800" fontFamily="Arial">BCP</text>
  </svg>
);

const LogoInterbank = () => (
  <svg width="36" height="20" viewBox="0 0 80 30">
    <rect width="80" height="30" rx="4" fill="#00923F"/>
    <text x="40" y="22" textAnchor="middle" fill="white"
      fontSize="11" fontWeight="800" fontFamily="Arial">Interbank</text>
  </svg>
);

const LogoBBVA = () => (
  <svg width="36" height="20" viewBox="0 0 80 30">
    <rect width="80" height="30" rx="4" fill="#004481"/>
    <text x="40" y="22" textAnchor="middle" fill="white"
      fontSize="14" fontWeight="800" fontFamily="Arial">BBVA</text>
  </svg>
);

const LogoScotia = () => (
  <svg width="36" height="20" viewBox="0 0 80 30">
    <rect width="80" height="30" rx="4" fill="#EC111A"/>
    <text x="40" y="22" textAnchor="middle" fill="white"
      fontSize="10" fontWeight="800" fontFamily="Arial">Scotiabank</text>
  </svg>
);

// ─────────────────────────────────────────────────────────────────────────────
type MetodoPago = "tarjeta" | "yape" | "plin" | "transferencia";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total, totalItems, vaciar } = useCarrito();

  const [paso,       setPaso]       = useState<1|2|3>(1);
  const [metodo,     setMetodo]     = useState<MetodoPago>("tarjeta");
  const [procesando, setProcesando] = useState(false);
  const [error,      setError]      = useState("");

  const [form, setForm] = useState({
    nombre: "", email: "", telefono: "",
    direccion: "", distrito: "", notas: "",
  });

  const [tarjeta, setTarjeta] = useState({
    numero: "", nombre: "", expiry: "", cvv: "",
  });

  useEffect(() => {
    if (items.length === 0) router.push("/carrito");
  }, [items]);

  const setF = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));
  const setT = (k: string, v: string) => setTarjeta(p => ({ ...p, [k]: v }));

  const formatNumero = (v: string) =>
    v.replace(/\D/g,"").slice(0,16).replace(/(.{4})/g,"$1 ").trim();

  const formatExpiry = (v: string) => {
    const c = v.replace(/\D/g,"").slice(0,4);
    return c.length >= 2 ? c.slice(0,2)+"/"+c.slice(2) : c;
  };

  // Detectar tipo de tarjeta
  const tipoTarjeta = (() => {
    const n = tarjeta.numero.replace(/\s/g,"");
    if (n.startsWith("4")) return "visa";
    if (n.startsWith("5") || n.startsWith("2")) return "mastercard";
    return null;
  })();

  // ── Pago con Culqi ────────────────────────────────────────────────────────
  const pagarConCulqi = () => {
    const win = window as any;
    if (!win.Culqi) {
      setError("No se pudo cargar Culqi. Recarga la página.");
      return;
    }

    win.Culqi.publicKey = CULQI_PUBLIC_KEY;
    win.Culqi.settings({
      title:    "Master Sillas",
      currency: "PEN",
      amount:   Math.round(total * 100), // en céntimos
      order:    `MS-${Date.now()}`,
    });

    win.Culqi.open();

    // Callback cuando el usuario completa el pago
    win.culqi = async () => {
      if (win.Culqi.token) {
        const token = win.Culqi.token.id;
        win.Culqi.close();
        await procesarPago(token);
      } else if (win.Culqi.order) {
        win.Culqi.close();
        await crearPedidoDB("tarjeta");
      }
    };
  };

  // ── Crear pedido con token de Culqi ───────────────────────────────────────
  const procesarPago = async (tokenId: string) => {
    setProcesando(true);
    setError("");
    try {
      // 1. Cobrar con Culqi en el backend
      const resCobro = await fetch(`${API}/pagos/culqi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token:    tokenId,
          amount:   Math.round(total * 100),
          email:    form.email,
          nombre:   form.nombre,
        }),
      });

      const cobro = await resCobro.json();
      if (!resCobro.ok) throw new Error(cobro.error || "Error al procesar pago");

      // 2. Crear pedido en BD
      await crearPedidoDB("tarjeta", cobro.id);

    } catch (e: any) {
      setError(e.message);
      setProcesando(false);
    }
  };

  // ── Crear pedido en BD ────────────────────────────────────────────────────
  const crearPedidoDB = async (metodoPago: string, referencia?: string) => {
    try {
      const res = await fetch(`${API}/pedidos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items, total,
          metodo_pago: metodoPago,
          referencia,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      vaciar();
      router.push(`/pago-exitoso?pedido=${data.pedido.id}&metodo=${metodoPago}`);

    } catch (e: any) {
      setError(e.message);
      setProcesando(false);
    }
  };

  // ── Confirmar pedido según método ─────────────────────────────────────────
  const confirmarPedido = async () => {
    if (metodo === "tarjeta") {
      pagarConCulqi();
    } else {
      setProcesando(true);
      await crearPedidoDB(metodo);
    }
  };

  if (items.length === 0) return null;

  const METODOS: { id: MetodoPago; label: string; desc: string }[] = [
    { id: "tarjeta",       label: "Tarjeta de crédito/débito", desc: "Pago seguro con Culqi" },
    { id: "yape",          label: "Yape",                      desc: "Pago inmediato con QR" },
    { id: "plin",          label: "Plin",                      desc: "Pago inmediato con QR" },
    { id: "transferencia", label: "Transferencia bancaria",     desc: "BCP, Interbank, BBVA, Scotiabank" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <div style={{ maxWidth: 1060, margin: "0 auto", padding: "40px 24px" }}>

        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <Link href="/carrito" style={{ color: "var(--teal)", fontSize: 13, fontWeight: 600 }}>
            ← Volver al carrito
          </Link>
          <h1 style={{ fontWeight: 900, fontSize: 26, margin: "8px 0 4px" }}>
            Finalizar Compra
          </h1>
          <p style={{ color: "var(--text-soft)", fontSize: 13 }}>
            {totalItems} producto{totalItems !== 1 ? "s" : ""} · S/ {total.toFixed(2)}
          </p>
        </div>

        {/* Indicador de pasos */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 32 }}>
          {[["1","Datos"],["2","Pago"],["3","Confirmar"]].map(([n, label], i) => (
            <div key={n} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{
                width: 30, height: 30, borderRadius: "50%",
                background: paso >= Number(n) ? "var(--teal)" : "var(--border)",
                color: paso >= Number(n) ? "#fff" : "var(--text-soft)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 800, fontSize: 13, flexShrink: 0,
              }}>{n}</div>
              <span style={{
                fontSize: 13,
                fontWeight: paso === Number(n) ? 800 : 500,
                color: paso === Number(n) ? "var(--teal)" : "var(--text-soft)",
              }}>{label}</span>
              {i < 2 && (
                <div style={{
                  width: 40, height: 2,
                  background: paso > Number(n) ? "var(--teal)" : "var(--border)",
                }} />
              )}
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 24, alignItems: "start" }}>

          {/* ── Panel principal ── */}
          <div>

            {/* PASO 1 — Datos */}
            {paso === 1 && (
              <div style={{
                background: "#fff", borderRadius: 12,
                border: "1px solid var(--border)", padding: "28px",
              }}>
                <h2 style={{ fontWeight: 800, fontSize: 17, marginBottom: 24 }}>
                  📋 Datos de envío
                </h2>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <Campo label="Nombre completo *">
                    <input value={form.nombre} onChange={e => setF("nombre", e.target.value)}
                      placeholder="Juan Pérez" style={IS} />
                  </Campo>
                  <Campo label="Email *">
                    <input type="email" value={form.email} onChange={e => setF("email", e.target.value)}
                      placeholder="correo@ejemplo.com" style={IS} />
                  </Campo>
                  <Campo label="Teléfono">
                    <input value={form.telefono} onChange={e => setF("telefono", e.target.value)}
                      placeholder="999 999 999" style={IS} />
                  </Campo>
                  <Campo label="Distrito">
                    <input value={form.distrito} onChange={e => setF("distrito", e.target.value)}
                      placeholder="Miraflores" style={IS} />
                  </Campo>
                </div>
                <div style={{ marginTop: 16 }}>
                  <Campo label="Dirección completa">
                    <input value={form.direccion} onChange={e => setF("direccion", e.target.value)}
                      placeholder="Av. Principal 123, Piso 2" style={IS} />
                  </Campo>
                </div>
                <div style={{ marginTop: 16 }}>
                  <Campo label="Notas (opcional)">
                    <textarea value={form.notas} onChange={e => setF("notas", e.target.value)}
                      placeholder="Instrucciones especiales..."
                      rows={2} style={{ ...IS, resize: "vertical" }} />
                  </Campo>
                </div>
                {error && <AlertError msg={error} />}
                <button onClick={() => {
                  if (!form.nombre || !form.email) { setError("Nombre y email son obligatorios"); return; }
                  setError(""); setPaso(2);
                }} style={BtnPrimary}>
                  Continuar al pago →
                </button>
              </div>
            )}

            {/* PASO 2 — Pago */}
            {paso === 2 && (
              <div style={{
                background: "#fff", borderRadius: 12,
                border: "1px solid var(--border)", padding: "28px",
              }}>
                <h2 style={{ fontWeight: 800, fontSize: 17, marginBottom: 24 }}>
                  💳 Método de pago
                </h2>

                {/* Selector de método */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 24 }}>
                  {METODOS.map(m => (
                    <div key={m.id} onClick={() => setMetodo(m.id)} style={{
                      padding: "14px 16px", borderRadius: 10, cursor: "pointer",
                      border: metodo === m.id
                        ? "2px solid var(--teal)"
                        : "1.5px solid var(--border)",
                      background: metodo === m.id ? "var(--teal-bg)" : "#fff",
                      transition: "all .2s",
                      display: "flex", alignItems: "center", gap: 12,
                      position: "relative",
                    }}>
                      {/* Logo según método */}
                      <div style={{ flexShrink: 0 }}>
                        {m.id === "tarjeta" && (
                          <div style={{ display: "flex", gap: 4 }}>
                            <LogoVisa /><LogoMastercard />
                          </div>
                        )}
                        {m.id === "yape"    && <LogoYape />}
                        {m.id === "plin"    && <LogoPlin />}
                        {m.id === "transferencia" && (
                          <div style={{ display: "flex", gap: 3 }}>
                            <LogoBCP /><LogoInterbank />
                          </div>
                        )}
                      </div>
                      <div>
                        <div style={{
                          fontWeight: 700, fontSize: 12.5,
                          color: metodo === m.id ? "var(--teal)" : "var(--text-dark)",
                        }}>{m.label}</div>
                        <div style={{ fontSize: 11, color: "var(--text-soft)" }}>{m.desc}</div>
                      </div>
                      {metodo === m.id && (
                        <div style={{
                          position: "absolute", top: 8, right: 8,
                          width: 18, height: 18, borderRadius: "50%",
                          background: "var(--teal)", color: "#fff",
                          fontSize: 10, display: "flex",
                          alignItems: "center", justifyContent: "center",
                        }}>✓</div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Detalle según método */}

                {/* TARJETA — Culqi */}
                {metodo === "tarjeta" && (
                  <div style={{
                    background: "linear-gradient(135deg,#1a56db 0%,#1e3a8a 100%)",
                    borderRadius: 14, padding: "22px 20px", marginBottom: 16,
                  }}>
                    {/* Logos arriba */}
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 18 }}>
                      <div style={{ display: "flex", gap: 8 }}>
                        <LogoVisa />
                        <LogoMastercard />
                      </div>
                      <LogoCulqi />
                    </div>

                    {/* Número */}
                    <div style={{ marginBottom: 14 }}>
                      <input
                        value={tarjeta.numero}
                        onChange={e => setT("numero", formatNumero(e.target.value))}
                        placeholder="0000  0000  0000  0000"
                        maxLength={19}
                        style={{
                          ...IS, letterSpacing: 4, fontSize: 17,
                          textAlign: "center", fontWeight: 700,
                          background: "rgba(255,255,255,0.12)",
                          border: "1px solid rgba(255,255,255,0.25)",
                          color: "#fff",
                        }}
                      />
                    </div>

                    {/* Expiración + CVV */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                      <input
                        value={tarjeta.expiry}
                        onChange={e => setT("expiry", formatExpiry(e.target.value))}
                        placeholder="MM/AA"
                        maxLength={5}
                        style={{
                          ...IS, textAlign: "center", letterSpacing: 2,
                          background: "rgba(255,255,255,0.12)",
                          border: "1px solid rgba(255,255,255,0.25)",
                          color: "#fff",
                        }}
                      />
                      <input
                        value={tarjeta.cvv}
                        onChange={e => setT("cvv", e.target.value.replace(/\D/g,"").slice(0,4))}
                        placeholder="CVV"
                        type="password"
                        maxLength={4}
                        style={{
                          ...IS, textAlign: "center", letterSpacing: 4,
                          background: "rgba(255,255,255,0.12)",
                          border: "1px solid rgba(255,255,255,0.25)",
                          color: "#fff",
                        }}
                      />
                    </div>

                    {/* Nombre */}
                    <input
                      value={tarjeta.nombre}
                      onChange={e => setT("nombre", e.target.value.toUpperCase())}
                      placeholder="NOMBRE EN LA TARJETA"
                      style={{
                        ...IS, letterSpacing: 1, textTransform: "uppercase",
                        background: "rgba(255,255,255,0.12)",
                        border: "1px solid rgba(255,255,255,0.25)",
                        color: "#fff",
                      }}
                    />

                    {/* Seguridad */}
                    <div style={{
                      marginTop: 12, display: "flex", alignItems: "center",
                      gap: 6, fontSize: 10, color: "rgba(255,255,255,0.65)",
                    }}>
                      🔒 Pago 100% seguro con encriptación SSL · Procesado por Culqi
                    </div>
                  </div>
                )}

                {/* YAPE */}
                {metodo === "yape" && (
                  <div style={{
                    background: "linear-gradient(135deg,#6D1FD5,#5b17b3)",
                    borderRadius: 14, padding: "24px",
                    textAlign: "center", color: "#fff", marginBottom: 16,
                  }}>
                    <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
                      <LogoYape />
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}>
                      Escanea con tu app Yape
                    </div>
                    {/* QR placeholder */}
                    <div style={{
                      width: 160, height: 160, background: "#fff",
                      margin: "0 auto 16px", borderRadius: 12, padding: 12,
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      <div style={{ fontSize: 11, color: "#6D1FD5", fontWeight: 700, textAlign: "center" }}>
                        📱 Sube aquí<br/>tu QR de Yape<br/>(imagen PNG)
                      </div>
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 900, marginBottom: 4 }}>
                      S/ {total.toFixed(2)}
                    </div>
                    <div style={{ fontSize: 13, opacity: 0.85 }}>
                      Yapea al: <strong>+51 999 999 999</strong>
                    </div>
                    <div style={{ fontSize: 11, opacity: 0.7, marginTop: 8 }}>
                      Envía el comprobante por email o al confirmar el pedido
                    </div>
                  </div>
                )}

                {/* PLIN */}
                {metodo === "plin" && (
                  <div style={{
                    background: "linear-gradient(135deg,#00AEEF,#0077B6)",
                    borderRadius: 14, padding: "24px",
                    textAlign: "center", color: "#fff", marginBottom: 16,
                  }}>
                    <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
                      <LogoPlin />
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}>
                      Escanea con tu app Plin
                    </div>
                    <div style={{
                      width: 160, height: 160, background: "#fff",
                      margin: "0 auto 16px", borderRadius: 12, padding: 12,
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      <div style={{ fontSize: 11, color: "#0077B6", fontWeight: 700, textAlign: "center" }}>
                        📱 Sube aquí<br/>tu QR de Plin<br/>(imagen PNG)
                      </div>
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 900, marginBottom: 4 }}>
                      S/ {total.toFixed(2)}
                    </div>
                    <div style={{ fontSize: 13, opacity: 0.85 }}>
                      Plin al: <strong>+51 999 999 999</strong>
                    </div>
                  </div>
                )}

                {/* TRANSFERENCIA */}
                {metodo === "transferencia" && (
                  <div style={{
                    border: "1.5px solid var(--teal-pale)",
                    background: "var(--teal-bg)", borderRadius: 12,
                    padding: "20px", marginBottom: 16,
                  }}>
                    <div style={{ fontWeight: 800, fontSize: 14, color: "var(--teal)", marginBottom: 16 }}>
                      Datos bancarios
                    </div>

                    {/* Logos de bancos */}
                    <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
                      <LogoBCP /><LogoInterbank /><LogoBBVA /><LogoScotia />
                    </div>

                    {[
                      ["Banco",     "BCP"],
                      ["Cuenta",    "191-1234567-0-12"],
                      ["CCI",       "00219100123456789012"],
                      ["Titular",   "Master Sillas S.A.C."],
                      ["RUC",       "20123456789"],
                    ].map(([k, v]) => (
                      <div key={k} style={{
                        display: "flex", justifyContent: "space-between",
                        padding: "8px 0",
                        borderBottom: "1px solid var(--teal-pale)",
                        fontSize: 13,
                      }}>
                        <span style={{ color: "var(--text-soft)", fontWeight: 600 }}>{k}</span>
                        <span style={{ fontWeight: 700, color: "var(--text-dark)", fontFamily: "monospace" }}>
                          {v}
                        </span>
                      </div>
                    ))}

                    <p style={{
                      fontSize: 11.5, color: "var(--text-soft)",
                      marginTop: 12, lineHeight: 1.6,
                    }}>
                      💡 Después de transferir, envía tu comprobante al correo
                      <strong> ventas@mastersillas.com</strong> con tu número de pedido.
                    </p>
                  </div>
                )}

                {error && <AlertError msg={error} />}

                <div style={{ display: "flex", gap: 12 }}>
                  <button onClick={() => setPaso(1)} style={BtnSecondary}>
                    ← Atrás
                  </button>
                  <button onClick={() => setPaso(3)} style={BtnPrimary}>
                    Revisar pedido →
                  </button>
                </div>
              </div>
            )}

            {/* PASO 3 — Confirmar */}
            {paso === 3 && (
              <div style={{
                background: "#fff", borderRadius: 12,
                border: "1px solid var(--border)", padding: "28px",
              }}>
                <h2 style={{ fontWeight: 800, fontSize: 17, marginBottom: 24 }}>
                  ✅ Confirmar pedido
                </h2>

                {/* Datos */}
                <div style={{
                  background: "var(--teal-bg)", borderRadius: 10,
                  padding: "16px", marginBottom: 16,
                  border: "1px solid var(--teal-pale)",
                }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: "var(--teal)", marginBottom: 10 }}>
                    Datos de entrega
                  </div>
                  {[
                    ["Nombre",    form.nombre],
                    ["Email",     form.email],
                    ["Teléfono",  form.telefono || "—"],
                    ["Dirección", [form.direccion, form.distrito].filter(Boolean).join(", ") || "—"],
                  ].map(([k, v]) => (
                    <div key={k} style={{
                      display: "flex", fontSize: 13, marginBottom: 4, gap: 8,
                    }}>
                      <span style={{ color: "var(--text-soft)", minWidth: 80 }}>{k}:</span>
                      <span style={{ fontWeight: 600 }}>{v}</span>
                    </div>
                  ))}
                </div>

                {/* Método seleccionado */}
                <div style={{
                  background: "#f8fafc", borderRadius: 10,
                  padding: "14px 16px", marginBottom: 20,
                  border: "1px solid var(--border)",
                  display: "flex", alignItems: "center", gap: 12,
                }}>
                  {metodo === "tarjeta" && <div style={{ display:"flex", gap:6 }}><LogoVisa /><LogoMastercard /></div>}
                  {metodo === "yape"    && <LogoYape />}
                  {metodo === "plin"    && <LogoPlin />}
                  {metodo === "transferencia" && <LogoBCP />}
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>
                      {METODOS.find(m => m.id === metodo)?.label}
                    </div>
                    {metodo === "tarjeta" && tarjeta.numero && (
                      <div style={{ fontSize: 11, color: "var(--text-soft)" }}>
                        •••• {tarjeta.numero.replace(/\s/g,"").slice(-4)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Items */}
                {items.map(item => (
                  <div key={item.id} style={{
                    display: "flex", gap: 10, padding: "10px 0",
                    borderBottom: "1px solid var(--border)",
                    alignItems: "center",
                  }}>
                    <div style={{
                      width: 48, height: 48, borderRadius: 8,
                      background: "var(--teal-bg)", overflow: "hidden", flexShrink: 0,
                    }}>
                      {item.imagen_url && (
                        <img src={item.imagen_url} alt={item.nombre}
                          style={{ width:"100%", height:"100%", objectFit:"contain" }} />
                      )}
                    </div>
                    <div style={{ flex: 1, fontSize: 13 }}>
                      <div style={{ fontWeight: 600 }}>{item.nombre}</div>
                      <div style={{ color: "var(--text-soft)", fontSize: 11 }}>×{item.cantidad}</div>
                    </div>
                    <div style={{ fontWeight: 700, color: "var(--teal)" }}>
                      S/ {(item.precio * item.cantidad).toFixed(2)}
                    </div>
                  </div>
                ))}

                {error && <AlertError msg={error} />}

                <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
                  <button onClick={() => setPaso(2)} style={BtnSecondary}>
                    ← Atrás
                  </button>
                  <button
                    onClick={confirmarPedido}
                    disabled={procesando}
                    style={{
                      ...BtnPrimary,
                      background: procesando ? "#94a3b8" : "var(--teal)",
                      cursor: procesando ? "not-allowed" : "pointer",
                      display: "flex", alignItems: "center",
                      justifyContent: "center", gap: 8,
                    }}
                  >
                    {procesando ? (
                      <>
                        <div style={{
                          width: 16, height: 16, borderRadius: "50%",
                          border: "3px solid rgba(255,255,255,0.3)",
                          borderTopColor: "#fff",
                          animation: "spin .8s linear infinite",
                        }} />
                        Procesando...
                      </>
                    ) : "🔒 Confirmar y Pagar"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Resumen lateral */}
          <div style={{
            background: "#fff", borderRadius: 12,
            border: "1.5px solid var(--border)",
            padding: "20px", position: "sticky", top: 90,
          }}>
            <h3 style={{ fontWeight: 800, fontSize: 15, marginBottom: 16 }}>
              Resumen
            </h3>
            {items.map(item => (
              <div key={item.id} style={{
                display: "flex", gap: 10, marginBottom: 12, alignItems: "center",
              }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 8,
                  background: "var(--teal-bg)", flexShrink: 0, overflow: "hidden",
                }}>
                  {item.imagen_url && (
                    <img src={item.imagen_url} alt={item.nombre}
                      style={{ width:"100%", height:"100%", objectFit:"contain" }} />
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: 12, fontWeight: 600,
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                  }}>{item.nombre}</div>
                  <div style={{ fontSize: 11, color: "var(--text-soft)" }}>×{item.cantidad}</div>
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, flexShrink: 0 }}>
                  S/ {(item.precio * item.cantidad).toFixed(2)}
                </div>
              </div>
            ))}

            <div style={{ borderTop: "1px solid var(--border)", paddingTop: 14, marginTop: 4 }}>
              <div style={{
                display: "flex", justifyContent: "space-between",
                fontWeight: 900, fontSize: 17,
              }}>
                <span>Total</span>
                <span style={{ color: "var(--teal)" }}>S/ {total.toFixed(2)}</span>
              </div>
              <div style={{ fontSize: 11, color: "var(--text-soft)", marginTop: 4 }}>
                + Envío a coordinar
              </div>
            </div>

            {/* Sellos de seguridad */}
            <div style={{
              marginTop: 16, padding: "12px",
              background: "var(--teal-bg)", borderRadius: 8,
              display: "flex", flexDirection: "column", gap: 6,
            }}>
              {["🔒 Pago 100% seguro", "🛡 Datos encriptados SSL", "✅ Powered by Culqi"].map(s => (
                <div key={s} style={{ fontSize: 11, color: "var(--text-soft)", fontWeight: 600 }}>
                  {s}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function Campo({ label, children }: { label: string; children: any }) {
  return (
    <div>
      <label style={{
        display: "block", fontSize: 12,
        fontWeight: 700, color: "var(--text-dark)", marginBottom: 6,
      }}>{label}</label>
      {children}
    </div>
  );
}

function AlertError({ msg }: { msg: string }) {
  return (
    <div style={{
      background: "#fee2e2", border: "1px solid #fca5a5",
      borderRadius: 8, padding: "10px 14px",
      fontSize: 13, color: "#991b1b", marginBottom: 16, marginTop: 8,
    }}>{msg}</div>
  );
}

const IS: React.CSSProperties = {
  width: "100%", padding: "11px 14px",
  border: "1.5px solid var(--border)", borderRadius: 6,
  fontSize: 13, fontFamily: "Montserrat,sans-serif",
  outline: "none", boxSizing: "border-box",
  transition: "border-color .2s",
};

const BtnPrimary: React.CSSProperties = {
  flex: 1, padding: "13px", background: "var(--teal)",
  color: "#fff", border: "none", borderRadius: 8,
  fontWeight: 800, fontSize: 14, cursor: "pointer",
  fontFamily: "Montserrat,sans-serif", transition: "background .2s",
  marginTop: 20,
};

const BtnSecondary: React.CSSProperties = {
  padding: "13px 20px", border: "1.5px solid var(--border)",
  background: "#fff", borderRadius: 8, cursor: "pointer",
  fontWeight: 700, fontSize: 13, color: "var(--text-mid)",
  fontFamily: "Montserrat,sans-serif", marginTop: 20,
};