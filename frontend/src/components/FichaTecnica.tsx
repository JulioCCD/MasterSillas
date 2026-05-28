"use client";
import { useState } from "react";

interface FichaTecnicaProps {
  producto: any;
  estilo?: string;
}

export default function FichaTecnica({ producto }: FichaTecnicaProps) {
  const [generando, setGenerando] = useState(false);

  const descargarPDF = async () => {
    setGenerando(true);
    try {
      // Si tiene URL de PDF en la BD, descargarlo directamente
      if (producto.ficha_tecnica) {
        const link = document.createElement("a");
        link.href = producto.ficha_tecnica;
        link.download = `ficha-tecnica-${producto.slug}.pdf`;
        link.target = "_blank";
        link.click();
        setGenerando(false);
        return;
      }

      // Si no tiene PDF, generar uno automáticamente con jspdf
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      const teal    = [13, 148, 136]  as [number,number,number];
      const dark    = [15, 23, 42]    as [number,number,number];
      const soft    = [100, 116, 139] as [number,number,number];
      const white   = [255, 255, 255] as [number,number,number];
      const lightBg = [240, 253, 250] as [number,number,number];

      const W = 210; // ancho A4
      const M = 20;  // margen

      // ── Header ──────────────────────────────────────────────────────────
      doc.setFillColor(...teal);
      doc.rect(0, 0, W, 40, "F");

      doc.setTextColor(...white);
      doc.setFontSize(22);
      doc.setFont("helvetica", "bold");
      doc.text("MASTER SILLAS", M, 18);

      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.text("La Excelencia en Cada Asiento", M, 26);

      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text("FICHA TÉCNICA", W - M, 18, { align: "right" });
      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.text(`SKU: MS-${String(producto.id).padStart(4,"0")}`, W - M, 26, { align: "right" });

      // ── Nombre del producto ──────────────────────────────────────────────
      doc.setTextColor(...dark);
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      const nombre = doc.splitTextToSize(producto.nombre, W - (M*2));
      doc.text(nombre, M, 56);

      // Línea decorativa
      doc.setDrawColor(...teal);
      doc.setLineWidth(0.8);
      doc.line(M, 64, W - M, 64);

      // ── Categoría + precio ───────────────────────────────────────────────
      let y = 74;

      doc.setFillColor(...lightBg);
      doc.roundedRect(M, y, (W - M*2)/2 - 4, 22, 3, 3, "F");
      doc.roundedRect(W/2 + 4, y, (W - M*2)/2 - 4, 22, 3, 3, "F");

      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...soft);
      doc.text("CATEGORÍA", M + 6, y + 7);
      doc.text("PRECIO", W/2 + 10, y + 7);

      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...dark);
      doc.text(producto.categoria_nombre || "—", M + 6, y + 16);

      const precio = Number(producto.precio_oferta || producto.precio);
      doc.text(`S/ ${precio.toFixed(2)}`, W/2 + 10, y + 16);

      y += 34;

      // ── Descripción ──────────────────────────────────────────────────────
      if (producto.descripcion) {
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(...teal);
        doc.text("DESCRIPCIÓN", M, y);
        y += 6;

        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(...dark);
        const desc = doc.splitTextToSize(producto.descripcion, W - M*2);
        doc.text(desc, M, y);
        y += desc.length * 5 + 8;
      }

      // ── Especificaciones técnicas ────────────────────────────────────────
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...teal);
      doc.text("ESPECIFICACIONES TÉCNICAS", M, y);
      y += 8;

      const specs = [
        ["Altura total",          "94 cm"],
        ["Ancho total",           "56 cm"],
        ["Profundidad total",     "62 cm"],
        ["Altura del asiento",    "44 cm"],
        ["Ancho del asiento",     "46 cm"],
        ["Ancho del respaldo",    "41 cm"],
        ["Capacidad de peso",     "120 kg"],
        ["Material estructura",   "Acero cromado"],
        ["Stock disponible",      `${producto.stock} unidades`],
        ["Garantía",              "12 meses"],
        ["Envío",                 "A nivel nacional"],
      ];

      specs.forEach(([k, v], i) => {
        const bg = i % 2 === 0 ? lightBg : white;
        doc.setFillColor(...bg);
        doc.rect(M, y - 4, W - M*2, 10, "F");

        doc.setFontSize(9);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(...soft);
        doc.text(k, M + 4, y + 3);

        doc.setFont("helvetica", "normal");
        doc.setTextColor(...dark);
        doc.text(v, W - M - 4, y + 3, { align: "right" });

        y += 10;
      });

      y += 8;

      // ── Características ──────────────────────────────────────────────────
      if (y < 230) {
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(...teal);
        doc.text("CARACTERÍSTICAS PRINCIPALES", M, y);
        y += 8;

        const caracteristicas = [
          "Estructura resistente de alta calidad para uso intensivo",
          "Diseño ergonómico que cuida la postura y reduce la fatiga",
          "Materiales seleccionados para máxima durabilidad",
          "Fácil limpieza y mantenimiento",
          "Cumple con normas de calidad y seguridad",
        ];

        caracteristicas.forEach(c => {
          doc.setFontSize(9);
          doc.setFont("helvetica", "normal");
          doc.setTextColor(...dark);
          doc.text(`• ${c}`, M + 4, y);
          y += 7;
        });
      }

      // ── Footer ───────────────────────────────────────────────────────────
      doc.setFillColor(...teal);
      doc.rect(0, 272, W, 25, "F");

      doc.setTextColor(...white);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.text("Master Sillas S.A.C.  |  ventas@mastersillas.com  |  Lima, Perú", W/2, 281, { align: "center" });
      doc.text(`Ficha generada el ${new Date().toLocaleDateString("es-PE")}`, W/2, 289, { align: "center" });

      // Descargar
      const nombre_archivo = `ficha-tecnica-${(producto.slug || "producto").slice(0,40)}.pdf`;
      doc.save(nombre_archivo);

    } catch (err) {
      console.error("Error generando PDF:", err);
      alert("Error al generar la ficha técnica. Inténtalo de nuevo.");
    } finally {
      setGenerando(false);
    }
  };
  {/* Boton Ficha Técnica*/}
  return (
    <button
      onClick={descargarPDF}
      disabled={generando}
      style={{
        display: "flex", alignItems: "center", justifyContent: "center",
        gap: 10, width: "200", padding: "22px 50px",
        background: generando ? "#b91c1c" : "#dc2626",
        color: "#fff", border: "none", borderRadius: 6,
        fontWeight: 800, fontSize: 13, letterSpacing: 0.5,
        cursor: generando ? "not-allowed" : "pointer",
        transition: "background .2s, transform .15s",
        fontFamily: "Montserrat, sans-serif",
        boxShadow: "0 2px 10px rgba(220,38,38,0.3)"
      }}
      onMouseEnter={e => {
        if (!generando) {
          const el = e.currentTarget as HTMLElement;
          el.style.background = "#b91c1c";
          el.style.transform = "translateY(-1px)";
          el.style.boxShadow = "0 6px 16px rgba(220,38,38,0.4)";
        }
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.background = generando ? "#b91c1c" : "#dc2626";
        el.style.transform = "translateY(0)";
        el.style.boxShadow = "0 3px 10px rgba(220,38,38,0.3)";
      }}
    >
      {generando ? (
        <>
          <div style={{
            width: 16, height: 16, borderRadius: "50%",
            border: "3px solid rgba(255,255,255,0.3)",
            borderTopColor: "#fff",
            animation: "spin .8s linear infinite",
          }} />
          Generando PDF...
        </>
      ) : (
        <>
          {/* Ícono PDF */}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10 9 9 9 8 9"/>
          </svg>
          FICHA TÉCNICA
        </>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </button>
  );
}