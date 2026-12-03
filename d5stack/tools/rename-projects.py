import json
import pathlib
import re
import shutil
import sys
import unicodedata

ROOT = pathlib.Path(__file__).resolve().parent.parent
PROJECTS = ROOT / "segments"

PREFIXES_BY_LENGTH = sorted([
    ("ai-&-llm-projects-", "ai"),
    ("ai-llm-projects-", "ai"),
    ("archive-unsorted-", "archive"),
    ("browser-games-", "games"),
    ("cloud,-hosting-&-saas-", "cloud"),
    ("cloud-hosting-saas-", "cloud"),
    ("github-repos-", "github"),
    ("learning-projects-", "learning"),
    ("minecraft-game-concepts-", "minecraft-concepts"),
    ("minecraft-plugins-&-server-systems-", "minecraft-plugins"),
    ("minecraft-plugins-server-systems-", "minecraft-plugins"),
    ("personal-&-client-websites-", "websites"),
    ("personal-client-websites-", "websites"),
    ("productivity-&-sharing-apps-", "productivity"),
    ("productivity-sharing-apps-", "productivity"),
    ("startup-&-business-concepts-", "business"),
    ("startup-business-concepts-", "business"),
    ("utilities-&-desktop-tools-", "utilities"),
    ("utilities-desktop-tools-", "utilities"),
], key=lambda p: -len(p[0]))

UMLAUTS = {"ä": "ae", "ö": "oe", "ü": "ue", "ß": "ss",
           "Ä": "Ae", "Ö": "Oe", "Ü": "Ue"}


def clean(remainder):
    for umlaut, ascii in UMLAUTS.items():
        remainder = remainder.replace(umlaut, ascii)
    remainder = remainder.replace("&", "and").replace("_", "-").replace(".", "-")
    remainder = remainder.replace(",", "").replace("(", "").replace(")", "")
    remainder = unicodedata.normalize("NFKD", remainder).encode("ascii", "ignore").decode()
    remainder = remainder.lower()
    remainder = re.sub(r"[^a-z0-9-]+", "-", remainder)
    remainder = re.sub(r"-{2,}", "-", remainder).strip("-")
    return remainder


def build_map():
    mapping = {}
    for entry in sorted(PROJECTS.iterdir()):
        if not entry.is_dir():
            continue
        old = entry.name
        for prefix, category in PREFIXES_BY_LENGTH:
            if old.startswith(prefix):
                slug = clean(old[len(prefix):])
                mapping[old] = {"category": category, "slug": slug,
                                "path": "segments/" + category + "/" + slug}
                break
        else:
            raise SystemExit("no prefix matches: " + old)
    return mapping


def write_map(mapping):
    out = ROOT / "tools" / "slug-map.json"
    out.write_text(json.dumps(mapping, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print("wrote " + str(out) + " (map only, nothing moved)")


def apply_moves(mapping):
    for old, target in mapping.items():
        src = PROJECTS / old
        dst = PROJECTS / target["category"] / target["slug"]
        dst.parent.mkdir(parents=True, exist_ok=True)
        if dst.exists():
            raise SystemExit("destination exists: " + str(dst))
        shutil.move(str(src), str(dst))
        print("moved " + old + " -> " + target["path"])


def main():
    mapping = build_map()
    print("projects: " + str(len(mapping)))
    seen = {}
    collisions = 0
    for old, target in mapping.items():
        if target["path"] in seen:
            collisions += 1
            print("COLLISION: " + target["path"] + " <- " + seen[target["path"]] + " + " + old)
        seen[target["path"]] = old
    print("collisions: " + str(collisions))
    if "--apply" not in sys.argv:
        write_map(mapping)
        return
    if collisions:
        raise SystemExit("refusing to apply with collisions")
    apply_moves(mapping)


if __name__ == "__main__":
    main()
