"""Chromium regression and screenshot capture against the actual static output.
Usage: python tests/homepage_browser.py --baseline /path/to/old/site --site site
No external enquiries or production requests are made.
"""
import argparse
import functools
import http.server
import json
import pathlib
import re
import threading
from playwright.sync_api import sync_playwright, expect

parser = argparse.ArgumentParser()
parser.add_argument("--site", default="site")
parser.add_argument("--baseline")
parser.add_argument("--out", default="artifacts/homepage-browser")
args = parser.parse_args()
out = pathlib.Path(args.out)
out.mkdir(parents=True, exist_ok=True)

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def serve(path):
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(pathlib.Path(path).resolve())))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{server.server_port}"

init = """
window.__qa = { lcp: 0, cls: 0, draws: 0 };
for (const [type, callback] of [
  ['largest-contentful-paint', entries => { for (const e of entries) window.__qa.lcp = e.startTime; }],
  ['layout-shift', entries => { for (const e of entries) if (!e.hadRecentInput) window.__qa.cls += e.value; }]
]) { try { new PerformanceObserver(l => callback(l.getEntries())).observe({type, buffered:true}); } catch {} }
for (const ctor of [window.WebGLRenderingContext,window.WebGL2RenderingContext]) {
  for (const method of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
    const original = ctor?.prototype[method];
    if (original) ctor.prototype[method] = function(...args) { window.__qa.draws++; return original.apply(this,args); };
  }
}
"""
scene_chunk = re.compile(r"/(?:scene|property-scene-three(?:[.-][^/?]+)?)\.js(?:\?|$)")
widths = [320, 375, 390, 768, 1024, 1440]
results = []
checks = 0

def checked(name):
    global checks
    checks += 1
    print(f"PASS {name}", flush=True)

def page_for(browser, width, reduced="reduce", js=True):
    return browser.new_page(viewport={"width": width, "height": 900 if width > 760 else 800},
                            device_scale_factor=1, reduced_motion=reduced, java_script_enabled=js)

