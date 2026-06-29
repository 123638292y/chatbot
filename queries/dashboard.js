const dashboard = {

  // ==========================================
  // 1. VENTES (FACTURES)
  // ==========================================
  ventes: {
    jour: {
      label: "Ventes du jour (TTC + nombre)",
      sql: `SELECT COALESCE(SUM(tot_ttc), 0) as ttc, COUNT(*) as nb
            FROM invoices
            WHERE dat_doc = CURDATE()
              AND typ_sal_pur = '1'
              AND status NOT IN ('C', 'c')`,
    },
    veille: {
      label: "Ventes de la veille",
      sql: `SELECT COALESCE(SUM(tot_ttc), 0) as total
            FROM invoices
            WHERE dat_doc = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
              AND typ_sal_pur = '1'
              AND status NOT IN ('C', 'c')`,
    },
    mois_courant: {
      label: "Ventes du mois courant",
      sql: `SELECT COALESCE(SUM(tot_ttc), 0) as total
            FROM invoices
            WHERE dat_doc BETWEEN DATE_FORMAT(CURDATE(), '%Y-%m-01') AND CURDATE()
              AND typ_sal_pur = '1'
              AND status NOT IN ('C', 'c')`,
    },
    mois_precedent: {
      label: "Ventes du mois précédent (mêmes jours)",
      sql: `SELECT COALESCE(SUM(tot_ttc), 0) as total
            FROM invoices
            WHERE dat_doc BETWEEN DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH), '%Y-%m-01')
                              AND DATE_SUB(CURDATE(), INTERVAL 1 MONTH)
              AND typ_sal_pur = '1'
              AND status NOT IN ('C', 'c')`,
    },
    mois_annee_precedente: {
      label: "Ventes du même mois année précédente",
      sql: `SELECT COALESCE(SUM(tot_ttc), 0) as total
            FROM invoices
            WHERE dat_doc BETWEEN DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 YEAR), '%Y-%m-01')
                              AND DATE_SUB(CURDATE(), INTERVAL 1 YEAR)
              AND typ_sal_pur = '1'
              AND status NOT IN ('C', 'c')`,
    },
    annee_courante: {
      label: "Ventes de l'année courante",
      sql: `SELECT COALESCE(SUM(tot_ttc), 0) as total
            FROM invoices
            WHERE dat_doc BETWEEN DATE_FORMAT(CURDATE(), '%Y-01-01') AND CURDATE()
              AND typ_sal_pur = '1'
              AND status NOT IN ('C', 'c')`,
    },
    annee_precedente: {
      label: "Ventes de l'année précédente",
      sql: `SELECT COALESCE(SUM(tot_ttc), 0) as total
            FROM invoices
            WHERE dat_doc BETWEEN DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 YEAR), '%Y-01-01')
                              AND DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 YEAR), '%Y-12-31')
              AND typ_sal_pur = '1'
              AND status NOT IN ('C', 'c')`,
    },
    periode_detail: {
      label: "Détail des revenus sur la période filtrée (factures vs brouillons)",
      sql: `SELECT
              SUM(CASE WHEN typ_doc != 'D' THEN tot_ttc ELSE 0 END) as inv_total,
              SUM(CASE WHEN typ_doc != 'D' THEN tot_regl ELSE 0 END) as inv_paid,
              SUM(CASE WHEN typ_doc = 'D' THEN tot_ttc ELSE 0 END) as draft_total
            FROM invoices
            WHERE dat_doc BETWEEN DATE_FORMAT(CURDATE(), '%Y-%m-01') AND CURDATE()
              AND typ_sal_pur = '1'
              AND status NOT IN ('C', 'c')`,
    },
    par_jour: {
      label: "Détail des revenus groupés par jour (période > 1 jour)",
      sql: `SELECT
              dat_doc,
              SUM(CASE WHEN typ_doc != 'D' THEN tot_ttc ELSE 0 END) as inv_total,
              SUM(CASE WHEN typ_doc != 'D' THEN tot_regl ELSE 0 END) as inv_paid,
              SUM(CASE WHEN typ_doc = 'D' THEN tot_ttc ELSE 0 END) as draft_total
            FROM invoices
            WHERE dat_doc BETWEEN DATE_FORMAT(CURDATE(), '%Y-%m-01') AND CURDATE()
              AND typ_sal_pur = '1'
              AND status NOT IN ('C', 'c')
            GROUP BY dat_doc
            ORDER BY dat_doc ASC`,
    },
  },

  // ==========================================
  // 2. LIVRAISONS (BONS DE LIVRAISON - BL)
  // ==========================================
  livraisons: {
    jour: {
      label: "BL du jour",
      sql: `SELECT COALESCE(SUM(tot_ttc), 0) as total
            FROM delivery
            WHERE typ_sal_pur = '1'
              AND status NOT IN ('T', 'C', 'c')
              AND dat_doc = CURDATE()`,
    },
    veille: {
      label: "BL de la veille",
      sql: `SELECT COALESCE(SUM(tot_ttc), 0) as total
            FROM delivery
            WHERE typ_sal_pur = '1'
              AND status NOT IN ('T', 'C', 'c')
              AND dat_doc = DATE_SUB(CURDATE(), INTERVAL 1 DAY)`,
    },
    mois_courant: {
      label: "BL du mois courant",
      sql: `SELECT COALESCE(SUM(tot_ttc), 0) as total
            FROM delivery
            WHERE typ_sal_pur = '1' AND status NOT IN ('T', 'C', 'c')
              AND dat_doc BETWEEN DATE_FORMAT(CURDATE(), '%Y-%m-01') AND CURDATE()`,
    },
    mois_precedent: {
      label: "BL du mois précédent",
      sql: `SELECT COALESCE(SUM(tot_ttc), 0) as total
            FROM delivery
            WHERE typ_sal_pur = '1' AND status NOT IN ('T', 'C', 'c')
              AND dat_doc BETWEEN DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH), '%Y-%m-01')
                              AND DATE_SUB(CURDATE(), INTERVAL 1 MONTH)`,
    },
    mois_annee_precedente: {
      label: "BL du même mois année précédente",
      sql: `SELECT COALESCE(SUM(tot_ttc), 0) as total
            FROM delivery
            WHERE typ_sal_pur = '1' AND status NOT IN ('T', 'C', 'c')
              AND dat_doc BETWEEN DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 YEAR), '%Y-%m-01')
                              AND DATE_SUB(CURDATE(), INTERVAL 1 YEAR)`,
    },
    annee_courante: {
      label: "BL de l'année courante",
      sql: `SELECT COALESCE(SUM(tot_ttc), 0) as total
            FROM delivery
            WHERE typ_sal_pur = '1' AND status NOT IN ('T', 'C', 'c')
              AND dat_doc BETWEEN DATE_FORMAT(CURDATE(), '%Y-01-01') AND CURDATE()`,
    },
    annee_precedente: {
      label: "BL de l'année précédente",
      sql: `SELECT COALESCE(SUM(tot_ttc), 0) as total
            FROM delivery
            WHERE typ_sal_pur = '1' AND status NOT IN ('T', 'C', 'c')
              AND dat_doc BETWEEN DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 YEAR), '%Y-01-01')
                              AND DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 YEAR), '%Y-12-31')`,
    },
    periode: {
      label: "BL sur la période filtrée",
      sql: `SELECT COALESCE(SUM(tot_ttc), 0) as total
            FROM delivery
            WHERE typ_sal_pur = '1'
              AND status NOT IN ('T', 'C', 'c')
              AND dat_doc BETWEEN DATE_FORMAT(CURDATE(), '%Y-%m-01') AND CURDATE()`,
    },
    par_jour: {
      label: "BL groupés par jour",
      sql: `SELECT
              dat_doc,
              SUM(tot_ttc) as total
            FROM delivery
            WHERE typ_sal_pur = '1' AND status NOT IN ('T', 'C', 'c')
              AND dat_doc BETWEEN DATE_FORMAT(CURDATE(), '%Y-%m-01') AND CURDATE()
            GROUP BY dat_doc
            ORDER BY dat_doc ASC`,
    },
    echeancier_jour: {
      label: "BL du jour (échéancier)",
      sql: `SELECT COALESCE(SUM(tot_ttc), 0) as reste, COUNT(*) as nb
            FROM delivery
            WHERE typ_sal_pur = '1'
              AND status NOT IN ('T', 'C', 'c')
              AND dat_doc = CURDATE()`,
    },
    retard: {
      label: "BL en retard",
      sql: `SELECT COALESCE(SUM(tot_ttc), 0) as reste, COUNT(*) as nb
            FROM delivery
            WHERE typ_sal_pur = '1'
              AND status NOT IN ('T', 'C', 'c')
              AND dat_doc < CURDATE()`,
    },
    global: {
      label: "BL global (année en cours)",
      sql: `SELECT COALESCE(SUM(tot_ttc), 0) as reste, COUNT(*) as nb
            FROM delivery
            WHERE typ_sal_pur = '1'
              AND status NOT IN ('T', 'C', 'c')
              AND dat_doc BETWEEN '2024-01-01' AND DATE_FORMAT(CURDATE(), '%Y-12-31')`,
    },
  },

  // ==========================================
  // 3. ENCAISSEMENTS
  // ==========================================
  encaissements: {
    jour: {
      label: "Encaissements du jour",
      sql: `SELECT COALESCE(SUM(amount), 0) as total
            FROM payment_sales
            WHERE dat_pay = CURDATE()
              AND amount > 0`,
    },
    veille: {
      label: "Encaissements de la veille",
      sql: `SELECT COALESCE(SUM(amount), 0) as total
            FROM payment_sales
            WHERE dat_pay = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
              AND amount > 0`,
    },
  },

  // ==========================================
  // 4. PAIEMENTS FOURNISSEURS
  // ==========================================
  paiements_fournisseurs: {
    echeance_jour: {
      label: "Paiements fournisseurs à échéance aujourd'hui",
      sql: `SELECT COUNT(*) as count, COALESCE(SUM(ABS(ps.amount)), 0) as total_amount
            FROM payment_sales ps
            INNER JOIN invoices_payments ip ON ps.id = ip.id_payment
            INNER JOIN invoices i ON ip.id_invoice = i.id
            WHERE ps.dat_pay = CURDATE()
              AND ps.ctrl_cmpta = '8'
              AND i.typ_sal_pur = '-1'`,
    },
    retard: {
      label: "Paiements fournisseurs en retard",
      sql: `SELECT COUNT(*) as count, COALESCE(SUM(ABS(ps.amount)), 0) as total_amount
            FROM payment_sales ps
            INNER JOIN invoices_payments ip ON ps.id = ip.id_payment
            INNER JOIN invoices i ON ip.id_invoice = i.id
            WHERE ps.dat_pay < CURDATE()
              AND ps.ctrl_cmpta = '8'
              AND i.typ_sal_pur = '-1'`,
    },
    prochains_7j: {
      label: "Paiements fournisseurs des 7 prochains jours",
      sql: `SELECT COUNT(*) as count, COALESCE(SUM(ABS(ps.amount)), 0) as total_amount
            FROM payment_sales ps
            INNER JOIN invoices_payments ip ON ps.id = ip.id_payment
            INNER JOIN invoices i ON ip.id_invoice = i.id
            WHERE ps.dat_pay BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)
              AND ps.ctrl_cmpta = '8'
              AND i.typ_sal_pur = '-1'`,
    },
    valides_jour: {
      label: "Paiements fournisseurs validés aujourd'hui",
      sql: `SELECT COUNT(*) as count, COALESCE(SUM(ABS(ps.amount)), 0) as total_amount
            FROM payment_sales ps
            INNER JOIN invoices_payments ip ON ps.id = ip.id_payment
            INNER JOIN invoices i ON ip.id_invoice = i.id
            WHERE ps.dat_pay = CURDATE()
              AND ps.ctrl_cmpta = '0'
              AND i.typ_sal_pur = '-1'`,
    },
    en_attente: {
      label: "Total des paiements fournisseurs en attente",
      sql: `SELECT COUNT(*) as count, COALESCE(SUM(ABS(ps.amount)), 0) as total_amount
            FROM payment_sales ps
            INNER JOIN invoices_payments ip ON ps.id = ip.id_payment
            INNER JOIN invoices i ON ip.id_invoice = i.id
            WHERE ps.ctrl_cmpta = '8'
              AND i.typ_sal_pur = '-1'`,
    },
    historique_7j: {
      label: "Paiements fournisseurs des 7 derniers jours",
      sql: `SELECT
              ps.dat_pay,
              COUNT(*) as count,
              COALESCE(SUM(ABS(ps.amount)), 0) as total_amount,
              SUM(CASE WHEN ps.ctrl_cmpta = '8' THEN 1 ELSE 0 END) as pending_count,
              SUM(CASE WHEN ps.ctrl_cmpta = '0' THEN 1 ELSE 0 END) as validated_count
            FROM payment_sales ps
            INNER JOIN invoices_payments ip ON ps.id = ip.id_payment
            INNER JOIN invoices i ON ip.id_invoice = i.id
            WHERE ps.dat_pay >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
              AND i.typ_sal_pur = '-1'
            GROUP BY ps.dat_pay
            ORDER BY ps.dat_pay DESC`,
    },
  },

  // ==========================================
  // 5. CRÉANCES & ALERTES
  // ==========================================
  alertes: {
    echeances_jour: {
      label: "Échéances du jour",
      sql: `SELECT COALESCE(SUM(tot_ttc - tot_regl), 0) as reste, COUNT(*) as nb
            FROM invoices
            WHERE dat_echeance = CURDATE()
              AND typ_sal_pur = '1'
              AND status NOT IN ('C', 'c')
              AND tot_ttc != tot_regl`,
    },
    factures_retard: {
      label: "Factures en retard",
      sql: `SELECT COALESCE(SUM(tot_ttc - tot_regl), 0) as reste, COUNT(*) as nb
            FROM invoices
            WHERE dat_echeance < CURDATE()
              AND typ_sal_pur = '1'
              AND status NOT IN ('C', 'c')
              AND tot_ttc != tot_regl`,
    },
    echeancier_global: {
      label: "Échéancier global (année en cours)",
      sql: `SELECT COALESCE(SUM(tot_ttc - tot_regl), 0) as reste, COUNT(*) as nb
            FROM invoices
            WHERE dat_echeance BETWEEN '2024-01-01' AND DATE_FORMAT(CURDATE(), '%Y-12-31')
              AND typ_sal_pur = '1'
              AND status NOT IN ('C', 'c')
              AND tot_ttc != tot_regl`,
    },
  },

  // ==========================================
  // 6. PERFORMANCE & ANALYSES
  // ==========================================
  performance: {
    top_produits: {
      label: "Top 5 articles vendus",
      sql: `SELECT
              p.id AS produit_id,
              p.lib_prd AS nom_produit,
              COALESCE(SUM(id2.qte), 0) AS quantite_vendue,
              COALESCE(SUM(id2.tot_ht_rem), 0) AS montant_total_ht,
              COALESCE(MAX(id2.unite), 'unité') AS unite
            FROM invoices i
            INNER JOIN invoices_details id2 ON i.id = id2.id_doc
            INNER JOIN produits p ON id2.id_prd = p.id
            WHERE (i.no_doc LIKE 'F2%' OR i.no_doc LIKE 'DRAFT%')
              AND i.dat_doc BETWEEN DATE_FORMAT(CURDATE(), '%Y-%m-01') AND CURDATE()
              AND i.typ_sal_pur = '1'
              AND p.lib_prd IS NOT NULL
              AND p.lib_prd != ''
            GROUP BY p.id, p.lib_prd, id2.unite
            HAVING montant_total_ht > 0
            ORDER BY montant_total_ht DESC
            LIMIT 5`,
    },
    top_clients: {
      label: "Top 5 clients",
      sql: `SELECT
              c.id,
              c.cod_clt,
              CASE WHEN c.nom = '' OR c.nom IS NULL THEN CONCAT(c.lname, ' ', c.pnom) ELSE c.nom END AS nom_client,
              COUNT(DISTINCT i.id) AS nombre_factures,
              SUM(i.tot_ttc) AS chiffre_affaire_ttc,
              SUM(i.sous_tot) AS chiffre_affaire_ht,
              MAX(i.dat_doc) AS derniere_commande,
              c.ville
            FROM invoices i
            JOIN clients c ON i.id_clt = c.id
            WHERE i.no_doc LIKE 'F2%'
              AND i.dat_doc BETWEEN DATE_FORMAT(CURDATE(), '%Y-%m-01') AND CURDATE()
              AND c.cod_fam_clt_path = '01'
              AND c.id != 1969
              AND c.cod_clt != '99'
            GROUP BY c.id, c.cod_clt, c.civ, c.nom, c.lname, c.pnom, c.ville
            ORDER BY chiffre_affaire_ttc DESC
            LIMIT 5`,
    },
    hebdo: {
      label: "Performance hebdomadaire (moyenne par jour de la semaine)",
      sql: `SELECT
              DAYOFWEEK(dat_doc) as num,
              COALESCE(SUM(tot_ttc), 0) / NULLIF(COUNT(DISTINCT DATE(dat_doc)), 0) as moyenne
            FROM (
              SELECT dat_doc, tot_ttc FROM invoices
              WHERE dat_doc >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
                AND typ_sal_pur = '1' AND status NOT IN ('C', 'c')
              UNION ALL
              SELECT dat_doc, tot_ttc FROM delivery
              WHERE dat_doc >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
                AND typ_sal_pur = '1' AND status NOT IN ('T', 'C', 'c')
            ) as combined_sales
            GROUP BY num
            ORDER BY num`,
    },
    evolution_mensuelle: {
      label: "Évolution mensuelle (6 derniers mois)",
      sql: `SELECT periode, SUM(tot_ttc) as total
            FROM (
              SELECT DATE_FORMAT(dat_doc, '%Y-%m') as periode, tot_ttc
              FROM invoices
              WHERE dat_doc BETWEEN DATE_SUB(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 6 MONTH) AND CURDATE()
                AND typ_sal_pur = '1' AND status NOT IN ('C', 'c')
              UNION ALL
              SELECT DATE_FORMAT(dat_doc, '%Y-%m') as periode, tot_ttc
              FROM delivery
              WHERE dat_doc BETWEEN DATE_SUB(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 6 MONTH) AND CURDATE()
                AND typ_sal_pur = '1' AND status NOT IN ('T', 'C', 'c')
            ) as combined
            GROUP BY periode
            ORDER BY periode ASC`,
    },
    evolution_trimestrielle: {
      label: "Évolution trimestrielle (4 derniers trimestres)",
      sql: `SELECT periode, SUM(tot_ttc) as total
            FROM (
              SELECT CONCAT(YEAR(dat_doc), '-Q', QUARTER(dat_doc)) as periode, tot_ttc
              FROM invoices
              WHERE dat_doc BETWEEN DATE_SUB(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 12 MONTH) AND CURDATE()
                AND typ_sal_pur = '1' AND status NOT IN ('C', 'c')
              UNION ALL
              SELECT CONCAT(YEAR(dat_doc), '-Q', QUARTER(dat_doc)) as periode, tot_ttc
              FROM delivery
              WHERE dat_doc BETWEEN DATE_SUB(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 12 MONTH) AND CURDATE()
                AND typ_sal_pur = '1' AND status NOT IN ('T', 'C', 'c')
            ) as combined
            GROUP BY periode
            ORDER BY periode ASC;`,
    },
  },

  // ==========================================
  // 7. TRAFIC HORAIRE
  // ==========================================
  trafic: {
    horaire_global: {
      label: "Trafic horaire global (tranches de 30 min)",
      sql: `SELECT
              FLOOR(HOUR(COALESCE(time_doc, '00:00:00')) * 2 + MINUTE(COALESCE(time_doc, '00:00:00')) / 30) AS tranche,
              COUNT(*) AS nb
            FROM invoices
            WHERE dat_doc = CURDATE()
              AND typ_sal_pur = '1'
              AND status NOT IN ('C', 'c')
            GROUP BY tranche
            ORDER BY tranche ASC`,
    },
    horaire_livraisons: {
      label: "Trafic horaire livraisons",
      sql: `SELECT
              FLOOR(HOUR(COALESCE(i.time_doc, '00:00:00')) * 2 + MINUTE(COALESCE(i.time_doc, '00:00:00')) / 30) AS tranche,
              COUNT(*) AS nb
            FROM invoices i
            WHERE i.dat_doc = CURDATE()
              AND i.typ_sal_pur = '1'
              AND i.status NOT IN ('C', 'c')
              AND EXISTS (
                SELECT 1 FROM delivery d
                WHERE d.dat_doc = i.dat_doc
                  AND d.id_clt = i.id_clt
                  AND ABS(d.sous_tot - i.sous_tot) < 0.01
              )
            GROUP BY tranche
            ORDER BY tranche ASC`,
    },
  },

};

module.exports = dashboard;