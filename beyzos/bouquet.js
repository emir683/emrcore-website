import * as THREE from 'three';
import {
  createLilyPetalTextures,
  createRosePetalTextures,
  createLeafTextures,
  createPaperTextures,
  createRibbonTextures,
} from './textures.js';

/**
 * Yüksek Detaylı Prosedürel 3D Beyaz Lilyum & Beyaz Gül Buketi (PBR Dokulu)
 * - Damarlı & kabartmalı beyaz lilyumlar, altın polen başları ve çiy damlaları
 * - 32 yapraklı kadife beyaz bahçe gülleri
 * - Dallı okaliptüs yaprakları + parlak lilyum yaprakları + cipso dalcıkları
 * - Kıvrımlı mat siyah & inci-fildişi keten buket kağıdı + dokumalı şampanya saten fiyonk
 */

function createMaterials() {
  const lilyTex = createLilyPetalTextures();
  const roseTex = createRosePetalTextures();
  const leafTex = createLeafTextures();
  const blackPaperTex = createPaperTextures('#121216', '#282830');
  const ivoryPaperTex = createPaperTextures('#efe8dc', '#dfd5c3');
  const ribbonTex = createRibbonTextures();

  const lilyPetal = new THREE.MeshPhysicalMaterial({
    map: lilyTex.map,
    bumpMap: lilyTex.bumpMap,
    bumpScale: 0.024,
    roughnessMap: lilyTex.roughnessMap,
    roughness: 0.52,
    metalness: 0.02,
    clearcoat: 0.22,
    clearcoatRoughness: 0.36,
    sheen: 0.85,
    sheenRoughness: 0.45,
    sheenColor: new THREE.Color('#fff9ee'),
    emissive: new THREE.Color('#1d1a14'),
    emissiveIntensity: 0.22,
    envMapIntensity: 1.25,
    side: THREE.DoubleSide,
  });

  const rosePetal = new THREE.MeshPhysicalMaterial({
    map: roseTex.map,
    bumpMap: roseTex.bumpMap,
    bumpScale: 0.018,
    roughnessMap: roseTex.roughnessMap,
    roughness: 0.62,
    metalness: 0.01,
    clearcoat: 0.08,
    clearcoatRoughness: 0.55,
    sheen: 1.0,
    sheenRoughness: 0.48,
    sheenColor: new THREE.Color('#fffcf5'),
    emissive: new THREE.Color('#1c1813'),
    emissiveIntensity: 0.20,
    envMapIntensity: 1.15,
    side: THREE.DoubleSide,
  });

  // Sabah çiy damlası (kristal parlaklıkta mikro su damlaları)
  const dewdrop = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    roughness: 0.03,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    reflectivity: 1.0,
    ior: 1.333,
    transparent: true,
    opacity: 0.86,
    envMapIntensity: 2.2,
  });

  const anther = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d99932'),
    roughness: 0.78,
    metalness: 0.08,
    emissive: new THREE.Color('#9e620e'),
    emissiveIntensity: 0.48,
  });

  const filament = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#dce6ca'),
    roughness: 0.48,
    emissive: new THREE.Color('#1b2416'),
    emissiveIntensity: 0.2,
  });

  const stem = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1b3828'),
    roughness: 0.62,
    metalness: 0.05,
  });

  const leaf = new THREE.MeshPhysicalMaterial({
    map: leafTex.map,
    bumpMap: leafTex.bumpMap,
    bumpScale: 0.032,
    roughness: 0.36,
    metalness: 0.04,
    clearcoat: 0.38,
    clearcoatRoughness: 0.34,
    envMapIntensity: 1.3,
    side: THREE.DoubleSide,
  });

  const eucalyptusLeaf = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#3e6656'),
    bumpMap: leafTex.bumpMap,
    bumpScale: 0.015,
    roughness: 0.64,
    metalness: 0.02,
    sheen: 0.55,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color('#9ab8ab'),
    envMapIntensity: 1.05,
    side: THREE.DoubleSide,
  });

  const babysBreath = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#fffdf8'),
    roughness: 0.28,
    clearcoat: 0.3,
    emissive: new THREE.Color('#f4e8d4'),
    emissiveIntensity: 0.58,
  });

  const wrapOuter = new THREE.MeshPhysicalMaterial({
    map: blackPaperTex.map,
    bumpMap: blackPaperTex.bumpMap,
    bumpScale: 0.025,
    roughness: 0.66,
    metalness: 0.06,
    sheen: 0.45,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color('#5a534a'),
    envMapIntensity: 1.1,
    side: THREE.DoubleSide,
  });

  const wrapInner = new THREE.MeshPhysicalMaterial({
    map: ivoryPaperTex.map,
    bumpMap: ivoryPaperTex.bumpMap,
    bumpScale: 0.02,
    roughness: 0.58,
    metalness: 0.02,
    sheen: 0.65,
    sheenColor: new THREE.Color('#ffffff'),
    emissive: new THREE.Color('#191612'),
    emissiveIntensity: 0.16,
    envMapIntensity: 1.15,
    side: THREE.DoubleSide,
  });

  const ribbon = new THREE.MeshPhysicalMaterial({
    map: ribbonTex.map,
    bumpMap: ribbonTex.bumpMap,
    bumpScale: 0.018,
    roughness: 0.26,
    metalness: 0.32,
    clearcoat: 0.35,
    clearcoatRoughness: 0.28,
    sheen: 0.9,
    sheenColor: new THREE.Color('#fff7e6'),
    emissive: new THREE.Color('#3b2c15'),
    emissiveIntensity: 0.22,
    envMapIntensity: 1.65,
    side: THREE.DoubleSide,
  });

  return {
    lilyPetal,
    rosePetal,
    dewdrop,
    anther,
    filament,
    stem,
    leaf,
    eucalyptusLeaf,
    babysBreath,
    wrapOuter,
    wrapInner,
    ribbon,
  };
}

