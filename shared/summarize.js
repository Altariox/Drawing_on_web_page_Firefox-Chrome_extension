const STOPWORDS_FR = new Set([
  "a","à","au","aux","avec","ce","ces","dans","de","des","du","elle","en","et","eux","il","je","la","le","les","leur","lui","ma","mais","me","même","mes","moi","mon","ne","nos","notre","nous","on","ou","par","pas","pour","qu","que","qui","sa","se","ses","son","sur","ta","te","tes","toi","ton","tu","un","une","vos","votre","vous","y",
  "c","d","j","l","m","n","s","t","qu'","c'","d'","j'","l'","m'","n'","s'","t'"
]);

const STOPWORDS_EN = new Set([
  "a","an","and","are","as","at","be","but","by","for","if","in","into","is","it","no","not","of","on","or","such","that","the","their","then","there","these","they","this","to","was","will","with","we","you","i","he","she","them","our","your"
]);

export function summarizeLocally(text, { maxBullets = 5, languageHint } = {}) {
  const cleaned = normalize(text);
  const sentences = splitSentences(cleaned)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length <= 1) {
    return cleaned.slice(0, 800);
  }

  const stop = pickStopwords(languageHint, cleaned);
  const scores = scoreSentences(sentences, stop);

  const ranked = sentences
    .map((s, idx) => ({ s, idx, score: scores[idx] }))
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.min(maxBullets, sentences.length))
    .sort((a, b) => a.idx - b.idx)
    .map((x) => x.s);

  return ranked.map((s) => `- ${trimBullet(s)}`).join("\n");
}

function pickStopwords(languageHint, text) {
  const hint = (languageHint ?? "").toLowerCase();
  if (hint.startsWith("fr")) return STOPWORDS_FR;
  if (hint.startsWith("en")) return STOPWORDS_EN;

  // heuristique simple
  const frHits = countHits(text, STOPWORDS_FR);
  const enHits = countHits(text, STOPWORDS_EN);
  return frHits >= enHits ? STOPWORDS_FR : STOPWORDS_EN;
}

function countHits(text, set) {
  let hits = 0;
  for (const w of text.toLowerCase().split(/\W+/)) {
    if (!w) continue;
    if (set.has(w)) hits++;
  }
  return hits;
}

function scoreSentences(sentences, stopwords) {
  const freq = new Map();

  for (const s of sentences) {
    for (const w of tokenize(s)) {
      if (w.length < 3) continue;
      if (stopwords.has(w)) continue;
      freq.set(w, (freq.get(w) ?? 0) + 1);
    }
  }

  const scores = new Array(sentences.length).fill(0);
  for (let i = 0; i < sentences.length; i++) {
    const words = tokenize(sentences[i]);
    let score = 0;
    let count = 0;
    for (const w of words) {
      if (w.length < 3) continue;
      if (stopwords.has(w)) continue;
      score += freq.get(w) ?? 0;
      count++;
    }
    scores[i] = count ? score / count : 0;
  }

  return scores;
}

function tokenize(s) {
  return s
    .toLowerCase()
    .replace(/['’]/g, " ")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

function splitSentences(text) {
  // Découpe grossière: ponctuation forte + retours
  return text
    .replace(/\n{2,}/g, "\n")
    .split(/(?<=[.!?])\s+|\n+/g);
}

function normalize(text) {
  return text
    .replace(/\u00A0/g, " ")
    .replace(/\s+\n/g, "\n")
    .replace(/\n\s+/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function trimBullet(s) {
  return s
    .replace(/^[-*•]+\s+/, "")
    .replace(/\s+/g, " ")
    .slice(0, 240);
}
