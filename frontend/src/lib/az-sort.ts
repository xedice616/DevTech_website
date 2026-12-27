/**
 * Azerbaijani alphabetical order. Written out because `localeCompare(…, "az")` depends on data some browsers do not
 * ship, so the server and the browser could sort the same names differently.
 */
const ORDER = new Map([..."abcçdeəfgğhxıijkqlmnoöprsştuüvwyz"].map((letter, i) => [letter, i + 1]));

export function compareAz(a: string, b: string): number {
  const x = [...a.toLocaleLowerCase("az")];
  const y = [...b.toLocaleLowerCase("az")];
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const p = x[i];
    const q = y[i];
    if (p === q) continue;
    if (p === undefined) return -1;
    if (q === undefined) return 1;
    // Anything outside the alphabet (spaces, hyphens, digits) comes first, by code point.
    return (ORDER.get(p) ?? 0) - (ORDER.get(q) ?? 0) || (p < q ? -1 : 1);
  }
  return 0;
}
