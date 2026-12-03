"""Test real open/close behaviour and service deep links without client JS."""
import functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright, expect
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(pathlib.Path("website/dist").resolve())))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width in (320, 390, 1440):
            page = browser.new_page(viewport={"width":width,"height":800}, java_script_enabled=False, reduced_motion="reduce")
            page.goto(base + "/faq/")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), width
            items = page.locator("#general-faq details")
            expect(items).to_have_count(8)
            items.first.locator("summary").press("Enter")
            expect(items.first.locator("p")).to_be_visible()
            items.first.locator("summary").press("Space")
            expect(items.first.locator("p")).to_be_hidden()
            links = page.locator(".faq-hub nav a")
            expect(links).to_have_count(10)
            destinations = links.evaluate_all("(links) => links.map(link => link.href)")
            for destination in destinations:
                page.goto(destination)
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), destination
                answers = page.locator("#service-faq details")
                expect(answers).to_have_count(3)
                expect(page.get_by_role("heading",name="What to check at handover")).to_be_visible()
                answers.first.locator("summary").click()
                expect(answers.first.locator("p")).to_be_visible()
            page.close()
        browser.close()
finally:
    server.shutdown()
print("FAQ hub and all 10 service FAQs work without JS at 320, 390 and 1440 px.")
