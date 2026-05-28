"use client";
import { useState } from "react";

const POSTS = [
  {
    titulo: "Cómo elegir la silla ergonómica perfecta para el teletrabajo",
    fecha: "15 Ene 2025", categoria: "Ergonomía",
    img: "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=400&q=80",
    resumen: "Claves para elegir una silla que cuide tu postura y aumente tu productividad trabajando desde casa.",
  },
  {
    titulo: "Tendencias de diseño de oficinas para 2025",
    fecha: "9 Feb 2025", categoria: "Diseño",
    img: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&q=80",
    resumen: "Las nuevas tendencias en mobiliario de oficina combinan el bienestar del empleado con la estética moderna.",
  },
  {
    titulo: "Cuidado de tus sillas de cuero: guía completa",
    fecha: "9 Mar 2025", categoria: "Mantenimiento",
    img: "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&q=80",
    resumen: "Aprende a limpiar y mantener tus sillas de cuero para que duren muchos años en perfectas condiciones.",
  },
  {
    titulo: "Tendencias de diseño de oficinas para 2026",
    fecha: "15 Abr 2025", categoria: "Diseño",
    img: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=80",
    resumen: "Espacios flexibles, materiales sostenibles y ergonomía avanzada definen las oficinas del futuro.",
  },
  {
    titulo: "Sillas gaming: ¿vale la pena invertir?",
    fecha: "2 May 2025", categoria: "Gaming",
    img: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&q=80",
    resumen: "Analizamos si las sillas gamer ofrecen ventajas reales frente a las sillas de oficina convencionales.",
  },
  {
    titulo: "Cuidado de tus sillas nórdicas de madera",
    fecha: "20 May 2025", categoria: "Mantenimiento",
    img: "https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=400&q=80",
    resumen: "Consejos prácticos para preservar la belleza y durabilidad de las sillas de madera maciza.",
  },
];

export default function BlogPage() {
  const [busqueda, setBusqueda] = useState("");

  const filtrados = POSTS.filter(p =>
    p.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
    p.categoria.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 32px" }}>

        {/* Header */}
        <div style={{
          display: "flex", justifyContent: "space-between",
          alignItems: "center", marginBottom: 36, flexWrap: "wrap", gap: 16,
        }}>
          <h1 style={{ fontWeight: 900, fontSize: 32, color: "var(--text-dark)", letterSpacing: 1 }}>
            BLOG
          </h1>
          {/* Buscador */}
          <div style={{ display: "flex", gap: 0 }}>
            <input
              placeholder="Buscar en Blog"
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              style={{
                padding: "10px 16px", borderRadius: "5px 0 0 5px",
                border: "1.5px solid var(--border)", borderRight: "none",
                fontSize: 13, fontFamily: "Montserrat,sans-serif",
                outline: "none", width: 220,
              }}
            />
            <button style={{
              padding: "10px 16px", borderRadius: "0 5px 5px 0",
              background: "var(--teal)", border: "none",
              color: "#fff", fontSize: 14, cursor: "pointer",
            }}>🔍</button>
          </div>
        </div>

        {/* Grid posts */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(320px,1fr))",
          gap: 28,
        }}>
          {filtrados.map((post, i) => (
            <article key={i} style={{
              background: "#fff", borderRadius: 12,
              border: "1px solid var(--border)",
              overflow: "hidden",
              transition: "transform .25s, box-shadow .25s",
              cursor: "pointer",
            }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLElement;
                el.style.transform = "translateY(-5px)";
                el.style.boxShadow = "0 14px 36px rgba(0,0,0,0.09)";
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLElement;
                el.style.transform = "translateY(0)";
                el.style.boxShadow = "none";
              }}
            >
              {/* Imagen */}
              <div style={{ height: 200, overflow: "hidden" }}>
                <img src={post.img} alt={post.titulo} style={{
                  width: "100%", height: "100%", objectFit: "cover",
                  transition: "transform .4s",
                }}
                  onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.06)")}
                  onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
                />
              </div>

              <div style={{ padding: "20px 22px 24px" }}>
                {/* Categoría + Fecha */}
                <div style={{
                  display: "flex", justifyContent: "space-between",
                  alignItems: "center", marginBottom: 10,
                }}>
                  <span style={{
                    background: "var(--teal-bg)", color: "var(--teal)",
                    fontWeight: 700, fontSize: 10.5,
                    letterSpacing: 1, padding: "3px 10px",
                    borderRadius: 20,
                  }}>{post.categoria}</span>
                  <span style={{ fontSize: 11, color: "var(--text-soft)" }}>
                    {post.fecha}
                  </span>
                </div>

                <h3 style={{
                  fontWeight: 800, fontSize: 15,
                  color: "var(--text-dark)", marginBottom: 10,
                  lineHeight: 1.4,
                }}>{post.titulo}</h3>

                <p style={{
                  fontSize: 13, color: "var(--text-soft)",
                  lineHeight: 1.7, marginBottom: 16,
                }}>{post.resumen}</p>

                <a href="#" style={{
                  color: "var(--teal)", fontWeight: 700,
                  fontSize: 12.5, letterSpacing: 0.5,
                  borderBottom: "1.5px solid var(--teal)",
                  paddingBottom: 1,
                }}>Leer más →</a>
              </div>
            </article>
          ))}
        </div>

      </div>
    </div>
  );
}