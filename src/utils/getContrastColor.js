// Returns '#fff' or '#000' based on relative luminance of the background color
// WCAG AA compliant: text must have contrast ratio of at least 4.5:1 on normal text
export function getContrastColor(hex) {
  // Remove # if present
  const clean = hex.replace('#', '');
  
  // Parse RGB, handle shorthand notation
  const r = parseInt(clean.length === 3 ? clean[0]+clean[0] : clean.substring(0, 2), 16);
  const g = parseInt(clean.length === 3 ? clean[1]+clean[1] : clean.substring(2, 4), 16);
  const b = parseInt(clean.length === 3 ? clean[2]+clean[2] : clean.substring(4, 6), 16);
  
  // Linearize sRGB values (gamma correction)
  const linearize = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  
  // Relative luminance per WCAG 2.4.1.2
  const L = 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
  
  // Compute contrast ratio for black text against this background (WCAG AA requires >= 4.5:1)
  const Lbg = L;
  const Lblack = 0;
  const contrastBlack = (Lbg + 0.05) / (Lblack + 0.05);
  // White text contrast ratio
  const Lwhite = 1;
  const contrastWhite = (Lwhite + 0.05) / (Lbg + 0.05);
  
  // Prefer white text if it has better contrast, otherwise black
  // This handles colors like fuchsia where luminance threshold alone is misleading
  return contrastWhite > contrastBlack ? '#ffffff' : '#000000';
}

// Darkens a hex color by multiplying brightness with the given factor (0-1)
export function darkenHex(hex, factor = 0.85) {
  const clean = hex.replace('#', '');
  const r = Math.round(parseInt(clean.length === 3 ? clean[0]+clean[0] : clean.substring(0, 2), 16) * factor);
  const g = Math.round(parseInt(clean.length === 3 ? clean[1]+clean[1] : clean.substring(2, 4), 16) * factor);
  const b = Math.round(parseInt(clean.length === 3 ? clean[2]+clean[2] : clean.substring(4, 6), 16) * factor);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}
