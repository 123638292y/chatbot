// chatBotController.js
const axios = require("axios");
const { poolPromise } = require("../db");

// IMPORTATION CORRIGÉE : On importe l'objet complet
const dashboardQueries = require("../queries/dashboard");

// ─── 1. SCHÉMA DE LA BASE
const DB_SCHEMA = `
Tables et colonnes importantes :
- invoices (id, no_doc, dat_doc, tot_ttc, sous_tot, tot_regl, id_clt, typ_sal_pur [1=Vente, -1=Achat], status [C=Annulé], dat_echeance)
- invoices_details (id, id_doc, id_prd, qte, pu_ht, tot_ht_rem, unite)
- delivery (id, no_doc, dat_doc, tot_ttc, id_clt, typ_sal_pur, status [T=Transféré, C=Annulé])
- clients (id, cod_clt, nom, lname, pnom, ville, cod_fam_clt_path)
- produits (id, ref_prd, lib_prd, id_fam, prix_vnt, prix_ach)
- payment_sales (id, dat_pay, amount, ctrl_cmpta)
- stock (id_prd, qte_stk, id_depot)
`;

// ─── 2. QUERY REGISTRY : On aplatit l'objet avec ... ───────────────
const QUERY_REGISTRY = {
  ...dashboardQueries // Cela permet d'avoir accès à QUERY_REGISTRY[intentKey] directement
};

// CORRECTION ICI : On utilise QUERY_REGISTRY directement
const INTENT_LIST = Object.entries(QUERY_REGISTRY)
  .map(([key, q]) => `${key}: ${q.label}`)
  .join("\n");

const FORBIDDEN_KEYWORDS = ["DROP", "DELETE", "UPDATE", "INSERT", "TRUNCATE", "ALTER", "CREATE", "EXEC"];

function isSafe(sql) {
  const upper = sql.toUpperCase();
  return !FORBIDDEN_KEYWORDS.some(w => upper.includes(w)) && upper.includes("SELECT");
}

// ─── 3. CONTROLLER
class ChatBotController {
  static async chat(req, res) {
    try {
      const { message } = req.body;
      if (!message) return res.status(400).json({ success: false, message: "Message requis" });

      const pool = await poolPromise;

      // ── Étape 1: Classification
      const classifyPrompt = `
Tu es un assistant ERP. 
Requêtes dashboard disponibles :
${INTENT_LIST}

Question utilisateur : "${message}"

Réponds par :
- La clé correspondante si ça match (ex: ventes_jour).
- "DYNAMIC" si c'est une question sur la base mais pas dans la liste.
- "UNKNOWN" sinon.
Réponse (un mot) :`;

      const classifyRes = await axios.post("http://localhost:11434/api/generate", {
        model: "llama3",
        prompt: classifyPrompt,
        stream: false,
        options: { temperature: 0 },
      });

      const intentKey = classifyRes.data.response.trim().split(/\s+/)[0];
      let sqlToExecute = "";
      let label = "";

      // ── Étape 2: Sélection du SQL (Utilise QUERY_REGISTRY aplati)
      if (QUERY_REGISTRY[intentKey]) {
        sqlToExecute = QUERY_REGISTRY[intentKey].sql;
        label = QUERY_REGISTRY[intentKey].label;
      } else {
        const dynamicPrompt = `
Expert SQL Server. Écris un SELECT pour : "${message}"
Schéma : ${DB_SCHEMA}
Aujourd'hui : ${new Date().toISOString().split('T')[0]}
Réponds UNIQUEMENT avec le SQL. Pas de texte.
`;
        const dynamicRes = await axios.post("http://localhost:11434/api/generate", {
          model: "llama3",
          prompt: dynamicPrompt,
          stream: false,
          options: { temperature: 0 },
        });
        sqlToExecute = dynamicRes.data.response.replace(/```sql|```/g, "").trim();
        label = "Recherche dynamique";
      }

      // ── Étape 3: Sécurité et Exécution
      if (!sqlToExecute || !isSafe(sqlToExecute)) {
        return res.json({ success: false, answer: "Action bloquée pour sécurité." });
      }

      const result = await pool.request().query(sqlToExecute);
      const dbData = result.recordset || [];

      // ── Étape 4: Synthèse
      const finalRes = await axios.post("http://localhost:11434/api/generate", {
        model: "llama3",
        prompt: `Assistant ERP. Question: "${message}". Données: ${JSON.stringify(dbData.slice(0, 15))}. Réponds en français.`,
        stream: false,
        options: { temperature: 0.2 },
      });

      return res.json({
        success: true,
        intent: intentKey,
        label,
        answer: finalRes.data.response,
        sql: sqlToExecute
      });

    } catch (err) {
      console.error("❌ Error:", err.message);
      return res.status(500).json({ success: false, error: err.message });
    }
  }
}

module.exports = ChatBotController;