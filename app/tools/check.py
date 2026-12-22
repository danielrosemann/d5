# [L001] Brings in help for reading structured data text.
# This lets later steps parse stored lists and maps.
# It is needed because the list file uses that form.
# Without it the file could not open that list.
import json
# [L002] Brings in help for working with folder paths.
# This lets the file join folders and file names safely.
# It is needed to find files on disk in any setup.
# Without it path joins would be hard and brittle.
import pathlib
# [L003] Brings in help for matching text patterns.
# This lets later steps find small parts in big text.
# It is needed to pull lists from the main view file.
# Without it pattern search would need slow manual loops.
import re
# [L004] Brings in help for ending the run with a code.
# This lets the file tell if checks passed or failed.
# It is needed so outside tools see the final state.
# Without it the run could not signal failure well.
import sys
# [L005] This blank line splits groups of similar lines.
# It keeps the top load block apart from path setup.
# It helps tired eyes see where one idea ends.
# It does nothing when the file runs.

# [L006] Sets the top folder spot for later lookups.
# This finds the folder two levels above this file.
# It is needed so all later paths share one start.
# Without it each path would need its own full form.
ROOT = pathlib.Path(__file__).resolve().parent.parent
# [L007] Copies the top folder spot for app files.
# This gives a short name for the same place.
# It is needed to keep later lines short and clear.
# Without it later lines would repeat long forms.
APP = ROOT
# [L008] Sets the wider folder one level above top.
# This points at the whole work area with many parts.
# It is needed to scan files outside the app part.
# Without it later scans could not reach that area.
REPO = ROOT.parent
# [L009] Sets the spot where view files live.
# This joins the top folder with the inner folder name.
# It is needed to find view files in one place.
# Without it each view lookup would rebuild the path.
SRC = ROOT / "src"
# [L010] Sets the spot where grouped folders live.
# This joins the top folder with that group name.
# It is needed to list every grouped folder fast.
# Without it the folder scan would lack a start point.
SEGMENTS = ROOT / "segments"
# [L011] Makes an empty list to hold failed check names.
# This starts with no failures recorded yet.
# It is needed so later steps can add bad results.
# Without it there would be nowhere to store problems.
failures = []
# [L012] This blank line ends the path setup block.
# It splits path setup from the check helper below.
# It helps tired eyes see the next idea start.
# It does nothing when the file runs.

# [L013] This blank line adds more open space above.
# It keeps two clear breaks before the next block.
# It helps tired eyes rest between dense groups.
# It does nothing when the file runs.

# [L014] Starts a small helper that records one result.
# This names the helper and lists what it takes in.
# It is needed to use the same print form each time.
# Without it each check would need its own print lines.
def check(name, ok, detail=""):
# [L015] Shows one line for pass or fail on screen.
# This builds a short message with the given name.
# It adds extra notes only when the check failed.
# Without it the user would see no quick results.
    print(("PASS " if ok else "FAIL ") + name + ("" if ok else " -- " + detail))
# [L016] Tests if this one check did not pass.
# This opens the branch for bad results only.
# It is needed so good results skip the next line.
# Without it bad names would never get stored.
    if not ok:
# [L017] Adds the bad check name to the failure list.
# This keeps a full record of all problems found.
# It is needed for the final count and exit code.
# Without it the end could not report what failed.
        failures.append(name)
# [L018] This blank line ends the small helper block.
# It splits the helper from the next reader helper.
# It helps tired eyes see the block is done.
# It does nothing when the file runs.

# [L019] This blank line adds open space before next help.
# It keeps two clear breaks between helper blocks.
# It helps tired eyes rest between dense groups.
# It does nothing when the file runs.

# [L020] Starts a tiny helper that reads full file text.
# This names the helper and what path it takes in.
# It is needed to read many files with one short call.
# Without it each read would repeat the same options.
def read_text(path):
# [L021] Reads the whole file and gives back its text.
# This uses plain text rules so all signs show right.
# It is needed to get file content in one step.
# Without it later steps could not see file content.
    return path.read_text(encoding="utf-8")
# [L022] This blank line ends the reader helper block.
# It splits the reader from the list load below.
# It helps tired eyes see the next idea start.
# It does nothing when the file runs.

# [L023] This blank line adds more open space above.
# It keeps two clear breaks before the next block.
# It helps tired eyes rest between dense groups.
# It does nothing when the file runs.

