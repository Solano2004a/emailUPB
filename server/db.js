require("dotenv").config();

const mysql = require("mysql2/promise");
const pool = mysql.createPool({
  host: "localhost",
  port: 3306,
  user: "root",
  password: "Proeza@77917169",
  database: "emailupb",

  // host: process.env.DB_HOST,
  // port: Number(process.env.DB_PORT),
  // user: process.env.DB_USER,
  // password: process.env.DB_PASSWORD,
  // database: process.env.DB_NAME,
  // waitForConnections: true,
  // connectionLimit: 10,
  // dateStrings: true,
});

async function withTransaction(fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { pool, withTransaction };
