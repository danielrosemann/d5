export function runD5Lang(source) {
  const vars = {};
  const output = [];
  const lines = source.split("\n");
  let i = 0;
  function value(token) {
    if (token === undefined) return "";
    const t = token.trim();
    if (t.startsWith('"') && t.endsWith('"')) return t.slice(1, -1);
    if (t in vars) return vars[t];
    const n = Number(t);
    return Number.isNaN(n) ? t : n;
  }
  function condition(expr) {
    const m = expr.match(/^(\S+)\s*(==|!=|<=|>=|<|>)\s*(\S+)$/);
    if (!m) return Boolean(value(expr));
    const a = value(m[1]);
    const b = value(m[3]);
    if (m[2] === "==") return a == b;
    if (m[2] === "!=") return a != b;
    if (m[2] === "<") return a < b;
    if (m[2] === ">") return a > b;
    if (m[2] === "<=") return a <= b;
    return a >= b;
  }
  function skipBlock() {
    let depth = 1;
    while (i < lines.length && depth > 0) {
      const l = lines[i].trim();
      if (l.startsWith("MACH-ES-FÜR-DIE-METRIKEN") || l.startsWith("BLEIB-BIS-ZUM-SPRINT-ENDE")) depth++;
      if (l === "DAS HÄTTE EINE EMAIL SEIN KÖNNEN" || l === "BOY, DU HAST KI-VERBOT") depth--;
      i++;
    }
  }
  while (i < lines.length) {
    const line = lines[i].trim();
    i++;
    if (!line || line.startsWith("//")) continue;
    if (line === "SHINE, LITTLE BOY, SHINE") {
      output.push("SHINE, LITTLE BOY, SHINE");
      continue;
    }
    if (line === "BOY, DU HAST KI-VERBOT") break;
    if (line === "DANIEL-DU-HAST-KI-VERBOT") {
      output.push("KI-VERBOT. Hard Stop.");
      break;
    }
    let m;
    if ((m = line.match(/^ONEDRIVE-ZWEI-EURO (\S+)(?: (.+))?$/))) {
      vars[m[1]] = m[2] === undefined ? "" : value(m[2]);
    } else if ((m = line.match(/^ZEHN-TOTE-FOREN-EIN-NERD-FORUM (\S+)$/))) {
      vars[m[1]] = null;
    } else if ((m = line.match(/^SHADOWUNITY-SEIT-2018-KEIN-RESET (\S+)$/))) {
      if (!(m[1] in vars)) vars[m[1]] = 0;
    } else if ((m = line.match(/^ICH-BRAUCHE-DEINE-KLEIDER-DEINE-STIEFEL-UND-DEIN-MOTORRAD (\S+) (.+)$/))) {
      vars[m[1]] = value(m[2]);
    } else if ((m = line.match(/^DU-BIST-NICHT-DU-DU-BIST-ICH (\S+) (\S+)$/))) {
      vars[m[1]] = value(m[2]);
    } else if ((m = line.match(/^WIR-MÜSSEN-SKALIEREN (\S+)$/))) {
      vars[m[1]] = Number(vars[m[1]] || 0) + 1;
    } else if ((m = line.match(/^WIR-MÜSSEN-DOWNSIZEN (\S+)$/))) {
      vars[m[1]] = Number(vars[m[1]] || 0) - 1;
    } else if ((m = line.match(/^TALK TO THE HAND (.+)$/))) {
      output.push(String(value(m[1])));
    } else if ((m = line.match(/^SCHICK-ES-AN-SLACK (.+)$/))) {
      output.push("[slack] " + String(value(m[1])));
    } else if ((m = line.match(/^MACH-ES-FÜR-DIE-METRIKEN (.+)$/))) {
      if (!condition(m[1])) skipBlock();
    } else if (line === "BLAU-IST-KAPUTT-GRÜN-IST-SCHLIMMER") {
      skipBlock();
    } else if ((m = line.match(/^BLEIB-BIS-ZUM-SPRINT-ENDE (.+)$/))) {
      const start = i;
      let guard = 0;
      while (condition(m[1]) && guard < 1000) {
        guard++;
        const saved = i;
        while (i < lines.length && lines[i].trim() !== "DAS HÄTTE EINE EMAIL SEIN KÖNNEN") {
          const inner = lines[i].trim();
          i++;
          let n;
          if ((n = inner.match(/^WIR-MÜSSEN-SKALIEREN (\S+)$/))) vars[n[1]] = Number(vars[n[1]] || 0) + 1;
          else if ((n = inner.match(/^WIR-MÜSSEN-DOWNSIZEN (\S+)$/))) vars[n[1]] = Number(vars[n[1]] || 0) - 1;
          else if ((n = inner.match(/^TALK TO THE HAND (.+)$/))) output.push(String(value(n[1])));
        }
        i = start;
        if (!condition(m[1])) break;
        if (saved === i) break;
      }
      skipBlock();
    }
  }
  return { output, vars };
}