# [L024] Loads the main list that describes all grouped items.
# This reads stored text and turns it into a live list.
# It is needed because later checks use this list a lot.
# Without it there would be nothing to check against.
catalog = json.loads((APP / "public/catalog.json").read_text(encoding="utf-8"))
# [L025] Checks that the main list holds at least one item.
# This fails if the list came back empty by mistake.
# It is needed to catch a broken or missing list early.
# Without it later steps might pass on empty data.
check("catalog is not empty", len(catalog) > 0)
# [L026] Lists the exact fields each entry must carry.
# This forms the full set used for shape checks next.
# It is needed so missing or extra fields get caught.
# Without it bad shapes could slip through unseen.
fields = {"slug", "name", "category", "stack", "status", "path", "hasReadme", "hasLicense"}
# [L027] Finds entries whose field set does not match.
# This keeps the short name of each bad entry found.
# It is needed to point at shape problems fast.
# Without it shape errors would be hard to locate.
bad_fields = [e.get("slug", "?") for e in catalog if set(e) != fields]
# [L028] Checks that no entry has a wrong field set.
# This shows up to three bad names when it fails.
# It is needed to keep every entry shaped the same.
# Without it mixed shapes would break later steps.
check("catalog entries carry all fields", not bad_fields, str(bad_fields[:3]))
# [L029] Pulls the short name from every entry.
# This builds a plain list of all short names.
# It is needed for the next repeat check below.
# Without it repeats could not be counted well.
slugs = [e["slug"] for e in catalog]
# [L030] Checks that no two entries share a short name.
# This compares full count with unique count.
# It is needed because repeats would confuse lookups.
# Without it two items could hide behind one name.
check("catalog slugs are unique", len(set(slugs)) == len(slugs))
# [L031] Builds a fast lookup from short name to entry.
# This lets later steps find any entry in one move.
# It is needed to avoid slow loops for each lookup.
# Without it later lookups would be slow and long.
by_slug = {e["slug"]: e for e in catalog}
# [L032] This blank line ends the main list check block.
# It splits list checks from the next helper below.
# It helps tired eyes see the next idea start.
# It does nothing when the file runs.

# [L033] This blank line adds more open space above.
# It keeps two clear breaks before the next block.
# It helps tired eyes rest between dense groups.
# It does nothing when the file runs.

# [L034] Starts a helper that checks folder doc flags.
# This names the helper and what path it takes in.
# It is needed to compare stored flags with disk truth.
# Without it flag checks would repeat long tests.
def flag_state(path):
# [L035] Lists the names found at the top of a folder.
# This walks one level and keeps each child name.
# It is needed as the base for the next lower test.
# Without it the helper could not see what is there.
    top = [p.name for p in path.iterdir()]
# [L036] Makes all those names lower case for easy match.
# This removes case noise before the starts with tests.
# It is needed so mixed case still matches the same.
# Without it the same file could be missed by case.
    lowered = [n.lower() for n in top]
# [L037] Tests if any name starts with the readme word.
# This gives true when a readme file seems present.
# It is needed to form the first half of disk truth.
# Without it the readme flag could not be checked.
    has_readme = any(n.startswith("readme") for n in lowered)
# [L038] Tests if any name starts with license words.
# This gives true when a license file seems present.
# It is needed to form the second half of disk truth.
# Without it the license flag could not be checked.
    has_license = any(n.startswith("license") or n.startswith("copying") for n in lowered)
# [L039] Gives back both true or false flag values.
# This hands the pair to the caller in one move.
# It is needed so the caller can compare with stored flags.
# Without it the caller would get nothing back.
    return has_readme, has_license
# [L040] This blank line ends the flag helper block.
# It splits the helper from the path checks below.
# It helps tired eyes see the next idea start.
# It does nothing when the file runs.

# [L041] This blank line adds more open space above.
# It keeps two clear breaks before the next block.
# It helps tired eyes rest between dense groups.
# It does nothing when the file runs.

# [L042] Finds entries whose folder is missing on disk.
# This keeps the short name of each missing folder.
# It is needed to catch bad paths in the list early.
# Without it later file reads could crash on void paths.
missing_paths = [e["slug"] for e in catalog if not (ROOT / e["path"]).is_dir()]
# [L043] Checks that every listed folder exists on disk.
# This shows up to three missing names when it fails.
# It is needed to keep the list tied to real folders.
# Without it dead paths would look like live items.
check("catalog paths exist on disk", not missing_paths, str(missing_paths[:3]))
# [L044] Makes an empty list for flag mismatch names.
# This starts with no drift recorded yet.
# It is needed so the loop below can add bad items.
# Without it there would be nowhere to store drift.
flag_drift = []
# [L045] Starts a loop over every entry in the list.
# This takes each entry one by one for flag tests.
# It is needed to check flags for all items in turn.
# Without it only the first entry could be checked.
for e in catalog:
# [L046] Gets the true doc flags from disk for one item.
# This calls the helper on the real folder on disk.
# It is needed to know what the flags should be now.
# Without it stored flags could not be compared.
    want = flag_state(ROOT / e["path"])
# [L047] Tests if stored flags differ from disk truth.
# This opens the branch for drifted entries only.
# It is needed to filter out the good matching items.
# Without it good and bad items would mix together.
    if (e["hasReadme"], e["hasLicense"]) != want:
# [L048] Adds the drifted short name to the drift list.
# This keeps a full record of all mismatched items.
# It is needed for the next check message and count.
# Without it the next check would see an empty list.
        flag_drift.append(e["slug"])
