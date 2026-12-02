"""Check a blueprint doc set (docs/blueprint/) for holes.

Usage:
    python check_blueprint.py [DIR]              list holes; exit 1 if any error
    python check_blueprint.py [DIR] --matrix     feature coverage table
    python check_blueprint.py [DIR] --waves      tasks grouped into parallel waves
    python check_blueprint.py [DIR] --ready [--milestone M-02]
                                                 unticked tasks that can start now,
                                                 and the ones open questions block

DIR defaults to docs/blueprint. Formats: references/doc-set.md. Standard library only.
"""
from __future__ import annotations

import re
import sys
from dataclasses import dataclass, field
from pathlib import Path

ID_RE = r"(?:FL|TP|[FSCEDQTM])-\d+|DS"
HEADING = re.compile(r"^(#{1,6})\s+(.*)$")
ITEM_HEADING = re.compile(rf"^(?:\*\*)?({ID_RE})(?:\*\*)?\s*[·:\-–—]\s*(.+?)\s*$")
TASK_LINE = re.compile(rf"^\s*[-*]\s+\[([ xX])\]\s+\*\*(T-\d+)\*\*\s*[·:\-–—]?\s*(.*)$")
FIELD = re.compile(r"^\s*[-*]\s+([a-z][a-z0-9._-]*):\s*(.*?)\s*$")
ID_TOKEN = re.compile(rf"\b(?:{ID_RE})\b")
COMMENT = re.compile(r"\s+#\s.*$")
FENCE = re.compile(r"^\s*(```|~~~)")
PLACEHOLDER = re.compile(r"\{\{|\bTODO\b|\bTBD\b|\bFIXME\b|\blorem\b|\?\?\?", re.IGNORECASE)
NA_WITH_REASON = re.compile(r"^n/?a\s*[:\-–—(]\s*\S", re.IGNORECASE)

REF_KEYS = {
    "entities", "milestone", "features", "screens", "components", "covers",
    "depends", "blocks", "answers", "supersedes",
}
ROUTES = {"ui", "logic", "data", "api", "infra", "test", "docs"}
SIZES = {"s", "m"}
PRIORITIES = {"mvp", "v1", "later"}
LEVELS = {"unit", "integration", "e2e", "visual", "manual"}
Q_STATUS = {"open", "provisional", "answered", "dropped"}
D_STATUS = {"final", "provisional", "superseded"}
DS_KEYS = [
    "direction", "references", "signature-moves", "themes", "breakpoints",
    "font", "type-scale", "spacing", "radius", "accent",
]
BAR_KEYS = ["works", "looks", "feels", "holds", "shipped"]
DEFAULT_STATES = ["default", "empty", "loading", "error"]


@dataclass
class Item:
    id: str
    title: str
    file: str
    line: int
    fields: dict[str, list[str]] = field(default_factory=dict)
    milestone: str | None = None  # tasks: the tasks.md section they sit in
    done: bool = False  # tasks: checkbox ticked

    @property
    def kind(self) -> str:
        return "DS" if self.id == "DS" else self.id.split("-")[0]

    def get(self, key: str) -> str:
        values = self.fields.get(key)
        return values[0] if values else ""

    def all(self, key: str) -> list[str]:
        return self.fields.get(key, [])

    def ids(self, key: str) -> list[str]:
        out: list[str] = []
        for value in self.all(key):
            out.extend(ID_TOKEN.findall(value))
        return out

    @property
    def removed(self) -> bool:
        return self.get("status").lower() == "removed"

    @property
    def where(self) -> str:
        return f"{self.file}:{self.line}"


@dataclass
class Blueprint:
    root: Path
    items: dict[str, Item] = field(default_factory=dict)
    file_fields: dict[str, dict[str, list[str]]] = field(default_factory=dict)
    errors: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)

    def of(self, kind: str) -> list[Item]:
        return [i for i in self.items.values() if i.kind == kind and not i.removed]

    def err(self, where: str, msg: str) -> None:
        self.errors.append(f"{where}  {msg}")

    def warn(self, where: str, msg: str) -> None:
        self.warnings.append(f"{where}  {msg}")


def clean(value: str) -> str:
    return COMMENT.sub("", value).strip()


def is_empty(value: str) -> bool:
    return value.strip().lower() in {"", "—", "-", "none"}


