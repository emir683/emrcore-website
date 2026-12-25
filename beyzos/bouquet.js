import * as THREE from 'three';

/**
 * Prosedürel 3D Beyaz Lilyum & Beyaz Gül Buketi
 * Siyah arka planda porselen beyazı ışık oyunları, altın polen detayları,
 * okaliptüs yaprakları ve şampanya saten kurdele ile zarif botanik heykel.
 */

// Paylaşımlı malzemeler (mobil GPU performansı için tek örnek)
function createMaterials() {
  const lilyPetal = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.34,
    metalness: 0.02,
    clearcoat: 0.14,
    clearcoatRoughness: 0.45,
    sheen: 0.65,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color('#fff9ee'),
    emissive: new THREE.Color('#221f1a'),
    emissiveIntensity: 0.24,
    side: THREE.DoubleSide,
  });

  const rosePetal = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.42,
    metalness: 0.01,
    sheen: 0.85,
    sheenRoughness: 0.48,
    sheenColor: new THREE.Color('#ffffff'),
    emissive: new THREE.Color('#1f1c16'),
    emissiveIntensity: 0.22,
    side: THREE.DoubleSide,
  });

  const anther = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d49a3a'),
    roughness: 0.65,
    metalness: 0.08,
    emissive: new THREE.Color('#8c5a10'),
    emissiveIntensity: 0.42,
  });

  const filament = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#dfe7cf'),
    roughness: 0.55,
    emissive: new THREE.Color('#1b2416'),
    emissiveIntensity: 0.2,
  });

  const stem = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1f3b2c'),
    roughness: 0.72,
    metalness: 0.04,
  });

  const leaf = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.46,
    metalness: 0.05,
    clearcoat: 0.18,
    clearcoatRoughness: 0.5,
    side: THREE.DoubleSide,
  });

  const babysBreath = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fffdf8'),
    roughness: 0.35,
    emissive: new THREE.Color('#f2e7d5'),
    emissiveIntensity: 0.5,
  });

  const wrapOuter = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#121216'),
    roughness: 0.62,
    metalness: 0.08,
    sheen: 0.45,
    sheenColor: new THREE.Color('#4a4640'),
    side: THREE.DoubleSide,
  });

  const wrapInner = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#f0eadf'),
    roughness: 0.55,
    metalness: 0.02,
    sheen: 0.55,
    sheenColor: new THREE.Color('#ffffff'),
    emissive: new THREE.Color('#1b1814'),
    emissiveIntensity: 0.18,
    side: THREE.DoubleSide,
  });

  const ribbon = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#dfcaa5'),
    roughness: 0.32,
    metalness: 0.28,
    sheen: 0.8,
    sheenColor: new THREE.Color('#fff6e5'),
    emissive: new THREE.Color('#3d3019'),
    emissiveIntensity: 0.25,
    side: THREE.DoubleSide,
  });

  return {
    lilyPetal,
    rosePetal,
    anther,
    filament,
    stem,
    leaf,
    babysBreath,
    wrapOuter,
    wrapInner,
    ribbon,
  };
}