// ── YÜKSEK DETAYLI BEYAZ LİLYUM YAPRAĞI GEOMETRİSİ ──
function createLilyPetalGeometry(length = 0.84, maxWidth = 0.28, curlBack = 0.56, ruffleAmp = 0.018) {
  const segU = 16;
  const segV = 22;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const widthEnv = Math.sin(Math.pow(v, 0.70) * Math.PI) * (1 - 0.12 * v);
    const halfW = maxWidth * widthEnv;

    const bendAngle = v * (0.62 + curlBack * v * 1.2);
    const y = Math.sin(v * Math.PI * 0.58) * length * 0.80 - Math.pow(v, 3.1) * curlBack * 0.30;
    const z = Math.pow(v, 1.32) * length * (0.62 + curlBack * 0.38);

    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1;
      const absU = Math.abs(u);

      // Belirgin orta damar oluğu + kenarlarda zarif dalgalı (ruffled) lilyum kıvrımı
      const midribGroove = (1 - Math.exp(-absU * 4.2)) * 0.056 * Math.sin(v * Math.PI);
      const edgeRuffle =
        absU > 0.48
          ? Math.sin(v * Math.PI * 6.0 + u * 1.2) *
            ruffleAmp *
            ((absU - 0.48) / 0.52) *
            Math.sin(v * Math.PI)
          : 0;

      const x = u * halfW;
      const cupLift = absU * absU * 0.062 * (1 - v * 0.42);
      const px = x;
      const py = y + midribGroove + edgeRuffle - Math.sin(bendAngle) * cupLift * 0.28;
      const pz = z - cupLift * 0.56;

      positions.push(px, py, pz);
      uvs.push(iu / segU, v);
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
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ── BEYAZ LİLYUM ÇİÇEĞİ (6 Taç Yaprak + 6 Polenli Stamen + Pistil + Çiy Damlaları) ──
function createWhiteLily(mats, innerGeo, outerGeo, dewGeo, scale = 1.0, seed = 0) {
  const group = new THREE.Group();

  for (let i = 0; i < 6; i++) {
    const isInner = i % 2 === 0;
    const angle = (i / 6) * Math.PI * 2 + Math.sin(seed + i * 2.1) * 0.05;
    const pivot = new THREE.Group();
    pivot.rotation.y = angle;

    const petal = new THREE.Mesh(isInner ? innerGeo : outerGeo, mats.lilyPetal);
    petal.rotation.x = (isInner ? 0.13 : 0.27) + Math.cos(seed + i) * 0.03;
    petal.position.y = isInner ? 0.022 : 0.0;
    pivot.add(petal);

    // Bazı taç yapraklara minik parlayan sabah çiy damlaları yerleştir
    if ((i + Math.floor(seed)) % 2 === 0) {
      const dew = new THREE.Mesh(dewGeo, mats.dewdrop);
      dew.position.set(
        (i % 3 === 0 ? 1 : -1) * 0.065,
        0.38 + (i % 2) * 0.08,
        0.34 + (i % 2) * 0.06
      );
      dew.scale.set(1.0, 0.72, 1.25);
      pivot.add(dew);
    }

    group.add(pivot);
  }

  // 6 zarif kıvrımlı stamen + kadife altın polen başları
  const antherGeo = new THREE.CapsuleGeometry(0.021, 0.058, 5, 10);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + 0.25;
    const spread = 0.17 + (i % 2) * 0.032;
    const h = 0.46 + (i % 2) * 0.045;

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.02, 0),
      new THREE.Vector3(Math.cos(angle) * spread * 0.42, h * 0.58, Math.sin(angle) * spread * 0.42),
      new THREE.Vector3(Math.cos(angle) * spread, h, Math.sin(angle) * spread),
    ]);

    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.0068, 6, false), mats.filament));

    const antherMesh = new THREE.Mesh(antherGeo, mats.anther);
    antherMesh.position.set(Math.cos(angle) * spread, h + 0.008, Math.sin(angle) * spread);
    antherMesh.rotation.set(0.68, angle, 0.85);
    group.add(antherMesh);
  }

  // 3 loblu pistil & tepecik
  const pistilCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.02, 0),
    new THREE.Vector3(0.012, 0.30, 0.01),
    new THREE.Vector3(0.022, 0.55, 0.016),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(pistilCurve, 10, 0.011, 6, false), mats.filament));

  for (let j = 0; j < 3; j++) {
    const a = (j / 3) * Math.PI * 2;
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), mats.filament);
    lobe.position.set(0.022 + Math.cos(a) * 0.014, 0.56, 0.016 + Math.sin(a) * 0.014);
    group.add(lobe);
  }

  group.scale.setScalar(scale);
  return group;
}

