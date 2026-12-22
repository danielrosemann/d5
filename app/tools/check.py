import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
APP = ROOT
REPO = ROOT.parent
SRC = ROOT / "src"
SEGMENTS = ROOT / "segments"
failures = []


def check(name, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + name + ("" if ok else " -- " + detail))
    if not ok:
        failures.append(name)


def read_text(path):
    return path.read_text(encoding="utf-8")


catalog = json.loads((APP / "public/catalog.json").read_text(encoding="utf-8"))
check("catalog is not empty", len(catalog) > 0)
fields = {"slug", "name", "category", "stack", "status", "path", "hasReadme", "hasLicense"}
bad_fields = [e.get("slug", "?") for e in catalog if set(e) != fields]
check("catalog entries carry all fields", not bad_fields, str(bad_fields[:3]))
slugs = [e["slug"] for e in catalog]
check("catalog slugs are unique", len(set(slugs)) == len(slugs))
by_slug = {e["slug"]: e for e in catalog}


def flag_state(path):
    top = [p.name for p in path.iterdir()]
    lowered = [n.lower() for n in top]
    has_readme = any(n.startswith("readme") for n in lowered)
    has_license = any(n.startswith("license") or n.startswith("copying") for n in lowered)
    return has_readme, has_license


missing_paths = [e["slug"] for e in catalog if not (ROOT / e["path"]).is_dir()]
check("catalog paths exist on disk", not missing_paths, str(missing_paths[:3]))
flag_drift = []
for e in catalog:
    want = flag_state(ROOT / e["path"])
    if (e["hasReadme"], e["hasLicense"]) != want:
        flag_drift.append(e["slug"])
check("hasReadme/hasLicense match disk", not flag_drift, str(flag_drift[:3]))
on_disk = sorted(p.parent.name + "/" + p.name for p in SEGMENTS.glob("*/*") if p.is_dir())
catalog_paths = sorted(e["path"][len("segments/"):] for e in catalog)
check("every project folder is cataloged", on_disk == catalog_paths,
      str([p for p in on_disk if p not in catalog_paths][:3]))

shell = read_text(SRC / "App.jsx")


def block(source, opener, closer):
    start = source.find(opener)
    end = source.find(closer, start)
    return source[start:end]


runnable = dict(re.findall(r'"([^"]+)":\s*"([^"]+)"', block(shell, "const RUNNABLE = {", "\n};")))
ported = dict(re.findall(r'"([^"]+)":\s*"([^"]+)"', block(shell, "const PORTED = {", "\n};")))
tool_ids = re.findall(r'\{ id: "([^"]+)"', block(shell, "const TOOLS = [", "\n];"))
check("registries parsed", len(runnable) > 0 and len(ported) > 0 and len(tool_ids) > 0,
      str((len(runnable), len(ported), len(tool_ids))))
check("tool ids are unique", len(set(tool_ids)) == len(tool_ids))
unknown = [s for s in list(runnable) + list(ported) if s not in by_slug]
check("RUNNABLE/PORTED slugs are cataloged", not unknown, str(unknown[:3]))
dead_tools = [t for t in ported.values() if t not in tool_ids]
check("PORTED tool ids exist", not dead_tools, str(dead_tools[:3]))
missing_entry = [s for s, entry in runnable.items()
                 if not (ROOT / by_slug[s]["path"] / entry).is_file()]
check("RUNNABLE entry files exist", not missing_entry, str(missing_entry[:3]))

section_ids = re.findall(r'ids: \[([^\]]+)\]', block(shell, "const SECTIONS = [", "\n];"))
covered = re.findall(r'"([^"]+)"', " ".join(section_ids))
check("sections cover every tool exactly once",
      sorted(covered) == sorted(tool_ids),
      str(sorted(set(tool_ids) - set(covered))[:3]))

imports = re.findall(r'import \{([^}]+)\} from "\./tools/([^"]+)\.jsx"', shell)
for names, module in imports:
    path = SRC / "tools" / (module + ".jsx")
    check("tools/" + module + ".jsx exists", path.is_file())
    if not path.is_file():
        continue
    source = read_text(path)
    for name in [n.strip() for n in names.split(",") if n.strip()]:
        found = re.search(r"(export function " + re.escape(name) + r"\b"
                          r"|export const " + re.escape(name) + r"\b)", source) is not None
        check(name + " exported from " + module, found)
