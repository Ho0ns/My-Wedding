from pathlib import Path
from playwright.sync_api import sync_playwright
CHROME = r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
candidates = [
    "https://map.naver.com/p/entry/place/1915861607",
    "https://map.naver.com/p/search/%EB%A1%9C%EC%96%84%ED%8C%8C%ED%81%AC%EC%BB%A8%EB%B2%A4%EC%85%98",
]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, headless=True, args=["--no-sandbox","--disable-gpu"])
    for url in candidates:
        page = b.new_page()
        try:
            resp = page.goto(url, wait_until="domcontentloaded", timeout=20000)
            print(url, "->", resp.status if resp else None, "| title:", page.title()[:60])
        except Exception as e:
            print(url, "ERR", str(e)[:80])
        page.close()
    b.close()
PY