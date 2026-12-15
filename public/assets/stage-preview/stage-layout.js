/** JR Audio Stage Preview v2.3.0 — event-aware deterministic stage layouts.
 * Scene geometry is illustrative only; it is not a technical rigging plan.
 */
export const FLOOR_TOP = 0.64;
export const DIM = Object.freeze({
  sub: Object.freeze({width: 0.94, height: 0.62, depth: 0.82}),
  main: Object.freeze({width: 0.82, height: 0.56, depth: 0.68}),
  mid: Object.freeze({width: 0.72, height: 0.42, depth: 0.60}),
  monitor: Object.freeze({width: 1.12, height: 0.46, depth: 0.82}),
});
const presets = Object.freeze({
  paket2500: Object.freeze({label: 'Paket 2500', subPerSide: 1, mainPerSide: 1, midPerSide: 2, monitors: 1, wireless: 2}),
  paket5000: Object.freeze({label: 'Paket 5000', subPerSide: 2, mainPerSide: 2, midPerSide: 4, monitors: 2, wireless: 4}),
});

export function resolveScenePreset(jenisAcara = 'lainnya', lokasi = 'indoor', kegiatan = 'umum') {
  const place = lokasi === 'outdoor' ? 'outdoor' : 'indoor';
  if (['live_music', 'konser', 'makrab'].includes(jenisAcara)) {
    return {
      key: 'concert',
      label: jenisAcara === 'makrab' ? 'Makrab / Panggung Hiburan' : 'Live Musik / Konser / Pertunjukan',
      location: place,
      outdoor: place === 'outdoor',
    };
  }
  if (jenisAcara === 'seminar') {
    return {key: 'seminar', label: 'Seminar / Meeting', location: place, outdoor: place === 'outdoor'};
  }
  if (jenisAcara === 'sekolah') {
    return {key: 'school', label: 'Acara Sekolah', location: place, outdoor: place === 'outdoor'};
  }
  if (jenisAcara === 'acara_kampus') {
    if (kegiatan === 'musik_live') return {key: 'concert', label: 'Panggung Musik Kampus', location: place, outdoor: place === 'outdoor'};
    return {key: 'school', label: 'Acara Kampus', location: place, outdoor: place === 'outdoor'};
  }
  if (jenisAcara === 'pernikahan') {
    return {
      key: place === 'outdoor' ? 'wedding_outdoor' : 'wedding_indoor',
      label: place === 'outdoor' ? 'Pernikahan Outdoor' : 'Pernikahan Indoor',
      location: place,
      outdoor: place === 'outdoor',
    };
  }
  if (kegiatan === 'musik_live') {
    return {key: 'concert', label: 'Panggung Live Music', location: place, outdoor: place === 'outdoor'};
  }
  return {
    key: place === 'outdoor' ? 'general_outdoor' : 'seminar',
    label: 'Penataan Acara Umum',
    location: place,
    outdoor: place === 'outdoor',
  };
}