// ── KAPALI LİLYUM TOMURCUĞU (Kabarık damarlı) ──
function createLilyBud(mats, scale = 1.0) {
  const group = new THREE.Group();
  const budGeo = createLilyPetalGeometry(0.58, 0.14, -0.20, 0.005);
  for (let i = 0; i < 3; i++) {
    const p = new THREE.Mesh(budGeo, mats.lilyPetal);
    p.rotation.y = (i / 3) * Math.PI * 2;
    p.rotation.x = -0.34;
    group.add(p);
  }
  group.scale.setScalar(scale);
  return group;
}

// ── YÜKSEK DETAYLI BEYAZ BAHÇE GÜLÜ YAPRAĞI ──
function createRosePetalGeometry(width = 0.24, height = 0.28, cupDepth = 0.085, curlOut = 0.085) {
  const segU = 14;
  const segV = 16;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const widthEnv = Math.sin(Math.pow(v, 0.60) * Math.PI) * (0.84 + 0.36 * v);
    const halfW = width * 0.5 * widthEnv;

    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1;
      const u2 = u * u;

      // Gül yaprağı üst kenar kalp kıvrımı + hafif doğal dalgalanma
      const topArch = Math.cos(u * Math.PI * 0.48) * 0.028 * v;
      const microWave = Math.sin(u * Math.PI * 2.5) * 0.007 * v * v;
      const px = u * halfW;
      const py = v * height + topArch + microWave;

      // Kase şeklinde içe sarılma + üst dudakta kadife dışa kıvrılma
      const cupZ = -cupDepth * (1 - u2) * Math.sin(v * Math.PI * 0.85);
      const lipCurl = Math.pow(Math.max(0, v - 0.50) / 0.50, 2.0) * curlOut * (1 - 0.32 * u2);
      const pz = cupZ + lipCurl;

      positions.push(px, py, pz);
      uvs.push(iu / segU, v);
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
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ── 32 KATMANLI KADİFE BEYAZ GÜL ──
function createWhiteRose(mats, petalGeos, dewGeo, scale = 1.0, seed = 0) {
  const group = new THREE.Group();
  const goldenAngle = 2.39996323;
  const totalPetals = 32;

  // Sıkı spiral iç tomurcuk çekirdeği
  for (let c = 0; c < 4; c++) {
    const innerBud = new THREE.Mesh(petalGeos.inner, mats.rosePetal);
    innerBud.rotation.y = (c / 4) * Math.PI * 2 + seed;
    innerBud.rotation.x = 0.04;
    innerBud.position.set(0, 0.03, 0.014);
    innerBud.scale.set(0.46, 0.56, 0.46);
    group.add(innerBud);
  }

  for (let i = 0; i < totalPetals; i++) {
    const t = i / (totalPetals - 1);
    const angle = i * goldenAngle + seed;
    const radius = 0.022 + Math.pow(t, 1.15) * 0.16;

    const geo = t < 0.32 ? petalGeos.inner : t < 0.66 ? petalGeos.mid : petalGeos.outer;
    const pivot = new THREE.Group();
    pivot.rotation.y = angle;

    const petal = new THREE.Mesh(geo, mats.rosePetal);
    petal.position.set(0, 0.012 + (1 - t) * 0.028, radius);
    petal.rotation.x = 0.10 + Math.pow(t, 1.28) * 0.94;
    const pScale = 0.62 + t * 0.68;
    petal.scale.set(pScale, pScale * (0.94 + (1 - t) * 0.14), pScale);

    pivot.add(petal);

    // Dış gül yapraklarından birine çiy damlası
    if (i === 27 || i === 30) {
      const dew = new THREE.Mesh(dewGeo, mats.dewdrop);
      dew.position.set(0.03 * (i === 27 ? 1 : -1), 0.19, radius + 0.11);
      dew.scale.set(0.85, 0.7, 0.85);
      pivot.add(dew);
    }

    group.add(pivot);
  }

  // 5 kıvrımlı yeşil çanak yaprak (kaliks)
  const sepalGeo = new THREE.ConeGeometry(0.036, 0.21, 5);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const sepal = new THREE.Mesh(sepalGeo, mats.stem);
    sepal.position.set(Math.cos(a) * 0.09, -0.02, Math.sin(a) * 0.09);
    sepal.rotation.set(Math.sin(a) * 1.18, a, -Math.cos(a) * 1.18);
    group.add(sepal);
  }

  group.scale.setScalar(scale);
  return group;
}

