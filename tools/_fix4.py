from pathlib import Path
p = Path("assets/js/main.js")
lines = p.read_text(encoding="utf-8").splitlines(keepends=True)
# Replace lines 195-208 (1-based) with a simple textContent assignment
new_block = '    holder.textContent = "Our\\nWedding Day!";\n'
lines[194:208] = [new_block]
p.write_text("".join(lines), encoding="utf-8")
print("done")
PY