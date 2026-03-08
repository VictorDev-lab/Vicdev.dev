const mysql = require('mysql2');

// if no host is defined we return a stub that rejects every query so
// the rest of the app doesn't crash trying to call `db.query`.
if (!process.env.DB_HOST) {
  console.warn('⚠️  DB_HOST not set; database queries will fail.');
  module.exports = {
    query: () => Promise.reject(new Error('database not configured'))
  };
} else {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'vicdev',
    waitForConnections: true,
    connectionLimit: 10
  });

  module.exports = pool.promise();
}
