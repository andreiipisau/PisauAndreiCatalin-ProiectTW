import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import TichetForm from "../components/TichetForm.jsx";
import { deleteTichet, fetchCategorii, fetchTichet, updateTichet } from "../api.js";
import { ETICHETE_AFISARE } from "../constants.js";
import styles from "./TichetDetaliuPage.module.css";

export default function TichetDetaliuPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tichet, setTichet] = useState(null);
  const [categorii, setCategorii] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editare, setEditare] = useState(false);

  useEffect(() => {
    let ignore = false;
    Promise.all([fetchTichet(id), fetchCategorii()])
      .then(([dateTichet, dateCategorii]) => {
        if (!ignore) {
          setTichet(dateTichet);
          setCategorii(dateCategorii);
          setError(null);
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  // „Modifică” din CRUD
  async function handleSave(modificari) {
    const actualizat = await updateTichet(tichet.id, modificari);
    setTichet(actualizat);
    setEditare(false);
  }

  async function handleDelete() {
    if (!window.confirm(`Ștergi „${tichet.titlu}”?`)) return;
    try {
      await deleteTichet(tichet.id);
      navigate("/"); // înapoi la listă după ștergere
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <p className="info" data-testid="loading">
        Se încarcă...
      </p>
    );
  }

  if (error && !tichet) {
    return (
      <section className="panel">
        <p className="error" data-testid="error">
          Tichetul nu a putut fi încărcat: {error}
        </p>
        <Link to="/">Înapoi la listă</Link>
      </section>
    );
  }

  return (
    <section className={`panel ${styles.detail}`} data-testid="detail">
      <Link to="/" className={styles.back}>
        ← Înapoi la listă
      </Link>

      {editare ? (
        <>
          <h2>Editează tichet</h2>
          <TichetForm
            categorii={categorii}
            initial={tichet}
            onSubmit={handleSave}
            submitLabel="Salvează"
            resetDupaSalvare={false}
            arataStatus
          />
          <button className={styles.cancel} onClick={() => setEditare(false)}>
            Renunță
          </button>
        </>
      ) : (
        <>
          <h2
            className={tichet.rezolvat ? styles.done : undefined}
            data-testid="detail-title"
          >
            {tichet.titlu}
          </h2>
          <dl className={styles.fields}>
            <dt>Tip serviciu</dt>
            <dd>
              <span className={`badge badge-${tichet.eticheta}`}>
                {ETICHETE_AFISARE[tichet.eticheta] ?? tichet.eticheta}
              </span>
            </dd>
            <dt>Categorie</dt>
            <dd>{tichet.categorie_nume ?? "Fără categorie"}</dd>
            <dt>Status</dt>
            <dd>{tichet.rezolvat ? "Rezolvat" : "În lucru (Activ)"}</dd>
            <dt>ID Tichet</dt>
            <dd>{tichet.id}</dd>
            <dt>Creat la</dt>
            <dd>{new Date(tichet.created_at).toLocaleString("ro-RO")}</dd>
          </dl>
          {error && (
            <p className="error" data-testid="error">
              {error}
            </p>
          )}
          <div className={styles.actions}>
            <button className="btn" onClick={() => setEditare(true)} data-testid="detail-edit">
              Editează
            </button>
            <button className="btn-danger" onClick={handleDelete} data-testid="detail-delete">
              Șterge
            </button>
          </div>
        </>
      )}
    </section>
  );
}
