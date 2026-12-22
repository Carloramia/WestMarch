"""Build or install the repository's four-file, data-only waijing-art skill."""
import argparse
import os
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

NAME = "waijing-art"
HERE = Path(__file__).resolve().parent
SOURCE = HERE.parents[3] / ".agents" / "skills" / NAME
PARTS = ("SKILL.md", "agents/openai.yaml", "references/battle.md", "references/materials.md")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--install", action="store_true", help="Copy into CODEX_HOME/skills without replacing local changes")
    parser.add_argument("--archive", type=Path, help="Create an importable ZIP at this path")
    args = parser.parse_args()
    payload = {part: (SOURCE / part).read_bytes() for part in PARTS}
    if not all(payload.values()) or b"name: waijing-art" not in payload["SKILL.md"]:
        raise SystemExit("Invalid waijing-art source")
    if args.archive:
        if args.archive.suffix.lower() != ".zip":
            raise SystemExit("Use a .zip file")
        args.archive.parent.mkdir(parents=True, exist_ok=True)
        with ZipFile(args.archive, "x", ZIP_DEFLATED) as arc:
            for name, value in payload.items():
                arc.writestr(f"{NAME}/{name}", value)
        with ZipFile(args.archive) as arc:
            if any(arc.read(f"{NAME}/{p}") != b for p, b in payload.items()):
                raise SystemExit("Unexpected ZIP contents")
        print("Verified", args.archive)
    if args.install:
        home = Path(os.environ.get("CODEX_HOME") or (Path.home() / ".codex"))
        target = home / "skills" / NAME
        for part, data in payload.items():
            path = target / part
            if path.is_symlink() or path.parent.is_symlink() or target.is_symlink():
                raise SystemExit(f"Unexpected symbolic link at {path}")
            if path.exists() and path.read_bytes().replace(b"\r\n", b"\n") != data.replace(b"\r\n", b"\n"):
                raise SystemExit(f"Existing modified skill preserved: {path}")
        for part, data in payload.items():
            path = target / part
            if not path.exists():
                path.parent.mkdir(parents=True, exist_ok=True)
                with path.open("xb") as dest:
                    dest.write(data)
        print("Installed", target)
    print("Project source", SOURCE)


if __name__ == "__main__":
    main()
