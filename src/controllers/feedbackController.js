const db = require("../../db");

exports.getAllFeedback = (req, res) => {
  db.query("SELECT * FROM feedback ORDER BY created_at DESC", (err, results) => {
    if (err) {
      console.error("Erro ao buscar feedbacks:", err);
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
};

exports.createFeedback = (req, res) => {
  const { name, email, message, user_id } = req.body;

  if (!name || !email || !message || !user_id)
    return res.status(400).json({ error: "Todos os campos são obrigatórios" });

  db.query(
    "INSERT INTO feedback (name, email, message, user_id) VALUES (?, ?, ?, ?)",
    [name, email, message, user_id],
    (err, results) => {
      if (err) {
        console.error("Erro ao criar feedback:", err);
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({
        id: results.insertId,
        name,
        email,
        message,
        user_id,
        created_at: new Date(),
      });
    }
  );
};

exports.deleteFeedback = (req, res) => {
  const { id }      = req.params;
  const { user_id } = req.body;

  // Caso 1: admin autenticado via JWT
  if (req.admin) {
    return db.query("DELETE FROM feedback WHERE id = ?", [id], (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      if (result.affectedRows === 0)
        return res.status(404).json({ error: "Feedback não encontrado" });
      res.status(204).send();
    });
  }

  // Caso 2: cliente sem JWT — precisa do user_id no body
  if (!user_id)
    return res.status(400).json({ error: "user_id é obrigatório" });

  db.query(
    "DELETE FROM feedback WHERE id = ? AND user_id = ?",
    [id, user_id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      if (result.affectedRows === 0)
        return res.status(403).json({ error: "Feedback não encontrado ou sem permissão" });
      res.status(204).send();
    }
  );
};