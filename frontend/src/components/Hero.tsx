"use client";

export default function Hero() {
  return (
    <section style={{
      position: "relative",
      height: 550,
      overflow: "hidden",
      background: "#e8f4f2",
    }}>

      {/* Imagen de fondo real — sala de estar con sillas 
      <img
        src="/images/banner.png"
        alt="Sala moderna con sillas"
        style={{
          position: "absolute", inset: 0,
          width: "100%", height: "100%",
          objectFit: "cover", objectPosition: "center",
        }}
      />*/}
      {/* Video de fondo */}
      <video
        autoPlay
        muted
        loop
        playsInline
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center",
        }}
        >
        <source src="/images/banner.mp4" type="video/mp4" />
      </video>

      {/* Overlay degradado oscuro para legibilidad del texto */}
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(90deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.15) 50%, rgba(0,0,0,0.05) 100%)",
      }} />

      {/* Contenido centrado */}
      <div style={{
        position: "relative", zIndex: 2,
        height: "100%",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        textAlign: "center", padding: "0 20px",
        animation: "fadeUp .8s ease both",
      }}>
        <h1 style={{
          fontWeight: 900,
          fontSize: "clamp(32px, 5vw, 58px)",
          color: "#fff",
          lineHeight: 1.1,
          letterSpacing: -1,
          textShadow: "0 2px 20px rgba(0,0,0,0.3)",
          margin: 0,
        }}>
          LA EXCELENCIA EN<br />CADA ASIENTO
        </h1>

        <p style={{
          fontWeight: 600, fontSize: 13,
          letterSpacing: 4, color: "rgba(255,255,255,0.92)",
          margin: "16px 0 32px",
          textTransform: "uppercase",
          textShadow: "0 1px 8px rgba(0,0,0,0.3)",
        }}>
          CONFORT Y ESTILO PARA CADA ESPACIO
        </p>

        <a href="#" style={{
          display: "inline-block",
          background: "var(--teal)",
          color: "#fff",
          fontWeight: 800, fontSize: 12.5,
          letterSpacing: 2, textTransform: "uppercase",
          padding: "15px 36px", borderRadius: 4,
          boxShadow: "0 4px 24px rgba(13,148,136,0.5)",
          transition: "transform .2s, box-shadow .2s, background .2s",
        }}
          onMouseEnter={e => {
            const el = e.currentTarget as HTMLElement;
            el.style.transform = "translateY(-2px)";
            el.style.background = "var(--teal-dark)";
            el.style.boxShadow = "0 8px 32px rgba(13,148,136,0.6)";
          }}
          onMouseLeave={e => {
            const el = e.currentTarget as HTMLElement;
            el.style.transform = "translateY(0)";
            el.style.background = "var(--teal)";
            el.style.boxShadow = "0 4px 24px rgba(13,148,136,0.5)";
          }}
        >
          VER CATÁLOGO COMPLETO
        </a>
      </div>

    </section>
  );
}