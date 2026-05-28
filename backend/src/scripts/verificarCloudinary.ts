import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function verificar() {
  console.log("Cloud Name:", process.env.CLOUDINARY_CLOUD_NAME);

  // Probar sin ningún prefijo
  const r1 = await cloudinary.api.resources({ type: "upload", max_results: 5 });
  console.log("\n📋 Sin prefijo:");
  r1.resources.forEach((r: any) => console.log(" ", r.public_id));

  // Probar con prefijo master-sillas
  const r2 = await cloudinary.api.resources({ type: "upload", prefix: "master-sillas", max_results: 5 });
  console.log("\n📋 Con prefijo master-sillas:");
  r2.resources.forEach((r: any) => console.log(" ", r.public_id));
}

verificar().catch(console.error);