// ── DAMARLI LİLYUM YAPRAĞI ──
function createLeafGeometry(length = 0.72, width = 0.17) {
  const segU = 8;
  const segV = 14;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const w = Math.sin(v * Math.PI) * width * (1 - 0.18 * v);
    const y = v * length;
    const archZ = Math.pow(v, 1.85) * 0.22;

    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1;
      const fold = Math.abs(u) * 0.028;
      positions.push(u * w, y, archZ - fold);
      uvs.push(iu / segU, v);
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
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ── DALLI GÜMÜŞ OKALİPTÜS DALI (Lüks çiçekçi dokusu) ──
function createEucalyptusBranch(mats, length = 1.05) {
  const group = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.06, length * 0.45, 0.08),
    new THREE.Vector3(0.02, length, 0.22),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.009, 5, false), mats.stem));

  const roundLeafGeo = new THREE.CircleGeometry(0.11, 14);
  // Yaprağa hafif kase kavisi ver
  const posAttr = roundLeafGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    posAttr.setZ(i, -(x * x + y * y) * 1.4);
  }
  roundLeafGeo.computeVertexNormals();

  const pairs = 5;
  for (let i = 1; i <= pairs; i++) {
    const t = i / (pairs + 0.5);
    const pt = curve.getPoint(t);
    const sc = 1.05 - t * 0.42;
    for (const side of [-1, 1]) {
      const leaf = new THREE.Mesh(roundLeafGeo, mats.eucalyptusLeaf);
      leaf.position.set(pt.x + side * 0.085 * sc, pt.y, pt.z + 0.02);
      leaf.rotation.set(0.45 + t * 0.3, side * 0.55, side * -0.4);
      leaf.scale.setScalar(sc);
      group.add(leaf);
    }
  }

  return group;
}

