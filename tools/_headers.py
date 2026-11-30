from playwright.sync_api import sync_playwright
CHROME = r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
urls = [
    "https://map.naver.com/p/entry/place/1915861607",
    "https://map.naver.com/p/search/%EB%A1%9C%EC%96%84%ED%8C%8C%ED%81%AC%EC%BB%A8%EB%B2%A4%EC%85%98",
]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, headless=True, args=["--no-sandbox","--disable-gpu"])
    for url in urls:
        page = b.new_page()
        resp = page.goto(url, wait_until="domcontentloaded", timeout=20000)
        print(url)
        if resp:
            for h in ["x-frame-options","content-security-policy","location"]:
                print("  ", h, ":", resp.headers.get(h))
        page.close()
    b.close()
PY