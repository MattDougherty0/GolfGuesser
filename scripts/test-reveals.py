"""Run against a local build with Python Playwright and Chromium installed."""
import os
from playwright.sync_api import expect, sync_playwright

base = os.getenv("GOLF_URL", "http://127.0.0.1:3000")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_BIN"))
    for width in (1366, 390, 320):
        page = browser.new_page(viewport={"width": width, "height": 840}, has_touch=True)
        errors, blocked = [], []
        page.on("pageerror", lambda e: errors.append(str(e)))

        def fail_tiles(route):
            blocked.append(route.request.url)
            route.abort()

        page.route("**/*.basemaps.cartocdn.com/**", fail_tiles)
        page.route("**/server.arcgisonline.com/**", fail_tiles)
        page.set_default_timeout(8000)

        def visit(path):
            page.goto(base + path, wait_until="domcontentloaded")

        def check_width():
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            for box in page.locator(".leaflet-container, input, button:visible, summary").all():
                rect = box.bounding_box()
                if rect:
                    assert rect["x"] >= -1 and rect["x"] + rect["width"] <= width + 1, rect

        visit("/statmuse/reveals")
        expect(page.locator(".course-marker")).to_have_count(2)
        page.locator("summary").first.click()
        expect(page.locator("details[open]")).to_contain_text("12 strokes")
        for i, count in enumerate([3, 3, 1, 2, 2]):
            page.locator(".gg-venues button").nth(i).click()
            expect(page.locator("summary")).to_have_count(count)
            for question in page.locator("summary").all():
                question.click()
                expect(page.locator("details[open] small")).to_be_visible()
            check_width()
        assert not blocked
        assert page.evaluate("localStorage.length") == 0
        visit("/statmuse")
        page.get_by_role("button", name="Play today").click()
        expect(page.locator(".atlas-city").first).to_be_visible()
        expect(page.locator(".leaflet-image-layer")).to_have_js_property("complete", True)
        assert page.locator(".leaflet-image-layer").evaluate("e => e.naturalWidth > 0")
        check_width()
        page.locator(".leaflet-container").tap(position={"x": 135, "y": 115})
        page.get_by_role("button", name="Expand map").click()
        page.locator(".leaflet-control-zoom-in").click()
        page.get_by_role("button", name="Done").click()
        expect(page.locator(".course-marker")).to_have_count(1)
        expect(page.get_by_role("button", name="Lock in guess")).to_be_enabled()
        assert not blocked
        visit("/play")
        expect(page.get_by_text("U.S. Census Bureau", exact=False).first).to_be_visible()
        assert any("cartocdn" in url for url in blocked)
        check_width()
        field = page.locator(".leaflet-container")
        field.press("Enter")
        expect(page.locator(".course-marker")).to_have_count(1)
        before = page.locator(".course-marker").bounding_box()
        field.tap(position={"x": 70, "y": 115})
        expect(page.locator(".course-marker")).to_have_count(1)
        assert page.locator(".course-marker").bounding_box()["x"] != before["x"]
        page.get_by_role("button", name="Submit Guess").click()
        expect(page.locator(".course-marker")).to_have_count(2)
        expect(page.get_by_text("U.S. Census Bureau", exact=False).first).to_be_visible()
        assert any("arcgisonline" in url for url in blocked)
        check_width()
        assert not errors, errors
        print("Passed", width, "gallery, tile failures, pin input, reveal and layout")
        page.close()
    browser.close()