def verify(browser, base, label, enhanced):
    label_dir = out / label
    label_dir.mkdir(exist_ok=True)
    expected = "Surveillance" if enhanced else "CCTV"
    for width in widths:
        page = page_for(browser, width)
        page.add_init_script(init)
        errors, requests = [], []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: requests.append(r.url))
        page.goto(base, wait_until="load")
        page.wait_for_function("document.documentElement.dataset.ready === '1'")
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(250)
        expect(page.locator('.hero-systems [data-system="security"]')).to_have_text(expected)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), f"horizontal overflow at {width}"
        assert not any(scene_chunk.search(url) for url in requests), "3D loaded before explicit interaction"
        page.screenshot(path=str(label_dir / f"{width}-hero.png"), animations="disabled")
        page.locator("#scene-shell").scroll_into_view_if_needed()
        page.screenshot(path=str(label_dir / f"{width}-poster.png"), animations="disabled")
        page.locator("footer").scroll_into_view_if_needed()
        page.screenshot(path=str(label_dir / f"{width}-footer.png"), animations="disabled")
        assert not errors, errors
        checked(f"{label}: {width}px layout, labels, deferred 3D")
        if width in (390,1440):
            results.append({"build": label, "width": width, **page.evaluate("""() => ({
              lcp_ms:window.__qa.lcp, cls:window.__qa.cls,
              nav_load_ms:performance.getEntriesByType('navigation')[0].loadEventEnd,
              js_transfer_bytes:performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.js')).reduce((s,r)=>s+r.transferSize,0)
            })""")})
        page.close()

    page = page_for(browser, 1440, reduced="no-preference")
    page.add_init_script(init)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(base)
    page.wait_for_function("document.documentElement.dataset.ready === '1'")
    page.locator('[data-tab="access"]').click()
    expect(page.locator("#scene-context")).to_have_text("Home / Access")
    page.locator('[data-tab="access"]').press("ArrowRight")
    expect(page.locator("#scene-context")).to_have_text("Home / Power")
    page.locator('[data-tab="power"]').press("Home")
    expect(page.locator("#scene-context")).to_have_text(f"Home / {expected}")
    page.locator('[data-property="Business"]').click()
    expect(page.locator("#property-type")).to_have_value("Business")
    expect(page.locator("#scene-context")).to_have_text(f"Business / {expected}")
    checked(f"{label}: keyboard tabs and property synchronization")

    page.locator("#scene-start").click()
    expect(page.locator("#property-scene")).to_have_attribute("data-rendered", "true", timeout=15000)
    expect(page.locator("#scene-tools")).to_be_visible()
    if page.locator("#property-scene").get_attribute("data-td-engine") == "three":
        expect(page.locator("#property-scene")).to_have_attribute("data-renderer", "three")
    assert page.evaluate("window.__qa.draws") > 0, "renderer did not submit WebGL draws"
    for system in ("security", "access", "power"):
        page.locator(f'[data-tab="{system}"]').click()
        page.wait_for_timeout(1200)
        page.locator("#scene-shell").scroll_into_view_if_needed()
        page.locator("#scene-shell").screenshot(path=str(label_dir / f"business-{system}.png"), animations="disabled")
    page.locator('[data-property="Home"]').click()
    page.locator('[data-tab="security"]').click()
    page.locator("#scene-shell").scroll_into_view_if_needed()
    for direction in range(4):
        if direction:
            for _ in range(5):
                page.locator("#rotate-right").click()
            page.wait_for_timeout(650)
        page.locator("#scene-shell").screenshot(path=str(label_dir / f"home-orbit-{direction}.png"), animations="disabled")
    page.locator("#reset-scene").click()
    page.locator("#animate-scene").click()
    expect(page.locator("#animate-scene")).to_have_attribute("aria-pressed","true")
    page.locator("#rotate-left").click()
    if enhanced:
        expect(page.locator("#animate-scene")).to_have_attribute("aria-pressed","false")
        page.locator("#animate-scene").click()
        page.locator("footer").scroll_into_view_if_needed()
        page.wait_for_timeout(500)
        draws = page.evaluate("window.__qa.draws")
        page.wait_for_timeout(450)
        assert page.evaluate("window.__qa.draws") == draws, "offscreen WebGL continued rendering"
        page.locator("#scene-shell").scroll_into_view_if_needed()
        page.emulate_media(reduced_motion="reduce")
        expect(page.locator("#animate-scene")).to_be_disabled()
        expect(page.locator("#animate-scene")).to_have_attribute("aria-pressed","false")
        checked("feature: manual override, offscreen suspension, runtime reduced motion")
    page.locator("#static-scene").click()
    expect(page.locator(".scene-poster")).to_be_visible()
    expect(page.locator("#property-scene")).to_be_hidden()
    page.locator("#scene-start").click()
    expect(page.locator("#property-scene")).to_have_attribute("data-rendered","true", timeout=15000)
    page.locator("#static-scene").click()
    checked(f"{label}: WebGL initialization, three systems, orbit, disposal and reopen")
    if page.locator("#property-scene").get_attribute("data-td-engine") == "three":
        page.locator("#tab-security").click()
        page.locator("#scene-start").click()
        deck = page.locator("[data-hotspot-deck]")
        expect(deck).to_be_visible()
        expect(deck.locator("[data-device]")).to_have_count(7)
        rear = deck.get_by_role("button", name="Rear camera", exact=True)
        rear.focus()
        rear.press("Enter")
        expect(rear).to_have_attribute("aria-pressed", "true")
        expect(page.locator("#property-scene")).to_have_attribute("data-active-device", "rear-camera")
        deck.get_by_role("button", name="Show coverage cue").click()
        expect(deck.get_by_role("button", name="Hide coverage cue")).to_be_visible()
        page.locator("#tab-access").click()
        canvas = page.locator("#property-scene")
        deck.get_by_role("button", name="Front smart lock", exact=True).click()
        deck.get_by_role("button", name="Lock front door", exact=True).click()
        expect(canvas).to_have_attribute("data-front-lock", "locked")
        expect(canvas).to_have_attribute("data-gate-state", "open")
        deck.get_by_role("button", name="Service-door smart lock", exact=True).click()
        deck.get_by_role("button", name="Unlock service door", exact=True).click()
        expect(canvas).to_have_attribute("data-front-lock", "locked")
        expect(canvas).to_have_attribute("data-service-lock", "unlocked")
        deck.get_by_role("button", name="Sliding gate", exact=True).click()
        deck.get_by_role("button", name="Close gate", exact=True).click()
        expect(canvas).to_have_attribute("data-gate-state", "closed")
        page.locator("#tab-power").click()
        deck.get_by_role("button", name="Pathway lighting", exact=True).click()
        deck.get_by_role("button", name="Turn lights on", exact=True).click()
        expect(deck.get_by_role("button", name="Turn lights off", exact=True)).to_be_visible()
        page.locator("#static-scene").click()
        expect(deck).to_be_hidden()
        checked(f"{label}: peripheral cameras, keyboard activation and independent access/power controls")

    page.locator('[data-filter="power"]').click()
    assert page.locator(".service-row:not([hidden])").count() > 0
    assert page.locator('.service-row:not([hidden]):not([data-category="power"])').count() == 0
    page.locator('[data-filter="all"]').click()
    assert page.locator(".service-row:not([hidden])").count() == 10
    faq = page.locator(".faq-list details").first
    faq.locator("summary").click()
    expect(faq).to_have_attribute("open", "")
    checked(f"{label}: filters and native FAQ")

    form = page.locator("#assessment-form")
    form.locator('button[type="submit"]').click()
    expect(page.locator("#full-name")).to_have_attribute("aria-invalid","true")
    page.locator("#full-name").fill("QA Test")
    page.locator("#contact-detail").fill("qa@example.invalid")
    page.locator("#property-location").fill("Test location")
    page.locator("#project-details").fill("Conceptual regression test only.")
    page.locator("#service-choice").select_option("cctv-systems")
    form.locator('button[type="submit"]').click()
    expect(page.locator("#enquiry-dialog")).to_be_visible()
    expect(page.locator("#enquiry-preview")).to_contain_text("QA Test")
    assert "wa.me/2348068999442?text=" in page.locator("#send-whatsapp").get_attribute("href")
    page.keyboard.press("Escape")
    expect(page.locator("#enquiry-dialog")).to_be_hidden()
    assert not errors, errors
    checked(f"{label}: local enquiry validation, preview and draft (not sent)")
    page.close()

    page = page_for(browser, 390)
    page.goto(base)
    page.locator("#menu-open").click()
    expect(page.locator("#mobile-menu")).to_be_visible()
    page.keyboard.press("Escape")
    expect(page.locator("#mobile-menu")).to_be_hidden()
    expect(page.locator("#menu-open")).to_be_focused()
    page.close()
    checked(f"{label}: mobile menu and focus restoration")

    if enhanced:
        for width, motion in [(390, "reduce"), (412, "no-preference")]:
            page = browser.new_page(viewport={"width": width, "height": 844},
                                    is_mobile=True, has_touch=True, reduced_motion=motion)
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(base)
            page.wait_for_function("document.documentElement.dataset.ready === '1'")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
            page.locator('[data-property="Business"]').tap()
            page.locator('#tab-power').tap()
            expect(page.locator("#scene-context")).to_have_text("Business / Power")
            page.locator("#scene-start").tap()
            expect(page.locator("#property-scene")).to_have_attribute("data-rendered", "true", timeout=15000)
            if page.locator("#property-scene").get_attribute("data-td-engine") == "three":
                expect(page.locator("#property-scene")).to_have_attribute("data-renderer", "three")
                deck = page.locator("[data-hotspot-deck]")
                expect(deck).to_be_visible()
                expect(deck.locator("[data-device]")).to_have_count(3)
                deck.get_by_role("button", name="Pathway lighting", exact=True).tap()
                deck.get_by_role("button", name="Turn lights on", exact=True).tap()
                expect(deck.get_by_role("button", name="Turn lights off", exact=True)).to_be_visible()
                expect(page.locator("#property-scene")).to_have_attribute("data-active-device", "path-lighting")
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")

            if motion == "reduce":
                expect(page.locator("#animate-scene")).to_be_disabled()
            page.locator("#rotate-left").tap()
            page.locator("#static-scene").tap()
            expect(page.locator(".scene-poster")).to_be_visible()
            page.get_by_role("link", name="Plan a power enquiry").tap()
            expect(page.locator("#property-type")).to_have_value("Business")
            expect(page.locator("#service-choice")).to_have_value("solar-and-inverter")
            submit = page.get_by_role("button", name="Prepare enquiry")
            submit.tap()
            expect(page.locator("#full-name")).to_have_attribute("aria-invalid", "true")
            for field, value in {
                "full-name": "Preview QA", "contact-detail": "qa@example.invalid",
                "property-location": "Test location", "project-details": "Regression test only.",
            }.items():
                page.locator("#" + field).fill(value)
            submit.tap()
            expect(page.locator("#enquiry-dialog")).to_be_visible()
            expect(page.locator("#enquiry-preview")).to_contain_text("Solar & inverter systems")
            assert "wa.me/2348068999442?text=" in page.locator("#send-whatsapp").get_attribute("href")
            page.get_by_role("button", name="Close enquiry").tap()
            expect(page.locator("#enquiry-dialog")).to_be_hidden()
            assert not errors, errors
            page.close()
            checked(f"{label}: {width}px touch explorer, {motion} motion, enquiry handoff (not sent)")

    page = page_for(browser, 390)
    page.route(scene_chunk, lambda route: route.abort())
    page.goto(base)
    page.locator("#scene-start").click()
    expect(page.locator("#scene-status")).to_contain_text("could not load")
    expect(page.locator(".scene-poster")).to_be_visible()
    expect(page.locator("#scene-start")).to_be_enabled()
    page.close()
    checked(f"{label}: failed 3D import restores fallback")
    if enhanced:
        page = page_for(browser, 390)
        page.add_init_script("""
          const getContext = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function(type, ...args) {
            return /^webgl/.test(type) ? null : getContext.call(this, type, ...args);
          };
        """)
        page.goto(base)
        page.wait_for_function("document.documentElement.dataset.ready === '1'")
        page.locator("#scene-start").click()
        expect(page.locator("#scene-status")).to_contain_text("could not load")
        expect(page.locator(".scene-poster")).to_be_visible()
        expect(page.locator("#property-scene")).to_be_hidden()
        page.locator("#tab-access").click()
        expect(page.locator("#panel-access")).to_be_visible()
        page.get_by_role("link", name="Plan an access enquiry").click()
        expect(page.locator("#service-choice")).to_have_value("access-control-biometrics")
        page.close()
        checked(f"{label}: no WebGL keeps the explorer and enquiry usable")
    if enhanced:
        page = page_for(browser, 1440, reduced="no-preference")
        page.goto(base)
        walk = page.locator("[data-teedee-walkthrough]")
        if walk.count():
            expect(walk).to_have_attribute("data-motion-state", "ready", timeout=12000)
            if page.locator("[data-motion-hero]").count():
                image = page.locator(".hero-image img")
                page.wait_for_function("document.querySelector('.hero-image img').style.transform !== ''")
                start = image.evaluate("(el) => getComputedStyle(el).transform")
                page.evaluate("window.scrollTo({top: 420, behavior: 'instant'})")
                page.wait_for_function("""start =>
                  getComputedStyle(document.querySelector('.hero-image img')).transform !== start
                """, arg=start, timeout=5000)
                expect(page.locator("#hero-title")).to_be_visible()
            if page.evaluate("matchMedia('(any-pointer: fine)').matches"):
                expect(walk).to_have_attribute("data-wheel-smoothing", "lenis")
            walk.get_by_role("link", name="Explore access").click()
            expect(page.locator("#tab-access")).to_have_attribute("aria-selected", "true")
            assert page.evaluate("location.hash") == "#explore"
            expect(page.locator("#property-scene")).to_be_hidden()
            page.emulate_media(reduced_motion="reduce")
            expect(walk).not_to_have_attribute("data-motion-state", "ready")
            assert not page.evaluate("document.documentElement.classList.contains('lenis')")
            if page.locator("[data-motion-hero]").count():
                assert page.locator(".hero-image img").evaluate("(el) => !el.style.transform")
            page.goto(base + "/?service=smart-locks#assessment")
            expect(page.locator("#service-choice")).to_have_value("smart-locks")
            checked(f"{label}: Lenis, native chapter links, reduced motion and service enquiry prefill")
        page.close()
    page = page_for(browser, 390, js=False)
    page.goto(base)
    expect(page.locator(".hero-copy h1")).to_be_visible()
    expect(page.locator("#panel-power")).to_be_visible()
    expect(page.locator("#assessment-form button[type=submit]")).to_be_disabled()
    page.close()
    checked(f"{label}: no-JS progressive enhancement")

servers = []
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
        if args.baseline:
            server, base = serve(args.baseline)
            servers.append(server)
            verify(browser, base, "baseline", False)
        server, base = serve(args.site)
        servers.append(server)
        verify(browser, base, "feature", True)
        browser.close()
finally:
    for server in servers:
        server.shutdown()
    (out / "metrics.json").write_text(json.dumps(results, indent=2))
    print("LAB METRICS (local server, software renderer; not field CWV):", json.dumps(results), flush=True)
print(f"{checks} browser scenario groups passed", flush=True)
