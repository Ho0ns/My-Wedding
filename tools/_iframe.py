from pathlib import Path
from playwright.sync_api import sync_playwright
CHROME = r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
srcs = [
    "https://map.naver.com/p/entry/place/1915861607",
    "https://map.naver.com/p/search/%EB%A1%9C%EC%96%84%ED%8C%8C%ED%81%AC%EC%BB%A8%EB%B2%A4%EC%85%98",
]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, headless=True, args=["--no-sandbox","--disable-gpu"])
    for i, src in enumerate(srcs):
        page = b.new_page(viewport={"width":420,"height":420})
        html = f'<iframe src="{src}" width="400" height="400" style="border:0"></iframe>'
        page.set_content(html)
        page.wait_for_timeout(6000)
        page.screenshot(path=f"tools/_iframe_{i}.png")
        print("saved", i, src)
        page.close()
    b.close()
PY