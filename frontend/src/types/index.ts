export interface Categoria {
  id: number;
  nombre: string;
  slug: string;
  icono: string;
}

export interface Producto {
  id: number;
  nombre: string;
  slug: string;
  descripcion: string;
  precio: number;
  precio_oferta: number | null;
  imagen_url: string | null;
  colores: string[];
  stock: number;
  destacado: boolean;
  categoria_nombre: string;
  categoria_slug: string;
}

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: string;
}

export interface AuthResponse {
  usuario: Usuario;
  token: string;
}