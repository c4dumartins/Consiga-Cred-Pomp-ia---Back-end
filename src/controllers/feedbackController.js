const db = require("../../db");

const getAllFeedback = (req, res) => {
  db.query("SELECT * FROM feedback ORDER BY created_at DESC", (err, results) => {
    if (err) {
      console.error("Erro ao buscar feedbacks:", err);
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
};

const createFeedback = (req, res) => {
  const { name, email, message, user_id } = req.body;

  if (!name || !email || !message || !user_id) {
    return res.status(400).json({ error: "Todos os campos são obrigatórios" });
  }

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

const deleteFeedback = (req, res) => {
  const { id } = req.params;
  const { user_id } = req.body; // Lembre-se: o front-end anônimo precisa mandar o user_id no body

  // CASO 1: Admin autenticado via JWT (middleware authOptional gerou req.admin)
  if (req.admin) {
    return db.query("DELETE FROM feedback WHERE id = ?", [id], (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      if (result.affectedRows === 0) return res.status(404).json({ error: "Feedback não encontrado" });
      return res.status(204).send(); 
    });
  }

  // CASO 2: Usuário comum (precisa enviar o user_id)
  if (!user_id) {
    return res.status(400).json({ error: "Identificação (user_id) é obrigatória para excluir o feedback" });
  }

  db.query("SELECT user_id FROM feedback WHERE id = ?", [id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: "Feedback não encontrado" });

    const feedback = results[0];

    // Verifica se é o dono do comentário
    if (feedback.user_id === user_id) {
      db.query("DELETE FROM feedback WHERE id = ?", [id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.status(204).send();
      });
    } else {
      return res.status(403).json({ error: "Você não tem permissão para excluir o comentário de outra pessoa" });
    }
  });
};

// Exportando exatamente com os nomes que a rota vai procurar!
module.exports = {
  getAllFeedback,
  createFeedback,
  deleteFeedback
};