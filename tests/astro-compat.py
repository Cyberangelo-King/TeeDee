import functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright, expect
assert not pathlib.Path("website/dist/qa-compat").exists(), "internal QA route escaped into public build"
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(pathlib.Path("website/dist-compat").resolve())))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
        page=browser.new_page()
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(f"http://127.0.0.1:{server.server_port}/qa-compat/")
        expect(page.locator("#status")).to_have_text("PASS",timeout=15000)
        assert not errors,errors
        browser.close()
        print("PASS isolated Three.js / GSAP / ScrollTrigger / Lenis compatibility probe")
finally:
    server.shutdown()
