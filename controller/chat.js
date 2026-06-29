const axios = require("axios");
const { poolPromise } = require("../db");
const dashboard = require("../queries/dashboard");

const ALL_TABLES = [
  "tax_classes", "taxes", "tax_rates", "couleurs", "tailles",
  "familles_prds", "produits", "codebarres", "unites_produits",
  "prd_variants", "variant_values", "tarifs_produits", "familles_clts",
  "clients", "contacts", "adresses", "stocks", "stk_mouvements",
  "stk_values", "quotations", "quotations_details", "orders",
  "orders_details", "delivery", "delivery_details", "invoices",
  "invoices_details", "invoices_tax", "invoices_payments", "tickets",
  "tickets_lignes", "payment_sales",
];

const QUERY_REGISTRY = { dashboard };

// ─── HELPERS ─────────────────────────────────────────────────────────────────

/**
 * Aplatit le registry imbriqué en un objet plat :
 *   dashboard.ventes.jour  →  VENTES_JOUR: { label, sql, category, subKey }
 */
function buildFlatRegistry(registry) {
  const flat = {};
  for (const [cat, sub] of Object.entries(registry)) {
    for (const [group, queries] of Object.entries(sub)) {
      if (typeof queries === "object" && queries.sql) {
        const flatKey = group.toUpperCase();
        flat[flatKey] = { ...queries, category: cat, subKey: group };
      } else {
        for (const [key, value] of Object.entries(queries)) {
          const flatKey = `${group}_${key}`.toUpperCase();
          flat[flatKey] = { ...value, category: cat, subKey: key };
        }
      }
    }
  }
  return flat;
}

const FLAT_REGISTRY = buildFlatRegistry(QUERY_REGISTRY.dashboard);

/**
 * Construit la liste des intentions pour le prompt de classification.
 */
function buildIntentList() {
  return Object.entries(FLAT_REGISTRY)
    .map(([key, val]) => `${key} → ${val.label}`)
    .join("\n");
}

/**
 * Nettoie le SQL généré par l'IA.
 */
function cleanSql(text) {
  let clean = text.replace(/```sql/gi, "").replace(/```/g, "");
  const match = clean.match(/SELECT[\s\S]*?(?:;|$)/i);
  if (match) {
    clean = match[0].split(";")[0];
  }
  return clean.replace(/--.*$/gm, "").replace(/\n/g, " ").trim();
}

const bigIntReplacer = (key, value) =>
  typeof value === "bigint" ? value.toString() : value;

async function executeQuery(pool, sql) {
  try {
    const rows = await pool.query(sql);
    return rows || [];
  } catch (err) {
    console.error("Erreur SQL:", sql, "->", err.message);
    return null;
  }
}

/**
 * Convertit dbDataSummary en texte condensé lisible par le LLM.
 * Extrait uniquement les valeurs clés au lieu du JSON brut.
 * Résultat : ~5x moins de tokens, meilleure qualité de rapport.
 */
function buildDataSummaryText(dbDataSummary) {
  const lines = [];

  for (const [key, rows] of Object.entries(dbDataSummary)) {
    if (!rows || rows.length === 0) continue;

    // Requêtes à ligne unique (agrégats : SUM, COUNT, etc.)
    if (rows.length === 1) {
      const row = rows[0];
      const values = Object.entries(row)
        .map(([k, v]) => {
          const num = parseFloat(v);
          if (!isNaN(num) && v !== null) {
            // Formater les montants avec 2 décimales
            return `${k}=${Number.isInteger(num) ? num : num.toFixed(2)}`;
          }
          return `${k}=${v ?? 0}`;
        })
        .join(", ");
      lines.push(`${key}: ${values}`);

    } else {
      // Requêtes multi-lignes (top 5 clients, par jour, etc.)
      lines.push(`${key} (${rows.length} entrées):`);
      rows.slice(0, 10).forEach((row, i) => {
        const values = Object.entries(row)
          .map(([k, v]) => {
            const num = parseFloat(v);
            if (!isNaN(num) && v !== null) {
              return `${k}=${Number.isInteger(num) ? num : num.toFixed(2)}`;
            }
            return `${k}=${v ?? "-"}`;
          })
          .join(", ");
        lines.push(`  ${i + 1}. ${values}`);
      });
    }
  }

  return lines.join("\n");
}