# [L049] Checks that stored flags match what is on disk.
# This shows up to three drifted names when it fails.
# It is needed to keep stored flags honest and fresh.
# Without it the list could claim files that miss.
check("hasReadme/hasLicense match disk", not flag_drift, str(flag_drift[:3]))
# [L050] Lists every grouped folder found on disk sorted.
# This builds paths from parent plus child folder names.
# It is needed to compare disk truth with the stored list.
# Without it missing or extra folders would stay hidden.
on_disk = sorted(p.parent.name + "/" + p.name for p in SEGMENTS.glob("*/*") if p.is_dir())
# [L051] Lists short folder paths from the stored list sorted.
# This trims the shared head part from each stored path.
# It is needed so both lists share the same short form.
# Without it disk and stored lists could not compare.
catalog_paths = sorted(e["path"][len("segments/"):] for e in catalog)
# [L052] Starts a check that disk and list folders match.
# This compares the two sorted short path lists.
# It is needed to catch folders missing from either side.
# Without it extra folders could sit unchecked on disk.
check("every project folder is cataloged", on_disk == catalog_paths,
# [L053] Shows up to three extra disk paths when it fails.
# This gives a small sample to help find the problem.
# It is needed because full lists can be very long.
# Without it the failure note would be too large to read.
      str([p for p in on_disk if p not in catalog_paths][:3]))
# [L054] This blank line ends the folder match block.
# It splits folder checks from the view load below.
# It helps tired eyes see the next idea start.
# It does nothing when the file runs.

# [L055] Reads the full text of the main view file.
# This keeps the whole file text in one value for scans.
# It is needed because many later checks scan that text.
# Without it each later scan would reread the file.
shell = read_text(SRC / "App.jsx")
# [L056] This blank line splits view load from next help.
# It keeps the view text load apart from block helper.
# It helps tired eyes see where one idea ends.
# It does nothing when the file runs.

# [L057] This blank line adds more open space above.
# It keeps two clear breaks before the next block.
# It helps tired eyes rest between dense groups.
# It does nothing when the file runs.

# [L058] Starts a helper that cuts one named block of text.
# This names what text and what marks it takes in.
# It is needed to pull small parts from the big view text.
# Without it each pull would repeat the same find steps.
def block(source, opener, closer):
# [L059] Finds where the opening mark first appears.
# This gives the start spot for the wanted block.
# It is needed to know where the cut should begin.
# Without it the cut could start in the wrong place.
    start = source.find(opener)
# [L060] Finds where the closing mark appears after start.
# This gives the end spot for the wanted block.
# It is needed to know where the cut should stop.
# Without it the cut could run too far ahead.
    end = source.find(closer, start)
# [L061] Gives back the sliced text from start to end.
# This hands the small block to the caller in one move.
# It is needed so callers can scan only that small part.
# Without it callers would scan the whole big file.
    return source[start:end]
# [L062] This blank line ends the block helper group.
# It splits the helper from the registry scans below.
# It helps tired eyes see the next idea start.
# It does nothing when the file runs.

# [L063] This blank line adds more open space above.
# It keeps two clear breaks before the next block.
# It helps tired eyes rest between dense groups.
# It does nothing when the file runs.

# [L064] Pulls the first name to file map from view text.
# This scans the cut block for paired quoted names.
# It is needed to know which items can run live.
# Without it live items could not be checked later.
runnable = dict(re.findall(r'"([^"]+)":\s*"([^"]+)"', block(shell, "const RUNNABLE = {", "\n};")))
# [L065] Pulls the second name to tool map from view text.
# This scans its cut block for paired quoted names.
# It is needed to know which items use which tool view.
# Without it tool links could not be checked later.
ported = dict(re.findall(r'"([^"]+)":\s*"([^"]+)"', block(shell, "const PORTED = {", "\n};")))
# [L066] Pulls all tool names from the tools list block.
# This scans the cut block for each tool entry name.
# It is needed to know the full set of known tools.
# Without it tool checks would lack a base list.
tool_ids = re.findall(r'\{ id: "([^"]+)"', block(shell, "const TOOLS = [", "\n];"))
# [L067] Starts a check that all three pulls found items.
# This tests that no pulled map came back empty.
# It is needed to catch a broken scan or renamed block.
# Without it empty pulls would pass silent later.
check("registries parsed", len(runnable) > 0 and len(ported) > 0 and len(tool_ids) > 0,
# [L068] Shows the three found counts when it fails.
# This gives sizes to help spot which pull broke.
# It is needed because empty counts point at the cause.
# Without it the failure would give no useful numbers.
      str((len(runnable), len(ported), len(tool_ids))))