// ── CİPSO (BABY'S BREATH) ZARİF BEYAZ DALCIKLARI ──
function createBabysBreathCluster(mats) {
  const group = new THREE.Group();
  const dotGeo = new THREE.IcosahedronGeometry(0.023, 1);

  for (let i = 0; i < 14; i++) {
    const a = i * 2.399;
    const r = 0.04 + (i / 14) * 0.21;
    const y = 0.05 + (i % 4) * 0.078;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;

    const floret = new THREE.Mesh(dotGeo, mats.babysBreath);
    floret.position.set(x, y, z);
    floret.scale.setScalar(0.68 + (i % 3) * 0.24);
    group.add(floret);

    const twig = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.18, 0),
      new THREE.Vector3(x * 0.5, y * 0.4, z * 0.5),
      new THREE.Vector3(x, y, z),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(twig, 5, 0.0038, 4, false), mats.stem));
  }
  return group;
}

// ── KIVRIMLI & PİLİLİ LÜKS KETEN BUKET KAĞIDI + DOKUMALI SATEN FİYONK ──
function createPleatedWrapSheet(topR, bottomR, height, arcLength, pleats = 7) {
  const geo = new THREE.CylinderGeometry(topR, bottomR, height, 28, 12, true, -arcLength / 2, arcLength);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const normY = (y + height / 2) / height; // 0: alt, 1: üst ağız
    const angle = Math.atan2(x, z);

    // Yukarı çıktıkça belirginleşen doğal çiçekçi kağıdı kıvrımları & hafif dalgalı üst ağız
    const pleatWave = Math.sin(angle * pleats * 3.0) * 0.055 * Math.pow(normY, 1.35);
    const flare = Math.pow(normY, 2.2) * 0.14;
    const r = Math.hypot(x, z);
    const newR = r + pleatWave + flare;
    const topCrinkle = Math.cos(angle * pleats * 1.5) * 0.075 * Math.pow(normY, 2.0);

    if (r > 0.0001) {
      pos.setX(i, (x / r) * newR);
      pos.setZ(i, (z / r) * newR);
    }
    pos.setY(i, y + topCrinkle);
  }
  geo.computeVertexNormals();
  return geo;
}

