/**
 * Shared Sponsalia validation & helper utilities.
 */
export function validateSponsaliaState(sp) {
  const missing = [];
  if (!String(sp?.couple?.nameA || '').trim()) {
    missing.push({ sec: 'hero', label: 'Primary partner name' });
  }
  if (!String(sp?.couple?.weddingDate || '').trim()) {
    missing.push({ sec: 'hero', label: 'Wedding date' });
  }
  if (!sp?.travel?.venues?.length || !String(sp.travel.venues[0]?.name || '').trim()) {
    missing.push({ sec: 'travel', label: 'Primary venue name' });
  }
  if (sp?.enabledSections?.gift !== false && !String(sp?.gift?.iban || '').trim()) {
    missing.push({ sec: 'gift', label: 'Gift IBAN / details' });
  }
  return missing;
}
