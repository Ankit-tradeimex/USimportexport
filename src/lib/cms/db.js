import mysql from 'mysql2/promise';

// one shared pool (reused when the dev server reloads)
const g = globalThis;

function createPool() {
  const url = new URL(process.env.CMS_DATABASE_URL);
  const online = !['localhost', '127.0.0.1', '::1'].includes(url.hostname); // a hosted database requires TLS

  return mysql.createPool({
    uri: process.env.CMS_DATABASE_URL,
    connectionLimit: 5,
    maxIdle: 1,
    idleTimeout: 60000, // ms. Closes unused connections before TiDB cuts them at 340 s
    enableKeepAlive: true,
    ssl: online ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
  });
}

export const pool = g.__cmsPool ?? (g.__cmsPool = createPool());
