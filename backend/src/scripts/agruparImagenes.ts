import { pool } from "../db";
import dotenv from "dotenv";
dotenv.config();

async function agrupar() {
  console.log("🔍 Agrupando imágenes por prefijo de nombre...\n");

  // Obtener todos los productos
  const prods = await pool.query(`
    SELECT id, slug, nombre, imagen_url, categoria_id
    FROM productos
    ORDER BY categoria_id, slug
  `);

  console.log(`Total productos: ${prods.rows.length}`);

  // Agrupar por prefijo (ej: "vigo", "passport", "next", etc.)
  const grupos: Record<string, any[]> = {};

  for (const p of prods.rows) {
    // Extraer prefijo del slug (todo antes del primer número o guión doble)
    const prefijo = p.slug
      .replace(/-\d+$/, "")           // quitar número final
      .replace(/-[a-z0-9]{6,}$/, "")  // quitar código cloudinary
      .toLowerCase();

    if (!grupos[prefijo]) grupos[prefijo] = [];
    grupos[prefijo].push(p);
  }

  console.log(`\nGrupos encontrados: ${Object.keys(grupos).length}`);

  // Mostrar los grupos con más de 1 imagen
  let conMultiples = 0;
  for (const [prefijo, items] of Object.entries(grupos)) {
    if (items.length > 1) {
      conMultiples++;
      if (conMultiples <= 10) { // mostrar solo 10 ejemplos
        console.log(`  ${prefijo}: ${items.length} imágenes`);
        items.forEach(i => console.log(`    - ${i.slug}`));
      }
    }
  }
  console.log(`\nProductos con múltiples imágenes: ${conMultiples}`);

  await pool.end();
}

agrupar().catch(async err => {
  console.error("❌", err.message);
  await pool.end();
});