// ─── CONTROLLER ──────────────────────────────────────────────────────────────

class ChatBotController {
  static async chat(req, res) {
    try {
      const { message } = req.body;
      if (!message)
        return res
          .status(400)
          .json({ success: false, message: "Message requis" });

      const pool = await poolPromise;
      const intentList = buildIntentList();

      console.log("--- NOUVELLE REQUÊTE ---");
      console.log("Input:", message);

      // ── 1. CLASSIFICATION ────────────────────────────────────────────────────
      const classifyPrompt = `
Tu es un classificateur pour un ERP.
Tables disponibles : ${ALL_TABLES.join(", ")}

Intentions disponibles (réponds EXACTEMENT avec la clé) :
${intentList}

Règles (par ordre de priorité) :
1. Si l'utilisateur demande un "résumé", "rapport", "vue d'ensemble", "bilan", "synthèse", "tableau de bord", ou mentionne "dashboard" → réponds exactement : DASHBOARD_RAPPORT
2. Si l'utilisateur veut voir TOUTE la base, "toutes les données", ou "tous les tableaux" → réponds exactement : GLOBAL
3. Si aucune intention ne correspond exactement → réponds exactement : DYNAMIC
4. Sinon → réponds la clé exacte parmi la liste ci-dessus (ex: VENTES_JOUR, PERFORMANCE_TOP_CLIENTS)

Question utilisateur : "${message}"

IMPORTANT : Réponds avec UN SEUL MOT, uniquement la clé exacte, sans espace ni ponctuation.
Réponse :`;

      const classifyRes = await axios.post(
        "http://localhost:11434/api/generate",
        {
          model: "qwen2.5:3b",
          prompt: classifyPrompt,
          stream: false,
          options: { temperature: 0 },
        }
      );

      let intentKey = classifyRes.data.response
        .trim()
        .toUpperCase()
        .replace(/[^A-Z_]/g, "")
        .trim();

      console.log("Intent détecté:", intentKey);

      let dbDataSummary = {};
      let sqlExecuted = "";

      // ── 2. EXTRACTION ────────────────────────────────────────────────────────

      if (intentKey === "DASHBOARD_RAPPORT") {
        // ── Rapport complet : toutes les requêtes du registry en parallèle ──
        console.log("Rapport dashboard — exécution de toutes les requêtes...");

        const entries = Object.entries(FLAT_REGISTRY);

        const results = await Promise.all(
          entries.map(async ([key, val]) => {
            const rows = await executeQuery(pool, val.sql);
            return { key, label: val.label, category: val.category, rows };
          })
        );

        // Grouper par clé label lisible pour le résumé condensé
        for (const { key, label, category, rows } of results) {
          if (rows && rows.length > 0) {
            const sectionKey = `[${category.toUpperCase()}] ${key} — ${label}`;
            dbDataSummary[sectionKey] = rows;
          }
        }

        sqlExecuted = "ALL_DASHBOARD_QUERIES (" + entries.length + " requêtes)";
        console.log("Requêtes exécutées:", entries.length);

      } else if (intentKey === "GLOBAL") {
        // Lecture globale : toutes les tables, 2 lignes chacune
        console.log("Extraction globale en cours...");
        for (const table of ALL_TABLES) {
          const rows = await executeQuery(
            pool,
            `SELECT * FROM ${table} LIMIT 2`
          );
          if (rows && rows.length > 0) {
            dbDataSummary[table] = rows;
          }
        }
        sqlExecuted = "SELECT * FROM [ALL_TABLES] LIMIT 2";

      } else if (FLAT_REGISTRY[intentKey]) {
        // Intention connue → SQL prédéfini
        sqlExecuted = FLAT_REGISTRY[intentKey].sql;
        console.log("SQL prédéfini utilisé:", intentKey, "→", sqlExecuted);
        const rows = await executeQuery(pool, sqlExecuted);
        if (rows === null) throw new Error("Erreur lors de l'exécution SQL prédéfinie.");
        dbDataSummary["resultat"] = rows;

      } else {
        // Fallback : génération dynamique
        console.log("Fallback DYNAMIC SQL pour:", message);

        const dynamicPrompt = `
Génère un SQL MariaDB valide.
Tables disponibles : ${ALL_TABLES.join(", ")}
Question : "${message}"
Consignes :
- Utilise une seule table si possible.
- Pas d'explication, juste le SQL.
- Ajoute LIMIT 10.
- Termine par un point-virgule.
SQL :`;

        const dynamicRes = await axios.post(
          "http://localhost:11434/api/generate",
          {
            model: "qwen2.5:3b",
            prompt: dynamicPrompt,
            stream: false,
            options: { temperature: 0 },
          }
        );

        sqlExecuted = cleanSql(dynamicRes.data.response);
        console.log("SQL dynamique généré:", sqlExecuted);

        const rows = await executeQuery(pool, sqlExecuted);
        if (rows === null)
          throw new Error("Erreur de syntaxe dans le SQL généré par l'IA.");
        dbDataSummary["resultat"] = rows;
      }

      // ── 3. GÉNÉRATION DE LA RÉPONSE FINALE ───────────────────────────────────

      const isRapport = intentKey === "DASHBOARD_RAPPORT";

      // Pour le rapport dashboard : texte condensé (5x moins de tokens)
      // Pour les autres cas : JSON classique tronqué
      const dataString = isRapport
        ? buildDataSummaryText(dbDataSummary)
        : JSON.stringify(dbDataSummary, bigIntReplacer).substring(0, 4000);

      console.log(
        `Contexte envoyé au LLM: ${dataString.length} chars (mode: ${isRapport ? "condensé" : "JSON"})`
      );

      const today = new Date().toLocaleDateString("fr-FR", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      const finalPrompt = isRapport
        ? `
Tu es l'assistant ERP CashMarket. Génère un rapport de synthèse complet en français.
Date du jour : ${today}

Données du dashboard (format condensé : clé: champ=valeur) :
${dataString}

Instructions de mise en forme STRICTES :
- Commence par : "## 📊 Rapport Dashboard — ${today}"
- Organise en sections avec des titres Markdown (##) :
  1. 💰 Ventes (factures du jour, mois, année)
  2. 🚚 Livraisons (BL du jour, retards)
  3. 💳 Encaissements (paiements reçus)
  4. ⚠️ Alertes & Créances (factures en retard, échéances)
  5. 📊 Performance (top produits, top clients)
  6. 🏭 Fournisseurs (paiements à venir, en retard)
- Pour chaque section, utilise un tableau Markdown à 2 colonnes : | Indicateur | Valeur |
- Formate les montants avec 2 décimales et l'unité DT (ex: 1 234,56 DT)
- Si une valeur est 0 ou nulle, affiche "—" au lieu de 0
- Termine par : "## ⚠️ Points d'attention" listant uniquement les alertes critiques (retards , impayés , BL en attente)
- Sois concis, professionnel et factuel. Ne commente pas les données manquantes.`
        : `
Tu es l'assistant de l'ERP CashMarket. Réponds en français.
Données récupérées :
${dataString}

Question de l'utilisateur : "${message}"

Instructions :
- Si plusieurs tables sont présentes, fais un résumé clair de ce que contient la base.
- Si une seule table ou un seul résultat est présent, affiche les données dans un tableau Markdown.
- Sois concis et professionnel.`;

      const finalRes = await axios.post(
        "http://localhost:11434/api/generate",
        {
          model: "qwen2.5:3b",
          prompt: finalPrompt,
          stream: false,
          options: {
            temperature: 0.1,    // Précision maximale pour les chiffres
            num_ctx: 4096,       // Contexte élargi
            num_predict: 1500,   // Longueur max de la réponse générée
          },
        }
      );

      console.log("Réponse finale générée, intent:", intentKey);

      return res.json({
        success: true,
        answer: finalRes.data.response.trim(),
        sql: sqlExecuted,
        intent: intentKey,
      });

    } catch (err) {
      console.error("Erreur Controller:", err.message);
      return res.status(200).json({
        success: false,
        answer:
          "Désolé, je n'ai pas pu analyser les données. Essayez d'être plus précis (ex: 'ventes du jour', 'top clients du mois', 'rapport dashboard').",
        error: err.message,
      });
    }
  }
}

module.exports = ChatBotController;