// ── BEYAZ LİLYUM YAPRAĞI GEOMETRİSİ (Parametrik) ──
function createLilyPetalGeometry(length = 0.78, maxWidth = 0.25, curlBack = 0.55) {
  const segU = 12;
  const segV = 18;
  const positions = [];
  const colors = [];
  const uvs = [];
  const indices = [];

  const throatColor = new THREE.Color('#c7d9b2');
  const midColor = new THREE.Color('#f7f4ec');
  const tipColor = new THREE.Color('#ffffff');
  const tmpColor = new THREE.Color();

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0: boğaz, 1: sivri uç
    // Doğal mızraksı lilyum formu
    const widthEnv = Math.sin(Math.pow(v, 0.72) * Math.PI) * (1 - 0.14 * v);
    const halfW = maxWidth * widthEnv;

    // Dışa açılıp uçta zarifçe geriye kıvrılan trompet yayı
    const bendAngle = v * (0.65 + curlBack * v * 1.15);
    const y = Math.sin(v * Math.PI * 0.58) * length * 0.78 - Math.pow(v, 3.2) * curlBack * 0.28;
    const z = Math.pow(v, 1.35) * length * (0.62 + curlBack * 0.36);

    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1; // -1..1
      const absU = Math.abs(u);

      // Orta damar oluğu + kenar hafif dalgalanma
      const midribDip = (1 - Math.exp(-absU * 3.5)) * 0.048 * Math.sin(v * Math.PI);
      const edgeRuffle =
        absU > 0.55
          ? Math.sin(v * Math.PI * 5.0) * 0.012 * (absU - 0.55) * Math.sin(v * Math.PI)
          : 0;

      const x = u * halfW;
      const cupLift = (absU * absU) * 0.055 * (1 - v * 0.45);
      const px = x;
      const py = y + midribDip + edgeRuffle - Math.sin(bendAngle) * cupLift * 0.3;
      const pz = z - cupLift * 0.55;

      positions.push(px, py, pz);
      uvs.push(iu / segU, v);

      // Boğazdan uca renk geçişi: uçuk adaçayı -> krem -> saf porselen beyazı
      if (v < 0.24) {
        tmpColor.copy(throatColor).lerp(midColor, v / 0.24);
      } else {
        tmpColor.copy(midColor).lerp(tipColor, Math.min(1, (v - 0.24) / 0.55));
      }
      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ── BEYAZ LİLYUM ÇİÇEĞİ (6 Taç Yaprak + 6 Altın Polenli Stamen + Pistil) ──
function createWhiteLily(mats, innerGeo, outerGeo, scale = 1.0) {
  const group = new THREE.Group();

  // 3 iç (daha geniş) + 3 dış (daha kıvrık) taç yaprak
  for (let i = 0; i < 6; i++) {
    const isInner = i % 2 === 0;
    const angle = (i / 6) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.y = angle;

    const petal = new THREE.Mesh(isInner ? innerGeo : outerGeo, mats.lilyPetal);
    petal.rotation.x = isInner ? 0.14 : 0.26;
    petal.position.y = isInner ? 0.02 : 0.0;
    pivot.add(petal);
    group.add(pivot);
  }

  // 6 zarif stamen + altın polen başları
  const antherGeo = new THREE.CapsuleGeometry(0.019, 0.052, 4, 8);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + 0.25;
    const spread = 0.16 + (i % 2) * 0.03;
    const h = 0.44 + (i % 2) * 0.04;

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.02, 0),
      new THREE.Vector3(Math.cos(angle) * spread * 0.45, h * 0.55, Math.sin(angle) * spread * 0.45),
      new THREE.Vector3(Math.cos(angle) * spread, h, Math.sin(angle) * spread),
    ]);

    const filMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.0065, 5, false), mats.filament);
    group.add(filMesh);

    const antherMesh = new THREE.Mesh(antherGeo, mats.anther);
    antherMesh.position.set(Math.cos(angle) * spread, h + 0.008, Math.sin(angle) * spread);
    antherMesh.rotation.set(0.65, angle, 0.85);
    group.add(antherMesh);
  }

  // Merkez pistil
  const pistilCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.02, 0),
    new THREE.Vector3(0.012, 0.28, 0.01),
    new THREE.Vector3(0.02, 0.52, 0.015),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(pistilCurve, 8, 0.01, 6, false), mats.filament));

  const stigma = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), mats.filament);
  stigma.position.set(0.02, 0.53, 0.015);
  stigma.scale.set(1.2, 0.8, 1.2);
  group.add(stigma);

  group.scale.setScalar(scale);
  return group;
}

// ── KAPALI LİLYUM TOMURCUĞU ──
function createLilyBud(mats, scale = 1.0) {
  const group = new THREE.Group();
  const budGeo = createLilyPetalGeometry(0.56, 0.13, -0.18);
  for (let i = 0; i < 3; i++) {
    const p = new THREE.Mesh(budGeo, mats.lilyPetal);
    p.rotation.y = (i / 3) * Math.PI * 2;
    p.rotation.x = -0.34;
    group.add(p);
  }
  group.scale.setScalar(scale);
  return group;
}

