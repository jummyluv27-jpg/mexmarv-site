const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { MongoClient } = require("mongodb");

const app = express();
app.use(cors());
app.use(express.json());

const ADMIN_KEY = process.env.ADMIN_KEY || "change-this-password";
const MONGODB_URI = process.env.MONGODB_URI;
const ORDERS_FILE = path.join(__dirname, "orders.json");

let ordersCollection = null;

const FABRICS = [
  { id: 1, name: "Ankara", price: 2000 },
  { id: 2, name: "Flower Crepe", price: 1500 },
  { id: 3, name: "Duchess", price: 1500 },
  { id: 4, name: "Kampala", price: 2500 }
];

async function connectDb() {
  if (!MONGODB_URI) {
    console.log("No MONGODB_URI set: saving orders to a local file");
    return;
  }
  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  ordersCollection = client.db("mexmarv").collection("orders");
  console.log("Connected to MongoDB");
}

function readOrdersFile() {
  if (!fs.existsSync(ORDERS_FILE)) return [];
  return JSON.parse(fs.readFileSync(ORDERS_FILE, "utf8"));
}

async function readOrders() {
  if (ordersCollection) {
    return await ordersCollection.find().sort({ date: -1 }).toArray();
  }
  return readOrdersFile();
}

async function saveOrder(order) {
  if (ordersCollection) {
    await ordersCollection.insertOne(order);
    return;
  }
  const orders = readOrdersFile();
  orders.push(order);
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
}

app.get("/", function (req, res) {
  res.send("MEXMARV backend is running");
});

app.get("/fabrics", function (req, res) {
  res.json(FABRICS);
});

app.post("/orders", async function (req, res) {
  try {
    const { name, style, fabric, phone } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ error: "Name and phone are required" });
    }

    await saveOrder({
      name,
      style,
      fabric,
      phone,
      date: new Date().toISOString()
    });
    res.json({ message: "Order received" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

app.post("/checkout", async function (req, res) {
  try {
    const { name, phone, items } = req.body;

    if (!name || !phone || !Array.isArray(items) || items.length === 0) {
      return res
        .status(400)
        .json({ error: "Name, phone and items are required" });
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

    await saveOrder({
      name,
      phone,
      items: lines,
      total,
      date: new Date().toISOString()
    });

    res.json({ message: "Order received", total });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/orders", async function (req, res) {
  try {
    if (req.get("x-admin-key") !== ADMIN_KEY) {
      return res.status(401).json({ error: "Not allowed" });
    }
    res.json(await readOrders());
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

const PORT = process.env.PORT || 3000;

connectDb()
  .then(function () {
    app.listen(PORT, function () {
      console.log("Server running on port " + PORT);
    });
  })
  .catch(function (error) {
    console.error("Could not connect to the database:", error.message);
    process.exit(1);
  });