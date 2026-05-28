import { v2 as cloudinary } from "cloudinary";
import { pool } from "../db";
import dotenv from "dotenv";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

/* ─────────────────────────────────────────────
   MAPEO CARPETAS → CATEGORIAS
───────────────────────────────────────────── */

const CARPETAS: Record<string, string> = {
  "master-sillas/Oficina/Sillas presidenciales": "presidenciales",
  "master-sillas/Oficina/Sillas gerenciales": "gerenciales",
  "master-sillas/Oficina/Sillas de espera": "espera",
  "master-sillas/Oficina/Sillas Interlocutoras": "interlocutora",
  "master-sillas/Oficina/Sillas universitarias": "universitaria",
  "master-sillas/Oficina/Silla Ejecutiva": "ejecutiva",
  "master-sillas/Oficina/Butacas": "butacas",
};

/* ─────────────────────────────────────────────
   OBTENER TODAS LAS IMÁGENES DE UNA CARPETA
───────────────────────────────────────────── */

async function obtenerImagenes() {

  let imagenes: any[] = []
  let nextCursor: string | undefined = undefined

  do {

    const result: any = await cloudinary.search
      .expression("resource_type:image")
      .max_results(500)
      .next_cursor(nextCursor)
      .execute()

    imagenes = [...imagenes, ...result.resources]
    nextCursor = result.next_cursor

    console.log("imagenes encontradas:", result.resources.length)

  } while (nextCursor)

  return imagenes
}

/* ─────────────────────────────────────────────
   GENERAR SLUG SEO
───────────────────────────────────────────── */

function generarSlug(texto: string) {

  return texto
    .toLowerCase()
    .replace(/[áàä]/g,"a")
    .replace(/[éèë]/g,"e")
    .replace(/[íìï]/g,"i")
    .replace(/[óòö]/g,"o")
    .replace(/[úùü]/g,"u")
    .replace(/ñ/g,"n")
    .replace(/[^a-z0-9]+/g,"-")
    .replace(/^-+|-+$/g,"");
}

/* ─────────────────────────────────────────────
   IMPORTADOR PRINCIPAL
───────────────────────────────────────────── */

async function importarImagenes() {

  console.log("\n🚀 IMPORTANDO IMÁGENES DESDE CLOUDINARY\n");

  let total = 0;
  let creados = 0;
  let actualizados = 0;

  for (const [carpeta, slugCategoria] of Object.entries(CARPETAS)) {

    console.log(`📂 Procesando: ${carpeta}`);

    const categoria = await pool.query(
      "SELECT id FROM categorias WHERE slug=$1",
      [slugCategoria]
    );

    if (!categoria.rows.length) {

      console.log(`❌ Categoría no encontrada: ${slugCategoria}`);
      continue;

    }

    const categoriaId = categoria.rows[0].id;

    const imagenes = await obtenerImagenes()

    console.log(`   imágenes encontradas: ${imagenes.length}`);

    for (const img of imagenes) {

      total++;

      const nombreArchivo = img.public_id.split("/").pop() || "producto";

      const nombre = nombreArchivo
        .replace(/[-_]/g," ")
        .replace(/\b\w/g, (l: string) => l.toUpperCase());

      const slug = generarSlug(img.public_id);

      const url = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/q_auto,f_auto,w_900/${img.public_id}`;

      const existe = await pool.query(
        "SELECT id FROM productos WHERE slug=$1",
        [slug]
      );

      if (existe.rows.length) {

        await pool.query(
          "UPDATE productos SET imagen_url=$1 WHERE slug=$2",
          [url, slug]
        );

        actualizados++;
        process.stdout.write("u");

      } else {

        await pool.query(`
          INSERT INTO productos
          (nombre,slug,descripcion,precio,imagen_url,categoria_id,stock,activo,destacado,colores)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
        `,[
          nombre,
          slug,
          nombre,
          0,
          url,
          categoriaId,
          10,
          true,
          false,
          JSON.stringify([])
        ]);

        creados++;
        process.stdout.write(".");
      }

    }

    console.log("\n");
  }

  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🎉 IMPORTACIÓN FINALIZADA");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━");

  console.log("imagenes procesadas:", total);
  console.log("productos creados:", creados);
  console.log("productos actualizados:", actualizados);

  await pool.end();
}

importarImagenes().catch(async err => {

  console.error("❌ Error:", err);
  await pool.end();

});