// ── BEYAZ GÜL YAPRAĞI GEOMETRİSİ (Kavisli & Uçtan Kıvrımlı) ──
function createRosePetalGeometry(width = 0.24, height = 0.28, cupDepth = 0.08, curlOut = 0.08) {
  const segU = 10;
  const segV = 12;
  const positions = [];
  const colors = [];
  const uvs = [];
  const indices = [];

  const innerTone = new THREE.Color('#ebe2d1');
  const outerTone = new THREE.Color('#ffffff');
  const tmpColor = new THREE.Color();

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    // Geniş yuvarlak gül yaprağı formu
    const widthEnv = Math.sin(Math.pow(v, 0.62) * Math.PI) * (0.82 + 0.35 * v);
    const halfW = width * 0.5 * widthEnv;

    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1;
      const u2 = u * u;

      // Kalp / yuvarlak üst kenar + hafif kase kıvrımı
      const topArch = Math.cos(u * Math.PI * 0.48) * 0.025 * v;
      const px = u * halfW;
      const py = v * height + topArch;

      // Kase şeklinde içe sarılma + üst dudakta dışa kıvrılma
      const cupZ = -cupDepth * (1 - u2) * Math.sin(v * Math.PI * 0.85);
      const lipCurl = Math.pow(Math.max(0, v - 0.55) / 0.45, 2.0) * curlOut * (1 - 0.35 * u2);
      const pz = cupZ + lipCurl;

      positions.push(px, py, pz);
      uvs.push(iu / segU, v);

      // Gülün iç sıcak şampanya-krem gölgesinden porselen beyaza
      tmpColor.copy(innerTone).lerp(outerTone, Math.pow(v, 0.72));
      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ── BEYAZ GÜL (26 Yapraklı Altın Açı Filotaksisi) ──
function createWhiteRose(mats, petalGeos, scale = 1.0) {
  const group = new THREE.Group();
  const goldenAngle = 2.39996323; // 137.5°
  const totalPetals = 26;

  // Sıkı merkez çekirdek
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), mats.rosePetal);
  core.scale.set(0.95, 1.25, 0.95);
  core.position.y = 0.08;
  group.add(core);

  for (let i = 0; i < totalPetals; i++) {
    const t = i / (totalPetals - 1); // 0: iç tomurcuk, 1: dış açık yaprak
    const angle = i * goldenAngle;
    const radius = 0.028 + Math.pow(t, 1.12) * 0.145;

    const geo = t < 0.34 ? petalGeos.inner : t < 0.68 ? petalGeos.mid : petalGeos.outer;
    const pivot = new THREE.Group();
    pivot.rotation.y = angle;

    const petal = new THREE.Mesh(geo, mats.rosePetal);
    petal.position.set(0, 0.01 + (1 - t) * 0.025, radius);
    // İçten dışa doğal açılma eğimi
    petal.rotation.x = 0.14 + Math.pow(t, 1.25) * 0.88;
    const pScale = 0.68 + t * 0.62;
    petal.scale.set(pScale, pScale * (0.95 + (1 - t) * 0.12), pScale);

    pivot.add(petal);
    group.add(pivot);
  }

  // Alt çanak yaprakları (kaliks)
  const sepalGeo = new THREE.ConeGeometry(0.032, 0.18, 4);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const sepal = new THREE.Mesh(sepalGeo, mats.stem);
    sepal.position.set(Math.cos(a) * 0.08, -0.02, Math.sin(a) * 0.08);
    sepal.rotation.set(Math.sin(a) * 1.15, a, -Math.cos(a) * 1.15);
    group.add(sepal);
  }

  group.scale.setScalar(scale);
  return group;
}

// ── OKALİPTÜS & LİLYUM YAPRAĞI GEOMETRİSİ ──
function createLeafGeometry(length = 0.62, width = 0.16) {
  const segU = 6;
  const segV = 12;
  const positions = [];
  const colors = [];
  const indices = [];

  const baseCol = new THREE.Color('#11261b');
  const tipCol = new THREE.Color('#28523d');
  const tmpCol = new THREE.Color();

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const w = Math.sin(v * Math.PI) * width * (1 - 0.2 * v);
    const y = v * length;
    const archZ = Math.pow(v, 1.8) * 0.18;

    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1;
      const fold = Math.abs(u) * 0.022;
      positions.push(u * w, y, archZ - fold);
      tmpCol.copy(baseCol).lerp(tipCol, v);
      colors.push(tmpCol.r, tmpCol.g, tmpCol.b);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ── CİPSO (BABY'S BREATH) ZARİF BEYAZ DALCIKLARI ──
function createBabysBreathCluster(mats) {
  const group = new THREE.Group();
  const dotGeo = new THREE.IcosahedronGeometry(0.022, 1);

  for (let i = 0; i < 11; i++) {
    const a = i * 2.399;
    const r = 0.05 + (i / 11) * 0.18;
    const y = 0.06 + (i % 4) * 0.075;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;

    const floret = new THREE.Mesh(dotGeo, mats.babysBreath);
    floret.position.set(x, y, z);
    floret.scale.setScalar(0.7 + (i % 3) * 0.25);
    group.add(floret);

    const twig = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.18, 0),
      new THREE.Vector3(x * 0.5, y * 0.4, z * 0.5),
      new THREE.Vector3(x, y, z),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(twig, 5, 0.004, 4, false), mats.stem));
  }
  return group;
}

