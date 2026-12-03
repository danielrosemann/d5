import pathlib
import shutil
import subprocess
import sys

D5LANG = pathlib.Path(__file__).resolve().parent.parent / "d5lang"


def run(cmd):
    print("+ " + " ".join(cmd))
    done = subprocess.run(cmd, cwd=D5LANG)
    if done.returncode != 0:
        raise SystemExit("failed: " + " ".join(cmd))


def main():
    cc = shutil.which("gcc") or "gcc"
    binary = "d5lang.exe" if sys.platform == "win32" else "d5lang"
    run([cc, "-O2", "-std=c99", "-Wall", "-o", binary, "d5lang.c"])
    here = D5LANG / binary
    run([str(here), "rewrite", "--from", "python", "-i", "tests/smoke.py", "-o", "smoke.d5"])
    run([str(here), "build", "examples/hello.d5"])
    print("d5lang OK")


if __name__ == "__main__":
    main()