lazy_views = re.findall(r'const (\w+) = lazy\(\(\) => import\("\./tools/([^"]+)\.jsx"\)\.then\(\(m\) => \(\{\s*default:\s*m\.(\w+)\s*\}\)\)\)\);', shell)
check("lazy views parsed", len(lazy_views) > 0)
for alias, module, name in lazy_views:
    check("lazy view " + alias + " names its export", alias == name)
    path = SRC / "tools" / (module + ".jsx")
    check("tools/" + module + ".jsx exists", path.is_file())
    if not path.is_file():
        continue
    source = read_text(path)
    found = re.search(r"(export function " + re.escape(name) + r"\b"
                      r"|export const " + re.escape(name) + r"\b)", source) is not None
    check(name + " exported from " + module, found)

for path in sorted(SRC.rglob("*.jsx")) + [SRC / "logic.js", SRC / "store.js", SRC / "trip-data.js"]:
    text = read_text(path)
    label = str(path.relative_to(ROOT))
    check("braces balance in " + label, text.count("{") == text.count("}"))
    check("brackets balance in " + label, text.count("[") == text.count("]"))

defined = set(re.findall(r"\.([a-z][a-z0-9-]*)\b", read_text(SRC / "styles.css")))
used = set()
for path in SRC.rglob("*.jsx"):
    text = read_text(path)
    for literal in re.findall(r'class="([^"]+)"', text):
        used.update(literal.split())
    for expr in re.findall(r"class=\{([^{}]+)\}", text):
        for literal in re.findall(r'"([^"]+)"', expr):
            cleaned = literal.strip()
            if re.fullmatch(r"[a-z0-9][a-z0-9 -]*", cleaned):
                used.update(cleaned.split())
check("styles.css defines every used class", used <= defined,
      str(sorted(used - defined)[:5]))
check("src/catalog.js is gone", not (SRC / "catalog.js").exists())
shell_roots = [SRC, ROOT / "public", ROOT / "server.py",
               ROOT / "index.html", ROOT / "vite.config.js"]
shell_blobs = []
for base in shell_roots:
    found = [base] if base.is_file() else sorted(base.rglob("*"))
    for path in found:
        if path.is_file():
            shell_blobs.append(path.read_text(encoding="utf-8", errors="replace"))
check("no SHADOWCORE refs in shell", "shadowcore" not in "".join(shell_blobs).lower())

slug_map = json.loads((ROOT / "tools/slug-map.json").read_text(encoding="utf-8"))
olds = sorted(slug_map, key=len, reverse=True)
skip_dirs = {"archive", ".git", ".hg", ".sl", ".agents", ".eden", ".claude",
             "muse-code", "node_modules", "dist", "__pycache__", ".venv", "cli-sessions"}
skip_files = {"slug-map.json", "rename-projects.py", "PORT-TO-1-SUPER-APP.md",
              "D5-PORT-REPORT.md", "GOOSE-PORT-REPORT.md", "ZIMBU-PORT-REPORT.md"}
live = [p for p in REPO.rglob("*") if p.is_file()
        and not any(part in skip_dirs for part in p.relative_to(REPO).parts)
        and p.name not in skip_files
        and not p.name.startswith("trajectory-")
        and p.suffix.lower() not in {".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico",
                                     ".ttf", ".woff", ".woff2", ".mp4", ".pdf", ".zip"}]


def holds_old_slug(text):
    for old in olds:
        at = 0
        while True:
            at = text.find(old, at)
            if at < 0:
                break
            after = text[at + len(old):at + len(old) + 1]
            if not after or (not after.isalnum() and after != "-"):
                return old
            at += 1
    return ""


stale = []
for path in live:
    try:
        hit = holds_old_slug(path.read_text(encoding="utf-8", errors="strict"))
    except (UnicodeError, OSError):
        continue
    if hit:
        stale.append(str(path.relative_to(REPO)) + " :: " + hit)
check("no old project slugs outside the archive", not stale, str(stale[:5]))

stragglers = [str(p.relative_to(REPO)) for p in live
              if p.suffix.lower() in {".goose", ".zimbu"}
              and "sprint.d5" not in p.name]
check("no mirror stragglers outside the archive", not stragglers, str(stragglers[:3]))

print("ALL OK" if not failures else "FAILURES PRESENT")
sys.exit(1 if failures else 0)
