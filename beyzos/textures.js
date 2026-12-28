import * as THREE from 'three';

/**
 * Prosedürel PBR Doku ve Stüdyo Ortam Haritası (textures.js)
 * Sıfır harici resim dosyasıyla gerçekçi yaprak damarları, kadife gül dokusu,
 * okaliptüs yaprağı, keten buket kağıdı, saten kurdele, kraterli Ay ve washi şemsiye dokuları üretir.
 */

// ── STÜDYO PMREM ORTAM HARİTASI (IBL — Beyaz çiçeklerin ve çiy damlalarının canlı yansıması için) ──
export function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x050508);

  // Üst sıcak şampanya softbox
  const topBox = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff4e0), side: THREE.DoubleSide })
  );
  topBox.position.set(0, 8, 2);
  topBox.rotation.x = Math.PI / 2;
  envScene.add(topBox);

  // Sol serin ay ışığı rim şeridi (porselen kenar parıltısı)
  const leftStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xc9dfff), side: THREE.DoubleSide })
  );
  leftStrip.position.set(-9, 1, -2);
  leftStrip.rotation.y = Math.PI / 2.2;
  envScene.add(leftStrip);

  // Sağ sıcak fildişi dolgu paneli
  const rightStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfbe8cc), side: THREE.DoubleSide })
  );
  rightStrip.position.set(9, 2, 3);
  rightStrip.rotation.y = -Math.PI / 2.4;
  envScene.add(rightStrip);

  // Arka ince altın parıltı şeridi (yarı saydam arka ışık hissi)
  const backRim = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 4),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xf3d7a8), side: THREE.DoubleSide })
  );
  backRim.position.set(0, 3, -10);
  envScene.add(backRim);

  // Alt yumuşak koyu yansıtıcı (gölgelerin çamur gibi olmaması için)
  const bottomBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0x1a1920), side: THREE.DoubleSide })
  );
  bottomBounce.position.set(0, -8, 0);
  bottomBounce.rotation.x = -Math.PI / 2;
  envScene.add(bottomBounce);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

