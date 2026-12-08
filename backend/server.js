const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

const ORDERS_FILE = path.join(__dirname, "orders.json");

const FABRICS = [
  { id: 1, name: "Ankara", price: 4500 },
  { id: 2, name: "Adire", price: 6000 },
  { id: 3, name: "Flower Crepe", price: 5000 },
  { id: 4, name: "Chiffon", price: 3500 }
];

function readOrders() {
  if (!fs.existsSync(ORDERS_FILE)) return [];
  return JSON.parse(fs.readFileSync(ORDERS_FILE, "utf8"));
}

function saveOrder(order) {
  const orders = readOrders();
  orders.push(order);
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
}

app.get("/", function (req, res) {
  res.send("MEXMARV backend is running");
});

app.get("/fabrics", function (req, res) {
  res.json(FABRICS);
});

app.post("/orders", function (req, res) {
  const { name, style, fabric, phone } = req.body;

  if (!name || !phone) {
    return res.status(400).json({ error: "Name and phone are required" });
  }

  saveOrder({ name, style, fabric, phone, date: new Date().toISOString() });
  res.json({ message: "Order received" });
});

app.post("/checkout", function (req, res) {
  const { name, phone, items } = req.body;

  if (!name || !phone || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Name, phone and items are required" });
  }

  const counts = {};
  items.forEach(function (itemName) {
    counts[itemName] = (counts[itemName] || 0) + 1;
  });

  let total = 0;
  const lines = [];

  for (const itemName in counts) {
    const fabric = FABRICS.find(function (f) {
      return f.name === itemName;
    });
    if (!fabric) continue;

    const lineTotal = fabric.price * counts[itemName];
    total = total + lineTotal;
    lines.push({ fabric: itemName, quantity: counts[itemName], lineTotal });
  }

  if (lines.length === 0) {
    return res.status(400).json({ error: "No valid items in the cart" });
  }

  saveOrder({
    name,
    phone,
    items: lines,
    total,
    date: new Date().toISOString()
  });

  res.json({ message: "Order received", total });
});

const ADMIN_KEY = process.env.ADMIN_KEY || "change-this-password";

app.get("/orders", function (req, res) {
  if (req.query.key !== ADMIN_KEY) {
    return res.status(401).json({ error: "Not allowed" });
  }
  res.json(readOrders());
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, function () {
  console.log("Server running on port " + PORT);
});