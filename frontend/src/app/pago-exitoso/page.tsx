"use client";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";

function PagoExitosoContent() {
  const params  = useSearchParams();
  const pedidoId = params.get("pedido");
  const metodo   = params.get("metodo");

  const MENSAJES: Record<string, { titulo: string; desc: string; icon: string }> = {
    tarjeta:       { titulo: "¡Pago realizado!", desc: "Tu pedido ha sido confirmado.", icon: "💳" },
    yape:          { titulo: "¡Pedido recibido!", desc: "Envíanos el comprobante de Yape.", icon: "💜" },
    plin:          { titulo: "¡Pedido recibido!", desc: "Envíanos el comprobante de Plin.", icon: "💙" },
    transferencia: { titulo: "¡Pedido recibido!", desc: "Envíanos el comprobante de transferencia.", icon: "🏦" },
    whatsapp:      { titulo: "¡Pedido enviado!", desc: "Te contactaremos pronto.", icon: "📱" },
  };

  const info = MENSAJES[metodo || ""] || MENSAJES.tarjeta;

  return (
    <div style={{
      minHeight: "80vh", display: "flex",
      alignItems: "center", justifyContent: "center",
      background: "var(--bg)", padding: "40px 24px",
    }}>
      <div style={{
        background: "#fff", borderRadius: 16,
        padding: "48px 40px", maxWidth: 520, width: "100%",
        textAlign: "center", boxShadow: "0 8px 32px rgba(0,0,0,0.08)",
        border: "1px solid var(--border)",
      }}>
        {/* Ícono animado */}
        <div style={{
          width: 80, height: 80, borderRadius: "50%",
          background: "var(--teal-bg)", margin: "0 auto 20px",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 36,
          animation: "pop .4s ease",
        }}>
          {info.icon}
        </div>

        <h1 style={{ fontWeight: 900, fontSize: 26, color: "var(--text-dark)", marginBottom: 8 }}>
          {info.titulo}
        </h1>
        <p style={{ color: "var(--text-soft)", fontSize: 14, lineHeight: 1.7, marginBottom: 24 }}>
          {info.desc}
          {pedidoId && (
            <><br/>Número de pedido: <strong style={{ color: "var(--teal)" }}>#{pedidoId}</strong></>
          )}
        </p>

        {/* Pasos siguientes */}
        <div style={{
          background: "var(--teal-bg)", borderRadius: 10,
          padding: "16px 20px", marginBottom: 28,
          border: "1px solid var(--teal-pale)",
          textAlign: "left",
        }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: "var(--teal)", marginBottom: 10 }}>
            ¿Qué sigue?
          </div>
          {[
            "Recibirás un email de confirmación",
            "Coordinaremos el envío contigo",
            "Entrega estimada: 2-5 días hábiles",
          ].map((s, i) => (
            <div key={i} style={{
              display: "flex", gap: 8, fontSize: 13,
              color: "var(--text-soft)", marginBottom: 6,
            }}>
              <span style={{ color: "var(--teal)" }}>✓</span> {s}
            </div>
          ))}
        </div>

        {/* Botones */}
        <div style={{ display: "flex", gap: 12, flexDirection: "column" }}>
          <Link href="/productos" style={{
            display: "block", padding: "13px",
            background: "var(--teal)", color: "#fff",
            fontWeight: 800, fontSize: 14, borderRadius: 8,
            textDecoration: "none", textAlign: "center",
            transition: "background .2s",
          }}
            onMouseEnter={e => (e.currentTarget.style.background = "var(--teal-dark)")}
            onMouseLeave={e => (e.currentTarget.style.background = "var(--teal)")}
          >Seguir comprando</Link>

          
         <a href={`https://wa.me/51535032510?text=Hola! Acabo de realizar el pedido #${pedidoId}. Quiero enviar mi comprobante.`}
            target="_blank"
            style={{
              display: "flex", alignItems: "center", justifyContent: "center",
              gap: 8, padding: "12px",
              background: "#25d366", color: "#fff",
              fontWeight: 700, fontSize: 13, borderRadius: 8,
              textDecoration: "none",
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#fff">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.554 4.117 1.523 5.848L.057 23.57a.75.75 0 0 0 .923.923l5.723-1.466A11.942 11.942 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.891 0-3.667-.524-5.184-1.437l-.372-.22-3.853.988.989-3.853-.22-.372A9.944 9.944 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
            </svg>
            Enviar comprobante por WhatsApp
          </a>
        </div>
      </div>

      <style>{`
        @keyframes pop {
          0%   { transform: scale(0); opacity: 0; }
          70%  { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

export default function PagoExitosoPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "60vh" }} />}>
      <PagoExitosoContent />
    </Suspense>
  );
}