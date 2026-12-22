# [L01] loads text map help for later steps.
# brings in read and write help for maps.
# lets later lines save the map file.
# keeps map work short and clear.
import json
# [L02] loads path help for folder work below.
# brings in file path tools for later steps.
# lets later lines build folder spots safely.
# keeps path work short and clear to read.
import pathlib
# [L03] loads mark clean help for later steps.
# brings in search and swap tools for text.
# lets later lines fix bad marks in names.
# keeps clean work short and clear.
import re
# [L04] loads file move help for later steps.
# brings in move tools for folders.
# lets later lines move folders safely.
# keeps file moves in one known place.
import shutil
# [L05] loads system help for stop and run facts.
# brings in exit and run word facts.
# lets later lines stop on fail cleanly.
# lets later lines read run words.
import sys
# [L06] loads letter form help for later steps.
# brings in plain form tools for letters.
# lets later lines turn marked letters plain.
# keeps letter work short and clear.
import unicodedata
# [L07] blank line splits groups for easy reading.
# it ends the load group above.
# it starts the base folder group below.
# it gives eyes a rest between groups.

# [L08] sets base folder spot for all work.
# builds the spot from this file spot.
# moves up two levels to base.
# keeps one shared base for all steps.
ROOT = pathlib.Path(__file__).resolve().parent.parent
# [L09] sets work folder spot under base.
# joins base spot with work folder name.
# keeps one shared work spot for scans.
# avoids repeat join work later.
PROJECTS = ROOT / "segments"
# [L10] blank line splits groups for easy reading.
# it ends the folder spot group above.
# it starts the old name start list below.
# it gives eyes a rest between groups.

# [L11] starts a sorted list of old name starts.
# each entry pairs old name start with group name.
# long starts come first for safe match.
# keeps all old name starts in one spot.
PREFIXES_BY_LENGTH = sorted([
# [L12] lists one old name start with group name.
# covers the long form of a twin pair.
# long form sits first to win safe match.
# keeps this pair ready for scan.
    ("ai-&-llm-projects-", "ai"),
# [L13] lists one old name start with group name.
# covers the short form of a twin pair.
# short form sits after long form in list.
# keeps this pair ready for scan.
    ("ai-llm-projects-", "ai"),
# [L14] lists one old name start with group name.
# covers a lone old name start with no twin.
# pairs old name start with group name.
# keeps this pair ready for scan.
    ("archive-unsorted-", "archive"),
# [L15] lists one old name start with group name.
# covers a lone old name start with no twin.
# pairs old name start with group name.
# keeps this pair ready for scan.
    ("browser-games-", "games"),
# [L16] lists one old name start with group name.
# covers the long form of a twin pair.
# long form sits first to win safe match.
# keeps this pair ready for scan.
    ("cloud,-hosting-&-saas-", "cloud"),
# [L17] lists one old name start with group name.
# covers the short form of a twin pair.
# short form sits after long form in list.
# keeps this pair ready for scan.
    ("cloud-hosting-saas-", "cloud"),
# [L18] lists one old name start with group name.
# covers a lone old name start with no twin.
# pairs old name start with group name.
# keeps this pair ready for scan.
    ("github-repos-", "github"),
# [L19] lists one old name start with group name.
# covers a lone old name start with no twin.
# pairs old name start with group name.
# keeps this pair ready for scan.
    ("learning-projects-", "learning"),
# [L20] lists one old name start with group name.
# covers a lone old name start with no twin.
# pairs old name start with group name.
# keeps this pair ready for scan.
    ("minecraft-game-concepts-", "minecraft-concepts"),
# [L21] lists one old name start with group name.
# covers the long form of a twin pair.
# long form sits first to win safe match.
# keeps this pair ready for scan.
    ("minecraft-plugins-&-server-systems-", "minecraft-plugins"),
# [L22] lists one old name start with group name.
# covers the short form of a twin pair.
# short form sits after long form in list.
# keeps this pair ready for scan.
    ("minecraft-plugins-server-systems-", "minecraft-plugins"),
# [L23] lists one old name start with group name.
# covers the long form of a twin pair.
# long form sits first to win safe match.
# keeps this pair ready for scan.
    ("personal-&-client-websites-", "websites"),
# [L24] lists one old name start with group name.
# covers the short form of a twin pair.
# short form sits after long form in list.
# keeps this pair ready for scan.
    ("personal-client-websites-", "websites"),
# [L25] lists one old name start with group name.
# covers the long form of a twin pair.
# long form sits first to win safe match.
# keeps this pair ready for scan.
    ("productivity-&-sharing-apps-", "productivity"),
# [L26] lists one old name start with group name.
# covers the short form of a twin pair.
# short form sits after long form in list.
# keeps this pair ready for scan.
    ("productivity-sharing-apps-", "productivity"),
# [L27] lists one old name start with group name.
# covers the long form of a twin pair.
# long form sits first to win safe match.
# keeps this pair ready for scan.
    ("startup-&-business-concepts-", "business"),
# [L28] lists one old name start with group name.
# covers the short form of a twin pair.
# short form sits after long form in list.
# keeps this pair ready for scan.
    ("startup-business-concepts-", "business"),
# [L29] lists one old name start with group name.
# covers the long form of a twin pair.
# long form sits first to win safe match.
# keeps this pair ready for scan.
    ("utilities-&-desktop-tools-", "utilities"),
# [L30] lists one old name start with group name.
# covers the short form of a twin pair.
# short form sits after long form in list.
# keeps this pair ready for scan.
    ("utilities-desktop-tools-", "utilities"),
# [L31] ends the list and sorts by long first.
# orders old name starts from long to short.
# long first stops short start from wrong win.
# keeps safe match for all old name starts.
], key=lambda p: -len(p[0]))
# [L32] blank line splits groups for easy reading.
# it ends the old name start list above.
# it starts the letter map group below.
# it gives eyes a rest between groups.