def parse(root: Path) -> Blueprint:
    bp = Blueprint(root)
    for path in sorted(root.glob("*.md")):
        name = path.name
        is_tasks = name == "tasks.md"
        file_fields: dict[str, list[str]] = {}
        bp.file_fields[name] = file_fields
        current: Item | None = None
        section_milestone: str | None = None
        fence: str | None = None
        for n, raw in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            for hit in PLACEHOLDER.finditer(raw):
                bp.err(f"{name}:{n}", f"placeholder '{hit.group(0)}'")
            fence_hit = FENCE.match(raw)
            if fence_hit:
                marker = fence_hit.group(1)
                if fence is None:
                    fence = marker
                elif fence == marker:
                    fence = None
                continue
            if fence:
                continue
            heading = HEADING.match(raw)
            if heading:
                current = None
                item_hit = ITEM_HEADING.match(heading.group(2).strip())
                if is_tasks:
                    section_milestone = (
                        item_hit.group(1) if item_hit and item_hit.group(1).startswith("M-") else None
                    )
                    continue
                if item_hit:
                    current = add(bp, Item(item_hit.group(1), item_hit.group(2), name, n))
                continue
            if is_tasks:
                task = TASK_LINE.match(raw)
                if task:
                    current = add(
                        bp,
                        Item(task.group(2), task.group(3), name, n,
                             milestone=section_milestone, done=task.group(1) != " "),
                    )
                    continue
            field_hit = FIELD.match(raw)
            if field_hit:
                key, value = field_hit.group(1), clean(field_hit.group(2))
                target = current.fields if current else file_fields
                target.setdefault(key, []).append(value)
    return bp


def add(bp: Blueprint, item: Item) -> Item:
    if item.id in bp.items:
        bp.err(item.where, f"duplicate id {item.id} (first at {bp.items[item.id].where})")
    else:
        bp.items[item.id] = item
    return item


def built(item: Item) -> bool:
    """Already built and verified (blueprint-audit): needs no task, still needs tests."""
    return item.get("built").lower() == "yes"


def na_ok(bp: Blueprint, item: Item, key: str, value: str) -> bool:
    """True if value is filled; n/a needs a reason."""
    if is_empty(value):
        return False
    if value.lower().startswith("n/a") or value.lower().startswith("na:"):
        if not NA_WITH_REASON.match(value):
            bp.err(item.where, f"{item.id} {key}: n/a needs a reason ('n/a: why')")
        return True
    return True


def milestone_order(bp: Blueprint) -> dict[str, int]:
    ms = sorted(bp.of("M"), key=lambda m: int(m.id.split("-")[1]))
    return {m.id: i for i, m in enumerate(ms)}