function createBouquetWrap(mats) {
  const wrapGroup = new THREE.Group();

  // Katlı kıvrımlı buket kağıtları (dış mat siyah keten, iç inci-fildişi tül kağıt)
  const outerSheetGeo = createPleatedWrapSheet(0.76, 0.18, 1.62, 1.32, 6);
  const innerSheetGeo = createPleatedWrapSheet(0.70, 0.17, 1.54, 1.24, 8);
  const frontSheetGeo = createPleatedWrapSheet(0.58, 0.18, 1.22, 1.25, 5);

  const collarCount = 6;
  for (let i = 0; i < collarCount; i++) {
    const angle = (i / collarCount) * Math.PI * 2 + 0.25;
    const isBack = Math.cos(angle) < 0.2;

    // Dış siyah keten katmanı
    const outerMesh = new THREE.Mesh(isBack ? outerSheetGeo : frontSheetGeo, mats.wrapOuter);
    outerMesh.position.y = isBack ? -0.44 : -0.66;
    outerMesh.rotation.y = angle;
    wrapGroup.add(outerMesh);

    // İç inci-fildişi katmanı (hafif yukarıdan görünür — kontrast)
    const innerMesh = new THREE.Mesh(innerSheetGeo, mats.wrapInner);
    innerMesh.position.y = isBack ? -0.36 : -0.58;
    innerMesh.rotation.y = angle + 0.28;
    innerMesh.scale.setScalar(isBack ? 0.96 : 0.84);
    wrapGroup.add(innerMesh);
  }

  // Alt konik mat siyah tutma sarımı (hafif dokulu)
  const lowerWrap = new THREE.Mesh(
    createPleatedWrapSheet(0.32, 0.15, 1.18, Math.PI * 2, 10),
    mats.wrapOuter
  );
  lowerWrap.position.y = -1.26;
  wrapGroup.add(lowerWrap);

  // Dokumalı şampanya saten bel kuşağı (çift sarımlı)
  for (const dy of [-0.93, -1.00]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.036, 14, 40), mats.ribbon);
    band.rotation.x = Math.PI / 2;
    band.position.y = dy;
    wrapGroup.add(band);
  }

  // Heykelsi 3D saten fiyonk kulakları (geniş yassı kurdele profili)
  for (const side of [-1, 1]) {
    const loopCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.96, 0.26),
      new THREE.Vector3(side * 0.22, -0.84, 0.34),
      new THREE.Vector3(side * 0.34, -0.98, 0.28),
      new THREE.Vector3(side * 0.20, -1.10, 0.30),
      new THREE.Vector3(0, -0.98, 0.26),
    ]);
    const loopGeo = new THREE.TubeGeometry(loopCurve, 24, 0.044, 10, false);
    const loopMesh = new THREE.Mesh(loopGeo, mats.ribbon);
    loopMesh.scale.set(1.0, 1.15, 0.38);
    wrapGroup.add(loopMesh);

    // Dalgalı sarkan kurdele uçları
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.04, -0.98, 0.28),
      new THREE.Vector3(side * 0.14, -1.28, 0.38),
      new THREE.Vector3(side * 0.24, -1.58, 0.32),
      new THREE.Vector3(side * 0.20, -1.86, 0.36),
    ]);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 18, 0.034, 8, false), mats.ribbon);
    tail.scale.set(1.45, 1.0, 0.22);
    wrapGroup.add(tail);
  }

  // Saten düğüm
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.064, 14, 14), mats.ribbon);
  knot.position.set(0, -0.96, 0.28);
  knot.scale.set(1.18, 0.88, 0.72);
  wrapGroup.add(knot);

  return wrapGroup;
}

