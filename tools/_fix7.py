from pathlib import Path
p = Path("assets/css/style.css")
lines = p.read_text(encoding="utf-8").splitlines(keepends=True)
new_block = '''\
.hero__handwriting {
  margin-top: clamp(48px, 10vh, 96px);
  margin-left: auto;
  margin-right: auto;
  width: clamp(220px, 52vw, 620px);
  color: var(--gold-light);
  filter: drop-shadow(0 2px 18px rgba(20, 22, 18, 0.22));
}

.hero__handwriting svg {
  width: 100%;
  height: auto;
  overflow: visible;
}

.hero__handwriting path {
  fill: none;
  stroke: currentColor;
  stroke-width: 28;
  stroke-linecap: round;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: drawStroke 0.55s ease forwards;
}

@keyframes drawStroke {
  to {
    stroke-dashoffset: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero__handwriting path {
    stroke-dashoffset: 0;
    animation: none;
  }
}

'''
# lines 617..721 (1-based) => 0-based 616:721
lines[616:721] = [new_block]
p.write_text("".join(lines), encoding="utf-8")
print("done")
PY