// Reads and writes the CMS database (the same one the CMS uses).
import { pool } from '@/lib/cms/db';

// "Import & Export Data" contains both words, so the trade type stays empty for it
function tradeTypeOf(dataType = '') {
  const imp = /import/i.test(dataType);
  const exp = /export/i.test(dataType);
  if (imp && exp) return 'both';
  if (imp) return 'import';
  if (exp) return 'export';
  return null;
}

// saves the enquiry as NEW, with mail still pending, and returns its id
export async function saveSubmission(data, sourcePage) {
  const requirement = [data.dataType ? `Data type: ${data.dataType}` : '', data.query]
    .filter(Boolean)
    .join('\n\n');

  const [result] = await pool.execute(
    `INSERT INTO submissions
       (name, email, phone, company, tradeType, requirement, sourcePage, status, mailStatus, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'new', 'pending', NOW(3))`,
    [
      data.name,
      data.email,
      data.phone || null,
      data.company || null,
      tradeTypeOf(data.dataType),
      requirement,
      sourcePage,
    ],
  );
  return result.insertId;
}

// 'sent' | 'partial' | 'failed' | 'pending'
export async function setMailStatus(id, status) {
  await pool.execute('UPDATE submissions SET mailStatus = ? WHERE id = ?', [status, id]);
}
