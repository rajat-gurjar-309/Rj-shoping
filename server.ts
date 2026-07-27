import express from "express";
import path from "path";
import crypto from "crypto";
import Razorpay from "razorpay";
import { createServer as createViteServer } from "vite";

// Initialize express app
const app = express();
const PORT = 3000;

// Enable JSON body parsing
app.use(express.json());

// Helper to get Razorpay instance lazily
function getRazorpayInstance() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error("RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET environment variables are required.");
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}

// API Routes

// 1. Get Razorpay Public Config (Key ID)
app.get("/api/razorpay/config", (req, res) => {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID || "";
    res.json({ keyId });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to retrieve configuration" });
  }
});

// 2. Create Razorpay Order
app.post("/api/razorpay/create-order", async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || typeof amount !== "number" || amount <= 0) {
       res.status(400).json({ error: "Invalid amount provided." });
       return;
    }

    const razorpay = getRazorpayInstance();
    const options = {
      amount: Math.round(amount * 100), // Amount in paise
      currency: "INR",
      receipt: `receipt_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    };

    const order = await razorpay.orders.create(options);
    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (err: any) {
    console.error("Error creating Razorpay order:", err);
    res.status(500).json({ error: err.message || "Failed to create Razorpay order." });
  }
});

// 3. Verify Razorpay Payment Signature
app.post("/api/razorpay/verify-payment", async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
       res.status(400).json({ error: "Missing required Razorpay parameters." });
       return;
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
       res.status(500).json({ error: "Razorpay Key Secret is not configured on the server." });
       return;
    }

    // Generate expected signature
    const hmac = crypto.createHmac("sha256", keySecret);
    hmac.update(`${razorpay_order_id}|${razorpay_payment_id}`);
    const generatedSignature = hmac.digest("hex");

    if (generatedSignature === razorpay_signature) {
      res.json({ success: true, message: "Payment verified successfully" });
    } else {
      res.status(400).json({ success: false, error: "Invalid payment signature verification failed." });
    }
  } catch (err: any) {
    console.error("Error verifying Razorpay payment:", err);
    res.status(500).json({ error: err.message || "Failed to verify Razorpay payment." });
  }
});

// Simple Health API
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", mode: process.env.NODE_ENV || "development" });
});

// Setup Vite middleware or serve static files
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

setupVite().catch((err) => {
  console.error("Failed to start server:", err);
});
