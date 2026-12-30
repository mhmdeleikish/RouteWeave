from pathlib import Path
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page(viewport={"width": 1240, "height": 850})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(Path(__file__).with_name("index.html").as_uri())
    result = page.locator("#result")
    assert result.inner_text() and not page.locator("#error").inner_text()
    if os.getenv("MAKE_PREVIEW"):
        page.screenshot(path=str(Path(__file__).with_name("preview.png")), full_page=True)
    assert page.evaluate("optimize([[0,0],[1,1],[1,0],[0,1]]).length < 450")
    page.fill("#points","Base,0,0\nA,0,1")
    assert "222.39" in result.inner_text()
    page.fill("#points","Base,91,0\nA,0,1")
    assert page.locator("#error").inner_text()
    page.click("#reset")
    assert "Depot" in result.inner_text()
    page.reload()
    page.set_viewport_size({"width": 390, "height": 844})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    browser.close()
    print("PASS", Path(__file__).parent.name)
