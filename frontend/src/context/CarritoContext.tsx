"use client";
import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface ItemCarrito {
  id:         number;
  nombre:     string;
  precio:     number;
  imagen_url: string | null;
  cantidad:   number;
  slug:       string;
}

interface CarritoCtx {
  items:       ItemCarrito[];
  total:       number;
  totalItems:  number;
  agregar:     (producto: any) => void;
  quitar:      (id: number) => void;
  cambiarQty:  (id: number, qty: number) => void;
  vaciar:      () => void;
}

const Ctx = createContext<CarritoCtx | null>(null);

export function CarritoProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ItemCarrito[]>([]);

  // Persistir en localStorage
  useEffect(() => {
    const guardado = localStorage.getItem("carrito");
    if (guardado) setItems(JSON.parse(guardado));
  }, []);

  useEffect(() => {
    localStorage.setItem("carrito", JSON.stringify(items));
  }, [items]);

  const agregar = (producto: any) => {
    setItems(prev => {
      const existe = prev.find(i => i.id === producto.id);
      if (existe) {
        return prev.map(i =>
          i.id === producto.id ? { ...i, cantidad: i.cantidad + 1 } : i
        );
      }
      return [...prev, {
        id:         producto.id,
        nombre:     producto.nombre,
        precio:     Number(producto.precio_oferta || producto.precio),
        imagen_url: producto.imagen_url,
        cantidad:   1,
        slug:       producto.slug,
      }];
    });
  };

  const quitar     = (id: number) => setItems(prev => prev.filter(i => i.id !== id));
  const cambiarQty = (id: number, qty: number) => {
    if (qty <= 0) { quitar(id); return; }
    setItems(prev => prev.map(i => i.id === id ? { ...i, cantidad: qty } : i));
  };
  const vaciar = () => setItems([]);

  const total      = items.reduce((s, i) => s + i.precio * i.cantidad, 0);
  const totalItems = items.reduce((s, i) => s + i.cantidad, 0);

  return (
    <Ctx.Provider value={{ items, total, totalItems, agregar, quitar, cambiarQty, vaciar }}>
      {children}
    </Ctx.Provider>
  );
}

export function useCarrito() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCarrito debe usarse dentro de CarritoProvider");
  return ctx;
}