# [L069] Checks that no tool name repeats in the list.
# This compares full count with unique count again.
# It is needed because repeats would confuse later links.
# Without it two tools could hide behind one name.
check("tool ids are unique", len(set(tool_ids)) == len(tool_ids))
# [L070] Finds short names missing from the main lookup.
# This joins both pulled maps and tests each name.
# It is needed to catch names with no list entry.
# Without it dead names could stay linked in views.
unknown = [s for s in list(runnable) + list(ported) if s not in by_slug]
# [L071] Checks that every pulled name has a list entry.
# This shows up to three unknown names when it fails.
# It is needed to keep views tied to real list items.
# Without it views could point at missing entries.
check("RUNNABLE/PORTED slugs are cataloged", not unknown, str(unknown[:3]))
# [L072] Finds tool links that have no matching tool entry.
# This tests each linked tool name against known tools.
# It is needed to catch links to removed tool views.
# Without it clicks could lead to nowhere in the app.
dead_tools = [t for t in ported.values() if t not in tool_ids]
# [L073] Checks that all linked tools exist in the tool list.
# This shows up to three dead links when it fails.
# It is needed to keep every link pointing at live tools.
# Without it broken links would pass as good links.
check("PORTED tool ids exist", not dead_tools, str(dead_tools[:3]))
# [L074] Starts a search for missing live entry files on disk.
# This opens a two line scan over each live map item.
# It is needed to test that each live file really exists.
# Without it the list could claim files that miss.
missing_entry = [s for s, entry in runnable.items()
# [L075] Keeps only items whose file path is not a file.
# This builds the full path and tests if it is a file.
# It is needed to finish the missing file search above.
# Without it the search would keep good items too.
                 if not (ROOT / by_slug[s]["path"] / entry).is_file()]
# [L076] Checks that every live entry file exists on disk.
# This shows up to three missing names when it fails.
# It is needed to keep live links tied to real files.
# Without it dead files would look like live ones.
check("RUNNABLE entry files exist", not missing_entry, str(missing_entry[:3]))
# [L077] This blank line ends the registry check block.
# It splits registry checks from section checks below.
# It helps tired eyes see the next idea start.
# It does nothing when the file runs.

# [L078] Pulls grouped tool name blocks from view text.
# This scans the cut section block for grouped names.
# It is needed to know how tools are grouped for show.
# Without it group coverage could not be checked.
section_ids = re.findall(r'ids: \[([^\]]+)\]', block(shell, "const SECTIONS = [", "\n];"))
# [L079] Pulls each quoted tool name from those groups.
# This joins the groups then keeps each quoted name.
# It is needed to form one flat list of grouped tools.
# Without it grouped tools could not compare with all tools.
covered = re.findall(r'"([^"]+)"', " ".join(section_ids))
# [L080] Starts a check that groups cover all tools once.
# This opens the test that grouped names match all tools.
# It is needed to catch missing or doubled group items.
# Without it some tools could hide outside any group.
check("sections cover every tool exactly once",
# [L081] Compares sorted grouped names with sorted all tools.
# This gives true only when both lists match fully.
# It is needed as the core test for full group cover.
# Without it the check would have no clear rule.
      sorted(covered) == sorted(tool_ids),
# [L082] Shows up to three uncovered tools when it fails.
# This lists tools missing from any group for quick fix.
# It is needed because full lists can be very long.
# Without it the failure would give no useful sample.
      str(sorted(set(tool_ids) - set(covered))[:3]))
# [L083] This blank line ends the section cover block.
# It splits section checks from import checks below.
# It helps tired eyes see the next idea start.
# It does nothing when the file runs.

# [L084] Pulls tool file links stated at the top of views.
# This scans view text for each stated file link.
# It is needed to know which files the view says it uses.
# Without it stated links could not be checked on disk.
imports = re.findall(r'import \{([^}]+)\} from "\./tools/([^"]+)\.jsx"', shell)
# [L085] Starts a loop over each stated file link found.
# This takes names plus file spot one by one to test.
# It is needed to check every stated link in turn.
# Without it only the first link could be checked.
for names, module in imports:
# [L086] Builds the full disk path for one linked file.
# This joins the view folder with the linked file name.
# It is needed to test if the linked file really exists.
# Without it existence could not be tested on disk.
    path = SRC / "tools" / (module + ".jsx")
# [L087] Checks that the linked file exists on disk now.
# This gives true only when the built path is a file.
# It is needed to catch stale links to removed files.
# Without it missing files would pass as good links.
    check("tools/" + module + ".jsx exists", path.is_file())
# [L088] Tests if this linked file is missing on disk.
# This opens a skip branch for missing files only.
# It is needed so missing files skip deeper name tests.
# Without it later reads could crash on void paths.
    if not path.is_file():
# [L089] Skips to the next link when the file is missing.
# This ends this loop round early for bad paths.
# It is needed to avoid reading a file that is not there.
# Without it the next read would fail with an error.
        continue
# [L090] Reads the full text of the linked tool file.
# This keeps the file content for export name scans.
# It is needed to check that named items are exported.
# Without it export checks would have no text to scan.
    source = read_text(path)
# [L091] Starts a loop over each name stated for this file.
# This trims spaces and skips empty split pieces.
# It is needed to test every stated name one by one.
# Without it some names could skip their export test.
    for name in [n.strip() for n in names.split(",") if n.strip()]:
# [L092] Starts a search for one exported name in file text.
# This opens a two line pattern test for both export forms.
# It is needed to catch the first half of the export test.
# Without it the test would miss one common export form.
        found = re.search(r"(export function " + re.escape(name) + r"\b"
# [L093] Finishes the search and notes true or false found.
# This tests the second export form in the same search.
# It is needed to accept either common export shape.
# Without it valid exports could fail the check wrongly.
                          r"|export const " + re.escape(name) + r"\b)", source) is not None