# [L33] starts a map for dotted old name start parts.
# pairs marked old name start parts with plain parts.
# covers small dotted marks in old name starts.
# keeps first half of the letter map.
UMLAUTS = {"ä": "ae", "ö": "oe", "ü": "ue", "ß": "ss",
# [L34] ends the map for dotted old name start parts.
# pairs big dotted marks with plain parts.
# covers big dotted marks in old name starts.
# keeps second half of the letter map.
           "Ä": "Ae", "Ö": "Oe", "Ü": "Ue"}
# [L35] first blank line before next group.
# it ends the letter map group above.
# it pairs with next blank for clear split.
# it keeps top parts well apart.

# [L36] second blank line before next group.
# it ends the letter map group above.
# it pairs with last blank for clear split.
# it keeps top parts well apart.

# [L37] starts a small clean helper for tail parts.
# it takes the tail part after old name start.
# all new names use this clean helper.
# keeps clean work in one spot.
def clean(remainder):
# [L38] loops each dotted mark pair in the map.
# takes marked part and plain part each round.
# lets next line swap marks in old name start.
# covers all dotted marks one by one.
    for umlaut, ascii in UMLAUTS.items():
# [L39] swaps marked parts with plain parts.
# changes old name start tail to plain form.
# runs once for each mark pair above.
# keeps later steps free of marked letters.
        remainder = remainder.replace(umlaut, ascii)
# [L40] swaps word marks with plain word parts.
# turns and mark and line marks to plain form.
# turns dot marks to dash form for clean names.
# keeps old name start tails easy to read.
    remainder = remainder.replace("&", "and").replace("_", "-").replace(".", "-")
# [L41] drops comma and bracket marks from tail.
# clears marks that add no name sense.
# leaves old name start tail with plain words.
# keeps later dash work simple.
    remainder = remainder.replace(",", "").replace("(", "").replace(")", "")
# [L42] turns marked letters to plain base form.
# splits marks from base then drops the marks.
# leaves old name start tail in plain letters.
# keeps foreign marks out of new names.
    remainder = unicodedata.normalize("NFKD", remainder).encode("ascii", "ignore").decode()
# [L43] turns tail letters to small form.
# makes old name start tail all small.
# keeps match work free of case splits.
# leaves names easy to read and match.
    remainder = remainder.lower()
# [L44] swaps bad marks with one dash.
# keeps only small letters and digits and dash.
# cleans old name start tail to safe form.
# stops odd marks from breaking folder names.
    remainder = re.sub(r"[^a-z0-9-]+", "-", remainder)
# [L45] squeezes repeat dashes to one dash.
# trims dash ends from old name start tail.
# leaves no double dash and no edge dash.
# keeps new names neat and short.
    remainder = re.sub(r"-{2,}", "-", remainder).strip("-")
# [L46] gives back the clean tail part.
# hands the plain tail to the caller.
# ends the clean helper for old name starts.
# keeps flow clear with one back path.
    return remainder
# [L47] first blank line before next group.
# it ends the clean helper group above.
# it pairs with next blank for clear split.
# it keeps top parts well apart.

# [L48] second blank line before next group.
# it ends the clean helper group above.
# it pairs with last blank for clear split.
# it keeps top parts well apart.

# [L49] starts a helper to plan all moves.
# it will scan work folder for old name starts.
# pairs each old name start with group name.
# keeps plan work in one spot.
def build_map():
# [L50] makes an empty plan map for moves.
# holds old name start to new spot pairs.
# starts empty then fills in the loop below.
# keeps plan in one shared map.
    mapping = {}
