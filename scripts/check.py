"""Run every check: specs, frontend and backend. Use --docs for the specs only."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import shutil
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
for spec in (root / "dev/specs").iterdir():
    if spec.is_dir():
        for name in ("requirements", "design", "tasks", "acceptance"):
            path = spec / (name + ".md")
            if not path.is_file() or not path.read_text(encoding="utf8").strip():
                sys.exit(f"Missing or empty {path}")

# Lanes run in parallel; steps inside a lane share files, so they run in order.
lanes = [[(".", "python -m unittest discover -s tests")]]
if sys.argv[1:] != ["--docs"]:
    # Same commands as .github/workflows/ci.yml, except the Docker builds.
    lanes += [
        [("frontend", "npm run lint")],
        [("frontend", "npm test")],
        [("frontend", "npx next typegen"), ("frontend", "npx tsc --noEmit"), ("frontend", "npm run build")],
        [("backend", "cargo fmt --check")],
        [("backend", "cargo clippy --all-targets -- -D warnings"), ("backend", "cargo test")],
    ]


def run(lane):
    for folder, command in lane:
        name, *args = command.split()
        program = sys.executable if name == "python" else shutil.which(name)
        if not program:
            return f"FAILED {command}: {name} is not installed"
        result = subprocess.run(
            [program, *args], cwd=root / folder, text=True, encoding="utf8",
            errors="replace", stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
        )
        if result.returncode:
            return f"FAILED {command} (in {folder})\n{result.stdout}"
        print(f"passed {command}", flush=True)
    return None


with ThreadPoolExecutor() as pool:
    failures = [message for message in pool.map(run, lanes) if message]
if failures:
    sys.exit("\n".join(failures))
