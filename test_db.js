const { poolPromise } = require('./db'); // On extrait poolPromise

async function checkColumns() {
    console.log("--- Vérification des colonnes ---");
    try {
        // Attendre que la connexion soit établie
        const pool = await poolPromise;
        
        // Exécuter la requête
        const result = await pool.request().query("SELECT TOP 1 * FROM invoices_details");
        
        if (result.recordset && result.recordset.length > 0) {
            console.log("✅ Colonnes trouvées dans INVOICES_DETAILS :");
            console.table(Object.keys(result.recordset[0])); 
        } else {
            console.log("⚠️ La table invoices_details est vide.");
        }

    } catch (err) {
        console.error("❌ Erreur lors du test :");
        console.error(err.message);
    } finally {
        process.exit();
    }
}

checkColumns();