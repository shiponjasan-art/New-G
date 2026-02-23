import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("accounts.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL,
    password TEXT NOT NULL,
    recovery_email TEXT,
    phone TEXT,
    birthdate TEXT,
    first_name TEXT,
    last_name TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'Pending'
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/accounts", (req, res) => {
    const accounts = db.prepare("SELECT * FROM accounts ORDER BY created_at DESC").all();
    res.json(accounts);
  });

  app.post("/api/accounts", (req, res) => {
    const { email, password, recovery_email, phone, birthdate, first_name, last_name } = req.body;
    const info = db.prepare(`
      INSERT INTO accounts (email, password, recovery_email, phone, birthdate, first_name, last_name)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(email, password, recovery_email, phone, birthdate, first_name, last_name);
    
    res.json({ id: info.lastInsertRowid });
  });

  app.patch("/api/accounts/:id/status", (req, res) => {
    const { status } = req.body;
    db.prepare("UPDATE accounts SET status = ? WHERE id = ?").run(status, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/accounts/:id", (req, res) => {
    db.prepare("DELETE FROM accounts WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/export", (req, res) => {
    const accounts = db.prepare("SELECT * FROM accounts").all();
    if (accounts.length === 0) {
      return res.status(404).send("No accounts to export");
    }

    const headers = ["ID", "Email", "Password", "Recovery Email", "Phone", "Birthdate", "First Name", "Last Name", "Created At", "Status"];
    const csvRows = [headers.join(",")];

    for (const acc of accounts) {
      const row = [
        acc.id,
        acc.email,
        acc.password,
        acc.recovery_email,
        acc.phone,
        acc.birthdate,
        acc.first_name,
        acc.last_name,
        acc.created_at,
        acc.status
      ].map(val => `"${val || ""}"`);
      csvRows.push(row.join(","));
    }

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=gmail_accounts.csv");
    res.status(200).send(csvRows.join("\n"));
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