def check(bp: Blueprint) -> None:
    items = bp.items
    order = milestone_order(bp)
    features, flows, screens = bp.of("F"), bp.of("FL"), bp.of("S")
    tasks, tests, comps = bp.of("T"), bp.of("TP"), bp.of("C")

    # open holes written as values ("hole: renders a blank list"), mostly from blueprint-audit
    for item in items.values():
        for key, values in item.fields.items():
            for value in values:
                if value.lower().startswith("hole:"):
                    bp.err(item.where, f"{item.id} {key}: open {value}")
    for name, fields in bp.file_fields.items():
        for key, values in fields.items():
            for value in values:
                if value.lower().startswith("hole:"):
                    bp.err(name, f"{key}: open {value}")

    # references
    for item in items.values():
        for key in REF_KEYS:
            for ref in item.ids(key):
                if ref == item.id:
                    continue
                if ref not in items:
                    bp.err(item.where, f"{item.id} {key}: unknown id {ref}")
                elif items[ref].removed:
                    bp.warn(item.where, f"{item.id} {key}: {ref} is removed")

    for f in features:
        if f.file != "features.md":
            bp.err(f.where, f"{f.id} belongs in features.md")
    for s in screens:
        if s.file != "screens.md":
            bp.err(s.where, f"{s.id} belongs in screens.md")

    # README
    readme = bp.file_fields.get("README.md")
    if readme is None:
        bp.err("README.md", "missing")
    else:
        for key in ("status", "engine", "tracking"):
            if not readme.get(key):
                bp.err("README.md", f"missing '- {key}:'")

    # features
    flows_of = {f.id: [fl for fl in flows if f.id in fl.ids("features")] for f in features}
    tasks_of = {x.id: [t for t in tasks if x.id in t.ids("covers")] for x in items.values()}
    tests_of = {x.id: [t for t in tests if x.id in t.ids("covers")] for x in items.values()}
    active: set[str] = set()
    for f in features:
        prio = f.get("priority").lower()
        if prio not in PRIORITIES:
            bp.err(f.where, f"{f.id} priority must be one of {sorted(PRIORITIES)}")
            continue
        if not f.get("source"):
            bp.err(f.where, f"{f.id} has no source")
        if prio == "later":
            continue
        active.add(f.id)
        ms = f.get("milestone")
        if ms not in order:
            bp.err(f.where, f"{f.id} ({prio}) needs a milestone that exists in milestones.md")
        if not f.all("ac"):
            bp.err(f.where, f"{f.id} has no acceptance criteria (- ac:)")
        if not flows_of[f.id]:
            bp.err(f.where, f"{f.id} is in no flow")
        if not tasks_of[f.id] and not built(f):
            bp.err(f.where, f"{f.id} is covered by no task")
        if not tests_of[f.id]:
            bp.err(f.where, f"{f.id} is covered by no test (test-plan.md)")
        if not f.ids("entities"):
            bp.warn(f.where, f"{f.id} names no entities")
        for t in tasks_of[f.id]:
            if ms in order and t.milestone in order and order[t.milestone] > order[ms]:
                bp.err(t.where, f"{t.id} covers {f.id} ({ms}) but sits in later {t.milestone}")

    # flows
    for fl in flows:
        if not fl.ids("features"):
            bp.err(fl.where, f"{fl.id} names no features")
        if not fl.ids("screens"):
            bp.err(fl.where, f"{fl.id} names no screens")
        if not na_ok(bp, fl, "errors", fl.get("errors")):
            bp.err(fl.where, f"{fl.id} has no error paths (- errors:, or n/a: reason)")

    # screens
    states = DEFAULT_STATES
    sfields = bp.file_fields.get("screens.md", {})
    if sfields.get("required-states"):
        states = [s.strip() for s in sfields["required-states"][0].split(",") if s.strip()]
    elif screens:
        bp.warn("screens.md", "no '- required-states:' line; using default, empty, loading, error")
    for s in screens:
        in_flows = [fl for fl in flows if s.id in fl.ids("screens")]
        if not in_flows:
            bp.err(s.where, f"{s.id} is reached by no flow")
        if not s.get("purpose"):
            bp.err(s.where, f"{s.id} has no purpose")
        if not s.ids("components"):
            bp.err(s.where, f"{s.id} names no components")
        for state in states:
            if not na_ok(bp, s, f"state.{state}", s.get(f"state.{state}")):
                bp.err(s.where, f"{s.id} does not describe state '{state}'")
        serves_active = any(set(fl.ids("features")) & active for fl in in_flows)
        if serves_active and not tasks_of[s.id] and not built(s):
            bp.err(s.where, f"{s.id} is covered by no task")
        if serves_active and not tests_of[s.id]:
            bp.err(s.where, f"{s.id} is covered by no test (add it to a visual pass)")

    # design system
    ds = items.get("DS")
    if ds is None:
        bp.err("design-system.md", "no '### DS · …' foundations item")
    else:
        for key in DS_KEYS:
            if is_empty(ds.get(key)):
                bp.err(ds.where, f"DS is missing '- {key}:'")
    used = {c for s in screens for c in s.ids("components")}
    for c in comps:
        if not c.get("states"):
            bp.err(c.where, f"{c.id} lists no states")
        if c.id not in used and not tasks_of[c.id]:
            bp.warn(c.where, f"{c.id} is used by no screen")

    # entities
    for e in bp.of("E"):
        used_by = any(e.id in f.ids("entities") for f in features) or tasks_of[e.id]
        if not used_by:
            bp.warn(e.where, f"{e.id} is used by no feature or task")

    # tasks
    task_ids = {t.id for t in tasks}
    ds_tasks = {t.id for t in tasks if "DS" in t.ids("covers")}
    if tasks and not ds_tasks:
        bp.err("tasks.md", "no task covers DS (design system and reference screen)")
    for t in tasks:
        if t.milestone not in order:
            bp.err(t.where, f"{t.id} is not under a '## M-xx · …' section that exists in milestones.md")
        for key in ("covers", "route", "size", "done-when", "paths"):
            if is_empty(t.get(key)):
                bp.err(t.where, f"{t.id} is missing '- {key}:'")
        route = t.get("route").lower()
        if route and route not in ROUTES:
            bp.err(t.where, f"{t.id} route '{route}' not in {sorted(ROUTES)}")
        size = t.get("size").lower()
        if size and size not in SIZES:
            bp.err(t.where, f"{t.id} size '{size}': split it into s or m tasks")
        for dep in t.ids("depends"):
            if dep not in task_ids:
                if dep in items:
                    bp.err(t.where, f"{t.id} depends on {dep}, which is not a task")
                continue
            d = items[dep]
            if d.milestone in order and t.milestone in order and order[d.milestone] > order[t.milestone]:
                bp.err(t.where, f"{t.id} depends on {dep} from a later milestone")
        if route == "ui" and t.id not in ds_tasks and not (reach(bp, t.id) & ds_tasks):
            bp.err(t.where, f"{t.id} is a ui task that does not depend on the DS task ({', '.join(sorted(ds_tasks)) or 'none'})")
    for cycle in find_cycles(bp, task_ids):
        bp.err("tasks.md", "dependency cycle: " + " → ".join(cycle))
    if ds_tasks and order:
        first = min(order, key=order.get)
        if not any(items[t].milestone == first for t in ds_tasks):
            bp.err("tasks.md", f"the DS task must be in the first milestone ({first})")

    # milestones
    for m in bp.of("M"):
        if not m.get("goal"):
            bp.err(m.where, f"{m.id} has no goal")
        for key in BAR_KEYS:
            if not na_ok(bp, m, key, m.get(key)):
                bp.err(m.where, f"{m.id} has no '{key}' bar")
        if not any(t.milestone == m.id for t in tasks):
            bp.warn(m.where, f"{m.id} has no tasks")

    # tests
    for tp in tests:
        if not tp.ids("covers"):
            bp.err(tp.where, f"{tp.id} covers nothing")
        level = tp.get("level").lower()
        if level not in LEVELS:
            bp.err(tp.where, f"{tp.id} level must be one of {sorted(LEVELS)}")
        if not tp.get("how"):
            bp.err(tp.where, f"{tp.id} has no '- how:'")

    # questions and decisions
    for q in bp.of("Q"):
        status = q.get("status").lower()
        impact = q.get("impact").lower()
        if status not in Q_STATUS:
            bp.err(q.where, f"{q.id} status must be one of {sorted(Q_STATUS)}")
        if impact not in {"high", "low"}:
            bp.err(q.where, f"{q.id} impact must be high or low")
        if status == "open" and impact == "high" and not q.ids("blocks"):
            bp.err(q.where, f"{q.id} is open and high-impact but blocks nothing")
        if status == "provisional" and not q.get("recommended"):
            bp.err(q.where, f"{q.id} is provisional without a recommended answer")
        if status == "answered" and is_empty(q.get("answer")):
            bp.err(q.where, f"{q.id} is answered but has no answer")
    for d in bp.of("D"):
        if d.get("status").lower() not in D_STATUS:
            bp.err(d.where, f"{d.id} status must be one of {sorted(D_STATUS)}")
        if not d.get("source"):
            bp.err(d.where, f"{d.id} has no source")


