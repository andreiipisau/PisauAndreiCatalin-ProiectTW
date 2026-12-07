import { useState } from "react";
import { ETICHETE } from "../constants.js";
import styles from "./TichetForm.module.css";

const TITLU_MAX = 100;
const GOL = { titlu: "", eticheta: "hardware", categorie_id: null, rezolvat: false };

// Folosit și la adăugare (pagina cu lista), și la editare (pagina de detaliu).
export default function TichetForm({
  categorii = [],
  initial = GOL,
  onSubmit,
  submitLabel = "Adaugă",
  resetDupaSalvare = true,
  arataStatus = false,
}) {
  const [titlu, setTitlu] = useState(initial.titlu);
  const [eticheta, setEticheta] = useState(initial.eticheta);
  const [categorieId, setCategorieId] = useState(initial.categorie_id);
  const [rezolvat, setRezolvat] = useState(initial.rezolvat);
  const [eroare, setEroare] = useState("");
  const [trimite, setTrimite] = useState(false);

  function valideaza() {
    const t = titlu.trim();
    if (t === "") return "Titlul este obligatoriu.";
    if (t.length > TITLU_MAX) return `Titlul are maximum ${TITLU_MAX} de caractere.`;
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const mesaj = valideaza();
    if (mesaj) {
      setEroare(mesaj);
      return;
    }

    setEroare("");
    setTrimite(true);
    try {
      await onSubmit({
        titlu: titlu.trim(),
        eticheta,
        categorie_id: categorieId,
        rezolvat,
      });
      if (resetDupaSalvare) {
        setTitlu(GOL.titlu);
        setEticheta(GOL.eticheta);
        setCategorieId(GOL.categorie_id);
        setRezolvat(GOL.rezolvat);
      }
    } catch (err) {
      setEroare(err.message);
    } finally {
      setTrimite(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate data-testid="form">
      <label>
        Titlu
        <input
          type="text"
          value={titlu}
          onChange={(e) => setTitlu(e.target.value)}
          placeholder="Ex: Înlocuire display laptop"
          maxLength={TITLU_MAX}
          aria-invalid={Boolean(eroare)}
          data-testid="form-title"
        />
      </label>

      <label>
        Etichetă
        <select
          value={eticheta}
          onChange={(e) => setEticheta(e.target.value)}
          data-testid="form-eticheta"
        >
          {ETICHETE.map((et) => (
            <option key={et.value} value={et.value}>
              {et.label}
            </option>
          ))}
        </select>
      </label>

      <label>
        Categorie echipament
        {/* valorile din select sunt text; se convertesc înapoi în număr sau null */}
        <select
          value={categorieId ?? ""}
          onChange={(e) =>
            setCategorieId(e.target.value === "" ? null : Number(e.target.value))
          }
          data-testid="form-categorie_id"
        >
          <option value="">Fără categorie</option>
          {categorii.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nume}
            </option>
          ))}
        </select>
      </label>

      {arataStatus && (
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={rezolvat}
            onChange={(e) => setRezolvat(e.target.checked)}
            data-testid="form-rezolvat"
          />
          Rezolvat
        </label>
      )}

      {eroare && (
        <p className="error" data-testid="form-error">
          {eroare}
        </p>
      )}

      <button type="submit" className="btn" disabled={trimite} data-testid="form-submit">
        {trimite ? "Se salvează..." : submitLabel}
      </button>
    </form>
  );
}
