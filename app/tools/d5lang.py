# [L01] loads path help for folder work below.
# brings in file path tools for later steps.
# lets later lines build folder spots safely.
# keeps path work short and clear to read.
import pathlib
# [L02] loads file move help for later steps.
# brings in find and move tools for files.
# lets later lines find the build tool fast.
# keeps file moves in one known place.
import shutil
# [L03] loads run help to start other jobs.
# brings in tools to run outside jobs.
# lets later lines run builds and wait.
# holds pass or fail from those runs.
import subprocess
# [L04] loads system help for stop and plan facts.
# brings in exit and system facts.
# lets later lines stop on fail cleanly.
# lets later lines pick names by system.
import sys
# [L05] blank line splits groups for easy reading.
# it ends the load group above.
# it starts the folder spot group below.
# it gives eyes a rest between groups.

# [L06] sets base folder spot for later runs.
# builds the spot from this file spot.
# moves up two levels then to work folder.
# keeps one shared spot for all runs.
D5LANG = pathlib.Path(__file__).resolve().parent.parent / "d5lang"
# [L07] first blank line before next group.
# it ends the folder spot group above.
# it pairs with next blank for clear split.
# it keeps top parts well apart.

# [L08] second blank line before next group.
# it ends the folder spot group above.
# it pairs with last blank for clear split.
# it keeps top parts well apart.

# [L09] starts a small run help group for jobs.
# it takes a list of run words.
# all build and check runs use this help.
# keeps run and fail work in one spot.
def run(cmd):
# [L10] shows the run words before running.
# joins list parts with spaces for print.
# helps tired eyes see what runs now.
# makes fail logs easy to follow.
    print("+ " + " ".join(cmd))
# [L11] runs the job in the base folder spot.
# waits till the job ends and holds result.
# uses shared folder spot as work spot.
# keeps all runs in the same place.
    done = subprocess.run(cmd, cwd=D5LANG)
# [L12] checks if the run ended in fail.
# looks at the end mark from the run.
# zero means good and else means bad.
# only bad runs go to the next line.
    if done.returncode != 0:
# [L13] stops fast with fail note on bad run.
# builds fail note from run words.
# ends the whole tool on first fail.
# keeps bad builds from hiding.
        raise SystemExit("failed: " + " ".join(cmd))
# [L14] first blank line before next group.
# it ends the run help group above.
# it pairs with next blank for clear split.
# it keeps top parts well apart.

# [L15] second blank line before next group.
# it ends the run help group above.
# it pairs with last blank for clear split.
# it keeps top parts well apart.

# [L16] starts the main build and check flow.
# groups all build steps in order.
# runs build then change then build checks.
# gives one clear start spot.
def main():
# [L17] finds the build tool or keeps backup name.
# looks on the system path for the tool.
# keeps a backup name if not found.
# lets next line build with what was found.
    cc = shutil.which("gcc") or "gcc"
# [L18] picks file ending by system kind.
# uses one ending for one system kind.
# uses plain name for other system kinds.
# keeps the made file name in one spot.
    binary = "d5lang.exe" if sys.platform == "win32" else "d5lang"
# [L19] builds the made file from source file.
# uses fast mode and warn flags for build.
# sets out name and source file for build.
# stops here fast if the build fails.
    run([cc, "-O2", "-std=c99", "-Wall", "-o", binary, "d5lang.c"])
# [L20] builds full spot for the made file.
# joins base folder spot with file name.
# keeps full spot ready for next runs.
# avoids repeat join work later.
    here = D5LANG / binary
# [L21] runs a change check on a test file.
# tells the made file to change form.
# gives in file and out file for the change.
# stops fast if the change step fails.
    run([str(here), "rewrite", "--from", "python", "-i", "tests/smoke.py", "-o", "smoke.d5"])
# [L22] runs a build check on a small sample file.
# tells the made file to build the sample.
# uses a small sample file as input.
# proves the made file can build.
    run([str(here), "build", "examples/hello.d5"])
# [L23] prints good news when all steps pass.
# shows a short done note on screen.
# tells tired eyes the work is done.
# runs only if no step failed above.
    print("d5lang OK")
# [L24] first blank line before last group.
# it ends the main flow group above.
# it pairs with next blank for clear split.
# it keeps end part well apart.

# [L25] second blank line before last group.
# it ends the main flow group above.
# it pairs with last blank for clear split.
# it keeps end part well apart.

# [L26] runs main only when file is started straight.
# checks if this file is the start spot.
# skips main when file is loaded as help.
# keeps load use safe with no side work.
if __name__ == "__main__":
# [L27] starts the main flow for straight runs.
# calls the main group from above.
# takes no extra words and gives no back.
# ends the file with one clear call.
    main()
