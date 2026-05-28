"use client";

export default function NosotrosPage() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 32px" }}>

        <h1 style={{
          fontWeight: 900, fontSize: 32,
          color: "var(--text-dark)", marginBottom: 40, letterSpacing: 1,
        }}>NOSOTROS</h1>

        {/* Historia + Foto */}
        <div style={{
          display: "grid", gridTemplateColumns: "1fr 1fr",
          gap: 48, marginBottom: 60, alignItems: "start",
        }}>
          <div>
            <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 16, color: "var(--text-dark)" }}>
              Nuestra Historia
            </h2>
            <p style={{ fontSize: 14, color: "var(--text-soft)", lineHeight: 1.8, marginBottom: 16 }}>
              Master Sillas nació con la misión de ofrecer soluciones de asiento de alta calidad para cada espacio. Desde nuestros inicios, hemos trabajado con los mejores fabricantes para traer a nuestros clientes productos que combinan ergonomía, diseño y durabilidad.
            </p>
            <p style={{ fontSize: 14, color: "var(--text-soft)", lineHeight: 1.8 }}>
              Con más de 10 años en el mercado peruano, nos hemos convertido en referentes del sector, atendiendo tanto a empresas como a hogares que buscan el mejor confort en cada asiento.
            </p>
          </div>
          <div style={{ borderRadius: 12, overflow: "hidden", height: 280 }}>
            <img
              src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=600&q=80"
              alt="Nuestro equipo"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
        </div>

        {/* Video + Misión */}
        <div style={{
          display: "grid", gridTemplateColumns: "1fr 1fr",
          gap: 48, marginBottom: 60, alignItems: "start",
        }}>
          {/* Video placeholder */}
          <div style={{
            borderRadius: 12, overflow: "hidden", height: 260,
            background: "#0f172a", position: "relative",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer",
          }}>
            <img
              src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&q=80"
              alt="Video"
              style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.6 }}
            />
            <div style={{
              position: "absolute",
              width: 64, height: 64, borderRadius: "50%",
              background: "var(--teal)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 24, color: "#fff",
              boxShadow: "0 4px 20px rgba(13,148,136,0.5)",
            }}>▶</div>
            <div style={{
              position: "absolute", bottom: 12, left: 12,
              color: "#fff", fontSize: 12, fontWeight: 600,
            }}>Conoce Master Sillas — 0:45</div>
          </div>

          <div>
            <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 16, color: "var(--text-dark)" }}>
              Nuestra Misión
            </h2>
            <p style={{ fontSize: 14, color: "var(--text-soft)", lineHeight: 1.8, marginBottom: 20 }}>
              Brindar soluciones de asiento que transformen espacios, mejoren la postura y eleven la calidad de vida de las personas, con productos accesibles y de alta durabilidad.
            </p>
            <h3 style={{ fontWeight: 800, fontSize: 16, marginBottom: 12, color: "var(--text-dark)" }}>
              Nuestros Valores
            </h3>
            {[
              "Calidad comprobada en cada producto",
              "Servicio al cliente excepcional",
              "Innovación en diseño y ergonomía",
              "Compromiso con el medio ambiente",
            ].map((v, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center",
                gap: 10, marginBottom: 8,
              }}>
                <div style={{
                  width: 8, height: 8, borderRadius: "50%",
                  background: "var(--teal)", flexShrink: 0,
                }} />
                <span style={{ fontSize: 13.5, color: "var(--text-soft)" }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Equipo */}
        <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 24, color: "var(--text-dark)" }}>
          Nuestro Equipo
        </h2>
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
          gap: 24,
        }}>
          {[
            { nombre: "Valver Gutierrez", cargo: "Director General",    img: "https://images.unsplash.com/photo-1556157382-97eda2d62296?w=200&q=80" },
            { nombre: "Karen Sandoval", cargo: "Jefa de Ventas",      img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&q=80" },
            { nombre: "Juan Castro", cargo: "Diseñador de Producto", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80" },
          ].map((p, i) => (
            <div key={i} style={{
              background: "#fff", borderRadius: 12,
              border: "1px solid var(--border)",
              padding: "24px 20px", textAlign: "center",
              transition: "transform .2s, box-shadow .2s",
            }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLElement;
                el.style.transform = "translateY(-4px)";
                el.style.boxShadow = "0 10px 28px rgba(13,148,136,0.1)";
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLElement;
                el.style.transform = "translateY(0)";
                el.style.boxShadow = "none";
              }}
            >
              <img src={p.img} alt={p.nombre} style={{
                width: 80, height: 80, borderRadius: "50%",
                objectFit: "cover", marginBottom: 14,
                border: "3px solid var(--teal-pale)",
              }} />
              <div style={{ fontWeight: 800, fontSize: 14, color: "var(--text-dark)", marginBottom: 4 }}>
                {p.nombre}
              </div>
              <div style={{ fontSize: 12, color: "var(--teal)", fontWeight: 600 }}>
                {p.cargo}
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}