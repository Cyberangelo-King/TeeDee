import { Camera, Object3D, Vector3 } from 'three';

export type ExplorerSystem = 'security' | 'access' | 'power';
export type Hotspot = {
  id: string;
  system: ExplorerSystem;
  title: string;
  detail: string;
  anchor: (out: Vector3) => Vector3;
  focusYaw: number;
  targets?: Object3D[];
  action?: { label: string; activeLabel: string; run: () => void; active: () => boolean };
};

export function mountHotspots(canvas: HTMLCanvasElement, spots: Hotspot[], events: {
  select: (spot: Hotspot) => void;
  highlight: (spot: Hotspot | null) => void;
}) {
  const shell = canvas.closest<HTMLElement>('#scene-shell')!;
  const layer = shell.querySelector<HTMLElement>('[data-hotspot-layer]')!;
  const deck = shell.parentElement!.querySelector<HTMLElement>('[data-hotspot-deck]')!;
  const list = deck.querySelector<HTMLElement>('[data-hotspot-list]')!;
  const title = deck.querySelector<HTMLElement>('[data-hotspot-title]')!;
  const copy = deck.querySelector<HTMLElement>('[data-hotspot-copy]')!;
  const action = deck.querySelector<HTMLButtonElement>('[data-hotspot-action]')!;
  const nodes = new Map<string, { pin: HTMLButtonElement; item: HTMLButtonElement }>();
  const controller = new AbortController();
  const { signal } = controller;
  const world = new Vector3();
  const ndc = new Vector3();
  let group: Hotspot[] = [];
  let selected: Hotspot | undefined;
  let current: ExplorerSystem | undefined;
  let shown = false;

  function describe() {
    title.textContent = selected?.title ?? 'Choose a feature';
    copy.textContent = selected?.detail ?? 'Select a numbered point to turn the model and see what it does.';
    action.hidden = !selected?.action;
    if (selected?.action) {
      action.textContent = selected.action.active() ? selected.action.activeLabel : selected.action.label;
    }
  }
  function select(spot: Hotspot) {
    selected = spot;
    for (const [id, { pin, item }] of nodes) {
      pin.dataset.selected = String(id === spot.id);
      item.setAttribute('aria-pressed', String(id === spot.id));
    }
    describe();
    events.select(spot);
  }
  function setSystem(system: ExplorerSystem) {
    if (current === system) return;
    current = system;
    selected = undefined;
    events.highlight(null);
    group = spots.filter(spot => spot.system === system);
    layer.replaceChildren(); list.replaceChildren(); nodes.clear();
    group.forEach((spot, index) => {
      const pin = document.createElement('button');
      pin.type = 'button'; pin.className = 'property-pin'; pin.dataset.hotspot = spot.id;
      pin.tabIndex = -1; pin.setAttribute('aria-hidden', 'true');
      pin.draggable = false; pin.hidden = true;
      const token = String(index + 1).padStart(2, '0');
      const pinLabel = document.createElement('span');
      pinLabel.textContent = spot.title;
      pin.append(token, pinLabel);
      const item = document.createElement('button');
      item.type = 'button'; item.dataset.device = spot.id;
      item.setAttribute('aria-pressed', 'false');
      const ordinal = document.createElement('span');
      ordinal.textContent = token; ordinal.setAttribute('aria-hidden', 'true');
      item.append(ordinal, spot.title);
      for (const button of [pin, item]) {
        button.addEventListener('click', () => select(spot), { signal });
        button.addEventListener('pointerenter', e => {
          if (e.pointerType !== 'touch') events.highlight(spot);
        }, { signal });
        button.addEventListener('pointerleave', () => events.highlight(null), { signal });
      }
      item.addEventListener('focus', () => events.highlight(spot), { signal });
      item.addEventListener('blur', () => events.highlight(null), { signal });
      pin.addEventListener('pointerdown', e => e.preventDefault(), { signal });
      layer.append(pin); list.append(item); nodes.set(spot.id, { pin, item });
    });
    describe();
  }
  action.addEventListener('click', () => {
    selected?.action?.run(); describe();
  }, { signal });
  function show() {
    if (!shown) { shown = true; deck.hidden = false; }
  }
  function project(camera: Camera) {
    // Markers are projected in DOM space, leaving the lower control rail clear.
    const width = shell.clientWidth, height = shell.clientHeight;
    const projected: [HTMLButtonElement, number, number, number][] = [];
    for (const spot of group) {
      const node = nodes.get(spot.id)!.pin;
      spot.anchor(world);
      ndc.copy(world).project(camera);
      const x = (ndc.x + 1) * width / 2, y = (1 - ndc.y) * height / 2;
      node.hidden = !(ndc.z > -1 && ndc.z < 1 && x > 19 && x < width - 19 && y > 43 && y < height - 78);
      if (!node.hidden) projected.push([node, x, y, spot === selected ? -2 : ndc.z]);
    }
    const placed: [number, number][] = [];
    projected.sort((a, b) => a[3] - b[3]).forEach(([node, x, y]) => {
      node.hidden = placed.some(([a, b]) => Math.hypot(a - x, b - y) < 31);
      if (node.hidden) return;
      placed.push([x, y]);
      node.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%)`;
    });
  }
  return {
    setSystem, show, project, select,
    dispose() {
      controller.abort();
      layer.replaceChildren(); list.replaceChildren(); nodes.clear(); deck.hidden = true;
    },
  };
}
