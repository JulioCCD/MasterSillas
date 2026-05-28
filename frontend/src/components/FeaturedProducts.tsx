"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { productosAPI } from "@/lib/api";
import { useCarrito } from "@/context/CarritoContext";

export default function FeaturedProducts() {
  const [productos,   setProductos]   = useState<any[]>([]);
  const [tab,         setTab]         = useState<"ofertas"|"populares"|"nuevos">("ofertas");
  const [indice,      setIndice]      = useState(0);
  const [cargando,    setCargando]    = useState(true);
  const [agregados,   setAgregados]   = useState<number[]>([]);
  const autoRef = useRef<any>(null);
  const { agregar } = useCarrito();

  const VISIBLE = 4; // tarjetas visibles a la vez

  useEffect(() => {
    productosAPI.getAll()
      .then(data => setProductos(data))
      .finally(() => setCargando(false));
  }, []);

  // Filtrar según tab
  const lista = (() => {
    if (!productos.length) return [];
    if (tab === "ofertas")   return productos.filter(p => p.precio_oferta && Number(p.precio_oferta) > 0).slice(0, 16);
    if (tab === "populares") return productos.filter(p => p.destacado).slice(0, 16);
    // nuevos → últimos agregados (mayor id)
    return [...productos].sort((a,b) => b.id - a.id).slice(0, 16);
  })();

  const maxIndice = Math.max(0, lista.length - VISIBLE);

  // Auto-play
  useEffect(() => {
    clearInterval(autoRef.current);
    autoRef.current = setInterval(() => {
      setIndice(prev => prev >= maxIndice ? 0 : prev + 1);
    }, 4000);
    return () => clearInterval(autoRef.current);
  }, [tab, lista.length, maxIndice]);

  // Reset índice al cambiar tab
  useEffect(() => { setIndice(0); }, [tab]);

  const prev = () => {
    clearInterval(autoRef.current);
    setIndice(i => Math.max(0, i - 1));
  };
  const next = () => {
    clearInterval(autoRef.current);
    setIndice(i => Math.min(maxIndice, i + 1));
  };

  const añadirAlCarrito = (p: any) => {
    agregar(p);
    setAgregados(prev => [...prev, p.id]);
    setTimeout(() => setAgregados(prev => prev.filter(id => id !== p.id)), 2000);
  };

  return (
    <section style={{ padding: "56px 0", background: "#fff" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>

        {/* Header */}
        <div style={{
          display: "flex", justifyContent: "space-between",
          alignItems: "flex-end", marginBottom: 28, flexWrap: "wrap", gap: 16,
        }}>
          <div>
            <h2 style={{
              fontWeight: 900, fontSize: 26,
              color: "var(--text-dark)", marginBottom: 4,
            }}>
              Productos Destacados
            </h2>
            <p style={{ fontSize: 14, color: "var(--text-soft)" }}>
              Selección especial de nuestro catálogo
            </p>
          </div>

          {/* Tabs */}
          <div style={{ display: "flex", gap: 6, background: "var(--bg)", borderRadius: 8, padding: 4 }}>
            {[
              ["ofertas",    "🏷 Ofertas"],
              ["populares",  "⭐ Populares"],
              ["nuevos",     "✨ Nuevos"],
            ].map(([id, label]) => (
              <button key={id} onClick={() => setTab(id as any)} style={{
                padding: "8px 16px", borderRadius: 6,
                border: "none", cursor: "pointer",
                fontWeight: tab === id ? 800 : 600,
                fontSize: 12,
                background: tab === id ? "var(--teal)" : "transparent",
                color: tab === id ? "#fff" : "var(--text-soft)",
                transition: "all .2s",
                fontFamily: "Montserrat,sans-serif",
              }}>{label}</button>
            ))}
          </div>
        </div>

        {/* Carrusel */}
        <div style={{ position: "relative" }}>

          {/* Botón anterior */}
          <button onClick={prev} disabled={indice === 0} style={{
            position: "absolute", left: -20, top: "50%",
            transform: "translateY(-50%)", zIndex: 10,
            width: 40, height: 40, borderRadius: "50%",
            background: indice === 0 ? "#e2e8f0" : "var(--teal)",
            border: "none", cursor: indice === 0 ? "not-allowed" : "pointer",
            color: indice === 0 ? "#94a3b8" : "#fff",
            fontSize: 20, display: "flex",
            alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
            transition: "all .2s",
          }}>‹</button>

          {/* Ventana del carrusel */}
          <div style={{ overflow: "hidden" }}>
            <div style={{
              display: "flex", gap: 20,
              transform: `translateX(calc(-${indice * (100 / VISIBLE)}% - ${indice * 5}px))`,
              transition: "transform .4s cubic-bezier(.4,0,.2,1)",
            }}>
              {cargando
                ? [...Array(VISIBLE)].map((_, i) => (
                    <div key={i} style={{
                      minWidth: `calc(${100/VISIBLE}% - 15px)`,
                      height: 340, borderRadius: 10,
                      background: "linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%)",
                      backgroundSize: "200% 100%",
                      animation: "shimmer 1.5s infinite",
                      flexShrink: 0,
                    }} />
                  ))
                : lista.map((p, i) => (
                    <div key={p.id} style={{
                      minWidth: `calc(${100/VISIBLE}% - 15px)`,
                      flexShrink: 0,
                      background: "#fff",
                      border: "1.5px solid var(--border)",
                      borderRadius: 10, overflow: "hidden",
                      transition: "transform .2s, box-shadow .2s",
                      position: "relative",
                    }}
                      onMouseEnter={e => {
                        const el = e.currentTarget as HTMLElement;
                        el.style.transform = "translateY(-5px)";
                        el.style.boxShadow = "0 12px 32px rgba(13,148,136,0.15)";
                        el.style.borderColor = "var(--teal-light)";
                      }}
                      onMouseLeave={e => {
                        const el = e.currentTarget as HTMLElement;
                        el.style.transform = "translateY(0)";
                        el.style.boxShadow = "none";
                        el.style.borderColor = "var(--border)";
                      }}
                    >
                      {/* Badge */}
                      {p.precio_oferta && Number(p.precio_oferta) > 0 && (
                        <div style={{
                          position: "absolute", top: 10, left: 10, zIndex: 2,
                          background: "#ef4444", color: "#fff",
                          fontWeight: 800, fontSize: 10, letterSpacing: 0.5,
                          padding: "3px 8px", borderRadius: 20,
                        }}>
                          -{Math.round((1 - Number(p.precio_oferta)/Number(p.precio))*100)}%
                        </div>
                      )}

                      {/* Imagen */}
                      <Link href={`/productos/${p.slug}`}>
                        <div style={{
                          height: 200, background: "#f8fafc",
                          display: "flex", alignItems: "center",
                          justifyContent: "center", overflow: "hidden",
                        }}>
                          <img
                            src={p.imagen_url}
                            alt={p.nombre}
                            style={{
                              width: "100%", height: "100%",
                              objectFit: "contain", padding: 12,
                              transition: "transform .3s",
                            }}
                            onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.07)")}
                            onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
                            onError={e => {
                              (e.currentTarget as HTMLImageElement).src =
                                "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=400&q=80";
                            }}
                          />
                        </div>
                      </Link>

                      {/* Info */}
                      <div style={{ padding: "14px 16px" }}>
                        <div style={{
                          fontSize: 9, fontWeight: 700, color: "var(--teal)",
                          letterSpacing: 1, textTransform: "uppercase", marginBottom: 4,
                        }}>{p.categoria_nombre}</div>

                        <Link href={`/productos/${p.slug}`} style={{ textDecoration: "none" }}>
                          <div style={{
                            fontWeight: 700, fontSize: 13,
                            color: "var(--text-dark)", marginBottom: 4,
                            lineHeight: 1.4,
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical" as any,
                            overflow: "hidden",
                            minHeight: 36,
                          }}>{p.nombre}</div>
                        </Link>

                        <div style={{ color: "#f59e0b", fontSize: 11, marginBottom: 8 }}>
                          ★★★★★
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                          <span style={{ fontWeight: 800, fontSize: 15, color: "var(--teal)" }}>
                            S/ {Number(p.precio_oferta || p.precio).toFixed(2)}
                          </span>
                          {p.precio_oferta && Number(p.precio_oferta) > 0 && (
                            <span style={{
                              fontSize: 11, color: "#94a3b8",
                              textDecoration: "line-through",
                            }}>
                              S/ {Number(p.precio).toFixed(2)}
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => añadirAlCarrito(p)}
                          style={{
                            width: "100%", padding: "9px",
                            background: agregados.includes(p.id) ? "#22c55e" : "var(--teal)",
                            color: "#fff", border: "none", borderRadius: 5,
                            fontWeight: 800, fontSize: 10, letterSpacing: 1,
                            cursor: "pointer", textTransform: "uppercase",
                            transition: "background .3s",
                            fontFamily: "Montserrat,sans-serif",
                          }}
                        >
                          {agregados.includes(p.id) ? "✓ AÑADIDO" : "AÑADIR AL CARRITO"}
                        </button>
                      </div>
                    </div>
                  ))
              }
            </div>
          </div>

          {/* Botón siguiente */}
          <button onClick={next} disabled={indice >= maxIndice} style={{
            position: "absolute", right: -20, top: "50%",
            transform: "translateY(-50%)", zIndex: 10,
            width: 40, height: 40, borderRadius: "50%",
            background: indice >= maxIndice ? "#e2e8f0" : "var(--teal)",
            border: "none", cursor: indice >= maxIndice ? "not-allowed" : "pointer",
            color: indice >= maxIndice ? "#94a3b8" : "#fff",
            fontSize: 20, display: "flex",
            alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
            transition: "all .2s",
          }}>›</button>
        </div>

        {/* Puntos indicadores */}
        {lista.length > VISIBLE && (
          <div style={{
            display: "flex", justifyContent: "center",
            gap: 6, marginTop: 24,
          }}>
            {[...Array(maxIndice + 1)].map((_, i) => (
              <div
                key={i}
                onClick={() => { clearInterval(autoRef.current); setIndice(i); }}
                style={{
                  width: indice === i ? 24 : 8,
                  height: 8, borderRadius: 4,
                  background: indice === i ? "var(--teal)" : "var(--border)",
                  cursor: "pointer", transition: "all .3s",
                }}
              />
            ))}
          </div>
        )}

        {/* Ver todos */}
        <div style={{ textAlign: "center", marginTop: 32 }}>
          <Link href="/productos" style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            padding: "12px 32px",
            border: "2px solid var(--teal)", color: "var(--teal)",
            borderRadius: 8, fontWeight: 800, fontSize: 13,
            textDecoration: "none", letterSpacing: 1,
            transition: "all .2s",
          }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.background = "var(--teal)";
              el.style.color = "#fff";
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.background = "transparent";
              el.style.color = "var(--teal)";
            }}
          >
            Ver Catálogo Completo →
          </Link>
        </div>
      </div>

      <style>{`
        @keyframes shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </section>
  );
}