# [L094] Checks that the stated name is exported by the file.
# This gives true only when the search found a match.
# It is needed to keep stated links tied to real exports.
# Without it wrong names would pass as good imports.
        check(name + " exported from " + module, found)
# [L095] Pulls slow load view links from the main view text.
# This scans for the slow load shape and keeps three parts.
# It is needed to know which views load on demand.
# Without it on demand views could not be checked.
lazy_views = re.findall(r'const (\w+) = lazy\(\(\) => import\("\./tools/([^"]+)\.jsx"\)\.then\(\(m\) => \(\{\s*default:\s*m\.(\w+)\s*\}\)\)\)\);', shell)
# [L096] Checks that at least one slow view link was found.
# This fails if the slow view scan came back empty.
# It is needed to catch a broken scan or renamed shape.
# Without it empty pulls would pass silent later.
check("lazy views parsed", len(lazy_views) > 0)
# [L097] Starts a loop over each slow load view link.
# This takes the three kept parts one by one to test.
# It is needed to check every slow view in turn.
# Without it only the first slow view could be checked.
for alias, module, name in lazy_views:
# [L098] Checks that the slow view name matches its export.
# This gives true only when both short names are same.
# It is needed to keep lazy names clear and direct.
# Without it mixed names would confuse later lookups.
    check("lazy view " + alias + " names its export", alias == name)
# [L099] Builds the full disk path for one slow view file.
# This joins the view folder with the linked file name.
# It is needed to test if the slow file really exists.
# Without it existence could not be tested on disk.
    path = SRC / "tools" / (module + ".jsx")
# [L100] Checks that the slow view file exists on disk now.
# This gives true only when the built path is a file.
# It is needed to catch stale links to removed files.
# Without it missing files would pass as good links.
    check("tools/" + module + ".jsx exists", path.is_file())
# [L101] Tests if this slow view file is missing on disk.
# This opens a skip branch for missing files only.
# It is needed so missing files skip deeper name tests.
# Without it later reads could crash on void paths.
    if not path.is_file():
# [L102] Skips to the next slow view when file is missing.
# This ends this loop round early for bad paths.
# It is needed to avoid reading a file that is not there.
# Without it the next read would fail with an error.
        continue
# [L103] Reads the full text of the slow view file.
# This keeps the file content for export name scans.
# It is needed to check that named items are exported.
# Without it export checks would have no text to scan.
    source = read_text(path)
# [L104] Starts a search for one slow view export in text.
# This opens a two line pattern test for both forms.
# It is needed to catch the first half of export test.
# Without it the test would miss one common form.
    found = re.search(r"(export function " + re.escape(name) + r"\b"
# [L105] Finishes the search and notes true or false found.
# This tests the second export form in the same search.
# It is needed to accept either common export shape.
# Without it valid exports could fail the check wrongly.
                      r"|export const " + re.escape(name) + r"\b)", source) is not None
# [L106] Checks that the slow view name is exported by file.
# This gives true only when the search found a match.
# It is needed to keep slow links tied to real exports.
# Without it wrong names would pass as good links.
    check(name + " exported from " + module, found)
# [L107] This blank line ends the slow view check block.
# It splits slow view checks from brace checks below.
# It helps tired eyes see the next idea start.
# It does nothing when the file runs.

# [L108] Starts a loop over view files plus three logic files.
# This forms one sorted list of files to scan for balance.
# It is needed to check every front file in one place.
# Without it some files could skip the balance test.
for path in sorted(SRC.rglob("*.jsx")) + [SRC / "logic.js", SRC / "store.js", SRC / "trip-data.js"]:
# [L109] Reads the full text of the current loop file.
# This keeps the content for the next balance counts.
# It is needed so counts run on fresh text each round.
# Without it balance checks would reuse old text.
    text = read_text(path)
# [L110] Builds a short label for the current file path.
# This trims the shared top part for clear messages.
# It is needed so failure notes stay short and clear.
# Without it messages would show long full paths.
    label = str(path.relative_to(ROOT))
# [L111] Checks that open and close curve marks match in count.
# This counts both forms and tests if they are equal.
# It is needed to catch a missing or extra curve mark.
# Without it broken files could pass as good files.
    check("braces balance in " + label, text.count("{") == text.count("}"))
# [L112] Checks that open and close square marks match in count.
# This counts both forms and tests if they are equal.
# It is needed to catch a missing or extra square mark.
# Without it broken files could pass as good files.
    check("brackets balance in " + label, text.count("[") == text.count("]"))
# [L113] This blank line ends the balance check block.
# It splits balance checks from style checks below.
# It helps tired eyes see the next idea start.
# It does nothing when the file runs.

