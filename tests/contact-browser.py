"""Static Astro Contact QA. All test data are synthetic and no external drafts are opened."""
import argparse
import functools
import http.server
import pathlib
import re
import threading
from urllib.parse import unquote, urlsplit, parse_qs
from playwright.sync_api import sync_playwright, expect

parser = argparse.ArgumentParser()
parser.add_argument("--dist", default="website/dist")
parser.add_argument("--out", default="artifacts/contact-browser")
parser.add_argument("--browser")
args = parser.parse_args()
out = pathlib.Path(args.out)
out.mkdir(parents=True, exist_ok=True)
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(pathlib.Path(args.dist).resolve()))
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(**({"executable_path": args.browser} if args.browser else {}))
        for width, method, value in [(320, "email", "qa@example.invalid"), (390, "whatsapp", "+234 800 000 0000"), (1440, "email", "qa@example.invalid")]:
            context = browser.new_context(viewport={"width":width,"height":900},reduced_motion="reduce",
                                          is_mobile=width<500,has_touch=width<500)
            errors, external_requests = [], []
            page = context.new_page()
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("request", lambda r: external_requests.append(r.url) if not r.url.startswith(base) else None)
            page.goto(base+"/services/smart-locks/")
            page.locator('main a[href="/contact/?service=smart-locks#contact-planner"]').first.click()
            expect(page.locator("contact-planner")).to_have_attribute("data-ready","true")
            expect(page.locator("#planner-service")).to_have_value("smart-locks")
            page.get_by_role("button", name="Continue").click()
            expect(page.locator("#planner-property")).to_have_attribute("aria-invalid","true")
            expect(page.locator("#planner-property")).to_be_focused()
            page.locator("#planner-property").select_option("Business")
            page.locator("#planner-location").fill("Ikeja, test only")
            page.locator("#planner-context").fill("Synthetic enquiry for a smart lock and visitor entry.")
            page.get_by_role("button", name="Continue").click()
            page.locator("#planner-name").fill("Teedee QA")
            page.locator("#planner-method").select_option(method)
            field = page.locator("#planner-email" if method=="email" else "#planner-phone")
            field.fill("bad")
            page.get_by_role("button", name="Review enquiry").click()
            expect(field).to_have_attribute("aria-invalid","true")
            field.fill(value)
            page.get_by_role("button", name="Review enquiry").click()
            expect(page.get_by_role("heading", name="Review before sending")).to_be_focused()
            expect(page.get_by_text("This is a draft. Nothing has been sent.")).to_be_visible()
            draft = page.locator("#planner-summary").input_value()
            assert all(text in draft for text in ["Smart", "Ikeja, test only", "Teedee QA", value])
            wa = page.get_by_role("link", name="Open WhatsApp draft").get_attribute("href")
            assert urlsplit(wa).hostname == "wa.me" and parse_qs(urlsplit(wa).query)["text"] == [draft]
            email = page.get_by_role("link", name="Open email draft").get_attribute("href")
            assert "mailto:info@teedeeedgeautomations.com" in email and "Teedee QA" in unquote(email)
            page.get_by_role("button", name="Copy draft").click()
            expect(page.locator("[data-copy-status]")).to_have_text(
                re.compile(r"Draft copied|draft is selected",re.I))
            page.locator("#contact-planner").screenshot(path=str(out/f"contact-review-{width}.png"),animations="disabled")
            page.get_by_role("button", name="Edit details").click()
            expect(field).to_have_value(value)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), width
            assert not errors and not external_requests, (errors, external_requests)
            context.close()
            print(f"PASS {width}px Contact steps, focus, prefill, validation, review, copy and no send",flush=True)
        page = browser.new_page(java_script_enabled=False, viewport={"width":320,"height":800})
        page.goto(base+"/contact/")
        expect(page.get_by_text("The guided form needs JavaScript.",exact=False)).to_be_visible()
        expect(page.locator('#contact-planner a[href^="tel:"]')).to_be_visible()
        expect(page.locator('#contact-planner a[href^="https://wa.me/"]')).to_be_visible()
        expect(page.locator('#contact-planner a[href^="mailto:"]')).to_be_visible()
        expect(page.locator("#contact-planner form")).to_be_hidden()
        print("PASS contact direct links without JavaScript",flush=True)
        browser.close()
finally:
    server.shutdown()