// ── LÜKS MAT SİYAH & FİLDİŞİ BUKET KAĞIDI + ŞAMPANYA SATEN KURDELE ──
function createBouquetWrap(mats) {
  const wrapGroup = new THREE.Group();

  // Katlı fildişi iç tül/kağıt yakalıkları (çiçekleri arkadan ve yanlardan çerçeveler)
  const collarCount = 6;
  for (let i = 0; i < collarCount; i++) {
    const angle = (i / collarCount) * Math.PI * 2 + 0.3;
    const isBack = Math.sin(angle) < 0.25;
    const h = isBack ? 1.55 : 1.18;
    const cone = new THREE.CylinderGeometry(0.68, 0.16, h, 16, 1, true, -0.58, 1.16);
    const mesh = new THREE.Mesh(cone, i % 2 === 0 ? mats.wrapInner : mats.wrapOuter);
    mesh.position.y = -0.58 + (isBack ? 0.16 : -0.02);
    mesh.rotation.y = angle;
    mesh.rotation.z = Math.cos(angle) * 0.08;
    mesh.rotation.x = Math.sin(angle) * 0.08;
    wrapGroup.add(mesh);
  }

  // Alt konik mat siyah tutma sarımı
  const lowerWrap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.16, 1.25, 24, 1, false),
    mats.wrapOuter
  );
  lowerWrap.position.y = -1.25;
  wrapGroup.add(lowerWrap);

  // Şampanya saten bel kurdelesi
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.042, 12, 32), mats.ribbon);
  band.rotation.x = Math.PI / 2;
  band.position.y = -0.96;
  wrapGroup.add(band);

  // Zarif fiyonk kulakları
  for (const side of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.032, 10, 24), mats.ribbon);
    loop.position.set(side * 0.14, -0.96, 0.27);
    loop.scale.set(1.25, 0.72, 0.55);
    loop.rotation.set(0.2, side * -0.25, side * -0.28);
    wrapGroup.add(loop);

    // Sarkan kurdele uçları
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.04, -0.98, 0.27),
      new THREE.Vector3(side * 0.16, -1.32, 0.34),
      new THREE.Vector3(side * 0.22, -1.72, 0.28),
    ]);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.026, 6, false), mats.ribbon);
    tail.scale.set(1.3, 1.0, 0.28);
    wrapGroup.add(tail);
  }

  // Fiyonk orta düğümü
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 12), mats.ribbon);
  knot.position.set(0, -0.96, 0.28);
  knot.scale.set(1.1, 0.85, 0.8);
  wrapGroup.add(knot);

  return wrapGroup;
}

