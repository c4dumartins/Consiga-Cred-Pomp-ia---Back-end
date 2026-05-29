const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  const header = req.headers['authorization'];

  // 1. Verifica se mandou o cabeçalho
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: 'Acesso negado: Token não fornecido ou em formato incorreto' });
  }

  // 2. Separa a palavra "Bearer " do token real
  const token = header.split(" ")[1];

  try {
    // 3. Verifica se o token é autêntico e não expirou
    // IMPORTANTE: use a mesma variável de ambiente que você usou no seu login!
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 4. Salva os dados do admin logado na requisição e libera a passagem
    req.admin = decoded;
    next();
    
  } catch (err) {
    // Se o token for inventado ou estiver expirado, ele barra na hora!
    return res.status(401).json({ error: 'Acesso negado: Token inválido ou expirado' });
  }
};