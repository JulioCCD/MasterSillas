import { Router } from "express";
import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

const router = Router();

// POST /api/pagos/culqi
router.post("/culqi", async (req, res) => {
  const { token, amount, email, nombre } = req.body;

  try {
    const response = await axios.post(
      "https://api.culqi.com/v2/charges",
      {
        amount,
        currency_code: "PEN",
        email,
        source_id:     token,
        description:   `Pedido Master Sillas - ${nombre}`,
        capture:       true,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.CULQI_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    res.json({ id: response.data.id, estado: "exitoso" });

  } catch (err: any) {
    const msg = err.response?.data?.user_message || "Error al procesar el pago";
    res.status(400).json({ error: msg });
  }
});

export default router;