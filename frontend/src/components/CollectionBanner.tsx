"use client";

export default function CollectionBanner() {
  return (
    <section style={{
      maxWidth: 1280, margin: "0 auto 60px",
      padding: "0 32px",
    }}>
      <div style={{
        borderRadius: 16, overflow: "hidden",
        position: "relative", height: 420,
        background: "#e8f4f2",
      }}>
        {/* Imagen de fondo */}
        <img
          src="/images/sillon2.png"
          alt="Colección nórdica"
          style={{
            position: "absolute", inset: 0,
            width: "100%", height: "100%",
            objectFit: "cover", objectPosition: "center",
          }}
        />

        {/* Overlay */}
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(90deg,rgba(13,148,136,0.88) 0%,rgba(13,148,136,0.6) 50%,transparent 100%)",
        }} />

        {/* Contenido */}
        <div style={{
          position: "relative", zIndex: 2,
          padding: "40px 48px",
          height: "100%",
          display: "flex", flexDirection: "column",
          justifyContent: "center",
        }}>
          <div style={{
            fontWeight: 900,
            fontSize: "clamp(20px, 3vw, 30px)",
            color: "#fff", lineHeight: 1.2,
            marginBottom: 20,
          }}>
            COLECCIÓN DEL MES:<br />
            <span style={{ fontWeight: 700, opacity: 0.92 }}>DISEÑO NÓRDICO</span>
          </div>
          <a href="#" style={{
            display: "inline-block",
            background: "#fff", color: "var(--teal)",
            fontWeight: 800, fontSize: 11.5, letterSpacing: 2,
            padding: "11px 26px", borderRadius: 5,
            transition: "transform .2s, box-shadow .2s",
            alignSelf: "flex-start",
          }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.transform = "translateY(-2px)";
              el.style.boxShadow = "0 6px 20px rgba(0,0,0,0.15)";
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.transform = "translateY(0)";
              el.style.boxShadow = "none";
            }}
          >
            VER COLECCIÓN
          </a>
        </div>
      </div>
    </section>
  );
}