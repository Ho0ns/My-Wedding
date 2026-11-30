from pathlib import Path
lines = Path("assets/css/style.css").read_text(encoding="utf-8").splitlines()
for i in range(710, 722):
    print(i+1, lines[i])
PY