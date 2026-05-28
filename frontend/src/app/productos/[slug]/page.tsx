"use client";
import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { productosAPI } from "@/lib/api";
import dynamic from "next/dynamic";
import { useCarrito } from "@/context/CarritoContext";
import FichaTecnica from "@/components/FichaTecnica";

const Visor3D = dynamic(() => import("@/components/Visor3D"), {
  ssr: false,
  loading: () => (
    <div style={{
      width: "100%", height: "100%",
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "radial-gradient(ellipse,#e0f7f4,#b2e8e0)",
    }}>
      <div style={{
        width: 44, height: 44, borderRadius: "50%",
        border: "4px solid var(--teal-pale)",
        borderTopColor: "var(--teal)",
        animation: "spin 0.8s linear infinite",
      }} />
    </div>
  ),
});

export default function ProductoDetallePage() {
  const { slug }  = useParams() as { slug: string };
  const router    = useRouter();
  const { agregar } = useCarrito();

  const [producto,         setProducto]         = useState<any>(null);
  const [cargando,         setCargando]         = useState(true);
  const [imgActiva,        setImgActiva]        = useState(0);
  const [colorSel,         setColorSel]         = useState(0);
  const [cantidad,         setCantidad]         = useState(1);
  const [tab,              setTab]              = useState<"descripcion"|"adicional"|"valoraciones">("descripcion");
  const [enCarrito,        setEnCarrito]        = useState(false);
  const [showPersonalizar, setShowPersonalizar] = useState(false);


  useEffect(() => {
    productosAPI.getOne(slug)
      .then(setProducto)
      .catch(() => router.push("/productos"))
      .finally(() => setCargando(false));
  }, [slug]);

  // ── Loading ──────────────────────────────────────────────────────────────
  if (cargando) return (
    <div style={{
      minHeight: "60vh", display: "flex",
      alignItems: "center", justifyContent: "center",
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: "50%",
        border: "4px solid var(--teal-pale)",
        borderTopColor: "var(--teal)",
        animation: "spin 0.8s linear infinite",
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (!producto) return null;

  // ── Construir array de imágenes desde la BD ──────────────────────────────
  const imagenesExtra: string[] = Array.isArray(producto.imagenes)
    ? producto.imagenes.filter(Boolean)
    : [];

  const todasLasImagenes: string[] = [
    producto.imagen_url,
    ...imagenesExtra,
  ].filter(Boolean) as string[];

  // Si no hay ninguna, usar placeholder
  const imagenes = todasLasImagenes.length > 0
    ? todasLasImagenes
    : ["https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=600&q=80"];

  const precioFinal    = Number(producto.precio_oferta || producto.precio);
  const precioOriginal = Number(producto.precio);
  const descuento      = producto.precio_oferta && Number(producto.precio_oferta) > 0
    ? Math.round((1 - Number(producto.precio_oferta) / precioOriginal) * 100)
    : null;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <style>{`
        @keyframes spin    { to { transform: rotate(360deg); } }
        @keyframes fadeIn  { from { opacity:0; } to { opacity:1; } }
      `}</style>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 32px" }}>

        {/* Breadcrumb */}
        <nav style={{
          display: "flex", gap: 8, alignItems: "center",
          fontSize: 13, color: "var(--text-soft)", marginBottom: 32,
          flexWrap: "wrap",
        }}>
          <Link href="/" style={{ color: "var(--teal)", fontWeight: 600 }}>Inicio</Link>
          <span>/</span>
          <Link href="/productos" style={{ color: "var(--teal)", fontWeight: 600 }}>Productos</Link>
          <span>/</span>
          <Link href={`/productos?categoria=${producto.categoria_slug}`}
            style={{ color: "var(--teal)", fontWeight: 600 }}>
            {producto.categoria_nombre}
          </Link>
          <span>/</span>
          <span style={{ color: "var(--text-dark)", fontWeight: 700, fontSize: 12 }}>
            {producto.nombre}
          </span>
        </nav>

        {/* Layout principal */}
        <div style={{
          display: "grid", gridTemplateColumns: "1fr 1fr",
          gap: 48, alignItems: "start", marginBottom: 60,
        }}>

          {/* ── Galería ── */}
          <div>
            {/* Imagen principal */}
            <div style={{
              borderRadius: 12, overflow: "hidden",
              background: "#fff", border: "1px solid var(--border)",
              height: 420, display: "flex",
              alignItems: "center", justifyContent: "center",
              position: "relative", marginBottom: 14,
            }}>
              {/* Badge descuento */}
              {descuento && (
                <div style={{
                  position: "absolute", top: 16, left: 16,
                  background: "#ef4444", color: "#fff",
                  fontWeight: 800, fontSize: 13,
                  padding: "4px 12px", borderRadius: 20, zIndex: 3,
                }}>-{descuento}%</div>
              )}

              {/* Flechas si hay más de 1 imagen */}
              {imagenes.length > 1 && (
                <>
                  <button
                    onClick={() => setImgActiva(p => p === 0 ? imagenes.length-1 : p-1)}
                    style={{
                      position: "absolute", left: 10, top: "50%",
                      transform: "translateY(-50%)", zIndex: 5,
                      width: 38, height: 38, borderRadius: "50%",
                      background: "rgba(255,255,255,0.95)",
                      border: "1px solid var(--border)",
                      fontSize: 20, cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                      transition: "box-shadow .2s",
                    }}
                  >‹</button>
                  <button
                    onClick={() => setImgActiva(p => p === imagenes.length-1 ? 0 : p+1)}
                    style={{
                      position: "absolute", right: 10, top: "50%",
                      transform: "translateY(-50%)", zIndex: 5,
                      width: 38, height: 38, borderRadius: "50%",
                      background: "rgba(255,255,255,0.95)",
                      border: "1px solid var(--border)",
                      fontSize: 20, cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                    }}
                  >›</button>
                </>
              )}

              {/* Imagen activa */}
              <img
                key={imgActiva}
                src={imagenes[imgActiva]}
                alt={`${producto.nombre} — vista ${imgActiva + 1}`}
                style={{
                  width: "100%", height: "100%",
                  objectFit: "contain", padding: 20,
                  animation: "fadeIn .2s ease",
                }}
                onError={e => {
                  (e.currentTarget as HTMLImageElement).src =
                    "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=600&q=80";
                }}
              />

              {/* Contador */}
              {imagenes.length > 1 && (
                <div style={{
                  position: "absolute", bottom: 12, right: 12,
                  background: "rgba(0,0,0,0.55)", color: "#fff",
                  fontSize: 11, fontWeight: 600,
                  padding: "3px 10px", borderRadius: 20,
                }}>
                  {imgActiva + 1} / {imagenes.length}
                </div>
              )}
            </div>

            {/* Miniaturas */}
            {imagenes.length > 1 && (
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {imagenes.map((img, i) => (
                  <div
                    key={i}
                    onClick={() => setImgActiva(i)}
                    style={{
                      width: 74, height: 74, borderRadius: 8,
                      overflow: "hidden", cursor: "pointer",
                      border: imgActiva === i
                        ? "2.5px solid var(--teal)"
                        : "2px solid var(--border)",
                      background: "#fff",
                      flexShrink: 0,
                      transform: imgActiva === i ? "scale(1.05)" : "scale(1)",
                      transition: "all .2s",
                      boxShadow: imgActiva === i
                        ? "0 2px 8px rgba(13,148,136,0.3)" : "none",
                    }}
                  >
                    <img
                      src={img}
                      alt={`Vista ${i+1}`}
                      style={{
                        width: "100%", height: "100%",
                        objectFit: "contain", padding: 4,
                      }}
                      onError={e => {
                        (e.currentTarget as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=120&q=80";
                      }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Info derecha ── */}
          <div>
            {/* SKU + Categoría */}
            <div style={{
              fontSize: 11, color: "var(--text-soft)",
              letterSpacing: 1, marginBottom: 8, textTransform: "uppercase",
            }}>
              SKU: MS-{String(producto.id).padStart(4,"0")} &nbsp;|&nbsp;
              <span style={{ color: "var(--teal)", fontWeight: 700 }}>
                {producto.categoria_nombre}
              </span>
            </div>

            {/* Nombre */}
            <h1 style={{
              fontWeight: 900, fontSize: 26,
              color: "var(--text-dark)", lineHeight: 1.3, marginBottom: 12,
            }}>{producto.nombre}</h1>

            {/* Estrellas */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <span style={{ color: "#f59e0b", fontSize: 16 }}>★★★★★</span>
              <span style={{ fontSize: 12, color: "var(--text-soft)" }}>(12 valoraciones)</span>
            </div>

            {/* Precio */}
            <div style={{
              display: "flex", alignItems: "baseline",
              gap: 12, marginBottom: 20,
            }}>
              {producto.precio_oferta && Number(producto.precio_oferta) > 0 && (
                <span style={{ fontSize: 14, color: "#94a3b8", textDecoration: "line-through" }}>
                  S/ {precioOriginal.toFixed(2)}
                </span>
              )}
              <span style={{ fontSize: 32, fontWeight: 900, color: "var(--teal)" }}>
                S/ {precioFinal.toFixed(2)}
              </span>
            </div>

            {/* Descripción */}
            <p style={{
              fontSize: 14, color: "var(--text-soft)",
              lineHeight: 1.8, marginBottom: 24,
              borderBottom: "1px solid var(--border)", paddingBottom: 24,
            }}>
              {producto.descripcion || `${producto.nombre} con diseño ergonómico y funcional. Ideal para oficinas y espacios corporativos.`}
            </p>

            {/* Colores */}
            {producto.colores?.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-dark)", marginBottom: 10 }}>
                  Color:
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  {producto.colores.map((c: string, i: number) => (
                    <div key={i} onClick={() => setColorSel(i)} style={{
                      width: 28, height: 28, borderRadius: "50%",
                      background: c,
                      border: colorSel === i ? "3px solid var(--teal)" : "2px solid var(--border)",
                      cursor: "pointer",
                      boxShadow: colorSel === i ? "0 0 0 3px var(--teal-pale)" : "none",
                      transition: "all .2s",
                    }} />
                  ))}
                </div>
              </div>
            )}

            {/* Stock */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
              <div style={{
                width: 8, height: 8, borderRadius: "50%",
                background: producto.stock > 0 ? "#22c55e" : "#ef4444",
              }} />
              <span style={{
                fontSize: 13, fontWeight: 600,
                color: producto.stock > 0 ? "#22c55e" : "#ef4444",
              }}>
                {producto.stock > 0 ? `En stock (${producto.stock} disponibles)` : "Sin stock"}
              </span>
            </div>

            {/* Botón PERSONALIZAR — pequeño con varita */}
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
              <button onClick={() => setShowPersonalizar(true)} style={{
                padding: "7px 14px",
                background: "transparent",
                color: "var(--teal)",
                border: "1.5px solid var(--teal)",
                borderRadius: 6,
                fontWeight: 700, fontSize: 11.5, letterSpacing: 1,
                cursor: "pointer", textTransform: "uppercase",
                display: "flex", alignItems: "center", gap: 6,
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
                {/* Ícono varita mágica SVG */}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M15 4V2M15 16v-2M8 9h2M20 9h2M17.8 11.8 19 13M17.8 6.2 19 5M3 21l9-9M12.2 6.2 11 5"/>
                </svg>
                Personalizar
              </button>
            </div>

            {/* Cantidad + Carrito */}
            <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
              <div style={{
                display: "flex", alignItems: "center",
                border: "1.5px solid var(--border)", borderRadius: 6, overflow: "hidden",
              }}>
                <button onClick={() => setCantidad(q => Math.max(1,q-1))} style={{
                  width: 36, height: 44, background: "#f8fafc",
                  border: "none", fontSize: 18, cursor: "pointer", color: "var(--text-mid)",
                }}>−</button>
                <span style={{
                  width: 44, textAlign: "center",
                  fontSize: 14, fontWeight: 700, color: "var(--text-dark)",
                }}>{cantidad}</span>
                <button onClick={() => setCantidad(q => q+1)} style={{
                  width: 36, height: 44, background: "#f8fafc",
                  border: "none", fontSize: 18, cursor: "pointer", color: "var(--text-mid)",
                }}>+</button>
              </div>
              <button
                onClick={() => {
                  agregar(producto);
                  setEnCarrito(true);
                  setTimeout(() => setEnCarrito(false), 2000);
                }}
                style={{
                  flex: 1, padding: "12px 20px",
                  background: enCarrito ? "#22c55e" : "var(--teal)",
                  color: "#fff", border: "none", borderRadius: 6,
                  fontWeight: 800, fontSize: 13, letterSpacing: 1,
                  cursor: "pointer", textTransform: "uppercase",
                  transition: "all .3s",
                  boxShadow: "0 4px 14px rgba(13,148,136,0.3)",
                }}
              >
                {enCarrito ? "✓ AÑADIDO" : "AÑADIR AL CARRITO"}
              </button>
            </div>

            {/* WhatsApp + Ficha Técnica — misma fila */}
            <div style={{ display: "flex", gap: 10, marginBottom: 16, height: 46 }}>
              {/* Boton WhatsApp */}
               <a href={`https://wa.me/51535032510?text=Hola! Me interesa: ${encodeURIComponent(producto.nombre)}`}
                target="_blank" rel="noopener noreferrer"
                style={{
                  flex: 1, display: "flex", alignItems: "center",
                  justifyContent: "center", gap: 8,
                  background: "#25d366", color: "#fff",
                  fontWeight: 800, fontSize: 12,
                  borderRadius: 6, textDecoration: "none",
                  transition: "background .2s",
                  boxShadow: "0 3px 5px rgba(37,211,102,0.3)",
                }}
                onMouseEnter={e => (e.currentTarget.style.background = "#128c7e")}
                onMouseLeave={e => (e.currentTarget.style.background = "#25d366")}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#fff">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                  <path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.554 4.117 1.523 5.848L.057 23.57a.75.75 0 0 0 .923.923l5.723-1.466A11.942 11.942 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.891 0-3.667-.524-5.184-1.437l-.372-.22-3.853.988.989-3.853-.22-.372A9.944 9.944 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
                </svg>
                WhatsApp
              </a>

              {/* Ficha Técnica*/}
                  <FichaTecnica producto={producto} estilo="inline" />
            </div>

            {/* Comparar / Wishlist */}
            <div style={{ display: "flex", gap: 20 }}>
              <button style={{
                background: "none", border: "none", color: "var(--text-soft)",
                fontSize: 13, cursor: "pointer", fontFamily: "Montserrat,sans-serif",
              }}>⊕ Comparar</button>
              <button style={{
                background: "none", border: "none", color: "var(--text-soft)",
                fontSize: 13, cursor: "pointer", fontFamily: "Montserrat,sans-serif",
              }}>♡ Añadir a wishlist</button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{
          background: "#fff", borderRadius: 12,
          border: "1px solid var(--border)", overflow: "hidden", marginBottom: 48,
        }}>
          <div style={{ display: "flex", borderBottom: "1px solid var(--border)" }}>
            {([
              ["descripcion",  "DESCRIPCIÓN"],
              ["adicional",    "INFORMACIÓN ADICIONAL"],
              ["valoraciones", "VALORACIONES (12)"],
            ] as const).map(([key, label]) => (
              <button key={key} onClick={() => setTab(key)} style={{
                padding: "16px 24px",
                background: tab === key ? "var(--teal)" : "transparent",
                color: tab === key ? "#fff" : "var(--text-mid)",
                border: "none", fontWeight: 700, fontSize: 12,
                letterSpacing: 1, cursor: "pointer", transition: "all .2s",
                fontFamily: "Montserrat,sans-serif",
              }}>{label}</button>
            ))}
          </div>
          <div style={{ padding: "32px" }}>
            {tab === "descripcion" && (
              <div>
                <p style={{ fontSize: 14, color: "var(--text-soft)", lineHeight: 1.8, marginBottom: 20 }}>
                  {producto.descripcion || `${producto.nombre} combina elegancia, comodidad y resistencia.`}
                </p>
                <h3 style={{ fontWeight: 800, fontSize: 15, marginBottom: 12, color: "var(--text-dark)" }}>
                  🪑 Características
                </h3>
                {[
                  "Estructura resistente de alta calidad",
                  "Asiento y respaldo ergonómico",
                  "Diseño funcional para uso intensivo",
                  "Envío a nivel nacional en todo el Perú",
                ].map((c,i) => (
                  <div key={i} style={{ display:"flex", gap:10, marginBottom:8 }}>
                    <span style={{ color:"var(--teal)", fontSize:16 }}>✓</span>
                    <span style={{ fontSize:13.5, color:"var(--text-soft)", lineHeight:1.6 }}>{c}</span>
                  </div>
                ))}
                <h3 style={{ fontWeight:800, fontSize:15, margin:"24px 0 12px", color:"var(--text-dark)" }}>
                  📐 Dimensiones
                </h3>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                  {[
                    ["Altura total","94 cm"],["Ancho total","56 cm"],
                    ["Profundidad","62 cm"],["Altura asiento","44 cm"],
                  ].map(([k,v]) => (
                    <div key={k} style={{
                      display:"flex", justifyContent:"space-between",
                      padding:"8px 12px", background:"var(--teal-bg)",
                      borderRadius:6, fontSize:13,
                    }}>
                      <span style={{ color:"var(--text-mid)", fontWeight:600 }}>{k}</span>
                      <span style={{ color:"var(--text-dark)", fontWeight:700 }}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {tab === "adicional" && (
              <div>
                {[
                  ["Categoría",  producto.categoria_nombre],
                  ["Stock",      `${producto.stock} unidades`],
                  ["SKU",        `MS-${String(producto.id).padStart(4,"0")}`],
                  ["Garantía",   "12 meses"],
                  ["Envío",      "A nivel nacional"],
                ].map(([k,v]) => (
                  <div key={k} style={{
                    display:"flex", padding:"12px 0",
                    borderBottom:"1px solid var(--border)", fontSize:14,
                  }}>
                    <span style={{ width:160, fontWeight:700, color:"var(--text-dark)", flexShrink:0 }}>{k}</span>
                    <span style={{ color:"var(--text-soft)" }}>{v}</span>
                  </div>
                ))}
              </div>
            )}
            {tab === "valoraciones" && (
              <div>
                {[
                  { nombre:"Carlos M.", estrellas:5, comentario:"Excelente producto, muy cómodo.", fecha:"15 Ene 2025" },
                  { nombre:"Ana R.",    estrellas:4, comentario:"Buena calidad, entrega rápida.",   fecha:"2 Feb 2025" },
                ].map((r,i) => (
                  <div key={i} style={{ padding:"16px 0", borderBottom:"1px solid var(--border)" }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                      <span style={{ fontWeight:700, fontSize:14 }}>{r.nombre}</span>
                      <span style={{ fontSize:11, color:"var(--text-soft)" }}>{r.fecha}</span>
                    </div>
                    <div style={{ color:"#f59e0b", fontSize:13, marginBottom:6 }}>
                      {"★".repeat(r.estrellas)}{"☆".repeat(5-r.estrellas)}
                    </div>
                    <p style={{ fontSize:13.5, color:"var(--text-soft)", lineHeight:1.7 }}>{r.comentario}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Volver */}
        <div style={{ textAlign:"center" }}>
          <Link href="/productos" style={{
            color:"var(--teal)", fontWeight:700, fontSize:14,
            borderBottom:"2px solid var(--teal)", paddingBottom:2,
          }}>← Volver a productos</Link>
        </div>
      </div>

      {/* Modal personalizar */}
      {showPersonalizar && (
        <PersonalizarModal
          producto={producto}
          onClose={() => setShowPersonalizar(false)}
        />
      )}
    </div>
  );
}

// ── Modal Personalizar ────────────────────────────────────────────────────────
function PersonalizarModal({ producto, onClose }: { producto: any; onClose: () => void }) {
  const [enCarrito, setEnCarrito] = useState(false);

  const precioFinal = Number(producto.precio_oferta || producto.precio);

  return (
    <>
      {/* Overlay */}
      <div onClick={onClose} style={{
        position: "fixed", inset: 0,
        background: "rgba(0,0,0,0.75)", zIndex: 999,
      }} />

      {/* Modal — solo el visor */}
      <div style={{
        position: "fixed", top: "50%", left: "50%",
        transform: "translate(-50%,-50%)",
        zIndex: 1000,
        width: "min(820px, 94vw)",
        height: "min(580px, 90vh)",
        background: "#fff", borderRadius: 16,
        overflow: "hidden", display: "flex",
        flexDirection: "column",
        boxShadow: "0 28px 70px rgba(0,0,0,0.5)",
      }}>

        {/* Header */}
        <div style={{
          padding: "14px 20px",
          background: "rgba(255,255,255,0.95)",
          borderBottom: "1px solid rgba(13,148,136,0.15)",
          display: "flex", justifyContent: "space-between",
          alignItems: "center", flexShrink: 0,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 16 }}>🪑</span>
            <div>
              <div style={{ fontWeight: 800, fontSize: 13, color: "var(--text-dark)" }}>
                {producto.nombre}
              </div>
              <div style={{ fontSize: 11, color: "var(--text-soft)", marginTop: 1 }}>
                {producto.categoria_nombre} · SKU: MS-{String(producto.id).padStart(4,"0")}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{
              fontSize: 10, fontWeight: 700, color: "var(--teal)",
              background: "var(--teal-bg)", padding: "3px 10px",
              borderRadius: 20, letterSpacing: 1.5, textTransform: "uppercase",
            }}>✦ Three.js 3D</span>
            <button onClick={onClose} style={{
              width: 30, height: 30, borderRadius: "50%",
              background: "#f1f5f9", border: "none", fontSize: 16,
              cursor: "pointer", display: "flex",
              alignItems: "center", justifyContent: "center",
              color: "var(--text-mid)", transition: "background .2s",
            }}
              onMouseEnter={e => (e.currentTarget.style.background = "#fee2e2")}
              onMouseLeave={e => (e.currentTarget.style.background = "#f1f5f9")}
            >✕</button>
          </div>
        </div>

        {/* Visor 3D — ocupa todo el espacio */}
        <div style={{ flex: 1, position: "relative" }}>
          <Visor3D
            modeloUrl={producto.modelo_3d || undefined}
            colorHex="#0d9488"
            escala={1}
          />
        </div>

        {/* Footer con precio y botón */}
        <div style={{
          padding: "14px 24px",
          background: "rgba(255,255,255,0.95)",
          borderTop: "1px solid rgba(13,148,136,0.15)",
          display: "flex", alignItems: "center",
          justifyContent: "space-between", flexShrink: 0,
          gap: 16,
        }}>
          {/* Instrucciones */}
          <div style={{ display: "flex", gap: 20 }}>
            {[
              ["🖱 Arrastra", "Rotar"],
              ["🖱 Scroll",   "Zoom"],
              ["🖱 Der",      "Mover"],
            ].map(([icon, label]) => (
              <span key={label} style={{
                fontSize: 11, color: "var(--text-soft)",
                display: "flex", alignItems: "center", gap: 4,
              }}>
                <span style={{ color: "var(--teal)", fontWeight: 700 }}>{icon}</span>
                {label}
              </span>
            ))}
          </div>

          {/* Precio + botón carrito */}
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ textAlign: "right" }}>
              {producto.precio_oferta && Number(producto.precio_oferta) > 0 && (
                <div style={{
                  fontSize: 11, color: "#94a3b8",
                  textDecoration: "line-through",
                }}>
                  S/ {Number(producto.precio).toFixed(2)}
                </div>
              )}
              <div style={{ fontSize: 22, fontWeight: 900, color: "var(--teal)" }}>
                S/ {precioFinal.toFixed(2)}
              </div>
            </div>
            <button
              onClick={() => { setEnCarrito(true); setTimeout(onClose, 1200); }}
              style={{
                padding: "12px 28px",
                background: enCarrito ? "#22c55e" : "var(--teal)",
                color: "#fff", border: "none", borderRadius: 8,
                fontWeight: 800, fontSize: 13, letterSpacing: 1,
                cursor: "pointer", transition: "all .3s",
                boxShadow: "0 4px 14px rgba(13,148,136,0.35)",
                fontFamily: "Montserrat,sans-serif",
                whiteSpace: "nowrap",
              }}
              onMouseEnter={e => {
                if (!enCarrito)
                  (e.currentTarget as HTMLElement).style.background = "var(--teal-dark)";
              }}
              onMouseLeave={e => {
                if (!enCarrito)
                  (e.currentTarget as HTMLElement).style.background = "var(--teal)";
              }}
            >
              {enCarrito ? "✓ AÑADIDO" : "🛒 Añadir al Carrito"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}