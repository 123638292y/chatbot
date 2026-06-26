const dashboardQueries = {
  // 1. ajax/get_dashboard_stats.php
  salesToday: `
    SELECT COALESCE(SUM(tot_ttc), 0) as ttc, COUNT(*) as nb
    FROM invoices
    WHERE dat_doc = '$today'
      AND typ_sal_pur = '1'
      AND status NOT IN ('C', 'c');
  `,
  deliveryToday: `
    SELECT COALESCE(SUM(tot_ttc), 0) as total
    FROM delivery
    WHERE typ_sal_pur = '1'
      AND status NOT IN ('T', 'C', 'c')
      AND dat_doc = '$today';
  `,
  salesYesterday: `
    SELECT COALESCE(SUM(tot_ttc), 0) as total
    FROM invoices
    WHERE dat_doc = '$yesterday'
      AND typ_sal_pur = '1'
      AND status NOT IN ('C', 'c');
  `,
  deliveryYesterday: `
    SELECT COALESCE(SUM(tot_ttc), 0) as total
    FROM delivery
    WHERE typ_sal_pur = '1'
      AND status NOT IN ('T', 'C', 'c')
      AND dat_doc = '$yesterday';
  `,
  salesCurrentMonth: `
    SELECT COALESCE(SUM(tot_ttc), 0) as total
    FROM invoices
    WHERE (dat_doc BETWEEN :start AND :today)
      AND typ_sal_pur = '1'
      AND status NOT IN ('C', 'c');
  `,
  deliveryCurrentMonth: `
    SELECT COALESCE(SUM(tot_ttc), 0) as total
    FROM delivery
    WHERE (typ_sal_pur = '1' AND status NOT IN ('T', 'C', 'c'))
      AND (dat_doc BETWEEN :start AND :today);
  `,
  salesPreviousMonth: `
    SELECT COALESCE(SUM(tot_ttc), 0) as total
    FROM invoices
    WHERE (dat_doc BETWEEN :start AND :end)
      AND typ_sal_pur = '1'
      AND status NOT IN ('C', 'c');
  `,
  deliveryPreviousMonth: `
    SELECT COALESCE(SUM(tot_ttc), 0) as total
    FROM delivery
    WHERE (typ_sal_pur = '1' AND status NOT IN ('T', 'C', 'c'))
      AND (dat_doc BETWEEN :start AND :end);
  `,
  salesSameMonthLastYear: `
    SELECT COALESCE(SUM(tot_ttc), 0) as total
    FROM invoices
    WHERE (dat_doc BETWEEN :start AND :end)
      AND typ_sal_pur = '1'
      AND status NOT IN ('C', 'c');
  `,
  deliverySameMonthLastYear: `
    SELECT COALESCE(SUM(tot_ttc), 0) as total
    FROM delivery
    WHERE (typ_sal_pur = '1' AND status NOT IN ('T', 'C', 'c'))
      AND (dat_doc BETWEEN :start AND :end);
  `,
  salesCurrentYear: `
    SELECT COALESCE(SUM(tot_ttc), 0) as total
    FROM invoices
    WHERE (dat_doc BETWEEN :start AND :today)
      AND typ_sal_pur = '1'
      AND status NOT IN ('C', 'c');
  `,
  deliveryCurrentYear: `
    SELECT COALESCE(SUM(tot_ttc), 0) as total
    FROM delivery
    WHERE (typ_sal_pur = '1' AND status NOT IN ('T', 'C', 'c'))
      AND (dat_doc BETWEEN :start AND :today);
  `,
  salesPreviousYear: `
    SELECT COALESCE(SUM(tot_ttc), 0) as total
    FROM invoices
    WHERE (dat_doc BETWEEN :start AND :end)
      AND typ_sal_pur = '1'
      AND status NOT IN ('C', 'c');
  `,
  deliveryPreviousYear: `
    SELECT COALESCE(SUM(tot_ttc), 0) as total
    FROM delivery
    WHERE (typ_sal_pur = '1' AND status NOT IN ('T', 'C', 'c'))
      AND (dat_doc BETWEEN :start AND :end);
  `,
  encashmentsToday: `
    SELECT COALESCE(SUM(ps.amount), 0) as total
    FROM payment_sales ps
    WHERE ps.dat_pay = :today
      AND ps.amount > 0;
  `,
  encashmentsYesterday: `
    SELECT COALESCE(SUM(ps.amount), 0) as total
    FROM payment_sales ps
    WHERE ps.dat_pay = :yesterday
      AND ps.amount > 0;
  `,
  revenueDetailsFiltered: `
    SELECT
        SUM(CASE WHEN typ_doc != 'D' THEN tot_ttc ELSE 0 END) as inv_total,
        SUM(CASE WHEN typ_doc != 'D' THEN tot_regl ELSE 0 END) as inv_paid,
        SUM(CASE WHEN typ_doc = 'D' THEN tot_ttc ELSE 0 END) as draft_total
    FROM invoices
    WHERE dat_doc BETWEEN :start AND :end
      AND typ_sal_pur = '1'
      AND status NOT IN ('C', 'c');
  `,
  deliveryFiltered: `
    SELECT SUM(tot_ttc) as total
    FROM delivery
    WHERE typ_sal_pur = '1'
      AND status NOT IN ('T', 'C', 'c')
      AND dat_doc BETWEEN :start AND :end;
  `,
  revenueGroupedByDay: `
    SELECT
        dat_doc,
        SUM(CASE WHEN typ_doc != 'D' THEN tot_ttc ELSE 0 END) as inv_total,
        SUM(CASE WHEN typ_doc != 'D' THEN tot_regl ELSE 0 END) as inv_paid,
        SUM(CASE WHEN typ_doc = 'D' THEN tot_ttc ELSE 0 END) as draft_total
    FROM invoices
    WHERE (dat_doc BETWEEN :start AND :end)
      AND typ_sal_pur = '1'
      AND status NOT IN ('C', 'c')
    GROUP BY dat_doc
    ORDER BY dat_doc ASC;
  `,
  deliveryGroupedByDay: `
    SELECT
        dat_doc,
        SUM(tot_ttc) as total
    FROM delivery
    WHERE (typ_sal_pur = '1' AND status NOT IN ('T', 'C', 'c'))
      AND (dat_doc BETWEEN :start AND :end)
    GROUP BY dat_doc
    ORDER BY dat_doc ASC;
  `,
  deadlinesToday: `
    SELECT COALESCE(SUM(tot_ttc - tot_regl), 0) as reste, COUNT(*) as nb
    FROM invoices
    WHERE dat_echeance = '$today'
      AND typ_sal_pur = '1'
      AND status NOT IN ('C', 'c')
      AND tot_ttc != tot_regl;
  `,
  deliveryDeadlinesToday: `
    SELECT COALESCE(SUM(tot_ttc), 0) as reste, COUNT(*) as nb
    FROM delivery
    WHERE typ_sal_pur = '1'
      AND status NOT IN ('T', 'C', 'c')
      AND dat_doc = '$today';
  `,
  overdueInvoices: `
    SELECT COALESCE(SUM(tot_ttc - tot_regl), 0) as reste, COUNT(*) as nb
    FROM invoices
    WHERE dat_echeance < '$today'
      AND typ_sal_pur = '1'
      AND status NOT IN ('C', 'c')
      AND tot_ttc != tot_regl;
  `,
  overdueDelivery: `
    SELECT COALESCE(SUM(tot_ttc), 0) as reste, COUNT(*) as nb
    FROM delivery
    WHERE typ_sal_pur = '1'
      AND status NOT IN ('T', 'C', 'c')
      AND dat_doc < '$today';
  `,
  globalDeadlines: `
    SELECT COALESCE(SUM(tot_ttc - tot_regl), 0) as reste, COUNT(*) as nb
    FROM invoices
    WHERE (dat_echeance BETWEEN '2024-01-01' AND '$currentYear-12-31')
      AND typ_sal_pur = '1'
      AND status NOT IN ('C', 'c')
      AND tot_ttc != tot_regl;
  `,
  globalDelivery: `
    SELECT COALESCE(SUM(tot_ttc), 0) as reste, COUNT(*) as nb
    FROM delivery
    WHERE typ_sal_pur = '1'
      AND status NOT IN ('T', 'C', 'c')
      AND (dat_doc BETWEEN '2024-01-01' AND '$currentYear-12-31');
  `,
  weeklyPerformance: `
    SELECT DATEPART(weekday, dat_doc) as num,
           COALESCE(SUM(tot_ttc), 0) / NULLIF(COUNT(DISTINCT CAST(dat_doc AS DATE)), 0) as moyenne
    FROM (
        SELECT dat_doc, tot_ttc
        FROM invoices
        WHERE dat_doc >= DATEADD(day, -30, GETDATE())
          AND typ_sal_pur = '1'
          AND status NOT IN ('C', 'c')
        UNION ALL
        SELECT dat_doc, tot_ttc
        FROM delivery
        WHERE dat_doc >= DATEADD(day, -30, GETDATE())
          AND typ_sal_pur = '1'
          AND status NOT IN ('T', 'C', 'c')
    ) as combined_sales
    GROUP BY DATEPART(weekday, dat_doc)
    ORDER BY num;
  `,
  monthlyEvolution: `
    SELECT periode, SUM(tot_ttc) as total
    FROM (
        SELECT FORMAT(dat_doc, 'yyyy-MM') as periode, tot_ttc
        FROM invoices
        WHERE (dat_doc BETWEEN DATEADD(month, -$interval, FORMAT(GETDATE(), 'yyyy-MM-01')) AND GETDATE())
          AND typ_sal_pur = '1'
          AND status NOT IN ('C', 'c')
        UNION ALL
        SELECT FORMAT(dat_doc, 'yyyy-MM') as periode, tot_ttc
        FROM delivery
        WHERE (dat_doc BETWEEN DATEADD(month, -$interval, FORMAT(GETDATE(), 'yyyy-MM-01')) AND GETDATE())
          AND typ_sal_pur = '1'
          AND status NOT IN ('T', 'C', 'c')
    ) as combined
    GROUP BY periode
    ORDER BY periode ASC;
  `,
  hourlyTrafficGlobal: `
    SELECT FLOOR(DATEPART(hour, COALESCE(time_doc, '00:00:00')) * 2 + DATEPART(minute, COALESCE(time_doc, '00:00:00')) / 30) AS tranche,
           COUNT(*) AS nb
    FROM invoices
    WHERE dat_doc = '$today'
      AND typ_sal_pur = '1'
      AND status NOT IN ('C', 'c')
    GROUP BY FLOOR(DATEPART(hour, COALESCE(time_doc, '00:00:00')) * 2 + DATEPART(minute, COALESCE(time_doc, '00:00:00')) / 30);
  `,
  hourlyTrafficDelivery: `
    SELECT FLOOR(DATEPART(hour, COALESCE(i.time_doc, '00:00:00')) * 2 + DATEPART(minute, COALESCE(i.time_doc, '00:00:00')) / 30) AS tranche,
           COUNT(*) AS nb
    FROM invoices i
    WHERE i.dat_doc = '$today'
      AND i.typ_sal_pur = '1'
      AND i.status NOT IN ('C', 'c')
      AND EXISTS (
          SELECT 1
          FROM delivery d
          WHERE d.dat_doc = i.dat_doc
            AND d.id_clt = i.id_clt
            AND ABS(d.sous_tot - i.sous_tot) < 0.01
      )
    GROUP BY FLOOR(DATEPART(hour, COALESCE(i.time_doc, '00:00:00')) * 2 + DATEPART(minute, COALESCE(i.time_doc, '00:00:00')) / 30);
  `,

  // 2. includes/payment_stats.php
  supplierPaymentsToday: `
    SELECT COUNT(*) as count, COALESCE(SUM(ABS(ps.amount)), 0) as total_amount
    FROM payment_sales ps
    INNER JOIN invoices_payments ip ON ps.id = ip.id_payment
    INNER JOIN invoices i ON ip.id_invoice = i.id
    WHERE ps.dat_pay = ?
      AND ps.ctrl_cmpta = '8'
      AND i.typ_sal_pur = '-1';
  `,
  supplierPaymentsOverdue: `
    SELECT COUNT(*) as count, COALESCE(SUM(ABS(ps.amount)), 0) as total_amount
    FROM payment_sales ps
    INNER JOIN invoices_payments ip ON ps.id = ip.id_payment
    INNER JOIN invoices i ON ip.id_invoice = i.id
    WHERE ps.dat_pay < ?
      AND ps.ctrl_cmpta = '8'
      AND i.typ_sal_pur = '-1';
  `,
  supplierPaymentsNext7Days: `
    SELECT COUNT(*) as count, COALESCE(SUM(ABS(ps.amount)), 0) as total_amount
    FROM payment_sales ps
    INNER JOIN invoices_payments ip ON ps.id = ip.id_payment
    INNER JOIN invoices i ON ip.id_invoice = i.id
    WHERE ps.dat_pay BETWEEN ? AND DATEADD(day, 7, ?)
      AND ps.ctrl_cmpta = '8'
      AND i.typ_sal_pur = '-1';
  `,
  supplierPaymentsValidatedToday: `
    SELECT COUNT(*) as count, COALESCE(SUM(ABS(ps.amount)), 0) as total_amount
    FROM payment_sales ps
    INNER JOIN invoices_payments ip ON ps.id = ip.id_payment
    INNER JOIN invoices i ON ip.id_invoice = i.id
    WHERE ps.dat_pay = ?
      AND ps.ctrl_cmpta = '0'
      AND i.typ_sal_pur = '-1';
  `,
  supplierPaymentsPendingTotal: `
    SELECT COUNT(*) as count, COALESCE(SUM(ABS(ps.amount)), 0) as total_amount
    FROM payment_sales ps
    INNER JOIN invoices_payments ip ON ps.id = ip.id_payment
    INNER JOIN invoices i ON ip.id_invoice = i.id
    WHERE ps.ctrl_cmpta = '8'
      AND i.typ_sal_pur = '-1';
  `,
  supplierPaymentsLast7Days: `
    SELECT
        ps.dat_pay,
        COUNT(*) as count,
        COALESCE(SUM(ABS(ps.amount)), 0) as total_amount,
        SUM(CASE WHEN ps.ctrl_cmpta = '8' THEN 1 ELSE 0 END) as pending_count,
        SUM(CASE WHEN ps.ctrl_cmpta = '0' THEN 1 ELSE 0 END) as validated_count
    FROM payment_sales ps
    INNER JOIN invoices_payments ip ON ps.id = ip.id_payment
    INNER JOIN invoices i ON ip.id_invoice = i.id
    WHERE ps.dat_pay >= DATEADD(day, -7, ?)
      AND i.typ_sal_pur = '-1'
    GROUP BY ps.dat_pay
    ORDER BY ps.dat_pay DESC;
  `,

  // 3. get_top_produits.php
  top5Products: `
    SELECT TOP 5
        p.id AS produit_id,
        p.lib_prd AS nom_produit,
        COALESCE(SUM(id.qte), 0) AS quantite_vendue,
        COALESCE(SUM(id.tot_ht_rem), 0) AS montant_total_ht,
        COALESCE(MAX(id.unite), 'unité') AS unite
    FROM invoices i
    INNER JOIN invoices_details id ON i.id = id.id_doc
    INNER JOIN produits p ON id.id_prd = p.id
    WHERE (i.no_doc LIKE 'F2%' OR i.no_doc LIKE 'DRAFT%')
      AND i.dat_doc BETWEEN :date_debut AND :date_fin
      AND i.typ_sal_pur = '1'
      AND p.lib_prd IS NOT NULL
      AND p.lib_prd != ''
    GROUP BY p.id, p.lib_prd
    HAVING SUM(id.tot_ht_rem) > 0
    ORDER BY montant_total_ht DESC;
  `,

  // 4. get_top_clients.php
  top5Clients: `
    SELECT TOP 5
        c.id,
        c.cod_clt,
        CASE WHEN (c.nom = '' OR c.nom IS NULL) THEN (c.lname + ' ' + c.pnom) ELSE c.nom END AS nom_client,
        COUNT(DISTINCT i.id) AS nombre_factures,
        SUM(i.tot_ttc) AS chiffre_affaire_ttc,
        SUM(i.sous_tot) AS chiffre_affaire_ht,
        MAX(i.dat_doc) AS derniere_commande,
        c.ville
    FROM invoices i
    JOIN clients c ON i.id_clt = c.id
    WHERE i.no_doc LIKE 'F2%'
      AND i.dat_doc BETWEEN :date_debut AND :date_fin
      AND c.cod_fam_clt_path = '01'
      AND c.id != 1969
      AND c.cod_clt != '99'
    GROUP BY c.id, c.cod_clt, c.nom, c.lname, c.pnom, c.ville
    ORDER BY chiffre_affaire_ttc DESC;
  `
};

module.exports = dashboardQueries;