def deps(bp: Blueprint, task_id: str) -> list[str]:
    item = bp.items.get(task_id)
    if not item:
        return []
    return [d for d in item.ids("depends") if bp.items.get(d) and bp.items[d].kind == "T"]


def reach(bp: Blueprint, task_id: str) -> set[str]:
    seen: set[str] = set()
    stack = deps(bp, task_id)
    while stack:
        d = stack.pop()
        if d not in seen:
            seen.add(d)
            stack.extend(deps(bp, d))
    return seen


def find_cycles(bp: Blueprint, task_ids: set[str]) -> list[list[str]]:
    cycles: list[list[str]] = []
    state: dict[str, int] = {}
    path: list[str] = []

    def visit(node: str) -> None:
        state[node] = 1
        path.append(node)
        for d in deps(bp, node):
            if state.get(d) == 1:
                cycles.append(path[path.index(d):] + [d])
            elif d not in state:
                visit(d)
        path.pop()
        state[node] = 2

    for t in sorted(task_ids):
        if t not in state:
            visit(t)
    return cycles


def levels(bp: Blueprint) -> dict[str, int]:
    memo: dict[str, int] = {}

    def level(t: str, trail: frozenset[str]) -> int:
        if t in memo:
            return memo[t]
        ds = [d for d in deps(bp, t) if d not in trail]
        memo[t] = 1 + max((level(d, trail | {t}) for d in ds), default=0)
        return memo[t]

    for t in bp.of("T"):
        level(t.id, frozenset())
    return memo


def blocked_by(bp: Blueprint) -> dict[str, list[str]]:
    """Task id -> open high-impact questions that block it (directly or through what it covers)."""
    out: dict[str, list[str]] = {}
    open_q = [q for q in bp.of("Q") if q.get("status").lower() == "open" and q.get("impact").lower() == "high"]
    for t in bp.of("T"):
        touched = {t.id, *t.ids("covers")}
        hits = [q.id for q in open_q if touched & set(q.ids("blocks"))]
        if hits:
            out[t.id] = hits
    changed = True
    while changed:  # a task behind a blocked task is blocked too
        changed = False
        for t in bp.of("T"):
            inherited = sorted({q for d in reach(bp, t.id) for q in out.get(d, [])} - set(out.get(t.id, [])))
            if inherited:
                out[t.id] = sorted(set(out.get(t.id, [])) | set(inherited))
                changed = True
    return out


