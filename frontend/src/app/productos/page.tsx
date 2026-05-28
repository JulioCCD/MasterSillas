"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { productosAPI, categoriasAPI } from "@/lib/api";
import { Suspense } from "react";
import Link from "next/link";
import { useCarrito } from "@/context/CarritoContext";

const STARS = "★★★★★";

type RangoPrecio = "lt150" | "150-500" | "500-900" | "gt900";
type Estilo = "ergonomico" | "moderno" | "clasico" | "nordico";

function precioEnRango(precio: number, rango: RangoPrecio): boolean {
  if (rango === "lt150")    return precio < 150;
  if (rango === "150-500")  return precio >= 150 && precio <= 500;
  if (rango === "500-900")  return precio > 500  && precio <= 900;
  if (rango === "gt900")    return precio > 900;
  return true;
}

function productoTieneEstilo(nombre: string, cat: string, estilo: Estilo): boolean {
  const n = (nombre + " " + cat).toLowerCase();
  if (estilo === "ergonomico") return n.includes("ergon") || n.includes("lumbar") || n.includes("soporte");
  if (estilo === "moderno")    return n.includes("modern") || n.includes("mesh")  || n.includes("malla");
  if (estilo === "clasico")    return n.includes("clásic") || n.includes("cuero") || n.includes("presiden");
  if (estilo === "nordico")    return n.includes("nórdic") || n.includes("madera") || n.includes("velvet");
  return false;
}

function scrollTop() { window.scrollTo({ top: 0, behavior: "smooth" }); }

