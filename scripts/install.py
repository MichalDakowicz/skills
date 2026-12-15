"""Install skills into one or more coding agents' skills folders.

Usage:
  python scripts/install.py [skill ...] [--agent a,b|all] [--link] [--force]

  --agent  target agent(s), comma separated: claude (default), codex, gemini,
           opencode, antigravity, cursor, copilot, agents (shared ~/.agents/skills), or all = every agent
           whose config folder already exists
  --link   symlink instead of copy (on Windows without symlink rights: a junction)
  --force  replace existing skill folders with the same name

All targets read the same SKILL.md format. Hooks and mods are Claude-only.
"""
from __future__ import annotations

import os
import shutil
import subprocess
import sys
from pathlib import Path

from _common import skill_dirs

HOME = Path.home()
# agent -> (config folder that must exist for "all", skills folder)
AGENTS = {
    "claude": (HOME / ".claude", HOME / ".claude" / "skills"),
    "codex": (HOME / ".codex", HOME / ".codex" / "skills"),
    "gemini": (HOME / ".gemini", HOME / ".gemini" / "skills"),
    "opencode": (HOME / ".config" / "opencode", HOME / ".config" / "opencode" / "skills"),
    "agents": (HOME / ".agents", HOME / ".agents" / "skills"),
    "antigravity": (HOME / ".gemini" / "config", HOME / ".gemini" / "config" / "skills"),
    "cursor": (HOME / ".cursor", HOME / ".cursor" / "skills"),
    "copilot": (HOME / ".copilot", HOME / ".copilot" / "skills"),
}


def is_junction(path: Path) -> bool:
    check = getattr(path, "is_junction", None)  # Python 3.12+
    return bool(check and check())


def make_link(src: Path, dst: Path) -> str:
    """Symlink src at dst; on Windows without symlink rights, use a junction."""
    try:
        dst.symlink_to(src, target_is_directory=True)
        return "symlink"
    except OSError:
        if os.name != "nt":
            raise
    # Junctions need no admin or Developer Mode and edits still apply live.
    subprocess.run(
        ["cmd", "/c", "mklink", "/J", str(dst), str(src.resolve())],
        check=True,
        stdout=subprocess.DEVNULL,
    )
    return "junction"


def install(agent: str, wanted, available, link: bool, force: bool) -> None:
    DEST = AGENTS[agent][1]
    DEST.mkdir(parents=True, exist_ok=True)
    for name in wanted:
        src, dst = available[name], DEST / name
        if dst.exists() or dst.is_symlink() or is_junction(dst):
            if not force:
                print(f"skip {name}: exists (use --force)")
                continue
            if is_junction(dst):
                os.rmdir(dst)  # removes the junction only, never the target
            elif dst.is_symlink() or dst.is_file():
                dst.unlink()
            else:
                shutil.rmtree(dst)
        if link:
            how = make_link(src, dst)
            print(f"linked ({how}) {name} -> {dst}")
        else:
            shutil.copytree(src, dst)
            print(f"copied {name} -> {dst}")


def main() -> int:
    argv = sys.argv[1:]
    agent_arg = "claude"
    if "--agent" in argv:
        i = argv.index("--agent")
        if i + 1 >= len(argv):
            print("--agent needs a value")
            return 1
        agent_arg = argv[i + 1]
        del argv[i : i + 2]
    args = [a for a in argv if not a.startswith("--")]
    link = "--link" in argv
    force = "--force" in argv

    names = list(AGENTS) if agent_arg == "all" else agent_arg.split(",")
    bad = [n for n in names if n not in AGENTS]
    if bad:
        print(f"unknown agent(s): {', '.join(bad)} (known: {', '.join(AGENTS)})")
        return 1
    if agent_arg == "all":
        names = [n for n in names if AGENTS[n][0].exists()]

    available = {d.name: d for d in skill_dirs()}
    wanted = args or list(available)
    missing = [w for w in wanted if w not in available]
    if missing:
        print(f"unknown skill(s): {', '.join(missing)}")
        return 1

    for agent in names:
        print(f"== {agent}")
        install(agent, wanted, available, link, force)
    return 0


if __name__ == "__main__":
    sys.exit(main())