// ── ANA BUKET OLUŞTURUCU ──
export function createWhiteBouquet() {
  const root = new THREE.Group();
  const mats = createMaterials();

  const innerLilyGeo = createLilyPetalGeometry(0.82, 0.28, 0.48);
  const outerLilyGeo = createLilyPetalGeometry(0.80, 0.23, 0.62);

  const rosePetals = {
    inner: createRosePetalGeometry(0.17, 0.22, 0.065, 0.025),
    mid: createRosePetalGeometry(0.24, 0.27, 0.085, 0.065),
    outer: createRosePetalGeometry(0.30, 0.30, 0.095, 0.12),
  };
  const leafGeo = createLeafGeometry(0.68, 0.16);

  // Sap ekleme yardımcısı
  function addStem(toPos) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(toPos.x * 0.14, -1.55, toPos.z * 0.14),
      new THREE.Vector3(toPos.x * 0.42, -0.55, toPos.z * 0.42),
      toPos.clone(),
    ]);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.022, 6, false), mats.stem);
    root.add(mesh);
  }

  // 1) 5 ANA BEYAZ LİLYUM (Kubbe & 360° dolgun yerleşim)
  const lilyConfigs = [
    { pos: new THREE.Vector3(0.0, 0.96, 0.16), rot: [0.36, 0.15, 0.0], scale: 1.06 },
    { pos: new THREE.Vector3(-0.62, 0.68, 0.42), rot: [0.58, -0.68, 0.32], scale: 0.96 },
    { pos: new THREE.Vector3(0.64, 0.72, 0.36), rot: [0.54, 0.72, -0.28], scale: 0.98 },
    { pos: new THREE.Vector3(-0.46, 0.86, -0.46), rot: [-0.52, -2.35, 0.2], scale: 0.94 },
    { pos: new THREE.Vector3(0.50, 0.82, -0.44), rot: [-0.48, 2.38, -0.18], scale: 0.92 },
  ];

  for (const cfg of lilyConfigs) {
    const lily = createWhiteLily(mats, innerLilyGeo, outerLilyGeo, cfg.scale);
    lily.position.copy(cfg.pos);
    lily.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
    root.add(lily);
    addStem(cfg.pos);
  }

  // 2) 3 KAPALI LİLYUM TOMURCUĞU (Doğal yükseklik & siluet)
  const budConfigs = [
    { pos: new THREE.Vector3(-0.22, 1.32, -0.14), rot: [-0.15, 0.4, 0.22], scale: 0.88 },
    { pos: new THREE.Vector3(0.32, 1.26, -0.08), rot: [0.08, -0.5, -0.24], scale: 0.82 },
    { pos: new THREE.Vector3(0.04, 1.24, -0.52), rot: [-0.35, 3.1, 0.05], scale: 0.84 },
  ];
  for (const cfg of budConfigs) {
    const bud = createLilyBud(mats, cfg.scale);
    bud.position.copy(cfg.pos);
    bud.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
    root.add(bud);
    addStem(cfg.pos);
  }

  // 3) 9 HEYKELSİ BEYAZ GÜL (Lilyumların arasında kadife katmanlar)
  const roseConfigs = [
    { pos: new THREE.Vector3(0.02, 0.42, 0.68), rot: [0.76, 0.0, 0.0], scale: 1.08 },
    { pos: new THREE.Vector3(-0.42, 0.34, 0.56), rot: [0.72, -0.55, 0.22], scale: 1.02 },
    { pos: new THREE.Vector3(0.45, 0.36, 0.54), rot: [0.70, 0.58, -0.2], scale: 1.04 },
    { pos: new THREE.Vector3(-0.78, 0.28, 0.04), rot: [0.18, -1.5, 0.72], scale: 0.98 },
    { pos: new THREE.Vector3(0.80, 0.30, 0.02), rot: [0.14, 1.52, -0.70], scale: 0.98 },
    { pos: new THREE.Vector3(-0.28, 0.66, 0.22), rot: [0.35, -0.35, 0.15], scale: 0.94 },
    { pos: new THREE.Vector3(0.30, 0.62, 0.24), rot: [0.38, 0.35, -0.15], scale: 0.94 },
    { pos: new THREE.Vector3(-0.56, 0.38, -0.46), rot: [-0.62, -2.2, 0.3], scale: 0.96 },
    { pos: new THREE.Vector3(0.54, 0.40, -0.48), rot: [-0.60, 2.25, -0.28], scale: 0.96 },
    { pos: new THREE.Vector3(0.0, 0.48, -0.66), rot: [-0.74, 3.14, 0.0], scale: 1.02 },
  ];

  for (const cfg of roseConfigs) {
    const rose = createWhiteRose(mats, rosePetals, cfg.scale);
    rose.position.copy(cfg.pos);
    rose.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
    root.add(rose);
    addStem(cfg.pos);
  }

  // 4) CİPSO (BABY'S BREATH) ZARİF IŞIK NOKTALARI
  const cipsoPositions = [
    new THREE.Vector3(-0.58, 0.52, 0.46),
    new THREE.Vector3(0.60, 0.50, 0.44),
    new THREE.Vector3(0.0, 0.78, 0.42),
    new THREE.Vector3(-0.34, 0.92, -0.26),
    new THREE.Vector3(0.36, 0.88, -0.28),
    new THREE.Vector3(0.0, 0.58, -0.54),
  ];
  for (const pos of cipsoPositions) {
    const cluster = createBabysBreathCluster(mats);
    cluster.position.copy(pos);
    root.add(cluster);
  }

  // 5) ZÜMRÜT YEŞİLİ YAPRAKLAR (Beyaz çiçeklerin etrafında dramatik kontrast)
  const leafCount = 16;
  for (let i = 0; i < leafCount; i++) {
    const a = (i / leafCount) * Math.PI * 2 + 0.15;
    const r = 0.62 + (i % 3) * 0.12;
    const leaf = new THREE.Mesh(leafGeo, mats.leaf);
    leaf.position.set(Math.cos(a) * r * 0.55, 0.08 + (i % 2) * 0.16, Math.sin(a) * r * 0.55);
    leaf.rotation.y = -a + Math.PI * 0.5;
    leaf.rotation.x = 0.72 + (i % 3) * 0.16;
    leaf.scale.setScalar(0.88 + (i % 3) * 0.16);
    root.add(leaf);
  }

  // 6) LÜKS BUKET SARIMI VE ŞAMPANYA KURDELE
  root.add(createBouquetWrap(mats));

  // Buketin optik ağırlık merkezini sahnenin tam ortasına hizala
  root.position.y = 0.1;
  return root;
}

