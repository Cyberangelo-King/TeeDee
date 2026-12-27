import argparse, http.server, threading, functools, json, os, pathlib, tempfile
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser(description='Browser checks for TeeDee public brand motion')
parser.add_argument('--site',type=pathlib.Path,default=pathlib.Path('site-release'))
parser.add_argument('--baseline',type=pathlib.Path,help='Optional previously released static directory for slow-network comparison')
parser.add_argument('--screenshots',type=pathlib.Path,default=pathlib.Path(tempfile.mkdtemp(prefix='td-motion-qa-')))
parser.add_argument('--skip-slow',action='store_true')
args=parser.parse_args()
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
def serve(root):
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
    threading.Thread(target=srv.serve_forever,daemon=True).start()
    return 'http://127.0.0.1:'+str(srv.server_port)+'/'
candidate=serve(args.site)
baseline=serve(args.baseline) if args.baseline else None
shots=args.screenshots;shots.mkdir(parents=True,exist_ok=True)
results=[]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('TD_CHROMIUM'),args=['--no-sandbox','--disable-dev-shm-usage'])
    for w,h in [(320,568),(375,812),(768,1024),(1024,768),(1440,900),(1920,1080)]:
        c=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if w<=760 else 1)
        page=c.new_page(); errors=[]; page.on('pageerror',lambda err:errors.append(str(err)))
        page.goto(candidate,wait_until='domcontentloaded')
        control=page.locator('.td-brand-control')
        control.wait_for(state='visible')
        hero=page.locator('.hero-copy .button').first
        assert hero.is_visible(),w
        if control.inner_text()!='Skip intro': control.click()
        page.wait_for_timeout(1100)
        assert page.locator('.td-brand-art').is_visible(),w
        bounds=page.locator('.td-brand-art').bounding_box()
        ctab=hero.bounding_box()
        assert bounds['x']>=0 and bounds['x']+bounds['width']<=w+1,(w,bounds)
        # CSS layers must not interfere with the real CTA.
        hit=page.evaluate("""(p) => {const e=document.elementFromPoint(p.x,p.y);return !!e?.closest('.hero-copy .button')}""",{'x':ctab['x']+ctab['width']/2,'y':ctab['y']+ctab['height']/2})
        assert hit,(w,ctab,bounds)
        if w in [375,1440]:
            page.screenshot(path=str(shots/f'construction-{w}.png'))
            page.wait_for_timeout(1000)
            page.screenshot(path=str(shots/f'resolve-{w}.png'))
        if control.inner_text()=='Skip intro': control.click()
        assert page.locator('.td-brand-art').is_hidden(),w
        control.focus(); page.keyboard.press('Enter'); assert control.inner_text()=='Skip intro',w
        page.keyboard.press('Escape'); assert control.inner_text()=='Play logo intro',w
        page.reload(wait_until='domcontentloaded'); control.wait_for(state='visible')
        assert control.inner_text()=='Play logo intro','autoplay once'
        # Pointer test on desktop with actual mouse movement.
        if w>=1024:
            page.mouse.move(w*.72,h*.45)
            page.wait_for_timeout(60)
            assert page.locator('.hero').get_attribute('data-td-glint') is not None,w
        assert not errors,(w,errors)
        results.append({'width':w,'height':h,'ctaHit':hit,'control':'skip/replay/keyboard/session passed','logoWidth':round(bounds['width']),'dpr':page.evaluate('window.devicePixelRatio')})
        c.close()
    # Reduced motion dynamically disables the effect. No JS still shows usable page.
    c=browser.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce')
    page=c.new_page();page.goto(candidate,wait_until='load')
    assert page.locator('.hero-copy .button').is_visible() and page.locator('.td-brand-control').count()==0
    page.emulate_media(reduced_motion='no-preference');page.locator('.td-brand-control').wait_for()
    page.locator('.td-brand-control').click() if page.locator('.td-brand-control').inner_text()=='Play logo intro' else None
    page.emulate_media(reduced_motion='reduce');assert page.locator('.td-brand-art').is_hidden() and page.locator('.td-brand-control').is_hidden()
    results.append({'reducedMotion':'initial static, runtime toggle stops/hides effect'});c.close()
    c=browser.new_context(viewport={'width':375,'height':812},java_script_enabled=False);page=c.new_page();page.goto(candidate,wait_until='load')
    assert page.locator('.hero-copy .button').is_visible() and page.locator('.td-brand-control').count()==0
    assert page.locator('.hero-copy a[href="#assessment"]').first.is_visible()
    results.append({'noJS':'visible CTA, no intro, existing assessment heading'});c.close()
    # Late/failed script: hero remains readable; no delayed automatic opening.
    c=browser.new_context(viewport={'width':375,'height':812});page=c.new_page()
    page.route('**/brand-motion.js',lambda route: route.abort())
    page.goto(candidate,wait_until='load')
    assert page.locator('.hero-copy .button').is_visible() and page.locator('.td-brand-control').count()==0
    results.append({'blockedModule':'hero available; no intro'});c.close()
    # 3G throttling 400 kb/s down, 100 kb/s up, 400 ms latency. Actual
    # local-browser timings (not field Core Web Vitals).
    for url,name in ([] if args.skip_slow else ([(baseline,'baseline')] if baseline else [])+[(candidate,'candidate')]):
        c=browser.new_context(viewport={'width':375,'height':812},device_scale_factor=2,is_mobile=True,has_touch=True)
        page=c.new_page();session=c.new_cdp_session(page)
        session.send('Network.enable')
        session.send('Network.emulateNetworkConditions',{'offline':False,'latency':400,'downloadThroughput':50000,'uploadThroughput':12500,'connectionType':'cellular3g'})
        page.goto(url,wait_until='domcontentloaded',timeout=90000)
        timings=page.evaluate("""() => ({dcl: Math.round(performance.now()),transfer: Math.round(performance.getEntriesByType('resource').reduce((a,x)=>a+(x.transferSize||0),0)),h1:!!document.querySelector('.hero h1')?.textContent.trim()})""")
        assert page.locator('.hero-copy .button').is_visible()
        if name=='candidate':
            control=page.locator('.td-brand-control');control.wait_for(state='visible',timeout=60000)
            assert control.inner_text()=='Play logo intro'
            control.click();assert control.inner_text()=='Skip intro'
            page.wait_for_timeout(700); assert page.locator('.td-brand-art').is_visible()
            page.wait_for_timeout(2600); assert page.locator('.td-brand-art').is_hidden()
            timings['slowReplay']='lite intro manual replay completed'
        results.append({'network':name,'slow3G':timings});c.close()
    browser.close()
print(json.dumps(results,indent=2))