# [L114] Gathers every style name stated in the style file.
# This scans the style text for dotted name shapes.
# It is needed to form the full set of allowed names.
# Without it used names could not be compared to allowed.
defined = set(re.findall(r"\.([a-z][a-z0-9-]*)\b", read_text(SRC / "styles.css")))
# [L115] Makes an empty set to hold used style names.
# This starts with no used names recorded yet.
# It is needed so the loop below can add found names.
# Without it there would be nowhere to store used names.
used = set()
# [L116] Starts a loop over every view file for style use.
# This takes each view file one by one to scan.
# It is needed to find all style names in actual use.
# Without it some view files could skip the scan.
for path in SRC.rglob("*.jsx"):
# [L117] Reads the full text of the current view file.
# This keeps the content for style name scans below.
# It is needed so each file gets fresh text to search.
# Without it scans would reuse old text by mistake.
    text = read_text(path)
# [L118] Starts a loop over plain style groups in the file.
# This finds each plain group string stated in the text.
# It is needed to catch the most direct style use form.
# Without it direct style use would go unchecked.
    for literal in re.findall(r'class="([^"]+)"', text):
# [L119] Adds each split style name to the used set.
# This breaks the group string on spaces first.
# It is needed to record each single used name alone.
# Without it grouped names would stay stuck together.
        used.update(literal.split())
# [L120] Starts a loop over mixed style parts in the file.
# This finds each mixed group string stated in the text.
# It is needed to catch the less direct style use form.
# Without it mixed style use would go unchecked.
    for expr in re.findall(r"class=\{([^{}]+)\}", text):
# [L121] Starts a loop over quoted bits inside mixed parts.
# This pulls each quoted bit from the mixed group text.
# It is needed to isolate names from surrounding logic.
# Without it names inside logic could not be tested.
        for literal in re.findall(r'"([^"]+)"', expr):
# [L122] Trims edge spaces from the current quoted bit.
# This leaves only the inner text for the next test.
# It is needed so spaces do not spoil the shape test.
# Without it spaced names would fail the shape test.
            cleaned = literal.strip()
# [L123] Tests if the trimmed bit looks like style names.
# This allows only low case signs with spaces or dash.
# It is needed to skip logic bits that are not names.
# Without it code bits could pollute the used set.
            if re.fullmatch(r"[a-z0-9][a-z0-9 -]*", cleaned):
# [L124] Adds each split name from the clean bit to used.
# This breaks the clean text on spaces for single names.
# It is needed to record mixed form names one by one.
# Without it mixed names would never reach the used set.
                used.update(cleaned.split())
# [L125] Starts a check that used names are all allowed.
# This tests if the used set sits inside the allowed set.
# It is needed to catch use of missing style names.
# Without it views could point at styles that miss.
check("styles.css defines every used class", used <= defined,
# [L126] Shows up to five missing names when it fails.
# This gives a small sample to help find the problem.
# It is needed because full lists can be very long.
# Without it the failure note would be too large to read.
      str(sorted(used - defined)[:5]))
# [L127] Checks that the old stored list file is gone.
# This gives true only when that old path is missing.
# It is needed to prove the move to the new list stuck.
# Without it old and new lists could both linger.
check("src/catalog.js is gone", not (SRC / "catalog.js").exists())
# [L128] Starts a list of top spots to scan for banned refs.
# This opens a two line list with view plus shared spots.
# It is needed to cover all places that reach users.
# Without it some user facing spots could skip the scan.
shell_roots = [SRC, ROOT / "public", ROOT / "server.py",
# [L129] Finishes the list with two more top file spots.
# This adds the last entry files to the scan list.
# It is needed so no shared spot escapes the scan.
# Without it banned refs could hide in those files.
               ROOT / "index.html", ROOT / "vite.config.js"]
# [L130] Makes an empty list to hold scanned file texts.
# This starts with no texts stored yet for the scan.
# It is needed so the loop below can add file texts.
# Without it there would be nowhere to store scan text.
shell_blobs = []
# [L131] Starts a loop over each top scan spot.
# This takes each base path one by one to expand.
# It is needed to gather texts from all scan spots.
# Without it only the first spot could be scanned.
for base in shell_roots:
# [L132] Expands one base into files to read for scan.
# This keeps the file itself or lists all below a folder.
# It is needed to handle both file and folder bases.
# Without it folder bases could not be walked fully.
    found = [base] if base.is_file() else sorted(base.rglob("*"))
# [L133] Starts a loop over each file found for this base.
# This takes each found path one by one to read.
# It is needed to read every file under each base.
# Without it some files could skip the banned scan.
    for path in found:
# [L134] Tests if the current path is a plain file.
# This opens the branch for files only, not folders.
# It is needed so folders are skipped before reading.
# Without it folder reads could fail with an error.
        if path.is_file():
# [L135] Reads the file text and adds it to the scan list.
# This uses loose read rules so odd bytes still load.
# It is needed to gather all user facing text in one place.
# Without it some files would be missing from the scan.
            shell_blobs.append(path.read_text(encoding="utf-8", errors="replace"))
