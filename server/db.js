require("dotenv").config();
const fs = require("fs");

const mysql = require("mysql2/promise");
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  // host: process.env.DB_HOST,
  // port: Number(process.env.DB_PORT),
  // user: process.env.DB_USER,
  // password: process.env.DB_PASSWORD,
  // database: process.env.DB_NAME,
  serverPublicKey: fs.readFileSync(
    // the path of the server's RSA publick_key in .pem format for avoiding possible mITM attacks and node_module errors
    // it can be obtained by running SHOW VARIABLES LIKE 'caching_sha2_password_public_key_path' and SHOW VARIABLES LIKE 'datadir' commands,
    //make sure the current user has reading, reading and execution accesses for the .pem file
    //the value for DB_PUBLIC_KEY_PATH variable should look like this: "C:\ProgramData\MySQL\MySQL Server 8.0\Data\public_key.pem"
    process.env.DB_PUBLIC_KEY_PATH,
    "utf8",
  ),
  // waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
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
