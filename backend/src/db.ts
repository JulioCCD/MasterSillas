import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

// Pool = grupo de conexiones reutilizables a la base de datos
export const pool = new Pool({
  host:     process.env.DB_HOST || "localhost",
  port:     Number(process.env.DB_PORT)|| 5432,
  database: process.env.DB_NAME || "BD_MasterSillas",
  user:     process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "123456",
});

// Probar conexión al iniciar
pool.connect((err, client, release) => {
  if (err) {
    console.error("❌ Error conectando a PostgreSQL:", err.message);
  } else {
    console.log("✅ PostgreSQL conectado correctamente");
    release();
  }
});