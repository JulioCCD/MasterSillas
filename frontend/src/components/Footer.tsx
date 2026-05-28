"use client";

export default function Footer() {
  return (
    <footer style={{
      background: "var(--teal)",
      padding: "48px 32px 24px",
    }}>
      <div style={{
        maxWidth: 1280, margin: "0 auto",
      }}>

        {/* 3 columnas */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px,1fr))",
          gap: 40, marginBottom: 40,
        }}>

          {/* Col 1 */}
          <div>
            <p style={{
              fontWeight: 800, fontSize: 11, letterSpacing: 2,
              color: "var(--teal-pale)", marginBottom: 16,
              textTransform: "uppercase",
            }}>CATEGORÍAS POPULARES</p>
            {["Inicio","Productos","Colecciones","Nosotros","Contacto"].map(l => (
              <div key={l} style={{ marginBottom: 8 }}>
                <a href="#" style={{
                  color: "rgba(255,255,255,0.82)", fontSize: 13,
                  transition: "color .2s",
                }}
                  onMouseEnter={e => (e.currentTarget.style.color = "#fff")}
                  onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.82)")}
                >{l}</a>
              </div>
            ))}
          </div>

          {/* Col 2 */}
          <div>
            <p style={{
              fontWeight: 800, fontSize: 11, letterSpacing: 2,
              color: "var(--teal-pale)", marginBottom: 16,
              textTransform: "uppercase",
            }}>SERVICIO AL CLIENTE</p>
            {["grupokava.com","Servicio al cliente","montalvoformen.com.pe","Compra fontas"].map(l => (
              <div key={l} style={{ marginBottom: 8 }}>
                <a href="#" style={{
                  color: "rgba(255,255,255,0.82)", fontSize: 13,
                  transition: "color .2s",
                }}
                  onMouseEnter={e => (e.currentTarget.style.color = "#fff")}
                  onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.82)")}
                >{l}</a>
              </div>
            ))}
          </div>

          {/* Col 3 — Newsletter */}
          <div>
            <p style={{
              fontWeight: 800, fontSize: 11, letterSpacing: 2,
              color: "var(--teal-pale)", marginBottom: 16,
              textTransform: "uppercase",
            }}>SUSCRÍBETE Y RECIBE OFERTAS</p>
            <div style={{ display: "flex", marginBottom: 20 }}>
              <input
                placeholder="Suscríbete ofertas"
                style={{
                  flex: 1, padding: "10px 14px",
                  borderRadius: "5px 0 0 5px",
                  border: "none", fontSize: 13,
                  fontFamily: "Montserrat, sans-serif",
                  outline: "none",
                }}
              />
              <button style={{
                background: "var(--teal-dark)",
                border: "none", color: "#fff",
                borderRadius: "0 5px 5px 0",
                padding: "10px 14px", fontSize: 16,
                cursor: "pointer",
                transition: "background .2s",
              }}
                onMouseEnter={e => (e.currentTarget.style.background = "#065f46")}
                onMouseLeave={e => (e.currentTarget.style.background = "var(--teal-dark)")}
              >→</button>
            </div>

            {/* Redes sociales */}
            <div style={{ display: "flex", gap: 12 }}>
              {["f","in","ig","▶"].map((icon, i) => (
                <button key={i} style={{
                  width: 34, height: 34, borderRadius: "50%",
                  background: "rgba(255,255,255,0.15)",
                  border: "none", color: "#fff",
                  fontSize: 12, fontWeight: 700,
                  cursor: "pointer",
                  transition: "background .2s, transform .2s",
                }}
                  onMouseEnter={e => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.background = "rgba(255,255,255,0.3)";
                    el.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={e => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.background = "rgba(255,255,255,0.15)";
                    el.style.transform = "translateY(0)";
                  }}
                >{icon}</button>
              ))}
            </div>
          </div>

        </div>

        {/* Línea divisora */}
        <div style={{
          borderTop: "1px solid rgba(255,255,255,0.2)",
          paddingTop: 20,
          display: "flex", justifyContent: "space-between",
          alignItems: "center", flexWrap: "wrap", gap: 8,
        }}>
          <span style={{ color: "rgba(255,255,255,0.65)", fontSize: 12 }}>
            © 2025 Master Sillas, ets. Inc.
          </span>
          <span style={{ color: "rgba(255,255,255,0.65)", fontSize: 12 }}>
            Master Sillas
          </span>
        </div>

      </div>
    </footer>
  );
}