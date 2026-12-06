const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const state = { property: 'Home', system: 'security', scene: null, loading: false, auto: false, generation: 0, inView: false };
const systemNames = { security: 'Surveillance', access: 'Access', power: 'Power' };
const systemServices = { security: 'cctv-systems', access: 'access-control-biometrics', power: 'solar-and-inverter' };

// Dialogs supply native focus trapping, Escape handling and background inertness.
const menu = $('#mobile-menu');
const menuOpen = $('#menu-open');
menuOpen.addEventListener('click', () => { menu.showModal(); menuOpen.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; });
$$('[data-close-menu]').forEach(button => button.addEventListener('click', () => menu.close()));
menu.addEventListener('close', () => { menuOpen.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; menuOpen.focus({ preventScroll: true }); });
window.matchMedia('(min-width:761px)').addEventListener('change', event => { if (event.matches && menu.open) menu.close(); });

function setProperty(property) {
  state.property = property;
  $$('[data-property]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.property === property)));
  $('#property-type').value = property;
  $('#scene-context').textContent = `${property} / ${systemNames[state.system]}`;
  state.scene?.setProperty(property);
}
$$('[data-property]').forEach(button => button.addEventListener('click', () => setProperty(button.dataset.property)));
$$('[data-audience]').forEach(link => link.addEventListener('click', () => setProperty(link.dataset.audience)));
$('#property-type').addEventListener('change', event => { if (['Home','Business'].includes(event.target.value)) setProperty(event.target.value); });

function selectSystem(system, focus = false) {
  if (!(system in systemNames)) return;
  state.system = system;
  $$('[data-tab]').forEach(tab => { const selected = tab.dataset.tab === system; tab.setAttribute('aria-selected', String(selected)); tab.tabIndex = selected ? 0 : -1; if (selected && focus) tab.focus(); });
  $$('.system-panel').forEach(panel => { const selected = panel.id === `panel-${system}`; panel.hidden = !selected; panel.classList.remove('is-changing'); if (selected && !reduced.matches) { void panel.offsetWidth; panel.classList.add('is-changing'); } });
  $('#scene-context').textContent = `${state.property} / ${systemNames[system]}`;
  $('#scene-counter').textContent = `0${['security','access','power'].indexOf(system) + 1} / 03`;
  state.scene?.setSystem(system);
}
$$('[data-tab]').forEach(tab => tab.addEventListener('click', () => selectSystem(tab.dataset.tab)));
$('.system-tabs').addEventListener('keydown', event => {
  const tabs = $$('[data-tab]'); const index = tabs.indexOf(document.activeElement);
  if (index < 0 || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
  event.preventDefault(); const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length-1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
  selectSystem(tabs[next].dataset.tab, true);
});
$$('[data-system]').forEach(link => link.addEventListener('click', () => selectSystem(link.dataset.system)));
$$('[data-enquiry]').forEach(link => link.addEventListener('click', () => { $('#service-choice').value = link.dataset.enquiry; }));

function renewCanvas() {
  const previous = $('#property-scene');
  const fresh = previous.cloneNode(false);
  fresh.removeAttribute('data-rendered');
  for (const key of ['engine','renderer','activeDevice','deviceHover','gateState','frontLock','serviceLock']) delete fresh.dataset[key];
  fresh.hidden = true;
  previous.replaceWith(fresh);
}
function syncSceneVisibility() { state.scene?.setVisible(state.inView && !document.hidden); }
function stopAuto() { state.auto = false; state.scene?.setAuto(false); updateAuto(); }
function failScene(message) {
  state.generation++;
  $('#property-scene').hidden = true; $('.scene-poster').hidden = false;
  $('#scene-start').hidden = false; $('#scene-start').disabled = false;
  $('#scene-tools').hidden = true; $('#scene-status').textContent = message;
  state.loading = false; state.scene?.dispose(); state.scene = null; state.auto = false; renewCanvas(); updateAuto();
}
async function startScene() {
  if (state.loading || state.scene) return;
  const generation = ++state.generation;
  $('#scene-status').textContent = ''; $('#scene-start').disabled = true;
  state.loading = true;
  try {
    const useThree = $('#property-scene').dataset.tdEngine === 'three';
    const { createPropertyScene } = useThree ? await window.loadTeedeePropertyScene() : await import('./scene.js');
    if (generation !== state.generation) return;
    $('#property-scene').hidden = false;
    if (!state.scene) state.scene = createPropertyScene($('#property-scene'), { onError: () => failScene('3D is unavailable on this device. The image and system descriptions remain available.'), reducedMotion: reduced.matches, onManual: stopAuto });
    state.scene.setProperty(state.property); state.scene.setSystem(state.system); state.scene.render(); syncSceneVisibility();
    $('.scene-poster').hidden = true; $('#scene-start').hidden = true; $('#scene-tools').hidden = false;
    $('#scene-start').disabled = false; state.loading = false;
    $('#rotate-left').focus({ preventScroll: true });
  } catch (error) { if (generation !== state.generation) return; failScene('3D could not load. You can still explore every system using the image and named controls.'); console.info('3D fallback:', error.message); }
}
$('#scene-start').addEventListener('click', startScene);
$('#rotate-left').addEventListener('click', () => { stopAuto(); state.scene?.rotate(-.3); });
$('#rotate-right').addEventListener('click', () => { stopAuto(); state.scene?.rotate(.3); });
$('#reset-scene').addEventListener('click', () => { stopAuto(); state.scene?.reset(); });
function updateAuto() {
  $('#animate-scene').disabled = reduced.matches;
  $('#animate-scene').setAttribute('aria-pressed', String(state.auto));
  $('#animate-scene').setAttribute('aria-label', state.auto ? 'Pause automatic rotation' : 'Start automatic rotation');
  $('#animate-scene use').setAttribute('href', state.auto ? '#pause' : '#play');
}
$('#animate-scene').addEventListener('click', () => { if (reduced.matches || !state.scene) return; state.auto = !state.auto; state.scene?.setAuto(state.auto); updateAuto(); });
$('#static-scene').addEventListener('click', () => {
  state.generation++; state.loading = false;
  state.scene?.dispose(); state.scene = null; state.auto = false; renewCanvas(); updateAuto();
  $('#property-scene').hidden = true; $('.scene-poster').hidden = false; $('#scene-start').hidden = false; $('#scene-tools').hidden = true; $('#scene-start').focus({ preventScroll: true });
});
reduced.addEventListener('change', event => { state.scene?.setReducedMotion(event.matches); if (event.matches) stopAuto(); else updateAuto(); });
document.addEventListener('visibilitychange', syncSceneVisibility);
const sceneVisibility = new IntersectionObserver(entries => { state.inView = entries[0].isIntersecting; syncSceneVisibility(); }, { threshold: .05 });
sceneVisibility.observe($('#scene-shell'));
updateAuto();
window.addEventListener('pagehide', () => { state.generation++; state.loading = false; $('#scene-start').disabled = false; state.scene?.dispose(); state.scene = null; state.auto = false; renewCanvas(); updateAuto(); $('.scene-poster').hidden = false; $('#scene-start').hidden = false; $('#scene-tools').hidden = true; });

$$('[data-filter]').forEach(button => button.addEventListener('click', () => {
  const filter = button.dataset.filter; let count = 0;
  $$('[data-filter]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  $$('.service-row').forEach(row => { row.hidden = filter !== 'all' && row.dataset.category !== filter; if (!row.hidden) count++; });
  $('#filter-status').textContent = `${count} ${count === 1 ? 'service' : 'services'} shown.`;
}));

// A prepared message is never described as received or sent.
const form = $('#assessment-form'); const enquiry = $('#enquiry-dialog'); let prepared = '';
const requestedService = new URLSearchParams(location.search).get('service');
if (requestedService && [...$('#service-choice').options].some(option => option.value === requestedService)) {
  $('#service-choice').value = requestedService;
}
const fields = { name: $('#full-name'), contact: $('#contact-detail'), location: $('#property-location'), details: $('#project-details') };
function validateField(key) {
  const field = fields[key]; const value = field.value.trim(); let error = '';
  if (!value) error = { name: 'Enter your name.', contact: 'Enter an email address or phone number.', location: 'Enter your property location.', details: 'Describe what you would like to achieve.' }[key];
  else if (key === 'contact') { const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); const phone = /^[+()\d\s.-]+$/.test(value) && value.replace(/\D/g,'').length >= 7 && value.replace(/\D/g,'').length <= 15; if (!email && !phone) error = 'Enter a valid email address or phone number.'; }
  else if (key === 'details' && value.length < 10) error = 'Add a little more detail (at least 10 characters).';
  field.setAttribute('aria-invalid', String(Boolean(error))); $(`#${key}-error`).textContent = error;
  return !error;
}
Object.entries(fields).forEach(([key,field]) => { field.addEventListener('blur', () => { if (field.value || field.getAttribute('aria-invalid') === 'true') validateField(key); }); field.addEventListener('input', () => { if (field.getAttribute('aria-invalid') === 'true') validateField(key); }); });
form.addEventListener('submit', event => {
  event.preventDefault(); const invalid = Object.keys(fields).filter(key => !validateField(key));
  if (invalid.length) { $('#form-error').textContent = 'Please check the highlighted fields.'; fields[invalid[0]].focus(); return; }
  $('#form-error').textContent = '';
  const service = $('#service-choice');
  prepared = `Hello Teedee Edge Automations,\n\nI would like to discuss an assessment.\n\nName: ${fields.name.value.trim()}\nContact: ${fields.contact.value.trim()}\nProperty: ${$('#property-type').value}\nLocation: ${fields.location.value.trim()}\nSystem: ${service.options[service.selectedIndex].text}\n\nWhat I would like to achieve:\n${fields.details.value.trim()}`;
  $('#enquiry-preview').textContent = prepared;
  // Recipient is carried from the existing repository's src/content/site.ts; reconfirm before launch.
  $('#send-whatsapp').href = `https://wa.me/2348068999442?text=${encodeURIComponent(prepared)}`;
  $('#copy-status').textContent = ''; enquiry.showModal(); document.body.style.overflow = 'hidden';
});
$('#close-enquiry').addEventListener('click', () => enquiry.close());
$('#edit-enquiry').addEventListener('click', () => enquiry.close());
enquiry.addEventListener('close', () => { document.body.style.overflow = ''; $('button[type=submit]', form).focus({ preventScroll: true }); });
enquiry.addEventListener('click', event => { if (event.target === enquiry) { const r = enquiry.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) enquiry.close(); } });
$('#copy-enquiry').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(prepared); $('#copy-status').textContent = 'Copied. Paste it into your preferred message app.'; }
  catch { $('#copy-status').textContent = 'Copy was unavailable. Select the message above, or download a copy.'; const selection = window.getSelection(); const range = document.createRange(); range.selectNodeContents($('#enquiry-preview')); selection.removeAllRanges(); selection.addRange(range); }
});
$('#download-enquiry').addEventListener('click', () => { const url = URL.createObjectURL(new Blob([prepared], { type: 'text/plain;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = 'Teedee-assessment-enquiry.txt'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); $('#copy-status').textContent = 'Your enquiry copy is ready to save. It has not been sent.'; });
$('#copyright-year').textContent = new Date().getFullYear();
$('#assessment-form button[type=submit]').disabled = false;
document.documentElement.dataset.ready = '1';