// ─────────────────────────────────────────────────────────────────────────────
function ProductosContent() {
  const searchParams = useSearchParams();
  const categoriaURL = searchParams.get("categoria");

  const [productos,    setProductos]    = useState<any[]>([]);
  const [categorias,   setCategorias]   = useState<any[]>([]);
  const [filtrosCat,   setFiltrosCat]   = useState<string[]>(
    categoriaURL ? [categoriaURL] : []
  );
  const [filtroPrecios, setFiltroPrecios] = useState<RangoPrecio[]>([]);
  const [filtrosEstilo, setFiltrosEstilo] = useState<Estilo[]>([]);
  const [orden,   setOrden]   = useState("populares");
  const [vista,   setVista]   = useState<"grid"|"lista">("grid");
  const [pagina,  setPagina]  = useState(1);
  const [cargando,setCargando]= useState(true);
  const { agregar } = useCarrito();
  const [carrito, setCarrito] = useState<number[]>([]);
  const POR_PAGINA = 12;

  // Cuando cambia la URL actualiza el filtro
  useEffect(() => {
    if (categoriaURL) {
      setFiltrosCat([categoriaURL]);
      setPagina(1);
    } else {
      setFiltrosCat([]);
    }
  }, [categoriaURL]);

  useEffect(() => {
    Promise.all([productosAPI.getAll(), categoriasAPI.getAll()])
      .then(([prods, cats]) => {
        setProductos(prods);
        setCategorias(cats);
      })
      .finally(() => setCargando(false));
  }, []);

  const toggleCat = (slug: string) => {
    setFiltrosCat(prev =>
      prev.includes(slug) ? prev.filter(s => s !== slug) : [...prev, slug]
    );
    setPagina(1);
  };

  const togglePrecio = (r: RangoPrecio) => {
    setFiltroPrecios(prev =>
      prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r]
    );
    setPagina(1);
  };

  const toggleEstilo = (e: Estilo) => {
    setFiltrosEstilo(prev =>
      prev.includes(e) ? prev.filter(x => x !== e) : [...prev, e]
    );
    setPagina(1);
  };

  const limpiarTodo = () => {
    setFiltrosCat([]);
    setFiltroPrecios([]);
    setFiltrosEstilo([]);
    setPagina(1);
  };

  // ── Filtrado ────────────────────────────────────────────────────────────────
  const filtrados = productos
    .filter(p => {
      const nombre  = (p.nombre           || "").toLowerCase();
      const catNom  = (p.categoria_nombre || "").toLowerCase();
      const catSlug = (p.categoria_slug   || "").toLowerCase();
      const precio  = Number(p.precio_oferta || p.precio);

      // Filtro por categoría — compara slug exacto
      if (filtrosCat.length > 0) {
        const coincide = filtrosCat.some(f =>
          catSlug === f.toLowerCase() ||
          catSlug.includes(f.toLowerCase()) ||
          catNom.includes(f.toLowerCase())
        );
        if (!coincide) return false;
      }

      // Filtro precio
      if (filtroPrecios.length > 0) {
        if (!filtroPrecios.some(r => precioEnRango(precio, r))) return false;
      }

      // Filtro estilo
      if (filtrosEstilo.length > 0) {
        if (!filtrosEstilo.some(e => productoTieneEstilo(nombre, catNom, e))) return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (orden === "precio-asc")  return Number(a.precio) - Number(b.precio);
      if (orden === "precio-desc") return Number(b.precio) - Number(a.precio);
      return Number(b.destacado)   - Number(a.destacado);
    });

  const totalPags = Math.ceil(filtrados.length / POR_PAGINA);
  const paginados = filtrados.slice((pagina-1)*POR_PAGINA, pagina*POR_PAGINA);
  const hayFiltros = filtrosCat.length > 0 || filtroPrecios.length > 0 || filtrosEstilo.length > 0;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>

      {/* Header */}
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "32px 32px 16px" }}>
        <h1 style={{ fontWeight: 900, fontSize: 32, color: "var(--text-dark)", letterSpacing: 1 }}>
          PRODUCTOS
        </h1>
        {hayFiltros && (
          <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
            {filtrosCat.map(f => (
              <span key={f} style={{
                background: "var(--teal)", color: "#fff",
                padding: "4px 12px", borderRadius: 20,
                fontSize: 12, fontWeight: 700,
                display: "flex", alignItems: "center", gap: 6,
              }}>
                {categorias.find(c => c.slug === f)?.nombre || f}
                <button onClick={() => toggleCat(f)} style={{
                  background: "none", border: "none", color: "#fff",
                  cursor: "pointer", fontSize: 14, lineHeight: 1, padding: 0,
                }}>×</button>
              </span>
            ))}
            <button onClick={limpiarTodo} style={{
              background: "none", border: "1px solid var(--border)",
              color: "var(--text-soft)", padding: "4px 12px",
              borderRadius: 20, fontSize: 12, cursor: "pointer",
            }}>Limpiar todo</button>
          </div>
        )}
      </div>

      {/* Layout */}
      <div style={{
        maxWidth: 1280, margin: "0 auto", padding: "0 32px 60px",
        display: "flex", gap: 28, alignItems: "flex-start",
      }}>

        {/* ── Sidebar ── */}
        <aside style={{
          width: 210, flexShrink: 0, background: "#fff",
          borderRadius: 10, border: "1px solid var(--border)",
          padding: "20px 16px", position: "sticky", top: 90,
        }}>

          {/* Categoría */}
          <SidebarSection titulo="Categoría">
            {categorias.map(cat => (
              <label key={cat.slug} style={{
                display: "flex", alignItems: "center",
                gap: 8, marginBottom: 8, cursor: "pointer",
                padding: "6px 8px", borderRadius: 6,
                background: filtrosCat.includes(cat.slug) ? "var(--teal-bg)" : "transparent",
                transition: "background .15s",
              }}>
                <input
                  type="checkbox"
                  checked={filtrosCat.includes(cat.slug)}
                  onChange={() => toggleCat(cat.slug)}
                  style={{ accentColor: "var(--teal)", width: 15, height: 15, cursor: "pointer" }}
                />
                <span style={{
                  fontSize: 13,
                  color: filtrosCat.includes(cat.slug) ? "var(--teal)" : "var(--text-mid)",
                  fontWeight: filtrosCat.includes(cat.slug) ? 700 : 400,
                  flex: 1,
                }}>{cat.nombre}</span>
              </label>
            ))}
          </SidebarSection>

          {/* Precio */}
          <SidebarSection titulo="Precio">
            {([
              ["lt150",   "Menos de S/150"],
              ["150-500", "S/150 - S/500"],
              ["500-900", "S/500 - S/900"],
              ["gt900",   "Más de S/900"],
            ] as [RangoPrecio, string][]).map(([val, label]) => (
              <CheckItem key={val} label={label}
                checked={filtroPrecios.includes(val)}
                onChange={() => togglePrecio(val)} />
            ))}
          </SidebarSection>

          {/* Estilo */}
          <SidebarSection titulo="Estilo">
            {([
              ["ergonomico", "Ergonómico"],
              ["moderno",    "Moderno"],
              ["clasico",    "Clásico"],
              ["nordico",    "Nórdico"],
            ] as [Estilo, string][]).map(([val, label]) => (
              <CheckItem key={val} label={label}
                checked={filtrosEstilo.includes(val)}
                onChange={() => toggleEstilo(val)} />
            ))}
          </SidebarSection>

          {hayFiltros && (
            <button onClick={limpiarTodo} style={{
              width: "100%", marginTop: 8, padding: "8px",
              background: "var(--teal-bg)", color: "var(--teal)",
              border: "1px solid var(--teal-pale)", borderRadius: 6,
              fontWeight: 700, fontSize: 12, cursor: "pointer",
            }}>✕ Limpiar filtros</button>
          )}
        </aside>

        {/* ── Contenido ── */}
        <div style={{ flex: 1, minWidth: 0 }}>

          {/* Barra superior */}
          <div style={{
            display: "flex", justifyContent: "space-between",
            alignItems: "center", marginBottom: 20,
            flexWrap: "wrap", gap: 10,
          }}>
            <span style={{ fontSize: 13, color: "var(--text-soft)" }}>
              {cargando ? "Cargando..." : (
                <>
                  Mostrando <strong>{filtrados.length === 0 ? 0 : (pagina-1)*POR_PAGINA+1}</strong>–
                  <strong>{Math.min(pagina*POR_PAGINA, filtrados.length)}</strong> de{" "}
                  <strong>{filtrados.length}</strong> productos
                  {hayFiltros && <span style={{ color:"var(--teal)", fontWeight:700 }}> (filtrado)</span>}
                </>
              )}
            </span>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <select value={orden} onChange={e => setOrden(e.target.value)} style={{
                padding: "7px 12px", borderRadius: 5,
                border: "1px solid var(--border)", fontSize: 12,
                fontFamily: "Montserrat,sans-serif", color: "var(--text-mid)",
              }}>
                <option value="populares">Más Populares</option>
                <option value="precio-asc">Precio: Menor a Mayor</option>
                <option value="precio-desc">Precio: Mayor a Menor</option>
              </select>
              <div style={{ display: "flex", gap: 4 }}>
                {(["grid","lista"] as const).map(v => (
                  <button key={v} onClick={() => setVista(v)} style={{
                    padding: "7px 12px", borderRadius: 5,
                    border: "1px solid var(--border)",
                    background: vista === v ? "var(--teal)" : "#fff",
                    color: vista === v ? "#fff" : "var(--text-mid)",
                    fontWeight: 700, fontSize: 11, cursor: "pointer",
                  }}>
                    {v === "grid" ? "⊞" : "≡"} {v.charAt(0).toUpperCase()+v.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sin resultados */}
          {!cargando && filtrados.length === 0 && (
            <div style={{
              textAlign: "center", padding: "60px 20px",
              background: "#fff", borderRadius: 12,
              border: "1px solid var(--border)",
            }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
              <p style={{ fontWeight: 700, fontSize: 16, color: "var(--text-dark)", marginBottom: 8 }}>
                No se encontraron productos
              </p>
              <p style={{ fontSize: 13, color: "var(--text-soft)", marginBottom: 20 }}>
                Prueba seleccionando otra categoría o limpiando los filtros
              </p>
              <button onClick={limpiarTodo} style={{
                background: "var(--teal)", color: "#fff", border: "none",
                borderRadius: 6, padding: "10px 24px",
                fontWeight: 700, fontSize: 13, cursor: "pointer",
              }}>Ver todos los productos</button>
            </div>
          )}

          {/* Skeletons */}
          {cargando && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
              {[...Array(9)].map((_,i) => (
                <div key={i} style={{
                  height: 320, borderRadius: 10,
                  background: "linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%)",
                  backgroundSize: "200% 100%", animation: "shimmer 1.5s infinite",
                }} />
              ))}
            </div>
          )}

          {/* Grid productos */}
          {!cargando && filtrados.length > 0 && (
            <div style={{
              display: "grid",
              gridTemplateColumns: vista === "grid" ? "repeat(3,1fr)" : "1fr",
              gap: 20,
            }}>
              {paginados.map((p, idx) => (
                <div key={p.id} style={{
                  background: "#fff",
                  border: "1.5px solid var(--border)",
                  borderRadius: 10, overflow: "hidden",
                  transition: "transform .2s, box-shadow .2s",
                  display: vista === "lista" ? "flex" : "block",
                  alignItems: "center", position: "relative",
                }}
                  onMouseEnter={e => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.transform = "translateY(-4px)";
                    el.style.boxShadow = "0 12px 32px rgba(13,148,136,0.13)";
                    el.style.borderColor = "var(--teal-light)";
                  }}
                  onMouseLeave={e => {
                    const el = e.currentTarget as HTMLElement;
                    el.style.transform = "translateY(0)";
                    el.style.boxShadow = "none";
                    el.style.borderColor = "var(--border)";
                  }}
                >
                  {/* Badge oferta */}
                  {p.precio_oferta && Number(p.precio_oferta) > 0 && (
                    <div style={{
                      position: "absolute", top: 8, left: 8, zIndex: 2,
                      background: "#ef4444", color: "#fff",
                      fontWeight: 800, fontSize: 9, letterSpacing: 1,
                      padding: "3px 8px", borderRadius: 20,
                    }}>
                      -{Math.round((1 - Number(p.precio_oferta)/Number(p.precio))*100)}%
                    </div>
                  )}

                  {/* Imagen */}
                  <Link href={`/productos/${p.slug}`} style={{ display: "block" }}>
                    <div style={{
                      height: vista === "lista" ? 130 : 240,
                      width: vista === "lista" ? 150 : "100%",
                      flexShrink: 0, background: "#f8fafc",
                      display: "flex", alignItems: "center",
                      justifyContent: "center", overflow: "hidden",
                    }}>
                      <img
                        src={p.imagen_url}
                        alt={p.nombre}
                        style={{
                          width: "100%", height: "100%",
                          objectFit: "contain", padding: 10,
                          transition: "transform .3s",
                        }}
                        onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.06)")}
                        onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
                        onError={e => {
                          (e.currentTarget as HTMLImageElement).src =
                            "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=400&q=80";
                        }}
                      />
                    </div>
                  </Link>

                  <div style={{ padding: "14px 16px 18px", flex: 1 }}>
                    {/* Nombre */}
                    <Link href={`/productos/${p.slug}`} style={{ textDecoration: "none" }}>
                      <div style={{
                        fontWeight: 700, fontSize: 13.5,
                        color: "var(--text-dark)", marginBottom: 4,
                        lineHeight: 1.4,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical" as any,
                        overflow: "hidden",
                      }}
                        onMouseEnter={e => (e.currentTarget.style.color = "var(--teal)")}
                        onMouseLeave={e => (e.currentTarget.style.color = "var(--text-dark)")}
                      >{p.nombre}</div>
                    </Link>

                    {/* Categoría */}
                    <div style={{
                      fontSize: 10, fontWeight: 600, color: "var(--teal)",
                      letterSpacing: 1, textTransform: "uppercase", marginBottom: 6,
                    }}>{p.categoria_nombre}</div>

                    {/* Estrellas */}
                    <div style={{ color: "#f59e0b", fontSize: 11, marginBottom: 8 }}>
                      {STARS}
                    </div>

                    {/* Precio */}
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                      <span style={{ fontWeight: 800, fontSize: 16, color: "var(--teal)" }}>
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

                    {/* Botón Añadir Carrito */}
                    <button
                      onClick={() => agregar(p)}
                      style={{
                        width: vista === "lista" ? "auto" : "100%",
                        padding: "10px 16px",
                        background: "var(--teal)",
                        color: "#fff", border: "none", borderRadius: 5,
                        fontWeight: 800, fontSize: 11, letterSpacing: 1.2,
                        cursor: "pointer", textTransform: "uppercase",
                        transition: "background .2s",
                        fontFamily: "Montserrat,sans-serif",
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = "var(--teal-dark)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "var(--teal)")}
                    >
                      AÑADIR AL CARRITO
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Paginación */}
          {!cargando && totalPags > 1 && (
            <div style={{
              marginTop: 40, display: "flex",
              flexDirection: "column", alignItems: "center", gap: 12,
            }}>
              <p style={{ fontSize: 13, color: "var(--text-soft)" }}>
                Página {pagina} de {totalPags} — {filtrados.length} productos
              </p>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
                <PagBtn label="« ANTERIOR"
                  onClick={() => { setPagina(p => Math.max(1,p-1)); scrollTop(); }}
                  disabled={pagina===1} />

                {[...Array(totalPags)].map((_,i) => {
                  const n = i+1;
                  const mostrar = n===1 || n===totalPags || Math.abs(n-pagina)<=1;
                  if (!mostrar) return null;
                  return (
                    <span key={n} style={{ display:"flex", alignItems:"center", gap:4 }}>
                      {n===2 && pagina>3 && <span style={{color:"#94a3b8",fontSize:14}}>…</span>}
                      <button onClick={() => { setPagina(n); scrollTop(); }} style={{
                        width:36, height:36, borderRadius:6,
                        border: pagina===n ? "2px solid var(--teal)" : "1.5px solid var(--border)",
                        background: pagina===n ? "var(--teal)" : "#fff",
                        color: pagina===n ? "#fff" : "var(--text-mid)",
                        fontWeight: pagina===n ? 800 : 600,
                        fontSize:13, cursor:"pointer", transition:"all .2s",
                      }}>{n}</button>
                      {n===totalPags-1 && pagina<totalPags-2 && <span style={{color:"#94a3b8",fontSize:14}}>…</span>}
                    </span>
                  );
                })}

                <PagBtn label="SIGUIENTE »"
                  onClick={() => { setPagina(p => Math.min(totalPags,p+1)); scrollTop(); }}
                  disabled={pagina===totalPags} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Componentes auxiliares ────────────────────────────────────────────────────
function SidebarSection({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  const [abierto, setAbierto] = useState(true);
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{
        display: "flex", justifyContent: "space-between",
        alignItems: "center", marginBottom: 10, cursor: "pointer",
        borderBottom: "1px solid var(--border)", paddingBottom: 8,
      }} onClick={() => setAbierto(a => !a)}>
        <span style={{ fontWeight: 800, fontSize: 13, color: "var(--text-dark)" }}>{titulo}</span>
        <span style={{
          fontSize: 12, color: "var(--teal)",
          transform: abierto ? "rotate(0deg)" : "rotate(180deg)",
          transition: "transform .2s", display: "inline-block",
        }}>∧</span>
      </div>
      {abierto && <div style={{ marginTop: 8 }}>{children}</div>}
    </div>
  );
}

function CheckItem({ label, checked, onChange }: {
  label: string; checked: boolean; onChange: () => void;
}) {
  return (
    <label style={{
      display: "flex", alignItems: "center",
      gap: 8, marginBottom: 7, cursor: "pointer",
    }}>
      <input type="checkbox" checked={checked} onChange={onChange}
        style={{ accentColor: "var(--teal)", width: 14, height: 14 }} />
      <span style={{
        fontSize: 12.5,
        color: checked ? "var(--teal)" : "var(--text-mid)",
        fontWeight: checked ? 700 : 400,
      }}>{label}</span>
    </label>
  );
}

function PagBtn({ label, onClick, disabled }: {
  label: string; onClick: () => void; disabled: boolean;
}) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      padding: "8px 16px", borderRadius: 6,
      border: "1.5px solid var(--border)",
      background: disabled ? "#f8fafc" : "#fff",
      color: disabled ? "#cbd5e1" : "var(--text-mid)",
      fontWeight: 700, fontSize: 11.5,
      cursor: disabled ? "not-allowed" : "pointer",
      transition: "all .2s",
    }}
      onMouseEnter={e => {
        if (!disabled) {
          const el = e.currentTarget as HTMLElement;
          el.style.borderColor = "var(--teal)";
          el.style.color = "var(--teal)";
        }
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.borderColor = "var(--border)";
        el.style.color = disabled ? "#cbd5e1" : "var(--text-mid)";
      }}
    >{label}</button>
  );
}

export default function ProductosPage() {
  return (
    <Suspense fallback={
      <div style={{
        minHeight: "60vh", display: "flex",
        alignItems: "center", justifyContent: "center",
        fontSize: 14, color: "var(--text-soft)",
      }}>
        Cargando productos...
      </div>
    }>
      <ProductosContent />
    </Suspense>
  );
}