import http.server, threading, functools, json, pathlib, os
from urllib.parse import urlsplit,parse_qs
from playwright.sync_api import sync_playwright
from xml.etree import ElementTree as ET
root=pathlib.Path.cwd()/'site-release'
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(root)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
site='http://127.0.0.1:'+str(srv.server_port)
routes=['/']+[str(p.parent.relative_to(root))+'/' for p in sorted(root.glob('**/index.html')) if p.parent!=root]+['/404.html']
routes=['/'+p.lstrip('/') for p in routes]
browser_path=os.environ.get('TD_CHROMIUM')
axe_path=os.environ['TD_AXE']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=browser_path,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader'])
 results=[]; issues=[]
 for w,h in [(320,568),(768,1024),(1440,900)]:
  c=b.new_context(viewport={'width':w,'height':h},reduced_motion='no-preference')
  page=c.new_page(); page.route('**/*',lambda route: route.continue_() if route.request.url.startswith(site) or route.request.url.startswith(('blob:','data:')) else route.abort())
  errors=[];loads=[];console=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('response',lambda r:loads.append((r.status,r.url)) if r.status>=400 else None);page.on('console',lambda m:console.append(m.text) if m.type=='error' else None)
  for route in routes:
   errors.clear();loads.clear();console.clear()
   response=page.goto(site+route,wait_until='load',timeout=15000)
   if page.locator('#td-brand-entrance .td-entrance-skip').count():page.locator('#td-brand-entrance .td-entrance-skip').click()
   page.wait_for_timeout(120)
   row=page.evaluate("""() => ({title:document.title,h1:document.querySelector('h1')?.textContent.trim(), scroll:document.documentElement.scrollWidth, viewport:innerWidth, x:document.querySelectorAll('a[href="#"]').length})""")
   if response.status!=200 or errors or loads or console or row['scroll']>w+1 or not row['h1']:issues.append({'route':route,'width':w,'status':response.status,'errors':errors[:],'badResponses':loads[:],'consoleErrors':console[:],'scroll':row['scroll'],'h1':row['h1']})
   if route!='/404.html' and w in [320,1440]:
    page.add_script_tag(path=axe_path); a=page.evaluate("""async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})""")
    vio=[{'id':v['id'],'impact':v['impact'],'count':len(v['nodes']),'targets':[n['target'] for n in v['nodes'][:8]],'summary':v['nodes'][0].get('failureSummary','')[:220]} for v in a['violations']]
    if vio:issues.append({'route':route,'width':w,'axe':vio})
   results.append((route,w,response.status))
  c.close()
 print('ROUTES',len(results),'checks across',len(routes),'paths',flush=True);print('ISSUES',json.dumps(issues,indent=2),flush=True);assert not issues
 c=b.new_context(viewport={'width':375,'height':812},accept_downloads=True,has_touch=True,is_mobile=True,device_scale_factor=2)
 page=c.new_page();outgoing=[];page.route('**/*',lambda route:(outgoing.append(route.request.url),route.abort()) if not route.request.url.startswith(site) and not route.request.url.startswith(('blob:','data:')) else route.continue_())
 page.goto(site+'/',wait_until='load');page.keyboard.press('Escape');page.locator('html[data-ready="1"]').wait_for()
 open_menu=page.locator('#menu-open');open_menu.click();assert page.locator('#mobile-menu').is_visible();page.keyboard.press('Escape');assert page.locator('#mobile-menu').is_hidden();assert open_menu.evaluate('(e)=>document.activeElement===e')
 for t in ['Business','Industrial','Home']:
  page.locator('[data-property="'+t+'"]').click(); assert page.locator('#property-type').input_value()==t
 page.locator('[data-filter="power"]').click(); assert page.locator('.service-row:visible').count()==1
 page.locator('[data-filter="all"]').click();assert page.locator('.service-row:visible').count()==10
 page.locator('#tab-security').focus();page.keyboard.press('ArrowRight');assert page.locator('#panel-access').is_visible()
 page.locator('#tab-power').click();assert page.locator('#panel-power').is_visible()
 page.locator('.faq-list summary').first.click();assert page.locator('.faq-list details').first.get_attribute('open') is not None
 page.locator('#assessment-form button[type=submit]').click();assert 'Enter your name' in page.locator('#name-error').inner_text()
 page.locator('#full-name').fill('Fictional Tester');page.locator('#contact-detail').fill('not-valid');page.locator('#property-location').fill('Test city');page.locator('#project-details').fill('Fictional camera requirement for regression only')
 page.locator('#assessment-form button[type=submit]').click();assert 'valid email' in page.locator('#contact-error').inner_text()
 page.locator('#contact-detail').fill('qa@example.invalid');page.locator('#assessment-form button[type=submit]').click();assert page.locator('#enquiry-dialog').is_visible()
 draft=page.locator('#send-whatsapp').get_attribute('href');assert draft.startswith('https://wa.me/2348068999442?text=');assert 'Fictional Tester' in parse_qs(urlsplit(draft).query)['text'][0]
 with page.expect_download() as d:page.locator('#download-enquiry').click()
 assert d.value.suggested_filename=='Teedee-assessment-enquiry.txt'
 page.keyboard.press('Escape');assert page.locator('#enquiry-dialog').is_hidden()
 page.goto(site+'/contact/?service=cctv-systems',wait_until='load')
 assert page.locator('#planner-service').input_value()=='cctv-systems'
 print('Contact property options:',page.locator('#planner-property option').all_text_contents(),flush=True)
 page.locator('[data-panel="0"] button[type=submit]').click();assert page.locator('#planner-property-error').inner_text()
 page.locator('#planner-property').select_option(label='Industrial');page.locator('#planner-location').fill('Test city');page.locator('#planner-context').fill('Fictional client requirement for QA.')
 page.locator('[data-panel="0"] button[type=submit]').click();assert page.locator('[data-panel="1"]').is_visible()
 page.locator('[data-panel="1"] button[type=submit]').click();assert page.locator('#planner-name-error').inner_text()
 page.locator('#planner-name').fill('Fictional Client');page.locator('#planner-phone').fill('08000000000');page.locator('#planner-method').select_option('tel');page.locator('[data-panel="1"] button[type=submit]').click()
 assert page.locator('[data-panel="2"]').is_visible();assert 'Fictional Client' in page.locator('#planner-summary').input_value();assert 'Property: Industrial' in page.locator('#planner-summary').input_value();assert 'Reply via Phone' in page.locator('#planner-summary').input_value();assert parse_qs(urlsplit(page.locator('[data-draft-whatsapp]').get_attribute('href')).query)['text'][0].startswith('Hello Teedee')
 page.locator('[data-panel="2"] [data-back]').click();assert not page.locator('[data-draft-whatsapp]').get_attribute('href') and page.locator('[data-panel="1"]').is_visible()
 print('Funnel tests passed; external requests:',outgoing,flush=True);assert not outgoing;c.close()
 # Inject script failure without sending any requests to external sites.
 c=b.new_context(viewport={'width':375,'height':812},has_touch=True,is_mobile=True);page=c.new_page()
 page.route('**/app.js',lambda route: route.abort())
 page.goto(site+'/',wait_until='load');page.keyboard.press('Escape')
 print('blocked app state',page.evaluate("""()=>({ready:document.documentElement.dataset.ready,menuVisible:getComputedStyle(document.querySelector('#menu-open')).display!='none',menuOpened:document.querySelector('#mobile-menu').open,formDisabled:document.querySelector('#assessment-form button[type=submit]').disabled,activeFilter:!document.querySelector('[data-filter]').disabled,directContact:!!document.querySelector('.direct-contact a[href^="https://wa.me/"]'),visiblePanels:[...document.querySelectorAll('.system-panel')].filter(x=>getComputedStyle(x).display!=='none').length})"""),flush=True)
 assert page.locator('#menu-open').is_hidden();assert page.locator('.td-fallback-nav a[href="/contact/"]').is_visible();assert page.locator('.td-app-fallback').is_visible();assert page.locator('#assessment-form').is_hidden();assert page.locator('.system-panel:visible').count()==3
 c.close()
 # Existing 3D failure branch: reject imported property renderer chunk.
 c=b.new_context(viewport={'width':1440,'height':900});page=c.new_page();page.route('**/property-scene-three.*.js',lambda r:r.abort())
 page.goto(site+'/',wait_until='load');page.keyboard.press('Escape');page.locator('#scene-start').click();page.wait_for_function("document.querySelector('#scene-status').textContent.includes('could not load')",timeout=10000)
 assert page.locator('.scene-poster').is_visible() and page.locator('#scene-start').is_enabled()
 print('3D import failure restored poster and retriable button',flush=True);c.close()
 # Induce absent native dialog/observer support independently.
 for feature in ['dialog','observer']:
  c=b.new_context(viewport={'width':375,'height':812});page=c.new_page()
  if feature=='dialog':page.add_init_script("Object.defineProperty(HTMLDialogElement.prototype,'showModal',{value:undefined})")
  else:page.add_init_script("Object.defineProperty(window,'IntersectionObserver',{value:undefined})")
  page.goto(site+'/',wait_until='load');page.keyboard.press('Escape')
  if feature=='dialog':assert page.locator('.td-app-fallback').is_visible() and page.locator('#assessment-form').is_hidden()
  else:assert page.locator('#assessment-form button[type=submit]').is_enabled() and page.locator('html[data-ready="1"]').count()==1
  print('unsupported '+feature+' fallback passed',flush=True);c.close()

 for w,h in [(320,568),(375,812),(768,1024),(1024,768),(1440,900),(1920,1080)]:
  c=b.new_context(viewport={'width':w,'height':h});page=c.new_page();page.goto(site+'/',wait_until='domcontentloaded')
  overlay=page.locator('#td-brand-entrance');overlay.wait_for(state='visible',timeout=5000)
  bounds=overlay.bounding_box(); assert bounds['width']==w and bounds['height']==h
  assert overlay.locator('canvas').is_visible() and overlay.locator('canvas').evaluate('(c)=>c.width>1')
  assert overlay.locator('button').inner_text()=='Skip intro'
  overlay.locator('button').click();assert overlay.count()==0
  assert page.locator('.hero-copy .button').first.is_visible()
  page.reload(wait_until='load');page.wait_for_timeout(250);assert overlay.count()==0
  assert page.get_by_text('Play logo intro',exact=True).count()==0
  print('fullscreen + skip + once/session',w,h,flush=True);c.close()
 for mode in ['reduce','no-js','save-data','late','hash','escape','runtime-reduce','natural','touch']:
  c=b.new_context(viewport={'width':375,'height':812},java_script_enabled=mode!='no-js',reduced_motion='reduce' if mode=='reduce' else 'no-preference',has_touch=mode=='touch')
  page=c.new_page()
  if mode=='save-data':page.add_init_script("Object.defineProperty(navigator,'connection',{value:{saveData:true,effectiveType:'4g'}})")
  if mode=='late':page.add_init_script("const start=performance.now();while(performance.now()-start<1850){}")
  page.goto(site+('/#assessment' if mode=='hash' else '/'),wait_until='domcontentloaded')
  overlay=page.locator('#td-brand-entrance')
  if mode in ['escape','runtime-reduce','natural','touch']:
   overlay.wait_for(state='visible',timeout=5000)
   if mode=='escape':page.keyboard.press('Escape')
   if mode=='runtime-reduce':page.emulate_media(reduced_motion='reduce')
   if mode=='touch':overlay.tap(position={'x':25,'y':25})
   overlay.wait_for(state='detached',timeout=4500)
  else:page.wait_for_timeout(250);assert overlay.count()==0
  assert page.locator('.hero-copy .button').first.is_visible()
  print('entrance mode',mode,'passed',flush=True);c.close()
 c=b.new_context(viewport={'width':375,'height':812});page=c.new_page();cdp=c.new_cdp_session(page)
 cdp.send('Network.enable');cdp.send('Network.emulateNetworkConditions',{'offline':False,'latency':400,'downloadThroughput':50000,'uploadThroughput':12500,'connectionType':'cellular3g'})
 page.goto(site+'/',wait_until='domcontentloaded',timeout=90000)
 overlay=page.locator('#td-brand-entrance');auto=overlay.count()>0
 if auto:overlay.locator('button').click()
 page.wait_for_timeout(3300);assert overlay.count()==0 and page.locator('.hero-copy .button').first.is_visible()
 print('slow 3G auto active at DCL:',auto,'page usable; no delayed surprise',flush=True);c.close()
 b.close()
