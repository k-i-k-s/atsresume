// Pure merge logic for applying AI-generated section data to existing resume
// data. Kept out of the store so it is unit-testable without DOM/localStorage.

const norm = (v) => String(v ?? '').trim().toLowerCase();

// Stable identity per item, used to avoid duplicating entries on append.
// Normalized (trimmed + lowercased) because AI output varies in case/spacing.
const ITEM_KEYS = {
  workExperience: (it) => [it.company, it.position, it.startYear].map(norm).join('|'),
  projects: (it) => [it.name, it.link].map(norm).join('|'),
  education: (it) => [it.school, it.degree].map(norm).join('|'),
  socialMedia: (it) => norm(it.link),
  skills: (it) => `${norm(it.title)}|${Array.isArray(it.skills) ? it.skills.map(norm).join(',') : norm(it.skills)}`,
};

// Merge AI output into existing section data.
// - String sections (summary): AI output replaces the current value.
// - 'replace' mode: AI output becomes the whole section.
// - 'append': duplicates are skipped (by normalized item key, or
//   case-insensitively for string lists like languages/certifications).
export function mergeSectionData(prop, existing, data, mode = 'append') {
  if (typeof data === 'string') return data;
  if (mode === 'replace' || !Array.isArray(data)) return data;

  const current = Array.isArray(existing) ? existing : [];
  if (current.length === 0) return data;
  if (data.length === 0) return current;

  const isStringList = typeof current[0] === 'string' || typeof data[0] === 'string';
  const keyFn = isStringList ? norm : ITEM_KEYS[prop] || ((it) => JSON.stringify(it));

  const seen = new Set(current.map(keyFn));
  const fresh = data.filter((item) => {
    const key = keyFn(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return [...current, ...fresh];
}
