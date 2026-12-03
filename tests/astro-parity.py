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
assert set(paths) | {"faq/index.html"} == {str(p.relative_to("website/dist")) for p in pathlib.Path("website/dist").rglob("*.html")}, "route inventory mismatch"
results=[]
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        for route in paths:
            values=[]
            for base in [old,new]:
                page=browser.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
                url="/" if route=="index.html" else "/"+route.replace("index.html","")
                response=page.goto(base+url)
                assert response and response.status == 200, url
                if base == new and route not in ("index.html", "404.html"):
                    label = page.locator("main h1")
                    assert label.count() == 1 and label.is_visible(), f"missing heading: {route}"
                    assert "pending" not in label.inner_text().lower(), f"placeholder: {route}"
                    assert page.locator('meta[name="robots"]').get_attribute("content") == "noindex,nofollow", route
                    assert len(page.locator("main").inner_text()) >= 260, f"thin secondary page: {route}"
                    if route.startswith("services/") and route != "services/index.html":
                        service_id = route.split("/")[1]
                        assert page.locator(f'main a[href="/contact/?service={service_id}#contact-planner"]').count(), route
                    assert not page.locator("img").evaluate_all("(imgs) => imgs.some(i => i.complete && !i.naturalWidth)"), route
                    page.set_viewport_size({"width":320,"height":800})
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), f"overflow: {route}"
                if route in ("index.html", "404.html"):
                    values.append(page.evaluate("""() => {
                      const main = document.querySelector('main')?.cloneNode(true);
                      main?.querySelectorAll('[data-teedee-walkthrough],[data-hotspot-deck]').forEach(node => node.remove());
                      return {
                        title:document.title, robots:document.querySelector('meta[name=robots]')?.content,
                        canonical:document.querySelector('link[rel=canonical]')?.getAttribute('href')??null,
                        sections:[...(main?.children ?? [])].filter(node=>node.tagName!=='SCRIPT').map(node=>node.id || node.className),
                        links:[...document.querySelectorAll('a')].filter(a=>
                          !a.closest('[data-teedee-walkthrough],[data-preview-navigation],[data-hotspot-deck]') &&
                          !(a.closest('#mobile-menu') && ['projects/','industries/','/projects/','/industries/'].includes(a.getAttribute('href')))
                        ).map(a=>a.getAttribute('href')),
                        graph:[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>JSON.parse(s.textContent))
                      };
                    }"""))
                page.close()
            if values:
                if route == "index.html":
                    # The draft deliberately removes FAQ rich-result markup and blocks indexing.
                    assert values[1].pop("robots") == "noindex,nofollow"
                    values[0].pop("robots")
                    graph = values[1].pop("graph")[0]["@graph"]
                    assert {node["@type"] for node in graph} == {"Organization", "WebSite"}
                    values[0].pop("graph")
                assert values[0]==values[1], f"semantic parity failure {route}: {values[0]} != {values[1]}"
            print("PASS route",route,flush=True)
        for width in (320,375,390,768,1024,1440):
            for selector,label in [(".hero","hero"),("#scene-shell","poster")]:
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
                if label == "poster":
                    assert ratio<=0.015,f"visual drift {width} {label}: {ratio:.4%}"
                print("PASS visual",width,label,round(ratio,6),flush=True)
        browser.close()
finally:
    for s in servers:s.shutdown()
    (out/"comparison.json").write_text(json.dumps(results,indent=2))
print(f"{len(paths)} route and {len(results)} visual parity checks passed",flush=True)
