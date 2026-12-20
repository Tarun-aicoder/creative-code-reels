// Uses full Google Fonts (with graceful OS fallbacks) so every glyph for
// "KRISHNA" across all Indic, RTL, CJK, Southeast Asian, Cyrillic and Latin
// scripts shapes cleanly with no missing subsetted characters.
const FALLBACK =
  '"Nirmala UI","Noto Sans","Segoe UI","Yu Gothic","Malgun Gothic","Microsoft YaHei","Leelawadee UI",serif'

const FAMILIES = {
  latin: '"Cormorant Garamond","Noto Serif"',
  greek: '"Noto Serif"',
  devanagari: '"Noto Serif Devanagari"',
  bengali: '"Noto Serif Bengali"',
  tamil: '"Noto Serif Tamil"',
  telugu: '"Noto Serif Telugu"',
  gujarati: '"Noto Serif Gujarati"',
  kannada: '"Noto Serif Kannada"',
  malayalam: '"Noto Serif Malayalam"',
  gurmukhi: '"Noto Serif Gurmukhi"',
  oriya: '"Noto Serif Oriya"',
  sinhala: '"Noto Serif Sinhala"',
  urdu: '"Noto Nastaliq Urdu"',
  arabic: '"Noto Naskh Arabic"',
  hebrew: '"Noto Serif Hebrew"',
  jp: '"Noto Serif JP"',
  kr: '"Noto Serif KR"',
  sc: '"Noto Serif SC"',
  tc: '"Noto Serif TC"',
  thai: '"Noto Serif Thai"',
  lao: '"Noto Serif Lao"',
  khmer: '"Noto Serif Khmer"',
  myanmar: '"Noto Serif Myanmar"',
  armenian: '"Noto Serif Armenian"',
  georgian: '"Noto Serif Georgian"',
  ethiopic: '"Noto Serif Ethiopic"',
}

export async function loadFonts() {
  // Wait briefly for Google Fonts to finish loading; fall back cleanly if offline.
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 4000)),
    ])
  } catch {
    // fallback fonts are already in each stack
  }
  const stacks = {}
  for (const [k, fam] of Object.entries(FAMILIES)) {
    stacks[k] = `${fam},${FALLBACK}`
  }
  return stacks
}
