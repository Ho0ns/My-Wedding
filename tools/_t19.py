from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(r"D:\Opencode")
CHROME = r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
URL = "http://localhost:8000/"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, headless=True, args=["--no-sandbox","--disable-gpu","--hide-scrollbars"])
    c = b.new_context(viewport={"width":1280,"height":900}, locale="ko-KR")
    pg = c.new_page()
    pg.goto(URL, wait_until="domcontentloaded")
    pg.wait_for_timeout(5000)
    info = pg.evaluate("""() => {
      const h = document.querySelector('#heroHandwriting');
      const svg = h ? h.querySelector('svg') : null;
      const paths = svg ? svg.querySelectorAll('path') : [];
      return {
        holderExists: !!h,
        holderHTMLLength: h ? h.innerHTML.length : 0,
        svgWidth: svg ? svg.getBoundingClientRect().width : 0,
        svgHeight: svg ? svg.getBoundingClientRect().height : 0,
        pathCount: paths.length,
        firstStroke: paths[0] ? getComputedStyle(paths[0]).stroke : null,
        firstDashoffset: paths[0] ? getComputedStyle(paths[0]).strokeDashoffset : null,
        firstAnimation: paths[0] ? getComputedStyle(paths[0]).animationName : null,
      };
    }""")
    print(info)
    c.close(); b.close()
PY