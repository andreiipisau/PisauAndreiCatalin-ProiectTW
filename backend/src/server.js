import "dotenv/config"; // încarcă .env în process.env
import app from "./app.js";
import { pool } from "./db.js";

const PORT = Number(process.env.PORT) || 3001;

// Verifică legătura cu baza de date înainte de a primi cereri
try {
  await pool.query("SELECT 1");
  console.log("Conectat la MariaDB");
} catch (err) {
  // la ECONNREFUSED pe localhost (IPv4 + IPv6), mysql2 dă o eroare fără message, doar cu code
  console.error("Nu mă pot conecta la baza de date:", err.message || err.code);
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`API pornit pe http://localhost:${PORT}`);
});