# [L51] loops each entry in work folder in order.
# sorts entries so plan stays steady each run.
# gives steady order for tired eyes to check.
# covers each old name start one by one.
    for entry in sorted(PROJECTS.iterdir()):
# [L52] skips entries that are not folders.
# checks if entry is a folder spot.
# files in work folder need no move plan.
# keeps plan free of file noise.
        if not entry.is_dir():
# [L53] jumps to next entry on file skip.
# ends this round early for files.
# lets folder entries reach old name start checks.
# keeps loop fast and clear.
            continue
# [L54] holds the old name start full text.
# takes folder name as old name start.
# keeps old name start ready for match.
# avoids repeat read of folder name.
        old = entry.name
# [L55] loops each old name start with group name.
# tries each old name start in long first order.
# pairs old name start with group name each round.
# finds the one old name start that fits.
        for prefix, category in PREFIXES_BY_LENGTH:
# [L56] checks if old name start opens with test start.
# tests old name start head for a match.
# only one old name start will match below.
# keeps match test short and clear.
            if old.startswith(prefix):
# [L57] cleans the tail after old name start.
# cuts old name start then cleans the rest.
# makes short new name from plain tail.
# keeps new name ready for group folder.
                slug = clean(old[len(prefix):])
# [L58] stores new spot for this old name start.
# pairs group name with short new name.
# starts the plan entry for this old name start.
# keeps group name and new name together.
                mapping[old] = {"category": category, "slug": slug,
# [L59] ends the plan entry with folder path.
# joins group name with short new name for path.
# keeps full new path in the plan map.
# closes the plan entry for this old name start.
                                "path": "segments/" + category + "/" + slug}
# [L60] stops the old name start loop on match.
# ends search once old name start fits.
# skips rest of old name starts for this folder.
# keeps one match per folder.
                break
# [L61] runs when no old name start matched.
# this else pairs with the for search above.
# catches old name starts with no group name.
# leads to the fail stop in next line.
        else:
# [L62] stops fast when old name start has no match.
# builds fail note with the bad old name start.
# ends the whole tool on first bad folder.
# keeps bad plans from hiding.
            raise SystemExit("no prefix matches: " + old)
# [L63] gives back the full move plan map.
# hands old name start plan to caller.
# ends the plan helper for old name starts.
# keeps flow clear with one back path.
    return mapping
# [L64] first blank line before next group.
# it ends the plan helper group above.
# it pairs with next blank for clear split.
# it keeps top parts well apart.

# [L65] second blank line before next group.
# it ends the plan helper group above.
# it pairs with last blank for clear split.
# it keeps top parts well apart.

# [L66] starts a helper to save the plan map.
# it takes the full move plan map.
# writes plan to map file with no moves.
# keeps save work in one spot.
def write_map(mapping):
# [L67] picks out file spot for the map file.
# joins base spot with tool folder and file name.
# keeps one shared out spot for map file.
# avoids repeat join work later.
    out = ROOT / "tools" / "slug-map.json"