# [L136] Checks that no banned word appears in shell text.
# This joins all gathered texts and tests in lower case.
# It is needed to keep the old label out of user spots.
# Without it old labels could linger unseen in shells.
check("no SHADOWCORE refs in shell", "shadowcore" not in "".join(shell_blobs).lower())
# [L137] This blank line ends the shell scan block.
# It splits shell scans from the slug map load below.
# It helps tired eyes see the next idea start.
# It does nothing when the file runs.

# [L138] Loads the map from old short names to new ones.
# This reads stored text and turns it into a live map.
# It is needed to know which old names must be gone.
# Without it stale name scans would have no base list.
slug_map = json.loads((ROOT / "tools/slug-map.json").read_text(encoding="utf-8"))
# [L139] Sorts old names longest first for safe search.
# This orders by name size so long names match first.
# It is needed to stop short names hiding inside long ones.
# Without it short matches could mask longer true hits.
olds = sorted(slug_map, key=len, reverse=True)
# [L140] Starts a set of folder names to skip in scans.
# This opens a two line list with buried and tool folders.
# It is needed to keep dead spots out of stale scans.
# Without it old copies would cause false alarms.
skip_dirs = {"archive", ".git", ".hg", ".sl", ".agents", ".eden", ".claude",
# [L141] Finishes the skip folder set with more names.
# This adds build and cache spots to the skip list.
# It is needed so made files do not pollute the scan.
# Without it built copies would look like live stale hits.
             "muse-code", "node_modules", "dist", "__pycache__", ".venv", "cli-sessions"}
# [L142] Starts a set of file names to skip in scans.
# This opens a two line list with map and report files.
# It is needed because those files may hold old names.
# Without it those files would always fail the scan.
skip_files = {"slug-map.json", "rename-projects.py", "PORT-TO-1-SUPER-APP.md",
# [L143] Finishes the skip file set with report names.
# This adds old report files to the skip list too.
# It is needed so past reports do not cause new fails.
# Without it history files would look like live stale hits.
              "D5-PORT-REPORT.md", "GOOSE-PORT-REPORT.md", "ZIMBU-PORT-REPORT.md"}
# [L144] Starts a search for live files under the wide folder.
# This opens a multi line scan that keeps plain files only.
# It is needed to form the base set for stale name scans.
# Without it stale scans would have no files to test.
live = [p for p in REPO.rglob("*") if p.is_file()
# [L145] Drops files that sit inside skipped folders.
# This tests each file path part against the skip set.
# It is needed to keep dead spots out of the live set.
# Without it skipped copies would pollute live results.
        and not any(part in skip_dirs for part in p.relative_to(REPO).parts)
# [L146] Drops files whose name sits in the skip file set.
# This tests each file name against the skip list.
# It is needed to keep known history files out of live.
# Without it history files would pollute live results.
        and p.name not in skip_files
# [L147] Drops files whose name starts with a run log head.
# This skips past run logs that may hold old names.
# It is needed to keep old logs out of the live set.
# Without it old logs would cause false stale hits.
        and not p.name.startswith("trajectory-")
# [L148] Drops files with image and media style endings.
# This opens a two line set of endings to ignore.
# It is needed because text scans cannot read those files.
# Without it binary files would break the text scan.
        and p.suffix.lower() not in {".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico",
# [L149] Finishes the ignore set with font and pack endings.
# This adds the last batch of endings to ignore.
# It is needed so only readable text files stay live.
# Without it unreadable files would pollute the scan.
                                     ".ttf", ".woff", ".woff2", ".mp4", ".pdf", ".zip"}]
# [L150] This blank line ends the live file search block.
# It splits live search from the stale helper below.
# It helps tired eyes see the next idea start.
# It does nothing when the file runs.

# [L151] This blank line adds more open space above.
# It keeps two clear breaks before the next block.
# It helps tired eyes rest between dense groups.
# It does nothing when the file runs.

# [L152] Starts a helper that spots any old name in text.
# This names the helper and what text it takes in.
# It is needed to test each live file for stale names.
# Without it stale names could not be found in text.
def holds_old_slug(text):
# [L153] Starts a loop over each old name longest first.
# This takes each old name one by one to search.
# It is needed to test all old names against one text.
# Without it only the first old name could be tested.
    for old in olds:
# [L154] Sets the search spot to the start of the text.
# This gives a fresh start spot for each old name.
# It is needed so finds begin from the very front.
# Without it later finds could miss early matches.
        at = 0
# [L155] Starts an endless loop that breaks on no match.
# This keeps searching the same text for repeats.
# It is needed to catch every spot where old names sit.
# Without it only the first spot could be found.
        while True:
# [L156] Finds the next spot of the old name in text.
# This looks forward from the current search spot.
# It is needed to move step by step through all hits.
# Without it the loop could not advance through text.
            at = text.find(old, at)
# [L157] Tests if the last search found no more hits.
# This opens the branch that ends the endless loop.
# It is needed to stop looping when text is clean.
# Without it the loop would never end on clean text.
            if at < 0:
# [L158] Ends the endless loop when no hit was found.
# This moves on to test the next old name in turn.
# It is needed to avoid spinning forever on clean text.
# Without it the helper would hang on good files.
                break
