// Base URL del backend — viene del .env.local
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

// ── Función base para hacer peticiones ───────────────────────────────────────
async function fetchAPI(endpoint: string, options?: RequestInit) {
  const res = await fetch(`${API_URL}${endpoint}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Error en la petición");
  }

  return res.json();
}
// Normaliza los tipos que vienen de PostgreSQL como strings
function normalizarProducto(p: any) {
  return {
    ...p,
    precio:        Number(p.precio),
    precio_oferta: p.precio_oferta ? Number(p.precio_oferta) : null,
    stock:         Number(p.stock),
    colores:       Array.isArray(p.colores) ? p.colores : JSON.parse(p.colores || "[]"),
  };
}

// ── PRODUCTOS ─────────────────────────────────────────────────────────────────
export const productosAPI = {
  // Obtener todos (con filtros opcionales)
  getAll: async (params?: { categoria?: string; destacado?: boolean; buscar?: string }) => {
  const query = new URLSearchParams();
  if (params?.categoria) query.append("categoria", params.categoria);
  if (params?.destacado) query.append("destacado", "true");
  if (params?.buscar)    query.append("buscar", params.buscar);
  const qs = query.toString();
  const data = await fetchAPI(`/productos${qs ? "?" + qs : ""}`);
  return data.map(normalizarProducto);  // ← convierte todos los precios
  },

  getOne: async (slug: string) => {
    const data = await fetchAPI(`/productos/${slug}`);
    return normalizarProducto(data);
  },
};

// ── CATEGORÍAS ────────────────────────────────────────────────────────────────
export const categoriasAPI = {
  getAll: () => fetchAPI("/categorias"),
};

// ── AUTH ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (email: string, password: string) =>
    fetchAPI("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  registro: (nombre: string, email: string, password: string) =>
    fetchAPI("/auth/registro", {
      method: "POST",
      body: JSON.stringify({ nombre, email, password }),
    }),

  getPerfil: (token: string) =>
    fetchAPI("/auth/perfil", {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }),
};