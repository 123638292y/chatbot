const { poolPromise } = require("../db");

async function getDatabaseSchema() {
    try {
        const pool = await poolPromise;

        // استعلام يجلب الجداول، الأعمدة، وأنواعها مع استبعاد جداول النظام
        const result = await pool.request().query(`
            SELECT 
                c.TABLE_NAME,
                c.COLUMN_NAME,
                c.DATA_TYPE
            FROM INFORMATION_SCHEMA.COLUMNS c
            JOIN INFORMATION_SCHEMA.TABLES t ON c.TABLE_NAME = t.TABLE_NAME
            WHERE t.TABLE_TYPE = 'BASE TABLE' 
              AND t.TABLE_SCHEMA = 'dbo'
              AND t.TABLE_NAME NOT LIKE 'sys%'
            ORDER BY c.TABLE_NAME, c.ORDINAL_POSITION
        `);

        // تحويل النتيجة لشكل يسهل على الـ AI فهمه (Grouping)
        // بدلاً من تكرار اسم الجدول لكل عمود
        return result.recordset;
    } catch (err) {
        console.error("❌ Error fetching schema:", err.message);
        throw err;
    }
}

module.exports = { getDatabaseSchema };