"""Compare the generated candidate with the current static feature site."""
import functools, http.server, pathlib, threading, json
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright
out=pathlib.Path("artifacts/astro-parity")
out.mkdir(parents=True,exist_ok=True)
servers=[]
def serve(root):
    s=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(pathlib.Path(root).resolve())))
    threading.Thread(target=s.serve_forever,daemon=True).start()
    servers.append(s)
    return f"http://127.0.0.1:{s.server_port}"
old,new=serve("site"),serve("website/dist")
paths=sorted(str(p.relative_to("site")) for p in pathlib.Path("site").rglob("*.html"))
assert paths==sorted(str(p.relative_to("website/dist")) for p in pathlib.Path("website/dist").rglob("*.html")), "route inventory mismatch"
results=[]
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        for route in paths:
            values=[]
            for base in [old,new]:
                page=browser.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
                url="/" if route=="index.html" else "/"+route.replace("index.html","")
                page.goto(base+url)
                values.append(page.evaluate("""() => ({title:document.title,robots:document.querySelector('meta[name=robots]')?.content,canonical:document.querySelector('link[rel=canonical]')?.getAttribute('href')??null,main:document.querySelector('main')?.innerText.replace(/\\s+/g,' ').trim(),links:[...document.querySelectorAll('a')].map(a=>a.getAttribute('href')),graph:[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>JSON.parse(s.textContent))})"""))
                page.close()
            assert values[0]==values[1], f"semantic parity failure {route}: {values[0]} != {values[1]}"
            print("PASS route",route,flush=True)
        for width in (320,375,390,768,1024,1440):
            for selector,label in [(".hero","hero"),("#scene-shell","poster"),("footer","footer")]:
                imgs=[]
                for base,name in [(old,"static"),(new,"astro")]:
                    page=browser.new_page(viewport={"width":width,"height":900 if width>760 else 800},reduced_motion="reduce",device_scale_factor=1)
                    page.goto(base)
                    page.evaluate("document.fonts.ready")
                    node=page.locator(selector)
                    node.scroll_into_view_if_needed()
                    page.wait_for_timeout(180)
                    p=out/f"{width}-{label}-{name}.png"
                    node.screenshot(path=str(p),animations="disabled")
                    imgs.append(Image.open(p).convert("RGB"))
                    page.close()
                assert imgs[0].size==imgs[1].size, f"dimension mismatch {width} {label}: {[i.size for i in imgs]}"
                diff=ImageChops.difference(*imgs)
                ratio=sum(1 for rgb in diff.getdata() if max(rgb)>12)/(diff.width*diff.height)
                results.append({"width":width,"section":label,"changed_pixel_fraction":ratio})
                diff.save(out/f"{width}-{label}-diff.png")
                assert ratio<=0.015,f"visual drift {width} {label}: {ratio:.4%}"
                print("PASS visual",width,label,round(ratio,6),flush=True)
        browser.close()
finally:
    for s in servers:s.shutdown()
    (out/"comparison.json").write_text(json.dumps(results,indent=2))
print(f"{len(paths)} route and {len(results)} visual parity checks passed",flush=True)
