"use client";
import { useState } from "react";

export default function ContactoPage() {
  const [form, setForm] = useState({
    nombre: "", email: "", subject: "", mensaje: "",
  });
  const [enviado, setEnviado] = useState(false);

  const handleSubmit = (e: React.MouseEvent) => {
    e.preventDefault();
    setEnviado(true);
    setTimeout(() => setEnviado(false), 3000);
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 32px" }}>

        <h1 style={{
          fontWeight: 900, fontSize: 32,
          color: "var(--text-dark)", marginBottom: 36, letterSpacing: 1,
        }}>CONTACTO</h1>

        <div style={{
          display: "grid", gridTemplateColumns: "1fr 1fr",
          gap: 40, alignItems: "start",
        }}>

          {/* ── Mapa + Info ── */}
          <div>
            {/* Mapa placeholder */}
            <div style={{
              height: 260, borderRadius: 12, overflow: "hidden",
              background: "#e2e8f0", marginBottom: 28,
              border: "1px solid var(--border)",
              display: "flex", alignItems: "center", justifyContent: "center",
              position: "relative",
            }}>
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3901.476!2d-77.0428!3d-12.0464!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTLCsDAyJzQ3LjAiUyA3N8KwMDInMzQuMiJX!5e0!3m2!1ses!2spe!4v1"
                width="100%" height="100%"
                style={{ border: 0 }}
                loading="lazy"
                title="Mapa Master Sillas"
              />
            </div>

            {/* Info contacto */}
            <div style={{
              background: "#fff", borderRadius: 12,
              border: "1px solid var(--border)", padding: "24px 28px",
            }}>
              <h3 style={{
                fontWeight: 800, fontSize: 16,
                color: "var(--text-dark)", marginBottom: 20,
              }}>Contacte contacto</h3>

              {[
                { icon: "📞", texto: "535.032.5100" },
                { icon: "✉️", texto: "montalvoformen.com.pe" },
                { icon: "💬", texto: "Cantera Línea: montalvoformen.com.pe" },
                { icon: "🔧", texto: "Servicio de taller línea" },
              ].map((item, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center",
                  gap: 12, marginBottom: 14,
                }}>
                  <span style={{ fontSize: 18 }}>{item.icon}</span>
                  <span style={{ fontSize: 13.5, color: "var(--text-mid)" }}>
                    {item.texto}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Formulario ── */}
          <div style={{
            background: "#fff", borderRadius: 12,
            border: "1px solid var(--border)", padding: "32px 28px",
          }}>
            {enviado && (
              <div style={{
                background: "var(--teal-bg)", border: "1.5px solid var(--teal)",
                borderRadius: 8, padding: "12px 16px", marginBottom: 20,
                color: "var(--teal)", fontWeight: 700, fontSize: 13,
                textAlign: "center",
              }}>
                ✓ Mensaje enviado correctamente
              </div>
            )}

            {[
              { key: "nombre",  placeholder: "Nombre",  type: "text" },
              { key: "email",   placeholder: "Email",   type: "email" },
              { key: "subject", placeholder: "Subject", type: "text" },
            ].map(field => (
              <input
                key={field.key}
                type={field.type}
                placeholder={field.placeholder}
                value={(form as any)[field.key]}
                onChange={e => setForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                style={{
                  width: "100%", padding: "12px 16px",
                  borderRadius: 6, border: "1.5px solid var(--border)",
                  fontSize: 13, fontFamily: "Montserrat,sans-serif",
                  marginBottom: 14, outline: "none",
                  transition: "border-color .2s",
                }}
                onFocus={e => (e.target.style.borderColor = "var(--teal)")}
                onBlur={e => (e.target.style.borderColor = "var(--border)")}
              />
            ))}

            <textarea
              placeholder="Message"
              value={form.mensaje}
              onChange={e => setForm(prev => ({ ...prev, mensaje: e.target.value }))}
              rows={5}
              style={{
                width: "100%", padding: "12px 16px",
                borderRadius: 6, border: "1.5px solid var(--border)",
                fontSize: 13, fontFamily: "Montserrat,sans-serif",
                marginBottom: 20, outline: "none", resize: "vertical",
                transition: "border-color .2s",
              }}
              onFocus={e => (e.target.style.borderColor = "var(--teal)")}
              onBlur={e => (e.target.style.borderColor = "var(--border)")}
            />

            <button
              onClick={handleSubmit}
              style={{
                width: "100%", padding: "14px",
                background: "var(--teal)", color: "#fff",
                border: "none", borderRadius: 6,
                fontWeight: 800, fontSize: 13,
                letterSpacing: 2, textTransform: "uppercase",
                cursor: "pointer",
                transition: "background .2s, transform .15s",
                boxShadow: "0 4px 16px rgba(13,148,136,0.3)",
              }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLElement;
                el.style.background = "var(--teal-dark)";
                el.style.transform = "translateY(-1px)";
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLElement;
                el.style.background = "var(--teal)";
                el.style.transform = "translateY(0)";
              }}
            >CONTACTO</button>

            {/* WhatsApp */}
            <a href="https://wa.me/51535032510" target="_blank" style={{
              display: "flex", alignItems: "center", justifyContent: "center",
              gap: 10, marginTop: 14,
              background: "#25d366", color: "#fff",
              fontWeight: 800, fontSize: 13,
              padding: "12px", borderRadius: 6,
              textDecoration: "none",
              transition: "background .2s",
            }}
              onMouseEnter={e => (e.currentTarget.style.background = "#128c7e")}
              onMouseLeave={e => (e.currentTarget.style.background = "#25d366")}
            >
              <span style={{ fontSize: 20 }}>📱</span> WhatsApp
            </a>

            {/* Solicitud mantenimiento */}
            <div style={{
              marginTop: 24, padding: "16px",
              background: "var(--teal-bg)",
              borderRadius: 8, border: "1px solid var(--teal-pale)",
            }}>
              <p style={{
                fontWeight: 700, fontSize: 13,
                color: "var(--teal)", marginBottom: 10,
              }}>Solicitud de Mantenimiento a Kava.</p>
              <div style={{ display: "flex" }}>
                <input placeholder="Solicitud de mantenimiento" style={{
                  flex: 1, padding: "9px 12px",
                  borderRadius: "5px 0 0 5px",
                  border: "1px solid var(--teal-pale)",
                  fontSize: 12, fontFamily: "Montserrat,sans-serif",
                  outline: "none",
                }} />
                <button style={{
                  background: "var(--teal)", border: "none",
                  borderRadius: "0 5px 5px 0", padding: "9px 12px",
                  color: "#fff", cursor: "pointer", fontSize: 14,
                }}>→</button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}