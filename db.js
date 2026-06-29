const mariadb = require("mariadb");

// Pool MariaDB
const pool = mariadb.createPool({
    host: "localhost",
    user: "root",
    port: 3307,   // 👈 مهم جداً
    password: "123456789",
    database: "cashmarket",
    connectionLimit: 5
});

// نفس فكرة poolPromise متاعك (compatibility)
const poolPromise = pool
    .getConnection()
    .then(conn => {
        console.log("✅ MariaDB Connecté");
        conn.release(); // مهم باش ما تحجزش connection
        return pool;
    })
    .catch(err => {
        console.error("❌ Erreur de connexion MariaDB :", err.message);
        return null;
    });

module.exports = { sql: mariadb, poolPromise };