"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { categoriasAPI, productosAPI } from "@/lib/api";
import type { JSX } from "react";

// SVG icons por categoría — igual que la imagen de referencia
const IMAGENES_CAT: Record<string, string> = {
  presidenciales: "https://res.cloudinary.com/dsflyeyok/image/upload/v1777853618/city-cafe_qhs9r6.jpg", 
  gerenciales:    "https://res.cloudinary.com/dsflyeyok/image/upload/v1777853114/clasic_jfdbo9.jpg",
  espera:         "https://res.cloudinary.com/dsflyeyok/image/upload/v1777852762/2-tapizado-completo2_fpfwad.jpg",
  interlocutora:  "https://res.cloudinary.com/dsflyeyok/image/upload/v1778001531/Interlocutora-apolo_u8o1jl.png",
  universitaria:  "https://res.cloudinary.com/dsflyeyok/image/upload/v1777854102/vigo-tablero_nrqvwt.jpg",
  ejecutiva:      "https://res.cloudinary.com/dsflyeyok/image/upload/v1777852904/fone-cromada_hbxguz.jpg",
  butacas:        "https://res.cloudinary.com/dsflyeyok/image/upload/v1777011221/rojo-tablero1_dfno5j.png",
};
function CatCard({
  cat, conteo, onClick,
}: {
  cat: any; conteo: number; onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        width: 170, height: 170,
        borderRadius: "50%",
        overflow: "hidden",
        cursor: "pointer",
        flexShrink: 0,
        boxShadow: hovered
          ? "0 8px 28px rgba(0, 255, 234, 0.4)"
          : "0 2px 12px rgba(0,0,0,0.12)",
        transform: hovered ? "scale(1.06)" : "scale(1)",
        transition: "all .3s ease",
      }}
    >
      {/* Foto */}
      <img
        src={IMAGENES_CAT[cat.slug] || IMAGENES_CAT.espera}
        alt={cat.nombre}
        style={{
          width: "100%", height: "100%",
          objectFit: "cover",
          transform: hovered ? "scale(1.12)" : "scale(1)",
          transition: "transform .4s ease",
        }}
      />

      {/* Overlay */}
      <div style={{
        position: "absolute", inset: 0,
        background: hovered
          ? "rgba(13,148,136,0.75)"
          : "rgba(0,0,0,0.4)",
        transition: "background .3s",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: 16, textAlign: "center",
      }}>
        <span style={{
          color: "#fff", fontWeight: 900,
          fontSize: 13, letterSpacing: 1.5,
          textTransform: "uppercase",
          textShadow: "0 2px 6px rgba(0,0,0,0.5)",
          lineHeight: 1.3,
        }}>
          {cat.nombre.toUpperCase()}
        </span>

        {/* Cantidad — aparece en hover */}
        <span style={{
          color: "#fff", fontSize: 11.5,
          fontWeight: 600, marginTop: 8,
          background: "rgba(255,255,255,0.22)",
          padding: "3px 12px", borderRadius: 20,
          opacity: hovered ? 1 : 0,
          transform: hovered ? "translateY(0)" : "translateY(8px)",
          transition: "opacity .3s, transform .3s",
        }}>
          {conteo > 0 ? `${conteo} silla${conteo !== 1 ? "s" : ""}` : "Ver productos"}
        </span>
      </div>
    </div>
  );
}

export default function Categories() {
  const router = useRouter();
  const [categorias, setCategorias] = useState<any[]>([]);
  const [conteos,     setConteos]     = useState<Record<string, number>>({});

  useEffect(() => {
    // Cargar categorías
    categoriasAPI.getAll()
      .then(async (cats) => {
        setCategorias(cats);
        // Cargar conteo de productos por categoría
        const counts: Record<string, number> = {};
        await Promise.all(
          cats.map(async (cat: any) => {
            try {
              const prods = await productosAPI.getAll({ categoria: cat.slug });
              counts[cat.slug] = prods.length;
            } catch {
              counts[cat.slug] = 0;
            }
          })
        );
        setConteos(counts);
      })
      .catch(() => {
        setCategorias([
          { id:1, slug:"presidenciales", nombre:"Sillas Presidenciales" },
          { id:2, slug:"gerenciales",    nombre:"Sillas Gerenciales" },
          { id:3, slug:"espera",         nombre:"Sillas de Espera" },
          { id:4, slug:"interlocutora",  nombre:"Silla Interlocutora" },
          { id:5, slug:"universitaria",  nombre:"Silla Universitaria" },
          { id:6, slug:"ejecutiva",      nombre:"Silla Ejecutiva" },
          { id:7, slug:"butacas",        nombre:"Butacas" },
        ]);
      });
  }, []);

  const irA = (slug: string) => router.push(`/productos?categoria=${slug}`);

  // Dividir en filas: 3 - 2 - 1
  const fila1 = categorias.slice(0, 4);
  const fila2 = categorias.slice(4, 7);

  return (
    <section style={{
      maxWidth: 1100, margin: "50px auto",
      padding: "0 24px",
      }}>
      {/* Título sección */}
      <div style={{ marginBottom: 36 }}>
        <h2 style={{
          fontWeight: 900, fontSize: 26,
          color: "var(--text-dark)", marginBottom: 6,
        }}>Nuestras Categorías</h2>
        <p style={{
          fontSize: 14, color: "var(--text-soft)",
        }}>
          Descubre nuestras colecciones: productos innovadores y diseños exclusivos para cada espacio.
        </p>
      </div>
      
      {/* Grid de categorías */}
        <div style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
        }}>
        {/* Fila 1 — 3 */}
        <div style={{ display: "flex", gap: 25, justifyContent: "center", flexWrap: "wrap" }}>
          {fila1.map(cat => (
            <CatCard key={cat.slug} cat={cat}
              conteo={conteos[cat.slug] ?? 0}
              onClick={() => irA(cat.slug)} />
          ))}
        </div>

        {/* Fila 2 — 2 centradas */}
        {fila2.length > 0 && (
          <div style={{ display: "flex", gap: 24, justifyContent: "center", flexWrap: "wrap" }}>
            {fila2.map(cat => (
              <CatCard key={cat.slug} cat={cat}
                conteo={conteos[cat.slug] ?? 0}
                onClick={() => irA(cat.slug)} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}