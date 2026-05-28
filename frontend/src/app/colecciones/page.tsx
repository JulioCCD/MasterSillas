"use client";

const COLECCIONES = [
  {
    titulo: "Oficina Ejecutiva Minimalista",
    descripcion: "Sillas ergonómicas de alta gama diseñadas para maximizar tu productividad en entornos de trabajo modernos y minimalistas.",
    img: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&q=80",
  },
  {
    titulo: "Comedor Nórdico Moderno",
    descripcion: "Sillas de comedor con diseño escandinavo que combinan funcionalidad y estética para transformar tu espacio.",
    img: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80",
  },
  {
    titulo: "Sala de Espera Clínica",
    descripcion: "Soluciones cómodas y resistentes para salas de espera de clínicas, hospitales y centros de salud.",
    img: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&q=80",
  },
  {
    titulo: "Estación de Teletrabajo Gamer",
    descripcion: "Sillas gaming profesionales combinadas con accesorios de oficina para el teletrabajo de alta exigencia.",
    img: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&q=80",
  },
];

export default function ColeccionesPage() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 32px" }}>

        <h1 style={{
          fontWeight: 900, fontSize: 32,
          color: "var(--text-dark)", marginBottom: 36, letterSpacing: 1,
        }}>COLECCIONES</h1>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(460px,1fr))",
          gap: 32,
        }}>
          {COLECCIONES.map((col, i) => (
            <div key={i} style={{
              borderRadius: 12, overflow: "hidden",
              background: "#fff", border: "1px solid var(--border)",
              transition: "transform .25s, box-shadow .25s",
            }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLElement;
                el.style.transform = "translateY(-5px)";
                el.style.boxShadow = "0 16px 40px rgba(0,0,0,0.1)";
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLElement;
                el.style.transform = "translateY(0)";
                el.style.boxShadow = "none";
              }}
            >
              {/* Imagen */}
              <div style={{ height: 240, overflow: "hidden" }}>
                <img src={col.img} alt={col.titulo} style={{
                  width: "100%", height: "100%",
                  objectFit: "cover",
                  transition: "transform .4s",
                }}
                  onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.05)")}
                  onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
                />
              </div>

              {/* Contenido */}
              <div style={{ padding: "24px 28px" }}>
                <h3 style={{
                  fontWeight: 800, fontSize: 18,
                  color: "var(--text-dark)", marginBottom: 10,
                }}>{col.titulo}</h3>
                <p style={{
                  fontSize: 13.5, color: "var(--text-soft)",
                  lineHeight: 1.7, marginBottom: 20,
                }}>{col.descripcion}</p>
                <a href="#" style={{
                  display: "inline-block",
                  background: "var(--teal)", color: "#fff",
                  fontWeight: 800, fontSize: 11, letterSpacing: 2,
                  padding: "10px 22px", borderRadius: 5,
                  textTransform: "uppercase",
                  transition: "background .2s",
                }}
                  onMouseEnter={e => (e.currentTarget.style.background = "var(--teal-dark)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "var(--teal)")}
                >VER COLECCIÓN COMPLETA</a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}