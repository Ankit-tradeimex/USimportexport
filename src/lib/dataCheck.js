// Asks the data source whether a search has any records, before any page is opened.
// Uses the same sample data as the data and company pages for now. Replace the two calls
// below with the real API later; nothing else in this file or the form needs to change.
import { getCompanyData } from '@/data/companySample';
import { getTradeData } from '@/data/tradeDataSample';
import { slugify } from '@/lib/dataSlug';

export function checkSearch({ tradeType, resultType, product = '', hs = '' }) {
  const role = tradeType === 'export' ? 'export' : 'import';
  const isCompany = resultType === 'company';
  const noun = isCompany ? 'companies' : 'records';
  const name = String(product).trim();
  const p = slugify(name);
  const h = String(hs).replace(/\D/g, '');

  const count = (q) =>
    isCompany ? getCompanyData({ role, ...q }).total : getTradeData({ role, ...q }).total;

  const bothGiven = Boolean(p && h);
  const found = bothGiven ? count({ product: p, hs: h }) : count(p ? { product: p } : { hs: h });
  if (found > 0) return { found: true, message: '' };

  // work out which part has no records, so the message can say so
  const productOnly = bothGiven ? count({ product: p }) : 0;
  const hsOnly = bothGiven ? count({ hs: h }) : 0;

  let message;
  if (bothGiven) {
    if (productOnly > 0 && hsOnly > 0) {
      message = `We have ${noun} for "${name}" and for HS code ${h}, but not for this combination.`;
    } else if (hsOnly > 0) {
      message = `We have no ${noun} for "${name}".`;
    } else if (productOnly > 0) {
      message = `We have no ${noun} for HS code ${h}.`;
    } else {
      message = `We have no ${noun} for "${name}" or HS code ${h}.`;
    }
  } else if (p) {
    message = `We have no ${noun} for "${name}".`;
  } else {
    message = `We have no ${noun} for HS code ${h}.`;
  }

  return { found: false, message };
}
