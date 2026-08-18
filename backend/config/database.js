const sql = require("mssql");
require("dotenv").config();

const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,
    port: Number(process.env.DB_PORT),

    options: {
        encrypt: false,
        trustServerCertificate: true
    },

    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

let pool;

async function connectDatabase() {
    try {

        if (pool) {
            return pool;
        }

        pool = await sql.connect(dbConfig);

        console.log("✅ MSSQL database connected successfully.");

        return pool;

    } catch (error) {

        console.error("❌ MSSQL connection failed:");
        console.error(error.message);

        throw error;
    }
}

module.exports = {
    sql,
    connectDatabase
};