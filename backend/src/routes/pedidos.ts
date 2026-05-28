import { Router } from "express";
import { pool } from "../db";

const router = Router();

// POST /api/pedidos — crear pedido
router.post("/", async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const {
      nombre, email, telefono, direccion,
      distrito, ciudad, items, total,
      metodo_pago, notas,
    } = req.body;

    if (!nombre || !email || !items?.length) {
      return res.status(400).json({ error: "Faltan datos requeridos" });
    }

    // Crear pedido
    const pedidoResult = await client.query(`
      INSERT INTO pedidos
        (nombre, email, telefono, direccion, distrito, ciudad,
         total, metodo_pago, notas, estado)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'pendiente')
      RETURNING *
    `, [nombre, email, telefono, direccion, distrito,
        ciudad || "Lima", total, metodo_pago, notas]);

    const pedido = pedidoResult.rows[0];

    // Crear items
    for (const item of items) {
      await client.query(`
        INSERT INTO pedido_items
          (pedido_id, producto_id, nombre, precio, cantidad, imagen_url, subtotal)
        VALUES ($1,$2,$3,$4,$5,$6,$7)
      `, [
        pedido.id, item.id, item.nombre,
        item.precio, item.cantidad,
        item.imagen_url,
        item.precio * item.cantidad,
      ]);

      // Descontar stock
      await client.query(`
        UPDATE productos SET stock = stock - $1
        WHERE id = $2 AND stock >= $1
      `, [item.cantidad, item.id]);
    }

    await client.query("COMMIT");
    res.status(201).json({ pedido, mensaje: "Pedido creado correctamente" });

  } catch (err: any) {
    await client.query("ROLLBACK");
    console.error("Error creando pedido:", err);
    res.status(500).json({ error: "Error al procesar el pedido" });
  } finally {
    client.release();
  }
});

// GET /api/pedidos/:id
router.get("/:id", async (req, res) => {
  try {
    const pedido = await pool.query(
      "SELECT * FROM pedidos WHERE id = $1", [req.params.id]
    );
    const items = await pool.query(
      "SELECT * FROM pedido_items WHERE pedido_id = $1", [req.params.id]
    );
    if (!pedido.rows.length) return res.status(404).json({ error: "No encontrado" });
    res.json({ ...pedido.rows[0], items: items.rows });
  } catch (err) {
    res.status(500).json({ error: "Error al obtener pedido" });
  }
});

export default router;