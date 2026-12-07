import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideazaTichet } from "../validation.js";

const router = Router();

// Regula de proprietate: fiecare interogare filtrează după req.user.id,
// adică după id-ul din token, niciodată după un user_id trimis de client.

// JOIN cu categorii, ca răspunsul să conțină și numele categoriei
const SELECT_TICHET = `
  SELECT t.id, t.titlu, t.rezolvat, t.eticheta, t.categorie_id,
         c.nume AS categorie_nume, t.created_at
  FROM tichete t
  LEFT JOIN categorii c ON c.id = t.categorie_id
`;

// MariaDB întoarce BOOLEAN ca 0 sau 1
function mapTichet(row) {
  return { ...row, rezolvat: Boolean(row.rezolvat) };
}

async function getTichet(id, userId) {
  const [rows] = await pool.query(
    `${SELECT_TICHET} WHERE t.id = ? AND t.user_id = ?`,
    [id, userId]
  );
  return rows.length ? mapTichet(rows[0]) : null;
}

// Validează :id și încarcă tichetul, sau răspunde cu 400 / 404
async function loadTichet(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return null;
  }
  const tichet = await getTichet(id, req.user.id);
  if (!tichet) {
    res.status(404).json({ error: "Tichetul nu există" });
    return null;
  }
  return tichet;
}

// GET /tichete
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_TICHET} WHERE t.user_id = ? ORDER BY t.rezolvat ASC, t.created_at DESC, t.id DESC`,
    [req.user.id]
  );
  res.json(rows.map(mapTichet));
});

// GET /tichete/:id
router.get("/:id", async (req, res) => {
  const tichet = await loadTichet(req, res);
  if (tichet) res.json(tichet);
});

// POST /tichete
router.post("/", async (req, res) => {
  const { erori, date } = valideazaTichet(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  // Semnele de întrebare țin datele în afara textului SQL: fără SQL injection
  const [result] = await pool.query(
    `INSERT INTO tichete (user_id, categorie_id, titlu, rezolvat, eticheta)
     VALUES (?, ?, ?, ?, ?)`,
    [req.user.id, date.categorie_id, date.titlu, date.rezolvat, date.eticheta]
  );
  res.status(201).json(await getTichet(result.insertId, req.user.id));
});

// PATCH /tichete/:id (modificare parțială)
router.patch("/:id", async (req, res) => {
  const tichet = await loadTichet(req, res);
  if (!tichet) return;

  const { erori, date } = valideazaTichet(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  const coloane = Object.keys(date); // doar câmpurile acceptate de valideazaTichet
  if (coloane.length === 0) {
    return res.status(400).json({ error: "Nimic de actualizat" });
  }

  const set = coloane.map((col) => `${col} = ?`).join(", ");
  await pool.query(
    `UPDATE tichete SET ${set} WHERE id = ? AND user_id = ?`,
    [...coloane.map((col) => date[col]), tichet.id, req.user.id]
  );
  res.json(await getTichet(tichet.id, req.user.id));
});

// DELETE /tichete/:id
router.delete("/:id", async (req, res) => {
  const tichet = await loadTichet(req, res);
  if (!tichet) return;
  await pool.query("DELETE FROM tichete WHERE id = ? AND user_id = ?", [
    tichet.id,
    req.user.id,
  ]);
  res.status(204).end();
});

export default router;
