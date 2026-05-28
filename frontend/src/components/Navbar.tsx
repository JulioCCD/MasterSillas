"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCarrito } from "@/context/CarritoContext";

const LINKS = [
  { label: "INICIO",      href: "/" },
  { label: "PRODUCTOS",   href: "/productos" },
  { label: "COLECCIONES", href: "/colecciones" },
  { label: "NOSOTROS",    href: "/nosotros" },
  { label: "BLOG",        href: "/blog" },
  { label: "CONTACTO",    href: "/contacto" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const links = ["INICIO", "PRODUCTOS", "COLECCIONES", "NOSOTROS", "BLOG", "CONTACTO"];
  const { totalItems } = useCarrito();
  
  return (
    <>
      <nav style={{
        position: "sticky", top: 0, zIndex: 100,
        background: "var(--teal)",
        boxShadow: "0 2px 12px rgba(0,0,0,0.15)",
      }}>
        <div style={{
          maxWidth: 1280, margin: "0 auto",
          padding: "0 32px",
          display: "flex", alignItems: "center",
          justifyContent: "space-between",
          height: 70,
        }}>

          {/* ── Logo ── */}
          <div style={{
            display: "flex", alignItems: "center", gap: 12,
            cursor: "pointer",
          }}>
            <div style={{
              width: 60, height: 60, borderRadius: "50%",
              background: "var(--white)",
              display: "flex", alignItems: "center", justifyContent: "center",
              overflow: "hidden",
              boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
              }}>

              {/* Logo con SVG de silla */}
              <img src="/images/logo2.png"alt="Logo" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
              
            </div>
            <div>
              <div style={{
                fontWeight: 900, fontSize: 15,
                color: "var(--white)", letterSpacing: 2,
                lineHeight: 1,
              }}>MASTER</div>
              <div style={{
                fontWeight: 700, fontSize: 11,
                color: "var(--teal-pale)", letterSpacing: 3,
              }}>SILLAS</div>
            </div>
          </div>

          {/* ── Links escritorio ── */}
          <ul style={{
            display: "flex", gap: 36, alignItems: "center",
          }}>
            {LINKS.map(({ label, href }) => {
              const activo = pathname === href;
              return (
                <li key={href}>
                  <Link href={href} style={{
                    fontWeight: 700, fontSize: 12.5,
                    letterSpacing: 1.2, color: "var(--white)",
                    textDecoration: "none",
                    opacity: activo ? 1 : 0.85,
                    borderBottom: activo
                      ? "2px solid var(--white)"
                      : "2px solid transparent",
                    paddingBottom: 3,
                    transition: "opacity .2s, border-color .2s",
                  }}>{label}</Link>
                </li>
              );
            })}
          </ul>

          {/* ── Iconos ── */}
          <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
            {/* ── Buscar ── */}
            <button style={{ background: "none", border: "none", color: "var(--white)", padding: 4 }}>
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
            </button>

            <button style={{ background: "none", border: "none", color: "var(--white)", padding: 4 }}>
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </button>
            {/* ── Carrito Compras ── */}
            <Link href="/carrito" style={{ position: "relative", color: "var(--white)", padding: 4, display: "flex" }}>
              <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
              {totalItems > 0 && (
                <span style={{
                  position: "absolute", top: -6, right: -6,
                  background: "#0f554f", color: "#fff",
                  width: 18, height: 18, borderRadius: "50%",
                  fontSize: 10, fontWeight: 900,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  animation: "pulse .3s ease",
                }}>{totalItems}</span>
              )}
            </Link>
          </div>

        </div>
      </nav>

      <style>{`
        @media (max-width: 768px) {
          nav ul { display: none !important; }
        }
      `}</style>
    </>
  );
}