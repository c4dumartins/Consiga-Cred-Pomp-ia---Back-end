require("dotenv").config();
const bcrypt = require("bcryptjs");
const mysql  = require("mysql2");

const pool = mysql.createPool({
  host:     process.env.DB_HOST     || "localhost",
  user:     process.env.DB_USER     || "root",
  password: process.env.DB_PASSWORD || "root",
  database: process.env.DB_NAME     || "feedbacks_db",
  port:     process.env.DB_PORT     || 3306,
});

async function seed() {
  const hash = await bcrypt.hash("Admin@1234", 10);

  pool.query(
    "INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)",
    ["Super Admin", "admin@consigacred.com.br", hash],
    (err) => {
      if (err) {
        console.error("❌ Erro:", err.message);
      } else {
        console.log("✅ Admin criado!");
        console.log("   Email: admin@consigacred.com.br");
        console.log("   Senha: Admin@1234");
      }
      pool.end();
      process.exit();
    }
  );
}

seed();