def print_matrix(bp: Blueprint) -> None:
    rows = [("feature", "prio", "ms", "flows", "screens", "tasks", "tests")]
    flows, tasks, tests = bp.of("FL"), bp.of("T"), bp.of("TP")
    for f in sorted(bp.of("F"), key=lambda i: int(i.id.split("-")[1])):
        fls = [fl for fl in flows if f.id in fl.ids("features")]
        scr = sorted({s for fl in fls for s in fl.ids("screens")}, key=lambda s: int(s.split("-")[1]))
        ts = [t for t in tasks if f.id in t.ids("covers")]
        tps = [t.id for t in tests if f.id in t.ids("covers")]
        gap = "-" if f.get("priority").lower() == "later" else "MISSING"
        rows.append((
            f"{f.id} {f.title[:28]}",
            f.get("priority") or "?",
            f.get("milestone") or "-",
            ", ".join(fl.id for fl in fls) or gap,
            ", ".join(scr) or gap,
            (f"{sum(t.done for t in ts)}/{len(ts)} " + ", ".join(t.id for t in ts)) if ts else gap,
            ", ".join(tps) or gap,
        ))
    widths = [max(len(r[i]) for r in rows) for i in range(len(rows[0]))]
    for n, r in enumerate(rows):
        print(" | ".join(c.ljust(w) for c, w in zip(r, widths)))
        if n == 0:
            print("-+-".join("-" * w for w in widths))


def print_waves(bp: Blueprint) -> None:
    lv = levels(bp)
    order = milestone_order(bp)
    by_ms: dict[str, list] = {}
    for t in bp.of("T"):
        by_ms.setdefault(t.milestone or "?", []).append(t)
    for ms in sorted(by_ms, key=lambda m: order.get(m, 999)):
        print(f"{ms}")
        waves: dict[int, list[Item]] = {}
        for t in by_ms[ms]:
            waves.setdefault(lv.get(t.id, 0), []).append(t)
        for w in sorted(waves):
            names = ", ".join(f"{t.id}{'✓' if t.done else ''} ({t.get('route') or '?'})" for t in waves[w])
            print(f"  wave {w}: {names}")


def print_ready(bp: Blueprint, only: str | None) -> None:
    blocked = blocked_by(bp)
    ready, held = [], []
    for t in sorted(bp.of("T"), key=lambda i: int(i.id.split("-")[1])):
        if t.done or (only and t.milestone != only):
            continue
        if t.id in blocked:
            held.append(t)
        elif all(bp.items[d].done for d in deps(bp, t.id)):
            ready.append(t)
    print("ready:")
    for t in ready:
        extra = f" engine={t.get('engine')}" if t.get("engine") else ""
        print(f"  {t.id} [{t.milestone}] ({t.get('route')}, {t.get('size')}{extra}) {t.title}")
    if not ready:
        print("  none")
    print("blocked by open questions:")
    for t in held:
        print(f"  {t.id} [{t.milestone}] waits on {', '.join(blocked[t.id])}")
    if not held:
        print("  none")


def main(argv: list[str]) -> int:
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")  # type: ignore[attr-defined]
    except (AttributeError, ValueError):
        pass
    args = [a for a in argv if not a.startswith("--")]
    only = None
    if "--milestone" in argv:
        i = argv.index("--milestone")
        only = argv[i + 1] if i + 1 < len(argv) else None
        args = [a for a in args if a != only]
    root = Path(args[0]) if args else Path("docs/blueprint")
    if not root.is_dir():
        print(f"not a directory: {root}")
        return 2
    bp = parse(root)
    check(bp)
    if "--matrix" in argv:
        print_matrix(bp)
        return 0
    if "--waves" in argv:
        print_waves(bp)
        return 0
    if "--ready" in argv:
        print_ready(bp, only)
        return 0
    for w in bp.warnings:
        print(f"WARN  {w}")
    for e in bp.errors:
        print(f"HOLE  {e}")
    counts = {k: len(bp.of(k)) for k in ("F", "FL", "S", "C", "E", "T", "TP", "M", "Q")}
    print(
        f"\n{counts['F']} features, {counts['FL']} flows, {counts['S']} screens, "
        f"{counts['C']} components, {counts['E']} entities, {counts['T']} tasks, "
        f"{counts['TP']} tests, {counts['M']} milestones, {counts['Q']} questions"
    )
    print(f"{len(bp.errors)} hole(s), {len(bp.warnings)} warning(s)")
    return 1 if bp.errors else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
