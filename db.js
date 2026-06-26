const sql = require("mssql/msnodesqlv8");

const config = {
    // Utilisation du serveur localhost et Trusted_Connection pour l'Auth Windows
    connectionString: "Driver={SQL Server};Server=localhost;Database=cashmarket;Trusted_Connection=yes;"
};

const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log("✅ SQL Server Connecté");
        return pool;
    })
    .catch(err => {
        console.error("❌ Erreur de connexion SQL :", err.message);
        return null; // Retourne null pour que le controller sache que ça a raté
    });

module.exports = { sql, poolPromise };