// ── ANA BUKET OLUŞTURUCU ──
export function createWhiteBouquet() {
  const root = new THREE.Group();
  const mats = createMaterials();

  const innerLilyGeo = createLilyPetalGeometry(0.86, 0.29, 0.48, 0.018);
  const outerLilyGeo = createLilyPetalGeometry(0.84, 0.24, 0.64, 0.014);
  const dewGeo = new THREE.SphereGeometry(0.017, 10, 10);

  const rosePetals = {
    inner: createRosePetalGeometry(0.16, 0.21, 0.068, 0.024),
    mid: createRosePetalGeometry(0.24, 0.27, 0.088, 0.068),
    outer: createRosePetalGeometry(0.31, 0.31, 0.098, 0.13),
  };
  const leafGeo = createLeafGeometry(0.74, 0.17);

  function addStem(toPos) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(toPos.x * 0.14, -1.55, toPos.z * 0.14),
      new THREE.Vector3(toPos.x * 0.42, -0.55, toPos.z * 0.42),
      toPos.clone(),
    ]);
    root.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.022, 6, false), mats.stem));
  }

  // 1) 5 ANA BEYAZ LİLYUM (Damarlı, çiy damlalı, 360° dolgun kompozisyon)
  const lilyConfigs = [
    { pos: new THREE.Vector3(0.0, 0.98, 0.18), rot: [0.36, 0.15, 0.0], scale: 1.08 },
    { pos: new THREE.Vector3(-0.64, 0.70, 0.42), rot: [0.58, -0.68, 0.32], scale: 0.98 },
    { pos: new THREE.Vector3(0.66, 0.72, 0.38), rot: [0.54, 0.72, -0.28], scale: 1.00 },
    { pos: new THREE.Vector3(-0.48, 0.88, -0.46), rot: [-0.52, -2.35, 0.2], scale: 0.96 },
    { pos: new THREE.Vector3(0.50, 0.84, -0.46), rot: [-0.48, 2.38, -0.18], scale: 0.94 },
  ];

  lilyConfigs.forEach((cfg, idx) => {
    const lily = createWhiteLily(mats, innerLilyGeo, outerLilyGeo, dewGeo, cfg.scale, idx * 1.7);
    lily.position.copy(cfg.pos);
    lily.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
    root.add(lily);
    addStem(cfg.pos);
  });

  // 2) 3 KAPALI LİLYUM TOMURCUĞU
  const budConfigs = [
    { pos: new THREE.Vector3(-0.22, 1.36, -0.14), rot: [-0.15, 0.4, 0.22], scale: 0.90 },
    { pos: new THREE.Vector3(0.32, 1.30, -0.08), rot: [0.08, -0.5, -0.24], scale: 0.84 },
    { pos: new THREE.Vector3(0.04, 1.28, -0.52), rot: [-0.35, 3.1, 0.05], scale: 0.86 },
  ];
  for (const cfg of budConfigs) {
    const bud = createLilyBud(mats, cfg.scale);
    bud.position.copy(cfg.pos);
    bud.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
    root.add(bud);
    addStem(cfg.pos);
  }

  // 3) 10 HEYKELSİ 32-KATMANLI BEYAZ GÜL
  const roseConfigs = [
    { pos: new THREE.Vector3(0.02, 0.42, 0.70), rot: [0.76, 0.0, 0.0], scale: 1.12 },
    { pos: new THREE.Vector3(-0.44, 0.34, 0.58), rot: [0.72, -0.55, 0.22], scale: 1.05 },
    { pos: new THREE.Vector3(0.46, 0.36, 0.56), rot: [0.70, 0.58, -0.2], scale: 1.06 },
    { pos: new THREE.Vector3(-0.80, 0.28, 0.04), rot: [0.18, -1.5, 0.72], scale: 1.00 },
    { pos: new THREE.Vector3(0.82, 0.30, 0.02), rot: [0.14, 1.52, -0.70], scale: 1.00 },
    { pos: new THREE.Vector3(-0.28, 0.66, 0.24), rot: [0.35, -0.35, 0.15], scale: 0.96 },
    { pos: new THREE.Vector3(0.30, 0.62, 0.24), rot: [0.38, 0.35, -0.15], scale: 0.96 },
    { pos: new THREE.Vector3(-0.56, 0.38, -0.48), rot: [-0.62, -2.2, 0.3], scale: 0.98 },
    { pos: new THREE.Vector3(0.56, 0.40, -0.48), rot: [-0.60, 2.25, -0.28], scale: 0.98 },
    { pos: new THREE.Vector3(0.0, 0.48, -0.68), rot: [-0.74, 3.14, 0.0], scale: 1.04 },
  ];

  roseConfigs.forEach((cfg, idx) => {
    const rose = createWhiteRose(mats, rosePetals, dewGeo, cfg.scale, idx * 1.1);
    rose.position.copy(cfg.pos);
    rose.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
    root.add(rose);
    addStem(cfg.pos);
  });

  // 4) CİPSO (BABY'S BREATH) ZARİF IŞIK NOKTALARI
  const cipsoPositions = [
    new THREE.Vector3(-0.58, 0.52, 0.48),
    new THREE.Vector3(0.62, 0.50, 0.46),
    new THREE.Vector3(0.0, 0.80, 0.44),
    new THREE.Vector3(-0.36, 0.94, -0.26),
    new THREE.Vector3(0.38, 0.90, -0.28),
    new THREE.Vector3(0.0, 0.58, -0.56),
  ];
  for (const pos of cipsoPositions) {
    const cluster = createBabysBreathCluster(mats);
    cluster.position.copy(pos);
    root.add(cluster);
  }

  // 5) DALLI GÜMÜŞ OKALİPTÜS DALLARI (Zarif dikey botanik çerçeve)
  const eucAngles = [-2.4, -1.5, -0.6, 0.6, 1.5, 2.4];
  eucAngles.forEach((a, idx) => {
    const branch = createEucalyptusBranch(mats, 0.95 + (idx % 2) * 0.24);
    branch.position.set(Math.sin(a) * 0.42, 0.16, Math.cos(a) * 0.42);
    branch.rotation.set(Math.cos(a) * 0.35, a, -Math.sin(a) * 0.35);
    root.add(branch);
  });

  // 6) PARLAK DAMARLI ZÜMRÜT LİLYUM YAPRAKLARI
  const leafCount = 18;
  for (let i = 0; i < leafCount; i++) {
    const a = (i / leafCount) * Math.PI * 2 + 0.12;
    const r = 0.64 + (i % 3) * 0.12;
    const leaf = new THREE.Mesh(leafGeo, mats.leaf);
    leaf.position.set(Math.cos(a) * r * 0.54, 0.08 + (i % 2) * 0.16, Math.sin(a) * r * 0.54);
    leaf.rotation.y = -a + Math.PI * 0.5;
    leaf.rotation.x = 0.74 + (i % 3) * 0.15;
    leaf.scale.setScalar(0.88 + (i % 3) * 0.16);
    root.add(leaf);
  }

  // 7) KIVRIMLI LÜKS BUKET SARIMI + SATEN FİYONK
  root.add(createBouquetWrap(mats));

  root.position.y = 0.1;
  return root;
}