# [L159] Grabs the sign that sits right after the hit.
# This keeps one extra sign to test word edges.
# It is needed to tell full names from longer words.
# Without it parts of longer words could false match.
            after = text[at + len(old):at + len(old) + 1]
# [L160] Tests if that next sign ends the name cleanly.
# This allows only low case signs with spaces or dash.
# It is needed to skip hits that sit inside longer words.
# Without it longer words would count as stale hits.
            if not after or (not after.isalnum() and after != "-"):
# [L161] Gives back the old name when the edge fits.
# This ends the helper early with the stale hit found.
# It is needed so callers learn which old name matched.
# Without it callers would not know what was found.
                return old
# [L162] Moves the search spot one step ahead to go on.
# This lets the loop look for the next hit after this one.
# It is needed to avoid finding the same hit again.
# Without it the loop would spin on the same spot.
            at += 1
# [L163] Gives back empty text when no old name matched.
# This means the given text looks clean and fresh.
# It is needed so callers can tell clean from stale.
# Without it clean texts would have no clear answer.
    return ""
# [L164] This blank line ends the stale helper block.
# It splits the helper from the stale scan below.
# It helps tired eyes see the next idea start.
# It does nothing when the file runs.

# [L165] This blank line adds more open space above.
# It keeps two clear breaks before the next block.
# It helps tired eyes rest between dense groups.
# It does nothing when the file runs.

# [L166] Makes an empty list to hold stale file notes.
# This starts with no stale hits recorded yet.
# It is needed so the loop below can add bad files.
# Without it there would be nowhere to store stale hits.
stale = []
# [L167] Starts a loop over every live file found.
# This takes each live file one by one to test.
# It is needed to scan all live files for old names.
# Without it only the first live file could be tested.
for path in live:
# [L168] Opens a safe block that allows read problems.
# This tries the read that might fail on odd bytes.
# It is needed so one bad file does not stop the scan.
# Without it a single bad file could crash the run.
    try:
# [L169] Reads the file strictly and tests for old names.
# This calls the helper on the full file text now.
# It is needed to find stale names inside each file.
# Without it stale names inside files would stay hidden.
        hit = holds_old_slug(path.read_text(encoding="utf-8", errors="strict"))
# [L170] Catches read problems and moves to skip the file.
# This handles odd bytes or missing file troubles.
# It is needed to keep the scan going past bad files.
# Without it bad files would break the whole scan.
    except (UnicodeError, OSError):
# [L171] Skips to the next file when the read failed.
# This ends this loop round early for bad files.
# It is needed to avoid using text that never loaded.
# Without it later steps would use a missing value.
        continue
# [L172] Tests if the helper found an old name here.
# This opens the branch for stale files only.
# It is needed to filter out the clean files fast.
# Without it clean and stale files would mix together.
    if hit:
# [L173] Adds the stale file plus old name to the list.
# This keeps a short note pairing file with hit name.
# It is needed for the next check message and count.
# Without it the next check would see an empty list.
        stale.append(str(path.relative_to(REPO)) + " :: " + hit)
# [L174] Checks that no live file holds any old name.
# This shows up to five stale notes when it fails.
# It is needed to keep old names out of live spots.
# Without it renamed items could linger in live text.
check("no old project slugs outside the archive", not stale, str(stale[:5]))
# [L175] This blank line splits stale checks from last checks.
# It keeps the stale block apart from the final group.
# It helps tired eyes see where one idea ends.
# It does nothing when the file runs.

# [L176] Starts a search for leftover mirror style files.
# This opens a two line scan over live files by ending.
# It is needed to catch old mirror files left outside.
# Without it leftover files could sit unseen on disk.
stragglers = [str(p.relative_to(REPO)) for p in live
# [L177] Keeps only files with old mirror style endings.
# This tests each file ending against that small set.
# It is needed to isolate just those leftover types.
# Without it all live files would mix into this check.
              if p.suffix.lower() in {".goose", ".zimbu"}
# [L178] Drops files whose name holds the kept allow mark.
# This lets one allowed file stay out of trouble.
# It is needed so the kept file does not fail the scan.
# Without it even the allowed file would count as bad.
              and "sprint.d5" not in p.name]
# [L179] Checks that no leftover mirror files remain live.
# This shows up to three bad paths when it fails.
# It is needed to keep old mirrors out of live spots.
# Without it old mirrors could linger beside new items.
check("no mirror stragglers outside the archive", not stragglers, str(stragglers[:3]))
# [L180] This blank line splits last checks from the end.
# It keeps the checks apart from the final print below.
# It helps tired eyes see where one idea ends.
# It does nothing when the file runs.

# [L181] Prints a short line telling if all checks passed.
# This shows one message for clean runs and one for fails.
# It is needed so users see the final state at a glance.
# Without it users would need to hunt through all lines.
print("ALL OK" if not failures else "FAILURES PRESENT")
# [L182] Ends the run with a code showing pass or fail.
# This gives zero when clean and one when problems exist.
# It is needed so outside tools see failure as failure.
# Without it outside tools could think fails passed.
sys.exit(1 if failures else 0)
