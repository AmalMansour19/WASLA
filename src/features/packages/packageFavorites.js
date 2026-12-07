// Saved packages per user (separate from places favorites so nothing else is affected)
const KEY = 'wasla_package_favorites';

function readAll() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || '{}');
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  } catch {
    return {};
  }
}

export function getSavedPackages(userId) {
  if (!userId) return [];
  const list = readAll()[userId];
  return Array.isArray(list) ? list : [];
}

export function togglePackageSaved(userId, packageId) {
  if (!userId) return [];
  const all = readAll();
  const current = Array.isArray(all[userId]) ? all[userId] : [];
  all[userId] = current.includes(packageId)
    ? current.filter((id) => id !== packageId)
    : [...current, packageId];
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable */
  }
  return all[userId];
}
