from playwright.sync_api import sync_playwright
CHROME = r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
url = "https://www.google.com/maps?q=37.5369663,126.9754187&output=embed"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, headless=True, args=["--no-sandbox","--disable-gpu"])
    page = b.new_page(viewport={"width":420,"height":420})
    page.set_content(f'<iframe src="{url}" width="400" height="400" style="border:0"></iframe>')
    page.wait_for_timeout(6000)
    page.screenshot(path="tools/_gmap.png")
    print("done")
    b.close()
PY