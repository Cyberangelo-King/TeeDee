import {
  ACESFilmicToneMapping, BoxGeometry, Color, DirectionalLight, Fog,
  Group, HemisphereLight, InstancedMesh, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  Object3D, PerspectiveCamera, Raycaster, RingGeometry, Scene, Vector2, Vector3, WebGLRenderer,
} from 'three';

import { mountHotspots, type Hotspot, type ExplorerSystem as System } from './property-hotspots';
type Options = { reducedMotion?: boolean; onError?: () => void; onManual?: () => void };
type Box = [x: number, y: number, z: number, width: number, height: number, depth: number];
const INK = '#242c32';
const DUSK = '#14191e';
const INITIAL_YAW = .62;
const INITIAL_PITCH = .54;
const UP = new Vector3(0, 1, 0);

export function createPropertyScene(canvas: HTMLCanvasElement, options: Options = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
  const scene = new Scene();
  scene.background = new Color(DUSK);
  scene.fog = new Fog(DUSK, 25, 64);
  const camera = new PerspectiveCamera(36, 1, .1, 90);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.13;
  scene.add(new HemisphereLight('#c5deef', '#7b5942', 2.05));
  for (const [color, intensity, x, y, z] of [
    ['#ffe0b5', 2.6, -6, 9, 6], ['#9fc2e0', 1.05, 5, 5, -6],
  ] as const) {
    const light = new DirectionalLight(color, intensity);
    light.position.set(x, y, z);
    scene.add(light);
  }

  const lot = new Group();
  scene.add(lot);
  const geometry = new BoxGeometry(1, 1, 1);
  const materials = new Set<MeshStandardMaterial>();
  const material = (color: string, roughness = .72, metalness = 0) => {
    const result = new MeshStandardMaterial({ color, roughness, metalness });
    materials.add(result);
    return result;
  };
  const stone = material('#9e9890');
  const plaster = material('#dfd0bc');
  const trim = material('#cec7b6');
  const graphite = material(INK, .45, .28);
  const glass = material('#344e5e', .24, .26);
  const cedar = material('#92684b');
  const lawn = material('#394b3d');
  const leaves = material('#65765a');
  const soil = material('#4d4034');
  const warm = material('#efb574');
  warm.emissive.set('#bb692c');
  warm.emissiveIntensity = .28;
  const hardware = material('#a3a8a3', .4, .45);
  const lightGrey = material('#dddcd0');
  const securityAccent = material('#505d61', .5, .3);
  const accessAccent = material('#4b4540', .52, .28);
  const powerAccent = material('#465465', .38, .42);
  const panel = material('#233c59', .28, .22);
  const matrix = new Object3D();
  const instanced: InstancedMesh[] = [];
  function box(parent: Group, mat: MeshStandardMaterial, [x, y, z, w, h, d]: Box) {
    const mesh = new Mesh(geometry, mat);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    parent.add(mesh);
    return mesh;
  }
  function batch(parent: Group, mat: MeshStandardMaterial, boxes: Box[]) {
    if (!boxes.length) return;
    const mesh = new InstancedMesh(geometry, mat, boxes.length);
    boxes.forEach(([x, y, z, w, h, d], i) => {
      matrix.position.set(x, y, z);
      matrix.scale.set(w, h, d);
      matrix.updateMatrix();
      mesh.setMatrixAt(i, matrix.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    parent.add(mesh);
    instanced.push(mesh);
    return mesh;
  }
  const group = (parent: Group, name: string) => {
    const child = new Group();
    child.name = name;
    parent.add(child);
    return child;
  };

  box(lot, graphite, [0, -.42, 0, 11.8, .38, 10.1]);
  box(lot, stone, [0, -.19, 0, 11.55, .18, 9.85]);
  box(lot, lawn, [0, -.075, 0, 11.38, .07, 9.68]);
  const pavers: Box[] = [];
  const alternating: Box[] = [];
  for (let x = -3; x <= 3; x++) for (let z = 0; z <= 7; z++) {
    if (Math.abs(x) > (z < 4 ? 3 : 1)) continue;
    ((x + z) % 4 === 0 ? alternating : pavers).push([x * .79, -.025, z * .52 + .43, .765, .035, .493]);
  }
  batch(lot, trim, pavers);
  batch(lot, stone, alternating);
  for (const x of [-3.54, 3.54]) {
    box(lot, soil, [x, -.01, 1.78, 1.36, .105, 2.6]);
    for (const z of [.85, 1.64, 2.47]) {
      const shrub = box(lot, lawn, [x, .17, z, .56, .39, .49]);
      shrub.rotation.y = z * .57;
      const tip = box(lot, leaves, [x + .095, .37, z, .3, .3, .32]);
      tip.rotation.y = -z * .37;
    }
  }

  const building = group(lot, 'property');
  box(building, plaster, [0, 1.33, -1.83, 7.28, 2.65, 3.82]);
  box(building, graphite, [0, 2.66, -1.83, 7.57, .185, 4.08]);
  box(building, trim, [0, 2.79, -1.83, 7.49, .14, 4.01]);
  for (const x of [-2.47, 2.47]) {
    box(building, graphite, [x, 1.38, .13, 1.72, 1.65, .13]);
    box(building, glass, [x, 1.38, .21, 1.53, 1.45, .055]);
    box(building, trim, [x, 1.38, .253, .035, 1.45, .03]);
    box(building, warm, [x, .69, .25, 1.51, .038, .028]);
  }
  for (const x of [-3.68, 3.68]) {
    box(building, glass, [x, 1.43, -1.56, .1, 1.38, 2.38]);
    const fins: Box[] = [];
    for (let i = 0; i < 7; i++) fins.push([x * 1.016, 1.43, -2.6 + .35 * i, .12, 1.52, .055]);
    batch(building, cedar, fins);
  }
  box(building, graphite, [0, 2.41, .65, 2.56, .16, 1.5]);
  box(building, warm, [0, 2.318, .87, 2.21, .02, .034]);
  for (const x of [-1.16, 1.16]) box(building, graphite, [x, 1.16, 1.28, .09, 2.32, .09]);
  box(building, graphite, [0, 1.08, .17, 1.39, 2.18, .15]);
  const door = group(building, 'hinged-smart-door');
  door.position.set(-.62, 0, .31);
  const doorLeaf = box(door, cedar, [.62, 1.045, 0, 1.23, 2.07, .10]);
  const frontLock = material('#60584e');
  const frontLockMesh = box(door, frontLock, [1.06, 1.07, .086, .12, .32, .06]);
  box(door, glass, [1.06, 1.145, .121, .068, .125, .02]);
  box(door, hardware, [1.019, 1.035, .132, .16, .035, .047]);
  // Separate smart lock on the service entrance, on the east wall.
  const serviceLock = material('#5c564d');
  box(building, graphite, [3.68, .97, -3.15, .14, 1.95, .91]);
  box(building, cedar, [3.765, .98, -3.15, .052, 1.87, .8]);
  const serviceLockMesh = box(building, serviceLock, [3.815, 1.07, -2.88, .065, .29, .10]);
  box(building, hardware, [3.865, 1.045, -2.93, .05, .034, .17]);

  const upper = group(lot, 'business-upper-floor');
  box(upper, plaster, [0, 3.51, -2.05, 6.43, 1.44, 3.16]);
  box(upper, graphite, [0, 4.23, -2.05, 6.69, .16, 3.38]);
  box(upper, trim, [0, 4.33, -2.05, 6.62, .11, 3.31]);
  for (const x of [-2.18, -.73, .73, 2.18]) {
    box(upper, graphite, [x, 3.49, -.43, 1.17, .94, .095]);
    box(upper, glass, [x, 3.49, -.37, 1.03, .81, .034]);
    box(upper, warm, [x, 3.1, -.348, 1.03, .024, .02]);
  }

  // A complete perimeter, with a reserved opening and a moving leaf at the entry.
  const perimeter = group(lot, 'perimeter');
  const fenceWalls: Box[] = [[0, .32, -4.55, 10.7, .65, .17], [-5.2, .32, 0, .17, .65, 9.1],
    [5.2, .32, 0, .17, .65, 9.1], [-3.44, .32, 4.55, 3.56, .65, .19], [3.44, .32, 4.55, 3.56, .65, .19]];
  batch(perimeter, stone, fenceWalls);
  const posts: Box[] = [];
  for (const x of [-5.2, 5.2]) for (let i = 0; i < 8; i++) posts.push([x, .83, -4.55 + i * 1.3, .064, 1.66, .064]);
  for (const x of [-3.9, -2.6, -1.3, 0, 1.3, 2.6, 3.9]) posts.push([x, .83, -4.55, .064, 1.66, .064]);
  for (const x of [-3.9, -2.55, -1.68, 1.68, 2.55, 3.9]) posts.push([x, .83, 4.55, .064, 1.66, .064]);
  batch(perimeter, graphite, posts);
  const wires: Box[] = [];
  for (const y of [.88, 1.08, 1.28, 1.48]) {
    wires.push([0, y, -4.55, 10.4, .024, .024], [-5.2, y, 0, .024, .024, 9.1],
      [5.2, y, 0, .024, .024, 9.1], [-3.44, y, 4.55, 3.52, .024, .024], [3.44, y, 4.55, 3.52, .024, .024]);
  }
  batch(perimeter, securityAccent, wires);
  for (const x of [-1.68, 1.68]) box(lot, trim, [x, .69, 4.53, .31, 1.38, .32]);
  const readerMat = material('#55524c');
  const reader = box(lot, readerMat, [-1.69, 1.07, 4.73, .156, .28, .08]);
  box(lot, glass, [-1.69, 1.14, 4.783, .095, .095, .022]);
  const gate = group(lot, 'sliding-entry-gate');
  gate.position.z = 4.38;
  const slats: Box[] = Array.from({ length: 14 }, (_, i) => [-1.46 + .225 * i, .69, 0, .10, 1.28, .085]);
  const gateLeaf = batch(gate, graphite, slats)!;
  batch(gate, accessAccent, [[0, .11, 0, 3.2, .12, .12], [0, 1.31, 0, 3.2, .09, .12]]);

  const cameras = group(lot, 'surveillance-cameras');
  const spots: Hotspot[] = [];
  const cameraParts = new Map<string, MeshStandardMaterial>();
  const field = new Group();
  const fieldGeometry = new RingGeometry(.58, 1.25, 28, 1, Math.PI * .2, Math.PI * .60);
  const fieldMaterial = new MeshBasicMaterial({ color: '#f6b775', transparent: true, opacity: .25, depthWrite: false });
  const fieldMesh = new Mesh(fieldGeometry, fieldMaterial);
  fieldMesh.rotation.x = -Math.PI / 2;
  field.add(fieldMesh); field.visible = false; lot.add(field);
  const activeFields = new Map<string, { x:number; z:number; heading:number }>();
  let openField: string | null = null;
  for (const [id, name, detail, x, y, z, heading] of [
    ['drive-camera', 'Driveway camera', 'An illustrative view of arrivals at the vehicle gate and driveway.', -1.72, 1.54, 4.45, -.12],
    ['entry-camera', 'Front entry camera', 'A closer illustrative view of the front door and covered entry.', 3.06, 2.37, .31, -.47],
    ['east-camera', 'East side camera', 'A side view aimed along the service entrance and side path.', 3.78, 2.28, -1.26, Math.PI / 2],
    ['rear-camera', 'Rear camera', 'An illustrative view of the rear wall and boundary.', .62, 2.37, -3.82, Math.PI],
    ['west-camera', 'West side camera', 'A side view along the opposite side path.', -3.78, 2.25, -1.40, -Math.PI / 2],
    ['rear-corner-camera', 'Rear corner camera', 'A wider view of the rear corner of the model perimeter.', -5.19, 1.67, -4.48, -Math.PI * .75],
    ['front-corner-camera', 'Front corner camera', 'An angled view of the front approach and pedestrian side.', 5.14, 1.66, 4.48, Math.PI * .22],
  ] as const) {
    const unit = group(cameras, id);
    unit.position.set(x, y, z);
    unit.rotation.y = heading;
    const lensMat = material('#505d61', .48, .26);
    cameraParts.set(id, lensMat);
    box(unit, graphite, [0, 0, -.095, .17, .14, .22]);
    box(unit, lightGrey, [0, 0, .10, .29, .185, .38]);
    const lens = box(unit, lensMat, [0, -.008, .302, .17, .12, .035]);
    box(unit, graphite, [0, -.008, .327, .075, .075, .019]);
    activeFields.set(id, {x, z, heading});
    spots.push({
      id, system: 'security', title: name, detail: detail + ' The amber arc is a concept, not a coverage survey.',
      anchor: v => lens.getWorldPosition(v), focusYaw: Math.atan2(x, z) + .19, targets: [unit],
      action: { label:'Show coverage cue', activeLabel:'Hide coverage cue',
        active:() => openField === id, run:() => { openField = openField === id ? null : id; updateField(); requestFrame(); } },
    });
  }
  function updateField() {
    const item = openField ? activeFields.get(openField) : null;
    field.visible = Boolean(item && system === 'security');
    if (item) {
      field.position.set(MathUtils.clamp(item.x, -4.6, 4.6), .074, MathUtils.clamp(item.z, -4.0, 4.0));
      field.rotation.y = Math.PI - item.heading;
    }
  }

  const solar = group(lot, 'solar-array');
  const frames: Box[] = [], tiles: Box[] = [], cells: Box[] = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
    const x = -.77 + (i - 1.5) * .93, z = -2 + (j - .5) * 1.1;
    frames.push([x, .11, z, .85, .074, 1.025]);
    tiles.push([x, .158, z, .79, .033, .963]);
    for (let c = 1; c < 4; c++) cells.push([x - .394 + c * .197, .181, z, .012, .01, .963]);
    for (let c = 1; c < 5; c++) cells.push([x, .181, z - .48 + c * .192, .79, .01, .013]);
  }
  batch(solar, powerAccent, frames);
  const solarTiles = batch(solar, panel, tiles)!;
  batch(solar, hardware, cells);
  const inverter = group(lot, 'inverter-and-storage');
  const inverterBase = box(inverter, trim, [4.13, .51, -.62, .69, 1.02, .51]);
  box(inverter, lightGrey, [4.13, 1.2, -.64, .49, .32, .39]);
  const inverterDisplay = box(inverter, powerAccent, [4.13, 1.2, -.426, .22, .05, .025]);
  const lampMat = material('#565151');
  const lamps: Object3D[] = [];
  for (const x of [-1.42, 1.42]) for (const z of [1.85, 3.12]) {
    box(lot, graphite, [x, .17, z, .095, .34, .095]);
    lamps.push(box(lot, lampMat, [x, .35, z, .14, .047, .14]));
  }

  let headlight = false, frontLocked = false, serviceLocked = true;
  let gateGoal = 0, doorGoal = 0;
  let activeHotspot: Hotspot | null = null, hoverHotspot: Hotspot | null = null;
  const halo = new Mesh(new RingGeometry(.17, .24, 24), new MeshBasicMaterial({
    color: '#ffc781', transparent: true, opacity: .85, depthTest: false, depthWrite: false,
  }));
  halo.visible = false; halo.renderOrder = 15; scene.add(halo);
  const v = new Vector3();
  const powerRouteMat = material('#6d5b42');
  const traces: Box[] = [];
  for (let i = 0; i < 14; i++) traces.push([0, .013, .32 + i * .27, .021, .016, .14]);
  batch(lot, powerRouteMat, traces);
  const stateChanged = () => { writeState(); refreshMaterials(); requestFrame(); };
  const mk = (id: string, system: System, title: string, detail: string, x: number, z: number,
    anchor: Hotspot['anchor'], targets: Object3D[], action?: Hotspot['action']) =>
    spots.push({ id, system, title, detail, anchor, targets, action, focusYaw: Math.atan2(x,z) + .18 });
  mk('sliding-gate','access','Sliding gate','Open or close the vehicle gate independently of the front door.',1,5,
    v => gate.getWorldPosition(v).addScaledVector(UP,.97), [gateLeaf],
    {label:'Open gate',activeLabel:'Close gate',active:()=>gateGoal===1,run:()=>{gateGoal=1-gateGoal;stateChanged();}});
  mk('gate-reader','access','Gate access reader','Try a simulated access grant. It opens the vehicle gate without unlocking either door.',-1.7,4.7,
    v=>reader.getWorldPosition(v), [reader],
    {label:'Grant access',activeLabel:'End access',active:()=>gateGoal===1,run:()=>{gateGoal=1-gateGoal;stateChanged();}});
  mk('front-door','access','Front door','Swing the front door open or closed. Closing the door does not lock it.',0,.6,
    v=>door.getWorldPosition(v).addScaledVector(UP,1.64), [doorLeaf],
    {label:'Open door',activeLabel:'Close door',active:()=>doorGoal===1,run:()=>{
      doorGoal=1-doorGoal; if(doorGoal) frontLocked=false; stateChanged();
    }});
  mk('front-lock','access','Front smart lock','Lock or unlock the front entry separately. Locking closes the model door first.',0,1.2,
    v=>frontLockMesh.getWorldPosition(v), [frontLockMesh],
    {label:'Lock front door',activeLabel:'Unlock front door',active:()=>frontLocked,run:()=>{
      frontLocked=!frontLocked; if(frontLocked) doorGoal=0; stateChanged();
    }});
  mk('service-lock','access','Service-door smart lock','The side entry has its own lock and can stay locked while the front is open.',3.9,-2.9,
    v=>serviceLockMesh.getWorldPosition(v), [serviceLockMesh],
    {label:'Lock service door',activeLabel:'Unlock service door',active:()=>serviceLocked,run:()=>{serviceLocked=!serviceLocked;stateChanged();}});
  mk('solar-array','power','Rooftop solar array','Panels are shown on the roof; the model makes no claim about capacity or energy savings.',-1.5,-2,
    v=>v.set(-.65,solar.position.y+.46,-2), [solarTiles]);
  mk('inverter','power','Inverter and storage','A conceptual equipment location for conversion and storage, not a wiring or sizing recommendation.',4.24,-.44,
    v=>inverterDisplay.getWorldPosition(v), [inverterBase, inverterDisplay]);
  mk('path-lighting','power','Pathway lighting','Toggle the model lights to see one example of a load a backup system might support.',0,3,
    v=>v.set(1.42,.42,3.1), lamps,
    {label:'Turn lights on',activeLabel:'Turn lights off',active:()=>headlight,run:()=>{headlight=!headlight;stateChanged();}});


  function accent(mat: MeshStandardMaterial, enabled: boolean, inactive: string) {
    mat.color.set(enabled ? '#f3b578' : inactive);
    mat.emissive.set(enabled ? '#bd652a' : '#000000');
    mat.emissiveIntensity = enabled ? .32 : 0;
  }
  let business = false, system: System = 'security';
  function applySelection() {
    upper.visible = business;
    solar.position.y = business ? 4.385 : 2.86;
    accent(securityAccent, system === 'security', '#505d61');
    accent(accessAccent, system === 'access', '#4b4540');
    accent(powerAccent, system === 'power', '#465465');
    refreshMaterials();
  }
  function refreshMaterials() {
    const highlighted = hoverHotspot ?? activeHotspot;
    for (const mat of cameraParts.values()) accent(mat, system === 'security', '#505d61');
    const lens = highlighted && cameraParts.get(highlighted.id);
    if (lens) { lens.color.set('#ffdd9c'); lens.emissiveIntensity = .75; }
    accent(frontLock, system === 'access' && !frontLocked, frontLocked ? '#a34a3e' : '#60584e');
    accent(serviceLock, system === 'access' && !serviceLocked, serviceLocked ? '#a34a3e' : '#60584e');
    accent(readerMat, system === 'access' && gateGoal === 1, '#55524c');
    accent(lampMat, system === 'power' && headlight, '#565151');
    accent(powerRouteMat, system === 'power' && headlight, '#6d5b42');
    updateField();
  }

  let reduced = Boolean(options.reducedMotion);
  let visible = true, disposed = false, auto = false, frameId = 0, last = 0;
  let yaw = INITIAL_YAW, targetYaw = yaw, pitch = INITIAL_PITCH, targetPitch = pitch;
  let gateOpen = 0, doorOpen = 0;
  let drag: { id: number; x: number; y: number; yaw: number; pitch: number } | null = null;
  const look = new Vector3();
  const pointer = new Vector2();
  const ray = new Raycaster();
  const size = { width: 0, height: 0, dpr: 0 };
  const hotspotUi = mountHotspots(canvas, spots, {
    select(spot) {
      activeHotspot = spot;
      options.onManual?.();
      canvas.dataset.activeDevice = spot.id;
      const delta = Math.atan2(Math.sin(spot.focusYaw - yaw), Math.cos(spot.focusYaw - yaw));
      targetYaw = yaw + delta;
      if (spot.id === 'solar-array') targetPitch = .73;
      else targetPitch = INITIAL_PITCH;
      refreshMaterials(); requestFrame();
    },
    highlight(spot) { hoverHotspot = spot; refreshMaterials(); requestFrame(); },
  });
  function resize() {
    if (disposed) return;
    const bounds = canvas.getBoundingClientRect();
    const width = Math.max(1, Math.floor(bounds.width));
    const height = Math.max(1, Math.floor(bounds.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (size.width !== width || size.height !== height || size.dpr !== dpr) {
      size.width = width; size.height = height; size.dpr = dpr;
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    requestFrame();
  }
  function draw() {
    if (disposed) return;
    const radius = (business ? 24.7 : 23.5) * Math.max(1, 1.17 / camera.aspect);
    const hy = business ? 1.35 : .85;
    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * radius,
      hy + Math.sin(pitch) * radius, Math.cos(yaw) * Math.cos(pitch) * radius);
    camera.lookAt(look.set(0, hy - .42, 0));
    gate.position.x = gateOpen * 3.26;
    door.rotation.y = -doorOpen * 1.12;
    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld();
    const highlighted = hoverHotspot ?? activeHotspot;
    halo.visible = Boolean(highlighted);
    if (highlighted) {
      halo.position.copy(highlighted.anchor(v));
      halo.quaternion.copy(camera.quaternion);
    }
    renderer.render(scene, camera);
    hotspotUi.show();
    hotspotUi.project(camera);
    writeState();
    canvas.dataset.rendered = 'true';
    canvas.dataset.renderer = 'three';
  }
  function writeState() {
    canvas.dataset.gateState = gateGoal ? 'open' : 'closed';
    canvas.dataset.frontLock = frontLocked ? 'locked' : 'unlocked';
    canvas.dataset.serviceLock = serviceLocked ? 'locked' : 'unlocked';
  }
  function frame(now: number) {
    frameId = 0;
    if (disposed || !visible) return;
    const dt = last ? Math.min((now - last) / 1000, .05) : .016;
    last = now;
    if (auto) targetYaw += dt * .14;
    const blend = reduced ? 1 : 1 - Math.exp(-10 * dt);
    const step = (from: number, target: number) =>
      Math.abs(target - from) < .001 ? target : MathUtils.lerp(from, target, blend);
    yaw = step(yaw, targetYaw); pitch = step(pitch, targetPitch);
    gateOpen = step(gateOpen, gateGoal); doorOpen = step(doorOpen, doorGoal);
    draw();
    if (auto || yaw !== targetYaw || pitch !== targetPitch || gateOpen !== gateGoal || doorOpen !== doorGoal) requestFrame();
    else last = 0;
  }
  function requestFrame() {
    if (visible && !disposed && !frameId) frameId = requestAnimationFrame(frame);
  }
  function pointerDown(event: PointerEvent) {
    if (drag || (event.pointerType === 'mouse' && event.button !== 0)) return;
    auto = false;
    options.onManual?.();
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw: targetYaw, pitch: targetPitch };
    canvas.setPointerCapture(event.pointerId);
  }
  function deviceAt(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1,
      1 - (event.clientY - rect.top) / rect.height * 2);
    ray.setFromCamera(pointer, camera);
    const front = ray.intersectObject(lot, true).find(({ object }) => {
      for (let part: Object3D | null = object; part; part = part.parent) {
        if (!part.visible || part === field) return false;
      }
      return true;
    });
    if (!front) return null;
    for (let hit: Object3D | null = front.object; hit; hit = hit.parent) {
      const found = spots.find(spot => spot.system === system && spot.targets?.includes(hit!));
      if (found) return found;
    }
    return null;
  }
  function pointerLeave() {
    if (!hoverHotspot) return;
    hoverHotspot = null; delete canvas.dataset.deviceHover;
    refreshMaterials(); requestFrame();
  }
  function pointerMove(event: PointerEvent) {
    if (drag?.id === event.pointerId) {
      targetYaw = drag.yaw - (event.clientX - drag.x) * .007;
      targetPitch = MathUtils.clamp(drag.pitch + (event.clientY - drag.y) * .004, .27, .93);
      requestFrame(); return;
    }
    if (event.pointerType !== 'mouse') return;
    const next = deviceAt(event);
    if (next === hoverHotspot) return;
    hoverHotspot = next;
    canvas.dataset.deviceHover = String(Boolean(next));
    refreshMaterials(); requestFrame();
  }
  function pointerEnd(event: PointerEvent) {
    if (drag?.id !== event.pointerId) return;
    const isTap = event.type === 'pointerup' && Math.hypot(event.clientX-drag.x,event.clientY-drag.y) < 7;
    drag = null;
    if (isTap) {
      const spot = deviceAt(event);
      if (spot) hotspotUi.select(spot);
    }
  }
  function lost(event: Event) {
    event.preventDefault();
    options.onError?.();
  }
  const observer = new ResizeObserver(resize);
  canvas.addEventListener('pointerdown', pointerDown);
  canvas.addEventListener('pointermove', pointerMove);
  canvas.addEventListener('pointerleave', pointerLeave);
  canvas.addEventListener('pointerup', pointerEnd);
  canvas.addEventListener('pointercancel', pointerEnd);
  canvas.addEventListener('lostpointercapture', pointerEnd);
  canvas.addEventListener('webglcontextlost', lost);
  observer.observe(canvas);
  applySelection();

  return {
    setSystem(value: System) {
      if (system !== value) {
        activeHotspot = null; hoverHotspot = null; openField = null;
        delete canvas.dataset.activeDevice;
        delete canvas.dataset.deviceHover;
      }
      system = value;
      gateGoal = system === 'access' ? 1 : 0;
      doorGoal = system === 'access' && !frontLocked ? 1 : 0;
      if (reduced) { gateOpen = gateGoal; doorOpen = doorGoal; }
      hotspotUi.setSystem(system);
      writeState(); applySelection(); requestFrame();
    },
    setProperty(value: string) { business = value === 'Business'; applySelection(); requestFrame(); },
    rotate(delta: number) { targetYaw += delta; requestFrame(); },
    reset() { targetYaw = INITIAL_YAW; targetPitch = INITIAL_PITCH; requestFrame(); },
    setAuto(value: boolean) { auto = value && !reduced; requestFrame(); },
    setVisible(value: boolean) {
      if (visible === value) return;
      visible = value; last = 0;
      if (visible) requestFrame();
      else if (frameId) { cancelAnimationFrame(frameId); frameId = 0; }
    },
    setReducedMotion(value: boolean) {
      reduced = value;
      if (value) { auto = false; yaw = targetYaw; pitch = targetPitch; gateOpen = gateGoal; doorOpen = doorGoal; }
      requestFrame();
    },
    render() { resize(); draw(); },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      hotspotUi.dispose();
      fieldGeometry.dispose(); fieldMaterial.dispose();
      halo.geometry.dispose(); halo.material.dispose();
      canvas.removeEventListener('pointerdown', pointerDown);
      canvas.removeEventListener('pointermove', pointerMove);
      canvas.removeEventListener('pointerleave', pointerLeave);
      canvas.removeEventListener('pointerup', pointerEnd);
      canvas.removeEventListener('pointercancel', pointerEnd);
      canvas.removeEventListener('lostpointercapture', pointerEnd);
      canvas.removeEventListener('webglcontextlost', lost);
      for (const mesh of instanced) mesh.dispose();
      geometry.dispose();
      for (const mat of materials) mat.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