// ── ETKİLEŞİMLİ UÇUŞAN DOKULU BEYAZ YAPRAK PARTİKÜL SİSTEMİ ──
export function createFloatingPetalsSystem(count = 72) {
  const group = new THREE.Group();
  const roseTex = createRosePetalTextures();
  const petalGeo = createRosePetalGeometry(0.16, 0.20, 0.045, 0.055);
  const petalMat = new THREE.MeshPhysicalMaterial({
    map: roseTex.map,
    bumpMap: roseTex.bumpMap,
    bumpScale: 0.012,
    roughness: 0.42,
    sheen: 0.85,
    sheenColor: new THREE.Color('#fff9ef'),
    emissive: new THREE.Color('#2c2419'),
    emissiveIntensity: 0.32,
    transparent: true,
    opacity: 0.94,
    side: THREE.DoubleSide,
  });

  const petals = [];
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(petalGeo, petalMat);
    const scale = 0.42 + Math.random() * 0.68;
    mesh.scale.setScalar(scale);

    const state = {
      mesh,
      baseAngle: Math.random() * Math.PI * 2,
      radius: 1.05 + Math.random() * 2.9,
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
      const spd = 1.2 + Math.random() * 2.5;
      p.burstVel.set(Math.cos(theta) * spd, 0.85 + Math.random() * 2.15, Math.sin(theta) * spd);
      p.burstLife = 1.0;
    }
  }

  function update(dt, elapsed, visibility = 1.0, vortexBoost = 0.0) {
    group.visible = visibility > 0.01;
    if (!group.visible) return;
    petalMat.opacity = 0.94 * visibility;

    for (const p of petals) {
      if (p.burstLife > 0) {
        p.mesh.position.addScaledVector(p.burstVel, dt);
        p.burstVel.multiplyScalar(Math.pow(0.28, dt));
        p.burstVel.y -= 0.45 * dt;
        p.burstLife = Math.max(0, p.burstLife - dt * 0.34);
      } else {
        const orbitMult = 1 + vortexBoost * 2.6;
        p.baseAngle += p.speedOrbit * orbitMult * dt;
        p.y += p.speedY * (vortexBoost > 0.2 ? 1.4 : -0.75) * dt;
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
