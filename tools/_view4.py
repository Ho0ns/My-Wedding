from pathlib import Path
lines = Path("assets/css/style.css").read_text(encoding="utf-8").splitlines()
for i in range(594, 640):
    print(i+1, lines[i])
PY