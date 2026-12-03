import mysql from 'mysql2/promise';

// one shared pool (reused when the dev server reloads)
const g = globalThis;
export const pool =
  g.__cmsPool ??
  (g.__cmsPool = mysql.createPool({ uri: process.env.CMS_DATABASE_URL, connectionLimit: 5 }));
