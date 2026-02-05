const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3006;
const dataFile = path.join(__dirname, "data.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function loadItems() {
  try {
    const raw = fs.readFileSync(dataFile, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function saveItems(items) {
  fs.writeFileSync(dataFile, JSON.stringify(items, null, 2));
}

let items = loadItems();
let nextId = items.reduce((maxId, item) => Math.max(maxId, item.id || 0), 0) + 1;

app.get("/api/items", (req, res) => {
  res.json(items);
});

app.post("/api/items", (req, res) => {
  const text = String(req.body?.text || "").trim();
  if (!text) {
    return res.status(400).json({ error: "Text is required" });
  }

  const newItem = {
    id: nextId++,
    text,
    createdAt: new Date().toISOString()
  };

  items = [newItem, ...items];
  saveItems(items);

  res.status(201).json(newItem);
});

app.delete("/api/items/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) {
    return res.status(400).json({ error: "Invalid id" });
  }

  const before = items.length;
  items = items.filter((item) => item.id !== id);

  if (items.length === before) {
    return res.status(404).json({ error: "Item not found" });
  }

  saveItems(items);
  res.status(204).end();
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", items: items.length });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
