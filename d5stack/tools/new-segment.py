import argparse
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SECTIONS = ("everyday", "play", "minecraft", "stories")


def fail(msg):
    print("ERROR " + msg)
    sys.exit(1)


def end_of_line(text):
    if "\r\n" in text:
        return "\r\n"
    return "\n"


def with_endings(text, eol):
    return text.replace("\n", eol)


def insert_after(shell, anchor, addition):
    if anchor not in shell:
        fail("anchor not found in src/App.js: " + anchor.strip())
    return shell.replace(anchor, anchor + addition, 1)


def insert_before(shell, anchor, addition):
    if anchor not in shell:
        fail("anchor not found in src/App.js: " + anchor.strip())
    return shell.replace(anchor, addition + anchor, 1)


def add_to_section(shell, section, tool):
    pattern = re.compile(r'(\{ id: "' + re.escape(section) + r'", title: "[^"]*", ids: \[[^\]]*)(\])')
    found = pattern.search(shell)
    if not found:
        fail("section not found in src/App.js: " + section)
    return shell[:found.start()] + found.group(1) + ', "' + tool + '"' + found.group(2) + shell[found.end():]


def tool_file_text(view, slug, tool):
    return (
        'import { storeGet, storeSet, esc } from "../store.js";\n'
        "\n"
        "export function " + view + "(el) {\n"
        '  let count = storeGet("' + tool + '-count", 0);\n'
        '  let note = storeGet("' + tool + '-note", "");\n'
        '  el.innerHTML = `<div class="tool-form">` +\n'
        '    `<h2>' + slug + "</h2>` +\n"
        '    `<p>Count: <strong data-f="count">${count}</strong></p>` +\n'
        '    `<button type="button" data-a="inc">+1</button>` +\n'
        '    `<label>Note <input data-f="note" value="${esc(note)}" /></label>` +\n'
        "    `</div>`;\n"
        '  const countEl = el.querySelector(\'[data-f="count"]\');\n'
        '  const noteEl = el.querySelector(\'[data-f="note"]\');\n'
        '  el.querySelector(\'[data-a="inc"]\').addEventListener("click", () => {\n'
        "    count += 1;\n"
        '    storeSet("' + tool + '-count", count);\n'
        '    countEl.textContent = String(count);\n'
        "  });\n"
        '  noteEl.addEventListener("change", () => {\n'
        "    note = noteEl.value.slice(0, 200);\n"
        '    storeSet("' + tool + '-note", note);\n'
        "  });\n"
        "}\n"
    )


def static_page_text(slug):
    return (
        "<!DOCTYPE html>\n"
        '<html lang="en">\n'
        "<head>\n"
        '  <meta charset="utf-8" />\n'
        "  <title>" + slug + "</title>\n"
        "</head>\n"
        "<body>\n"
        "  <h1>" + slug + "</h1>\n"
        "  <p>New static segment.</p>\n"
        "</body>\n"
        "</html>\n"
    )


def main():
    ap = argparse.ArgumentParser(description="Scaffold a new d5stack segment.")
    ap.add_argument("slug", help="lowercase ascii with hyphens")
    ap.add_argument("--kind", choices=["static", "native"], default="static",
                    help="static embeds a page, native adds a shell tool")
    ap.add_argument("--tool", default="", help="tool id for native segments")
    ap.add_argument("--category", default="examples", help="catalog category")
    ap.add_argument("--section", choices=list(SECTIONS), default="everyday",
                    help="tool section for native segments")
    args = ap.parse_args()

    slug = args.slug.strip().lower()
    if not re.fullmatch(r"[a-z0-9-]+", slug):
        fail("slug must be lowercase ascii with hyphens: " + args.slug)

    catalog_path = ROOT / "public/catalog.json"
    catalog_raw = catalog_path.read_text(encoding="utf-8")
    catalog = json.loads(catalog_raw)
    if any(e["slug"] == slug for e in catalog):
        fail("slug already cataloged: " + slug)

    seg_dir = ROOT / "segments" / slug
    if seg_dir.exists():
        fail("directory already exists: segments/" + slug)

    app_path = ROOT / "src/App.js"
    shell = app_path.read_text(encoding="utf-8")
    eol = end_of_line(shell)

    if args.kind == "static":
        seg_dir.mkdir(parents=True)
        page = with_endings(static_page_text(slug), eol)
        (seg_dir / "index.html").write_text(page, encoding="utf-8")
        shell = insert_after(shell, "const RUNNABLE = {" + eol, '  "' + slug + '": "index.html",' + eol)
        status = "Runnable: embedded static segment."
    else:
        tool = args.tool.strip().lower() or re.sub(r"[^a-z0-9]+", "", slug)
        if not re.fullmatch(r"[a-z0-9]+", tool):
            fail("tool id must be lowercase alphanumerics: " + args.tool)
        if re.search(r'\{ id: "' + re.escape(tool) + r'"', shell):
            fail("tool id already registered: " + tool)
        stem = tool[:1].upper() + tool[1:]
        view = "View" + stem
        tool_file = ROOT / "src/tools" / (stem + ".js")
        if tool_file.exists():
            fail("tool file already exists: " + tool_file.name)
        seg_dir.mkdir(parents=True)
        note = with_endings(
            slug + " is a native segment: it runs as the \"" + tool
            + "\" tool in the shell (src/tools/" + tool_file.name
            + ") instead of an embedded page.\n", eol)
        (seg_dir / "native.txt").write_text(note, encoding="utf-8")
        tool_text = with_endings(tool_file_text(view, slug, tool), eol)
        tool_file.write_text(tool_text, encoding="utf-8")
        shell = insert_before(shell, 'import { esc } from "./store.js";',
                              'import { ' + view + ' } from "./tools/' + stem + '.js";' + eol)
        shell = insert_after(shell, "const TOOLS = [" + eol,
                             '  { id: "' + tool + '", title: "' + slug
                             + '", desc: "Native tool.", View: ' + view + " }," + eol)
        shell = insert_after(shell, "const PORTED = {" + eol, '  "' + slug + '": "' + tool + '",' + eol)
        shell = add_to_section(shell, args.section, tool)
        status = "Ported: native tool runs under Tools (#/tool/" + tool + ")."

    app_path.write_text(shell, encoding="utf-8")
    catalog.append({
        "slug": slug,
        "name": slug,
        "category": args.category,
        "stack": "Web/JS",
        "status": status,
        "path": "segments/" + slug,
        "hasReadme": False,
        "hasLicense": False,
    })
    catalog_eol = end_of_line(catalog_raw)
    catalog_text = with_endings(json.dumps(catalog, indent=2) + "\n", catalog_eol)
    catalog_path.write_text(catalog_text, encoding="utf-8")
    print("OK segment " + slug + " (" + args.kind + "). Run: python tools/check.py")


if __name__ == "__main__":
    main()
