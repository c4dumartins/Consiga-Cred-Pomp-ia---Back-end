const bcrypt = require("bcryptjs");
const jwt    = require("jsonwebtoken");
const db     = require("../../db");

exports.login = (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "Email e senha são obrigatórios" });

  db.query(
    "SELECT * FROM admins WHERE email = ?",
    [email],
    async (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (results.length === 0)
        return res.status(401).json({ error: "Credenciais inválidas" });

      const admin = results[0];
      const valid = await bcrypt.compare(password, admin.password_hash);
      if (!valid)
        return res.status(401).json({ error: "Credenciais inválidas" });

      const token = jwt.sign(
        { id: admin.id, name: admin.name, email: admin.email },
        process.env.JWT_SECRET,
        { expiresIn: "8h" }
      );

      res.json({
        token,
        admin: { id: admin.id, name: admin.name, email: admin.email },
      });
    }
  );
};