"use client";
import Link from "next/link";
import { useCarrito } from "@/context/CarritoContext";

export default function CarritoPage() {
  const { items, total, totalItems, quitar, cambiarQty, vaciar } = useCarrito();

  if (items.length === 0) return (
    <div style={{
      minHeight: "60vh", display: "flex",
      flexDirection: "column", alignItems: "center",
      justifyContent: "center", gap: 16,
    }}>
      <div style={{ fontSize: 64 }}>🛒</div>
      <h2 style={{ fontWeight: 900, fontSize: 22, color: "var(--text-dark)" }}>
        Tu carrito está vacío
      </h2>
      <p style={{ color: "var(--text-soft)", fontSize: 14 }}>
        Agrega productos para continuar
      </p>
      <Link href="/productos" style={{
        background: "var(--teal)", color: "#fff",
        padding: "12px 28px", borderRadius: 8,
        fontWeight: 800, fontSize: 13, textDecoration: "none",
      }}>Ver Productos</Link>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 32px" }}>

        <h1 style={{ fontWeight: 900, fontSize: 28, marginBottom: 8 }}>
          🛒 Mi Carrito
        </h1>
        <p style={{ color: "var(--text-soft)", fontSize: 14, marginBottom: 32 }}>
          {totalItems} producto{totalItems !== 1 ? "s" : ""}
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 28, alignItems: "start" }}>

          {/* Lista de productos */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {items.map(item => (
              <div key={item.id} style={{
                background: "#fff", borderRadius: 12,
                border: "1.5px solid var(--border)",
                padding: "16px", display: "flex",
                gap: 16, alignItems: "center",
              }}>
                {/* Imagen */}
                <div style={{
                  width: 90, height: 90, borderRadius: 8,
                  background: "var(--teal-bg)", flexShrink: 0,
                  overflow: "hidden", display: "flex",
                  alignItems: "center", justifyContent: "center",
                }}>
                  {item.imagen_url ? (
                    <img src={item.imagen_url} alt={item.nombre}
                      style={{ width: "100%", height: "100%", objectFit: "contain", padding: 4 }} />
                  ) : <span style={{ fontSize: 32 }}>🪑</span>}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Link href={`/productos/${item.slug}`} style={{
                    fontWeight: 700, fontSize: 14, color: "var(--text-dark)",
                    textDecoration: "none", lineHeight: 1.4,
                    display: "block", marginBottom: 4,
                  }}
                    onMouseEnter={e => (e.currentTarget.style.color = "var(--teal)")}
                    onMouseLeave={e => (e.currentTarget.style.color = "var(--text-dark)")}
                  >{item.nombre}</Link>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "var(--teal)" }}>
                    S/ {item.precio.toFixed(2)}
                  </div>
                </div>

                {/* Cantidad */}
                <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
                  <button onClick={() => cambiarQty(item.id, item.cantidad - 1)} style={{
                    width: 32, height: 32, borderRadius: "6px 0 0 6px",
                    border: "1.5px solid var(--border)", borderRight: "none",
                    background: "#f8fafc", cursor: "pointer", fontSize: 16,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>−</button>
                  <div style={{
                    width: 40, height: 32, display: "flex",
                    alignItems: "center", justifyContent: "center",
                    border: "1.5px solid var(--border)",
                    fontSize: 13, fontWeight: 700,
                  }}>{item.cantidad}</div>
                  <button onClick={() => cambiarQty(item.id, item.cantidad + 1)} style={{
                    width: 32, height: 32, borderRadius: "0 6px 6px 0",
                    border: "1.5px solid var(--border)", borderLeft: "none",
                    background: "#f8fafc", cursor: "pointer", fontSize: 16,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>+</button>
                </div>

                {/* Subtotal */}
                <div style={{
                  fontWeight: 800, fontSize: 15, color: "var(--text-dark)",
                  minWidth: 80, textAlign: "right",
                }}>
                  S/ {(item.precio * item.cantidad).toFixed(2)}
                </div>

                {/* Eliminar */}
                <button onClick={() => quitar(item.id)} style={{
                  width: 32, height: 32, borderRadius: "50%",
                  background: "#fee2e2", border: "none",
                  cursor: "pointer", color: "#dc2626",
                  fontSize: 14, display: "flex",
                  alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                }}>✕</button>
              </div>
            ))}

            <button onClick={vaciar} style={{
              alignSelf: "flex-start", background: "none",
              border: "1px solid var(--border)", color: "var(--text-soft)",
              padding: "8px 16px", borderRadius: 6, cursor: "pointer",
              fontSize: 12, fontFamily: "Montserrat,sans-serif",
            }}>🗑 Vaciar carrito</button>
          </div>

          {/* Resumen del pedido */}
          <div style={{
            background: "#fff", borderRadius: 12,
            border: "1.5px solid var(--border)",
            padding: "24px", position: "sticky", top: 90,
          }}>
            <h3 style={{ fontWeight: 800, fontSize: 16, marginBottom: 20, color: "var(--text-dark)" }}>
              Resumen del pedido
            </h3>

            {items.map(item => (
              <div key={item.id} style={{
                display: "flex", justifyContent: "space-between",
                fontSize: 13, color: "var(--text-soft)",
                marginBottom: 8,
              }}>
                <span style={{ flex: 1, marginRight: 8, overflow: "hidden",
                  textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {item.nombre} ×{item.cantidad}
                </span>
                <span style={{ fontWeight: 600, color: "var(--text-dark)", flexShrink: 0 }}>
                  S/ {(item.precio * item.cantidad).toFixed(2)}
                </span>
              </div>
            ))}

            <div style={{ borderTop: "1px solid var(--border)", margin: "16px 0" }} />

            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontSize: 13, color: "var(--text-soft)" }}>Subtotal</span>
              <span style={{ fontSize: 13, fontWeight: 600 }}>S/ {total.toFixed(2)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
              <span style={{ fontSize: 13, color: "var(--text-soft)" }}>Envío</span>
              <span style={{ fontSize: 13, color: "#22c55e", fontWeight: 600 }}>Por cotizar</span>
            </div>

            <div style={{
              display: "flex", justifyContent: "space-between",
              marginBottom: 24, padding: "12px 0",
              borderTop: "2px solid var(--border)",
            }}>
              <span style={{ fontWeight: 800, fontSize: 16 }}>Total</span>
              <span style={{ fontWeight: 900, fontSize: 20, color: "var(--teal)" }}>
                S/ {total.toFixed(2)}
              </span>
            </div>

            {/* Botón checkout */}
            <Link href="/checkout" style={{
              display: "block", width: "100%", padding: "14px",
              background: "var(--teal)", color: "#fff", textAlign: "center",
              fontWeight: 800, fontSize: 14, letterSpacing: 1,
              borderRadius: 8, textDecoration: "none",
              boxShadow: "0 4px 14px rgba(13,148,136,0.3)",
              transition: "background .2s",
            }}
              onMouseEnter={e => (e.currentTarget.style.background = "var(--teal-dark)")}
              onMouseLeave={e => (e.currentTarget.style.background = "var(--teal)")}
            >
              Proceder al Pago →
            </Link>

            <Link href="/productos" style={{
              display: "block", textAlign: "center", marginTop: 14,
              fontSize: 13, color: "var(--teal)", fontWeight: 600,
            }}>← Seguir comprando</Link>
          </div>
        </div>
      </div>
    </div>
  );
}