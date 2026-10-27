export const shuffle = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

export const norm = (t) =>
  t.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z' ]/g, "").replace(/\s+/g, " ").trim();
