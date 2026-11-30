from pathlib import Path
p = Path("assets/js/main.js")
lines = p.read_text(encoding="utf-8").splitlines(keepends=True)
new_block = '''    fetch("assets/img/handwriting.svg")
      .then(function (response) {
        if (!response.ok) throw new Error("not ok");
        return response.text();
      })
      .then(function (svg) {
        holder.innerHTML = svg;
      })
      .catch(function () {
        holder.textContent = "Our\\nWedding Day!";
      });
'''
lines[194:195] = [new_block]
p.write_text("".join(lines), encoding="utf-8")
print("done")
PY