// Yardımcı: Deterministik hafif gürültü
function hash2d(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

// ── 1. BEYAZ LİLYUM YAPRAĞI PBR SETİ (Albedo + Damar Bump + Roughness) ──
export function createLilyPetalTextures() {
  const size = 512;

  // ALBEDO
  const cMap = document.createElement('canvas');
  cMap.width = size;
  cMap.height = size;
  const ctx = cMap.getContext('2d');

  // Boğazdan uca zarif renk geçişi (uçuk adaçayı -> krem -> porselen beyaz)
  const grad = ctx.createLinearGradient(0, size, 0, 0);
  grad.addColorStop(0.0, '#c8d9b0');
  grad.addColorStop(0.16, '#eef2e2');
  grad.addColorStop(0.38, '#faf8f2');
  grad.addColorStop(1.0, '#ffffff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Orta damar (hafif yeşilimsi-fildişi oluk)
  const midGrad = ctx.createLinearGradient(size * 0.44, 0, size * 0.56, 0);
  midGrad.addColorStop(0, 'rgba(180,198,155,0)');
  midGrad.addColorStop(0.5, 'rgba(176,196,148,0.34)');
  midGrad.addColorStop(1, 'rgba(180,198,155,0)');
  ctx.fillStyle = midGrad;
  ctx.fillRect(size * 0.44, size * 0.2, size * 0.12, size * 0.8);

  // Paralel yayılan ince lilyum damarları
  for (let i = -14; i <= 14; i++) {
    const t = i / 14;
    ctx.beginPath();
    ctx.moveTo(size * (0.5 + t * 0.08), size);
    ctx.bezierCurveTo(
      size * (0.5 + t * 0.36),
      size * 0.62,
      size * (0.5 + t * 0.44),
      size * 0.32,
      size * (0.5 + t * 0.06),
      0
    );
    ctx.strokeStyle = i === 0 ? 'rgba(165,186,138,0.42)' : 'rgba(218,214,204,0.35)';
    ctx.lineWidth = i === 0 ? 3.5 : 1.4;
    ctx.stroke();
  }

  // Lilyum boğazındaki çok zarif inci/fildişi papillalar (botanik detay)
  for (let i = 0; i < 65; i++) {
    const px = size * (0.34 + hash2d(i, 1) * 0.32);
    const py = size * (0.56 + hash2d(i, 2) * 0.34);
    const r = 1.6 + hash2d(i, 3) * 2.6;
    ctx.fillStyle = 'rgba(205, 198, 168, 0.34)';
    ctx.beginPath();
    ctx.ellipse(px, py, r * 0.7, r * 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // BUMP MAP (Orta damar + paralel damar kabartmaları + ipeksi mikro doku)
  const bMap = document.createElement('canvas');
  bMap.width = size;
  bMap.height = size;
  const bCtx = bMap.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = -18; i <= 18; i++) {
    const t = i / 18;
    bCtx.beginPath();
    bCtx.moveTo(size * (0.5 + t * 0.07), size);
    bCtx.bezierCurveTo(
      size * (0.5 + t * 0.38),
      size * 0.62,
      size * (0.5 + t * 0.45),
      size * 0.30,
      size * (0.5 + t * 0.05),
      0
    );
    bCtx.strokeStyle = i === 0 ? 'rgba(235,235,235,0.9)' : 'rgba(200,200,200,0.48)';
    bCtx.lineWidth = i === 0 ? 7 : 2.2;
    bCtx.stroke();

    // Damar yanı ince gölge kanalı
    bCtx.strokeStyle = 'rgba(70,70,70,0.22)';
    bCtx.lineWidth = 1.0;
    bCtx.stroke();
  }

  // İpeksi hücre mikro dokusu
  for (let i = 0; i < 2400; i++) {
    const x = hash2d(i, 11) * size;
    const y = hash2d(i, 12) * size;
    const v = 112 + Math.floor(hash2d(i, 13) * 32);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(x, y, 2, 4);
  }

  // ROUGHNESS MAP (Boğaz hafif mumsu parlak, yaprak yüzeyi kadife mat-ipek)
  const rMap = document.createElement('canvas');
  rMap.width = size;
  rMap.height = size;
  const rCtx = rMap.getContext('2d');
  const rGrad = rCtx.createLinearGradient(0, size, 0, 0);
  rGrad.addColorStop(0.0, '#444444'); // daha parlak boğaz
  rGrad.addColorStop(0.35, '#787878');
  rGrad.addColorStop(1.0, '#969696'); // ipeksi kadife uç
  rCtx.fillStyle = rGrad;
  rCtx.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bMap);
  const roughnessMap = new THREE.CanvasTexture(rMap);

  return { map, bumpMap, roughnessMap };
}

// ── 2. BEYAZ GÜL YAPRAĞI PBR SETİ (Kadife Damarlı & Sıcak Krem Kalpli) ──
export function createRosePetalTextures() {
  const size = 512;

  const cMap = document.createElement('canvas');
  cMap.width = size;
  cMap.height = size;
  const ctx = cMap.getContext('2d');

  // Alt sıcak şampanya-krem -> üst saf kar beyazı
  const grad = ctx.createRadialGradient(size * 0.5, size * 0.96, 18, size * 0.5, size * 0.65, size * 0.92);
  grad.addColorStop(0.0, '#e3d6be');
  grad.addColorStop(0.28, '#f4ede0');
  grad.addColorStop(0.68, '#fcfbf8');
  grad.addColorStop(1.0, '#ffffff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Yelpaze şeklinde ince gül yaprağı damarları
  for (let i = -16; i <= 16; i++) {
    const t = i / 16;
    ctx.beginPath();
    ctx.moveTo(size * 0.5, size);
    ctx.quadraticCurveTo(
      size * (0.5 + t * 0.34),
      size * 0.52,
      size * (0.5 + t * 0.58),
      size * (0.04 + Math.abs(t) * 0.14)
    );
    ctx.strokeStyle = 'rgba(216, 206, 190, 0.28)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  // BUMP MAP (Kadife yumuşak doku + yelpaze damarlar)
  const bMap = document.createElement('canvas');
  bMap.width = size;
  bMap.height = size;
  const bCtx = bMap.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = -20; i <= 20; i++) {
    const t = i / 20;
    bCtx.beginPath();
    bCtx.moveTo(size * 0.5, size);
    bCtx.quadraticCurveTo(
      size * (0.5 + t * 0.35),
      size * 0.50,
      size * (0.5 + t * 0.62),
      size * (0.03 + Math.abs(t) * 0.16)
    );
    bCtx.strokeStyle = 'rgba(182, 182, 182, 0.42)';
    bCtx.lineWidth = 2.0;
    bCtx.stroke();
  }

  // Kadife gül dokusu (mikro hücre tanecikleri)
  for (let i = 0; i < 3600; i++) {
    const x = hash2d(i, 21) * size;
    const y = hash2d(i, 22) * size;
    const v = 104 + Math.floor(hash2d(i, 23) * 48);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(x, y, 2, 2);
  }

  // ROUGHNESS MAP
  const rMap = document.createElement('canvas');
  rMap.width = size;
  rMap.height = size;
  const rCtx = rMap.getContext('2d');
  const rGrad = rCtx.createLinearGradient(0, size, 0, 0);
  rGrad.addColorStop(0.0, '#9c9c9c');
  rGrad.addColorStop(0.7, '#7c7c7c');
  rGrad.addColorStop(1.0, '#626262'); // kıvrılan üst dudakta hafif ipek parlama
  rCtx.fillStyle = rGrad;
  rCtx.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  return {
    map,
    bumpMap: new THREE.CanvasTexture(bMap),
    roughnessMap: new THREE.CanvasTexture(rMap),
  };
}

// ── 3. ZÜMRÜT YAPRAK & OKALİPTÜS PBR SETİ ──
export function createLeafTextures() {
  const size = 512;

  const cMap = document.createElement('canvas');
  cMap.width = size;
  cMap.height = size;
  const ctx = cMap.getContext('2d');

  const grad = ctx.createLinearGradient(0, size, 0, 0);
  grad.addColorStop(0.0, '#102419');
  grad.addColorStop(0.55, '#1d402e');
  grad.addColorStop(1.0, '#2c5a42');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Hafif mumsu okaliptüs buğusu
  for (let i = 0; i < 40; i++) {
    const x = hash2d(i, 31) * size;
    const y = hash2d(i, 32) * size;
    const r = 30 + hash2d(i, 33) * 70;
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, 'rgba(130, 175, 152, 0.08)');
    g.addColorStop(1, 'rgba(20, 45, 32, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Orta damar + tüy yan damarlar
  const bMap = document.createElement('canvas');
  bMap.width = size;
  bMap.height = size;
  const bCtx = bMap.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Ana orta damar
  ctx.strokeStyle = 'rgba(128, 178, 145, 0.42)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(size * 0.5, size);
  ctx.lineTo(size * 0.5, 0);
  ctx.stroke();

  bCtx.strokeStyle = '#e8e8e8';
  bCtx.lineWidth = 8;
  bCtx.beginPath();
  bCtx.moveTo(size * 0.5, size);
  bCtx.lineTo(size * 0.5, 0);
  bCtx.stroke();

  // Yan damarlar
  for (let i = 1; i <= 14; i++) {
    const yStart = size * (1 - i / 15.5);
    const yEnd = yStart - size * 0.14;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(size * 0.5, yStart);
      ctx.quadraticCurveTo(size * (0.5 + side * 0.22), yStart - 16, size * (0.5 + side * 0.48), yEnd);
      ctx.strokeStyle = 'rgba(116, 165, 134, 0.28)';
      ctx.lineWidth = 2;
      ctx.stroke();

      bCtx.beginPath();
      bCtx.moveTo(size * 0.5, yStart);
      bCtx.quadraticCurveTo(size * (0.5 + side * 0.22), yStart - 16, size * (0.5 + side * 0.48), yEnd);
      bCtx.strokeStyle = 'rgba(210, 210, 210, 0.65)';
      bCtx.lineWidth = 3;
      bCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  return {
    map,
    bumpMap: new THREE.CanvasTexture(bMap),
  };
}

// ── 4. KETEN / PAMUKLU BUKET KAĞIDI DOKUSU ──
export function createPaperTextures(baseHex = '#141418', accentHex = '#232329') {
  const size = 256;
  const cMap = document.createElement('canvas');
  cMap.width = size;
  cMap.height = size;
  const ctx = cMap.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const bMap = document.createElement('canvas');
  bMap.width = size;
  bMap.height = size;
  const bCtx = bMap.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Keten dokuma lifleri
  for (let y = 0; y < size; y += 3) {
    const a = 0.04 + hash2d(y, 41) * 0.06;
    ctx.fillStyle = accentHex;
    ctx.globalAlpha = a;
    ctx.fillRect(0, y, size, 1);

    const bv = 115 + Math.floor(hash2d(y, 42) * 28);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(0, y, size, 1);
  }
  for (let x = 0; x < size; x += 3) {
    const a = 0.04 + hash2d(x, 43) * 0.06;
    ctx.fillStyle = accentHex;
    ctx.globalAlpha = a;
    ctx.fillRect(x, 0, 1, size);

    const bv = 115 + Math.floor(hash2d(x, 44) * 28);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, 0, 1, size);
  }
  ctx.globalAlpha = 1;

  // İnce katlanma çizgileri
  for (let i = 0; i < 6; i++) {
    const x1 = hash2d(i, 45) * size;
    const x2 = hash2d(i, 46) * size;
    bCtx.strokeStyle = 'rgba(210,210,210,0.3)';
    bCtx.lineWidth = 2;
    bCtx.beginPath();
    bCtx.moveTo(x1, 0);
    bCtx.lineTo(x2, size);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);

  const bumpMap = new THREE.CanvasTexture(bMap);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  return { map, bumpMap };
}

// ── 5. ŞAMPANYA SATEN KURDELE DOKUSU (İpek Twill + Altın Kenar Dikişi) ──
export function createRibbonTextures() {
  const size = 256;
  const cMap = document.createElement('canvas');
  cMap.width = size;
  cMap.height = size;
  const ctx = cMap.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0.0, '#c8ae7d');
  grad.addColorStop(0.12, '#e6d3b1');
  grad.addColorStop(0.5, '#f4e6cb');
  grad.addColorStop(0.88, '#e6d3b1');
  grad.addColorStop(1.0, '#c8ae7d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const bMap = document.createElement('canvas');
  bMap.width = size;
  bMap.height = size;
  const bCtx = bMap.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Diyagonal ipek dokuma çizgileri
  for (let i = -size; i < size * 2; i += 4) {
    ctx.strokeStyle = 'rgba(255, 250, 238, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size * 0.4, size);
    ctx.stroke();

    bCtx.strokeStyle = 'rgba(168, 168, 168, 0.45)';
    bCtx.lineWidth = 1.2;
    bCtx.beginPath();
    bCtx.moveTo(i, 0);
    bCtx.lineTo(i + size * 0.4, size);
    bCtx.stroke();
  }

  // Altın kenar şeritleri
  ctx.fillStyle = 'rgba(255, 238, 198, 0.85)';
  ctx.fillRect(0, 10, size, 4);
  ctx.fillRect(0, size - 14, size, 4);

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 1);

  const bumpMap = new THREE.CanvasTexture(bMap);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(4, 1);

  return { map, bumpMap };
}

// ── 6. YÜKSEK DETAYLI KRATERLİ AY PBR SETİ (Albedo + Bump) ──
export function createMoonPBRTextures() {
  const size = 512;

  const cMap = document.createElement('canvas');
  cMap.width = size;
  cMap.height = size;
  const ctx = cMap.getContext('2d');
  ctx.fillStyle = '#e5dfd4';
  ctx.fillRect(0, 0, size, size);

  const bMap = document.createElement('canvas');
  bMap.width = size;
  bMap.height = size;
  const bCtx = bMap.getContext('2d');
  bCtx.fillStyle = '#828282';
  bCtx.fillRect(0, 0, size, size);

  // Büyük Ay denizleri (maria — koyu bazaltik ovalar)
  for (let i = 0; i < 38; i++) {
    const x = hash2d(i, 61) * size;
    const y = hash2d(i, 62) * size;
    const r = 24 + hash2d(i, 63) * 86;
    const isDark = hash2d(i, 64) > 0.3;

    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, isDark ? 'rgba(116, 114, 112, 0.32)' : 'rgba(255, 252, 245, 0.25)');
    g.addColorStop(1, 'rgba(200, 195, 188, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const bg = bCtx.createRadialGradient(x, y, 4, x, y, r);
    bg.addColorStop(0, isDark ? 'rgba(85,85,85,0.45)' : 'rgba(175,175,175,0.35)');
    bg.addColorStop(1, 'rgba(130,130,130,0)');
    bCtx.fillStyle = bg;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Gerçekçi yüksek kenarlı, çukur merkezli kraterler
  for (let i = 0; i < 165; i++) {
    const x = hash2d(i, 71) * size;
    const y = hash2d(i, 72) * size;
    const r = 2.5 + Math.pow(hash2d(i, 73), 2.1) * 28;

    // Albedo: hafif koyu iç taban + aydınlık krater duvarı
    ctx.fillStyle = 'rgba(105, 102, 98, 0.16)';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.85, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 252, 245, 0.34)';
    ctx.lineWidth = Math.max(1, r * 0.16);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();

    // Bump: çukur iç (koyu) + kabarık dış halka (parlak)
    const cg = bCtx.createRadialGradient(x, y, r * 0.1, x, y, r * 1.15);
    cg.addColorStop(0.0, 'rgba(42, 42, 42, 0.78)');
    cg.addColorStop(0.72, 'rgba(65, 65, 65, 0.55)');
    cg.addColorStop(0.9, 'rgba(235, 235, 235, 0.85)');
    cg.addColorStop(1.0, 'rgba(130, 130, 130, 0)');
    bCtx.fillStyle = cg;
    bCtx.beginPath();
    bCtx.arc(x, y, r * 1.15, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Mikro regolit tozu
  for (let i = 0; i < 4000; i++) {
    const x = hash2d(i, 81) * size;
    const y = hash2d(i, 82) * size;
    const v = 100 + Math.floor(hash2d(i, 83) * 56);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(x, y, 2, 2);
  }

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  const bumpMap = new THREE.CanvasTexture(bMap);
  bumpMap.wrapS = THREE.RepeatWrapping;

  return { map, bumpMap };
}

// ── 7. WASHİ KÂĞIDI PASTA ŞEMSİYESİ PBR SETİ ──
export function createUmbrellaPBRTextures(baseHex, stripeHex) {
  const w = 512;
  const h = 256;

  const cMap = document.createElement('canvas');
  cMap.width = w;
  cMap.height = h;
  const ctx = cMap.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, w, h);

  // 12 dilimli şık çizgiler + zarif minik çiçek desenleri
  const slices = 12;
  const sliceW = w / slices;
  for (let i = 0; i < slices; i++) {
    ctx.fillStyle = i % 2 === 0 ? stripeHex : baseHex;
    ctx.fillRect(i * sliceW, 0, sliceW, h);

    // Pili katlama gölgesi
    ctx.fillStyle = 'rgba(40, 28, 18, 0.14)';
    ctx.fillRect(i * sliceW, 0, 3, h);

    // Minik altın yıldız/çiçek noktaları
    ctx.fillStyle = 'rgba(218, 178, 108, 0.65)';
    ctx.beginPath();
    ctx.arc(i * sliceW + sliceW * 0.5, h * 0.58, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Washi kâğıdı lifleri
  for (let i = 0; i < 650; i++) {
    const x = hash2d(i, 91) * w;
    const y = hash2d(i, 92) * h;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (hash2d(i, 93) - 0.5) * 16, y + (hash2d(i, 94) - 0.5) * 10);
    ctx.stroke();
  }

  // Alt kenarda ince altın yaldız bordür
  ctx.fillStyle = 'rgba(226, 191, 126, 0.92)';
  ctx.fillRect(0, h - 22, w, 10);
  ctx.fillStyle = 'rgba(255, 248, 232, 0.9)';
  ctx.fillRect(0, h - 10, w, 10);

  // Bump map (kâğıt lifleri + belirgin pili çizgileri)
  const bMap = document.createElement('canvas');
  bMap.width = w;
  bMap.height = h;
  const bCtx = bMap.getContext('2d');
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  for (let i = 0; i < slices; i++) {
    const x = i * sliceW;
    bCtx.fillStyle = '#dedede';
    bCtx.fillRect(x, 0, 4, h);
    bCtx.fillStyle = '#525252';
    bCtx.fillRect(x + sliceW * 0.5, 0, 3, h);
  }

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bMap);
  bumpMap.wrapS = THREE.RepeatWrapping;

  return { map, bumpMap };
}
