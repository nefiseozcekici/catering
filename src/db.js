require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'catering_db',
  charset: 'UTF8MB4_TURKISH_CI', // gorunum ve tablolarla ayni siralama (collation)
  waitForConnections: true,
  connectionLimit: 10,
  decimalNumbers: true, // DECIMAL alanlari string degil sayi olarak doner
  dateStrings: true,    // tarih alanlari 'YYYY-MM-DD HH:MM:SS' metni olarak doner
});

/** Tek sorgu: [satirlar] doner */
async function query(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

/** Islem (transaction) icinde calistirir; hata olursa geri alir. */
async function transaction(fn) {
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

module.exports = { pool, query, transaction };