# [L68] writes the plan map as plain text.
# makes text soft to read with breaks.
# keeps all marks as typed for safe read.
# ends text with a last line break.
    out.write_text(json.dumps(mapping, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
# [L69] prints done note with map file spot.
# shows where the map file was saved.
# tells tired eyes no folder was moved.
# runs only after safe save above.
    print("wrote " + str(out) + " (map only, nothing moved)")
# [L70] first blank line before next group.
# it ends the save helper group above.
# it pairs with next blank for clear split.
# it keeps top parts well apart.

# [L71] second blank line before next group.
# it ends the save helper group above.
# it pairs with last blank for clear split.
# it keeps top parts well apart.

# [L72] starts a helper to move folders.
# it takes the full move plan map.
# moves each old name start to new spot.
# keeps move work in one spot.
def apply_moves(mapping):
# [L73] loops each old name start and new spot.
# takes old name start with its plan entry.
# covers all planned moves one by one.
# gives steady order for safe moves.
    for old, target in mapping.items():
# [L74] builds start spot for this old name start.
# joins work folder spot with old name start.
# keeps start spot ready for move.
# avoids repeat join work later.
        src = PROJECTS / old
# [L75] builds end spot from group name and new name.
# joins work spot with group name then new name.
# keeps end spot ready for move.
# avoids repeat join work later.
        dst = PROJECTS / target["category"] / target["slug"]
# [L76] makes group folder if not there yet.
# builds parent folders for the end spot.
# lets move work even for new group names.
# keeps move safe with no missing folder fail.
        dst.parent.mkdir(parents=True, exist_ok=True)
# [L77] checks if end spot is already taken.
# looks to stop clobber of past work.
# taken spots go to the fail stop next.
# free spots skip to the move line.
        if dst.exists():
# [L78] stops fast when end spot is taken.
# builds fail note with the taken spot.
# ends the whole tool on first clash.
# keeps past work safe from overwrite.
            raise SystemExit("destination exists: " + str(dst))
# [L79] moves folder from start spot to end spot.
# uses file move help for the move.
# shifts old name start to group folder.
# ends with folder in new spot.
        shutil.move(str(src), str(dst))
# [L80] prints done note for each move.
# shows old name start and new path.
# tells tired eyes what moved where.
# runs only after safe move above.
        print("moved " + old + " -> " + target["path"])
# [L81] first blank line before next group.
# it ends the move helper group above.
# it pairs with next blank for clear split.
# it keeps top parts well apart.

# [L82] second blank line before next group.
# it ends the move helper group above.
# it pairs with last blank for clear split.
# it keeps top parts well apart.

# [L83] starts the main check and move flow.
# groups plan and clash checks in order.
# runs plan then clash check then save or move.
# gives one clear start spot.
def main():
# [L84] builds the full move plan map.
# calls the plan helper for old name starts.
# keeps plan map ready for clash checks.
# starts main flow with fresh plan.
    mapping = build_map()
# [L85] prints how many plans were made.
# shows count of old name starts found.
# tells tired eyes the work size.
# runs after plan build above.
    print("projects: " + str(len(mapping)))
# [L86] makes an empty seen map for clash checks.
# holds new paths seen so far in loop.
# starts empty then fills in the loop below.
# keeps clash work in one shared map.
    seen = {}
# [L87] sets clash count to naught at start.
# holds number of same path clashes found.
# starts at naught then grows in loop.
# keeps clash count ready for end checks.
    collisions = 0
# [L88] loops each old name start and new spot.
# takes old name start with its plan entry.
# checks each new path for same path clash.
# covers all plans one by one.
    for old, target in mapping.items():
# [L89] checks if new path was seen before.
# looks for same path clash in seen map.
# seen paths mean two olds want one spot.
# only clash paths go to the next lines.
        if target["path"] in seen:
# [L90] grows clash count by one on clash.
# adds one for each same path clash found.
# keeps clash count true for end checks.
# runs only when clash test above is true.
            collisions += 1
# [L91] prints clash note with both old name starts.
# shows new path with two old name starts.
# tells tired eyes which olds share one spot.
# runs only when clash test above is true.
            print("COLLISION: " + target["path"] + " <- " + seen[target["path"]] + " + " + old)
# [L92] stores old name start by new path.
# marks new path as seen with this old name start.
# lets later rounds find same path clashes.
# keeps seen map full for clash checks.
        seen[target["path"]] = old
# [L93] prints clash count at end of checks.
# shows how many same path clashes were found.
# tells tired eyes if moves are safe.
# runs after the clash loop above.
    print("collisions: " + str(collisions))
# [L94] checks for apply word in run words.
# looks in run words for apply wish.
# no apply wish means save map only.
# apply wish means go on to move steps.
    if "--apply" not in sys.argv:
# [L95] saves the plan map with no moves.
# calls the save helper for old name starts.
# writes map file so tired eyes can check.
# runs only when apply word is not there.
        write_map(mapping)
# [L96] ends main early after save only.
# stops here when no apply wish was there.
# skips move steps for save only runs.
# keeps save only runs safe and clear.
        return
# [L97] checks if any clash was found.
# looks at clash count from above.
# naught means safe and else means bad.
# only bad counts go to the fail stop next.
    if collisions:
# [L98] stops fast when clashes block moves.
# builds fail note for clash block.
# ends the whole tool on clash found.
# keeps bad moves from running.
        raise SystemExit("refusing to apply with collisions")
# [L99] runs the move helper for old name starts.
# calls move helper with full plan map.
# moves each old name start to new spot.
# runs only when no clash was found.
    apply_moves(mapping)
# [L100] blank line splits groups for easy reading.
# it ends the main flow group above.
# it starts the start check group below.
# it gives eyes a rest between groups.

# [L101] second blank line before last group.
# it ends the main flow group above.
# it pairs with last blank for clear split.
# it keeps end part well apart.

# [L102] runs main only when file is started straight.
# checks if this file is the start spot.
# skips main when file is loaded as help.
# keeps load use safe with no side work.
if __name__ == "__main__":
# [L103] starts the main flow for straight runs.
# calls the main group from above.
# takes no extra words and gives no back.
# ends the file with one clear call.
    main()
