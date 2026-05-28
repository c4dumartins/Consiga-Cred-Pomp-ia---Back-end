const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  const header = req.headers["authorization"];
  if (header && header.startsWith("Bearer ")) {
    try {
      req.admin = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
    } catch {
      // token inválido — trata como anônimo, não bloqueia
    }
  }
  next();
};