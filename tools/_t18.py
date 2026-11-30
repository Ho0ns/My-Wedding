from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(r"D:\Opencode")
CHROME = r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
URL = "http://localhost:8000/"
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, headless=True, args=["--no-sandbox","--disable-gpu","--hide-scrollbars"])
    c = b.new_context(viewport={"width":1280,"height":900}, locale="ko-KR")
    pg = c.new_page()
    pg.on("console", lambda m: errs.append(m.type+": "+m.text) if m.type in ("error","warning") else None)
    pg.on("pageerror", lambda e: errs.append("pageerror: "+str(e)))
    pg.goto(URL, wait_until="domcontentloaded")
    pg.wait_for_timeout(4000)
    info = pg.evaluate("""() => {
      const h = document.querySelector('#heroHandwriting');
      const paths = h ? h.querySelectorAll('path') : [];
      return {
        hasSvg: !! (h && h.querySelector('svg')),
        pathCount: paths.length,
        firstDelay: paths[0] ? paths[0].style.animationDelay : null,
        firstDashoffset: paths[0] ? getComputedStyle(paths[0]).strokeDashoffset : null,
        firstAnimation: paths[0] ? getComputedStyle(paths[0]).animationName : null,
      };
    }""")
    print("errors:", errs[:20])
    print("info:", info)
    pg.screenshot(path=str(ROOT/"tools"/"_hero6.png"))
    c.close(); b.close()
PY