// ── ETKİLEŞİMLİ UÇUŞAN BEYAZ YAPRAK PARTİKÜL SİSTEMİ ──
export function createFloatingPetalsSystem(count = 64) {
  const group = new THREE.Group();
  const petalGeo = createRosePetalGeometry(0.15, 0.19, 0.04, 0.05);
  const petalMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.38,
    sheen: 0.75,
    sheenColor: new THREE.Color('#fff9ef'),
    emissive: new THREE.Color('#2c251c'),
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
  });

  const petals = [];
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(petalGeo, petalMat);
    const scale = 0.45 + Math.random() * 0.65;
    mesh.scale.setScalar(scale);

    const state = {
      mesh,
      baseAngle: Math.random() * Math.PI * 2,
      radius: 1.1 + Math.random() * 2.8,
      y: (Math.random() - 0.5) * 5.2,
      speedY: 0.14 + Math.random() * 0.24,
      speedOrbit: (Math.random() > 0.5 ? 1 : -1) * (0.14 + Math.random() * 0.28),
      rotSpeed: new THREE.Vector3(
        (Math.random() - 0.5) * 1.6,
        (Math.random() - 0.5) * 1.6,
        (Math.random() - 0.5) * 1.4
      ),
      burstVel: new THREE.Vector3(),
      burstLife: 0,
    };

    mesh.position.set(
      Math.cos(state.baseAngle) * state.radius,
      state.y,
      Math.sin(state.baseAngle) * state.radius
    );
    mesh.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);

    group.add(mesh);
    petals.push(state);
  }

  function triggerBurst(origin = new THREE.Vector3(0, 0.4, 0)) {
    for (let i = 0; i < petals.length; i++) {
      if (i % 2 !== 0 && Math.random() > 0.55) continue;
      const p = petals[i];
      p.mesh.position.set(
        origin.x + (Math.random() - 0.5) * 0.9,
        origin.y + (Math.random() - 0.5) * 0.8,
        origin.z + (Math.random() - 0.5) * 0.9
      );
      const theta = Math.random() * Math.PI * 2;
      const spd = 1.2 + Math.random() * 2.4;
      p.burstVel.set(Math.cos(theta) * spd, 0.8 + Math.random() * 2.1, Math.sin(theta) * spd);
      p.burstLife = 1.0;
    }
  }

  function update(dt, elapsed, visibility = 1.0, vortexBoost = 0.0) {
    group.visible = visibility > 0.01;
    if (!group.visible) return;
    petalMat.opacity = 0.92 * visibility;

    for (const p of petals) {
      if (p.burstLife > 0) {
        p.mesh.position.addScaledVector(p.burstVel, dt);
        p.burstVel.multiplyScalar(Math.pow(0.28, dt));
        p.burstVel.y -= 0.45 * dt;
        p.burstLife = Math.max(0, p.burstLife - dt * 0.34);
      } else {
        const orbitMult = 1 + vortexBoost * 2.6;
        p.baseAngle += p.speedOrbit * orbitMult * dt;
        p.y += (p.speedY * (vortexBoost > 0.2 ? 1.4 : -0.75)) * dt;
        if (p.y < -3.0) p.y = 3.0;
        if (p.y > 3.0) p.y = -3.0;

        const r = p.radius * (1 - vortexBoost * 0.28) + Math.sin(elapsed * 0.8 + p.baseAngle) * 0.18;
        p.mesh.position.set(Math.cos(p.baseAngle) * r, p.y, Math.sin(p.baseAngle) * r);
      }

      p.mesh.rotation.x += p.rotSpeed.x * dt;
      p.mesh.rotation.y += p.rotSpeed.y * dt;
      p.mesh.rotation.z += p.rotSpeed.z * dt;
    }
  }

  return { group, triggerBurst, update };
}
