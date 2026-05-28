const bcrypt = require("bcryptjs");
const db     = require("../../db");

// GET /admins
exports.getAll = (req, res) => {
  db.query(
    "SELECT id, name, email, created_at FROM admins ORDER BY created_at DESC",
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
};

// POST /admins
exports.create = (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ error: "name, email e password são obrigatórios" });

  bcrypt.hash(password, 10, (err, hash) => {
    if (err) return res.status(500).json({ error: err.message });

    db.query(
      "INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)",
      [name, email, hash],
      (err, result) => {
        if (err) {
          if (err.code === "ER_DUP_ENTRY")
            return res.status(409).json({ error: "E-mail já cadastrado" });
          return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ id: result.insertId, name, email });
      }
    );
  });
};

// DELETE /admins/:id
exports.remove = (req, res) => {
  const { id } = req.params;

  if (parseInt(id) === req.admin.id)
    return res.status(400).json({ error: "Você não pode remover a si mesmo" });

  db.query("DELETE FROM admins WHERE id = ?", [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0)
      return res.status(404).json({ error: "Admin não encontrado" });
    res.status(204).send();
  });
};