export function makeStageLayout(paket, micKabel = 0, genset = false, options = {}) {
  // Custom must be designed by the crew; never fabricate a standard equipment plan.
  const cfg = presets[paket];
  if (!cfg) return null;

  const event = resolveScenePreset(
    options.jenisAcara || 'lainnya',
    options.lokasi || 'indoor',
    options.kegiatan || 'umum',
  );
  const pakaiAlatMusik = options.pakaiAlatMusik === true || options.pakaiAlatMusik === 'ya';
  const items = [];
  const towerCenters = [-4.78, +4.78];

  if (event.key === 'concert') {
    // Concert reference: subs stay on the deck, while main/mid cabinets form
    // suspended side arrays under the truss, similar to the user's first photo.
    for (const centerX of towerCenters) {
      const spreadSub = cfg.subPerSide === 2 ? [-0.48, 0.48] : [0];
      for (const dx of spreadSub) {
        items.push({kind: 'sub', x: centerX + dx, y: FLOOR_TOP + DIM.sub.height / 2, z: 0.68, side: Math.sign(centerX)});
      }
      for (let row = 0; row < cfg.mainPerSide; row++) {
        items.push({
          kind: 'main', x: centerX, y: 4.52 - row * 0.60, z: -0.72,
          side: Math.sign(centerX), level: row + 1, hanging: true,
        });
      }
      for (let row = 0; row < cfg.midPerSide; row++) {
        items.push({
          kind: 'mid', x: centerX, y: 3.48 - row * 0.48, z: -0.72,
          side: Math.sign(centerX), level: row + 1, hanging: true,
        });
      }
    }
  } else {
    // Seminar, school and wedding layouts keep the standard floor tower arrangement.
    for (const centerX of towerCenters) {
      const spreadSub = cfg.subPerSide === 2 ? [-0.48, 0.48] : [0];
      for (const dx of spreadSub) items.push({kind: 'sub', x: centerX + dx, y: FLOOR_TOP + DIM.sub.height / 2, z: 0.62, side: Math.sign(centerX)});
      const spreadMain = cfg.mainPerSide === 2 ? [-0.43, 0.43] : [0];
      for (const dx of spreadMain) items.push({kind: 'main', x: centerX + dx, y: FLOOR_TOP + DIM.sub.height + DIM.main.height / 2, z: 0.62, side: Math.sign(centerX)});
      const shelfHeight = 0.055;
      const shelfY = FLOOR_TOP + DIM.sub.height + DIM.main.height + shelfHeight / 2;
      items.push({kind: 'shelf', x: centerX, y: shelfY, z: 0.62, side: Math.sign(centerX), width: cfg.mainPerSide === 2 ? 1.85 : 0.91});
      for (let row = 0; row < cfg.midPerSide; row++) {
        items.push({
          kind: 'mid', x: centerX,
          y: FLOOR_TOP + DIM.sub.height + DIM.main.height + shelfHeight + DIM.mid.height * (row + 0.5),
          z: 0.62, side: Math.sign(centerX), level: row + 1,
        });
      }
    }
  }

  const monitorXs = cfg.monitors === 1 ? [0] : [-1.62, +1.62];
  for (const x of monitorXs) items.push({kind: 'monitor', x, y: FLOOR_TOP + DIM.monitor.height / 2, z: 1.52, facing: 'stage'});
  const wirelessXs = cfg.wireless === 2 ? [-1.75, +1.75] : [-3.0, -1.0, +1.0, +3.0];
  for (const x of wirelessXs) items.push({kind: 'wireless', x, y: FLOOR_TOP, z: -0.36, cable: false});

  const totalWired = Number.isFinite(Number(micKabel)) ? Math.max(0, Math.min(100, Math.trunc(Number(micKabel)))) : 0;
  const shownWired = Math.min(totalWired, 6);
  for (let i = 0; i < shownWired; i++) {
    const spacing = shownWired === 1 ? 0 : (i - (shownWired - 1) / 2) * 1.35;
    items.push({kind: 'wired', x: spacing, y: FLOOR_TOP, z: -1.68, cable: true});
  }
  if (genset) items.push({kind: 'genset', x: 0, y: FLOOR_TOP + 0.25, z: -2.66});

  if (pakaiAlatMusik) {
    // Illustrative band line-up: drum kit, guitar + amp, keyboard + amp, bass + amp.
    // These are preview-only props, not confirmed inventory reservations.
    items.push({kind: 'drumKit', x: 0.10, y: FLOOR_TOP, z: -1.92});
    items.push({kind: 'keyboardRig', x: -4.00, y: FLOOR_TOP, z: -1.08});
    items.push({kind: 'guitarRig', x: -1.80, y: FLOOR_TOP, z: -0.98});
    items.push({kind: 'bassRig', x: 3.80, y: FLOOR_TOP, z: -0.98});
  }

  return {
    paket,
    label: cfg.label,
    event,
    pakaiAlatMusik,
    items,
    counts: {
      sub: cfg.subPerSide * 2,
      main: cfg.mainPerSide * 2,
      mid: cfg.midPerSide * 2,
      midPerSide: cfg.midPerSide,
      monitor: cfg.monitors,
      wireless: cfg.wireless,
      wired: totalWired,
      wiredShown: shownWired,
      instruments: pakaiAlatMusik ? 4 : 0,
    },
    genset: !!genset,
  };
}
