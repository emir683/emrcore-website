import * as THREE from 'three';

/**
 * Kaydırmaya Duyarlı 3D Hikaye Sahneleri (scenes.js)
 * 0: Yıldızlı Gece Arka Planı (Sürekli)
 * 1: Geceleri Ayım, Gündüzleri Güneşim (İnci Ay + Altın Güneş)
 * 2: Küçük Beyzoş (Sıcak Anı Işıkları & Gülümseyen Takımyıldız)
 * 3: Pasta Şemsiyeleri (3D Kâğıt Pasta Şemsiyeleri & Yıldız Tozuna Dönüşen Damlalar)
 * 4: Narinlik & Azim (Birbirine Sarılan İki Işık Kurdelesi)
 * 5: Sonsuz Deniz & Gökyüzü (GLSL Yakamozlu Gece Denizi + Ufukta Ay)
 */

// ── YUMUŞAK PARLAK PARTİKÜL DOKUSU (CanvasTexture) ──
function createGlowSpriteTexture(innerColor = '#ffffff', outerColor = 'rgba(255,255,255,0)') {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0.0, innerColor);
  grad.addColorStop(0.28, innerColor);
  grad.addColorStop(0.65, outerColor);
  grad.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// ── PROSEDÜREL İNCİ AY DOKUSU ──
function createMoonTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#e7e2d8';
  ctx.fillRect(0, 0, size, size);

  // Yumuşak ay denizleri (maria)
  for (let i = 0; i < 45; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 14 + Math.random() * 64;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    const dark = Math.random() > 0.35;
    g.addColorStop(0, dark ? 'rgba(135, 130, 125, 0.24)' : 'rgba(255, 253, 248, 0.22)');
    g.addColorStop(1, 'rgba(200, 195, 188, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // İnce krater dokuları
  for (let i = 0; i < 120; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 2 + Math.random() * 14;
    ctx.strokeStyle = 'rgba(110, 108, 104, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

// ── 0. SÜREKLİ YILDIZLI KOZMOS ARKA PLANI ──
export function createStarfieldBackdrop(count = 720) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);

  const c1 = new THREE.Color('#ffffff');
  const c2 = new THREE.Color('#f5dfba');
  const c3 = new THREE.Color('#cadcf7');
  const tmp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const r = 10 + Math.random() * 26;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 4;

    const pick = Math.random();
    if (pick < 0.55) tmp.copy(c1);
    else if (pick < 0.85) tmp.copy(c2);
    else tmp.copy(c3);

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
    sizes[i] = 0.08 + Math.random() * 0.22;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.14,
    map: createGlowSpriteTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0.12)'),
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);

  function update(dt, elapsed, skyBoost = 0) {
    points.rotation.y += dt * 0.012;
    points.rotation.x = Math.sin(elapsed * 0.08) * 0.03;
    mat.opacity = 0.62 + skyBoost * 0.35 + Math.sin(elapsed * 1.1) * 0.05;
  }

  return { group: points, update };
}

// ── 1. GECELERİ AYIM, GÜNDÜZLERİ GÜNEŞİM ──
export function createMoonSunScene() {
  const group = new THREE.Group();

  // İnci Ay
  const moonPivot = new THREE.Group();
  const moonMat = new THREE.MeshStandardMaterial({
    map: createMoonTexture(),
    roughness: 0.82,
    metalness: 0.05,
    emissive: new THREE.Color('#dbe4f3'),
    emissiveIntensity: 0.28,
    transparent: true,
    opacity: 0,
  });
  const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(0.88, 36, 36), moonMat);
  moonPivot.add(moonMesh);

  const moonHaloMat = new THREE.SpriteMaterial({
    map: createGlowSpriteTexture('rgba(220,234,255,0.85)', 'rgba(130,165,230,0.08)'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const moonHalo = new THREE.Sprite(moonHaloMat);
  moonHalo.scale.set(4.4, 4.4, 1);
  moonPivot.add(moonHalo);
  moonPivot.position.set(-1.35, 1.05, -2.2);
  group.add(moonPivot);

  // Altın Güneş (GLSL Işın Koronası)
  const sunPivot = new THREE.Group();
  const sunCoreMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float dist = length(p);
        float angle = atan(p.y, p.x);

        float core = smoothstep(0.46, 0.12, dist);
        float glow = exp(-dist * 2.6);
        float rays = 0.55 + 0.45 * sin(angle * 12.0 + uTime * 0.7) * sin(angle * 7.0 - uTime * 0.45);
        float rayMask = smoothstep(1.0, 0.18, dist) * (0.35 + 0.65 * rays) * exp(-dist * 1.4);

        vec3 innerCol = vec3(1.0, 0.97, 0.88);
        vec3 midCol = vec3(0.98, 0.76, 0.42);
        vec3 outerCol = vec3(0.86, 0.48, 0.18);

        vec3 col = mix(outerCol, midCol, clamp(glow * 1.4, 0.0, 1.0));
        col = mix(col, innerCol, core);
        float alpha = clamp(core * 1.0 + glow * 0.65 + rayMask * 0.48, 0.0, 1.0) * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const sunPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), sunCoreMat);
  sunPivot.add(sunPlane);
  sunPivot.position.set(1.45, 0.72, -2.5);
  group.add(sunPivot);

  // Ay ile Güneş arasındaki zarif altın yörünge halkası
  const orbitMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#e8d5b5'),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.008, 8, 96), orbitMat);
  orbitRing.position.set(0.05, 0.88, -2.4);
  orbitRing.rotation.set(1.18, 0.25, 0.1);
  group.add(orbitRing);

  function update(dt, elapsed, weight, isMobile) {
    group.visible = weight > 0.005;
    if (!group.visible) return;

    const spreadX = isMobile ? 0.98 : 1.55;
    moonPivot.position.x = -spreadX + Math.sin(elapsed * 0.35) * 0.14;
    moonPivot.position.y = 1.08 + Math.cos(elapsed * 0.42) * 0.12;
    moonMesh.rotation.y += dt * 0.12;

    sunPivot.position.x = spreadX + Math.cos(elapsed * 0.32) * 0.14;
    sunPivot.position.y = 0.78 + Math.sin(elapsed * 0.4) * 0.14;

    orbitRing.rotation.z += dt * 0.08;

    moonMat.opacity = weight;
    moonHaloMat.opacity = weight * 0.75;
    sunCoreMat.uniforms.uTime.value = elapsed;
    sunCoreMat.uniforms.uOpacity.value = weight * 0.95;
    orbitMat.opacity = weight * 0.24;
  }

  return { group, update };
}

// ── 2. KÜÇÜK BEYZOŞ — GÜLÜMSEYEN TAKIMYILDIZ & ANILAR ──
export function createLittleBeyzosScene() {
  const group = new THREE.Group();

  // Sıcak gülümseyen takımyıldız yayı (gözlerin derinliklerindeki tatlı gülüş)
  const smilePts = [];
  const starCount = 11;
  for (let i = 0; i < starCount; i++) {
    const t = i / (starCount - 1);
    const x = (t - 0.5) * 2.8;
    const y = 0.65 - Math.sin(t * Math.PI) * 0.75 + Math.sin(t * Math.PI * 3) * 0.04;
    const z = -1.6 + Math.cos(t * Math.PI) * 0.22;
    smilePts.push(new THREE.Vector3(x, y, z));
  }
  // İki parlayan göz yıldızı
  const eyeStars = [
    new THREE.Vector3(-0.72, 1.38, -1.55),
    new THREE.Vector3(0.72, 1.38, -1.55),
  ];

  const lineGeo = new THREE.BufferGeometry().setFromPoints(smilePts);
  const lineMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#f1dfc0'),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
  });
  const smileLine = new THREE.Line(lineGeo, lineMat);
  group.add(smileLine);

  const glowTex = createGlowSpriteTexture('rgba(255,250,235,1)', 'rgba(232,202,145,0.12)');
  const starSprites = [];
  const allStars = [...smilePts, ...eyeStars];
  for (let i = 0; i < allStars.length; i++) {
    const isEye = i >= smilePts.length;
    const sMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: isEye ? new THREE.Color('#fff7e6') : new THREE.Color('#f4dca8'),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sp = new THREE.Sprite(sMat);
    sp.position.copy(allStars[i]);
    const baseScale = isEye ? 0.44 : 0.24 + (i % 3) * 0.06;
    sp.scale.set(baseScale, baseScale, 1);
    group.add(sp);
    starSprites.push({ sp, mat: sMat, baseScale, phase: i * 0.85, basePos: allStars[i].clone() });
  }

  // Derinliklerden yükselen sıcak nostaljik ışık küreleri
  const orbMat = new THREE.SpriteMaterial({
    map: createGlowSpriteTexture('rgba(255,244,218,0.9)', 'rgba(225,180,120,0.06)'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const orbs = [];
  for (let i = 0; i < 28; i++) {
    const sp = new THREE.Sprite(orbMat);
    const sc = 0.22 + Math.random() * 0.55;
    sp.scale.set(sc, sc, 1);
    const st = {
      sp,
      x: (Math.random() - 0.5) * 4.8,
      y: -1.8 + Math.random() * 4.2,
      z: -4.2 + Math.random() * 3.0,
      spd: 0.12 + Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2,
    };
    sp.position.set(st.x, st.y, st.z);
    group.add(sp);
    orbs.push(st);
  }

  function update(dt, elapsed, weight) {
    group.visible = weight > 0.005;
    if (!group.visible) return;

    lineMat.opacity = weight * 0.34;
    orbMat.opacity = weight * 0.52;

    for (const s of starSprites) {
      const tw = 0.72 + Math.sin(elapsed * 2.2 + s.phase) * 0.28;
      s.mat.opacity = weight * tw;
      const sc = s.baseScale * (0.92 + tw * 0.18);
      s.sp.scale.set(sc, sc, 1);
      s.sp.position.y = s.basePos.y + Math.sin(elapsed * 0.9 + s.phase) * 0.05;
    }

    for (const o of orbs) {
      o.y += o.spd * dt;
      if (o.y > 2.8) o.y = -2.0;
      o.sp.position.set(o.x + Math.sin(elapsed * 0.6 + o.phase) * 0.2, o.y, o.z);
    }
  }

  return { group, update };
}

// ── 3. PASTA ŞEMSİYELERİ & YILDIZ TOZUNA DÖNÜŞEN GÖZYAŞLARI ──
function createSingleCakeUmbrella(canopyColorHex, stripeColorHex) {
  const umb = new THREE.Group();

  // İnce ahşap pasta/kokteyl kürdan sapı
  const stickMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d7b98e'),
    roughness: 0.72,
    transparent: true,
    opacity: 1,
  });
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.008, 1.05, 8), stickMat);
  stick.position.y = -0.35;
  umb.add(stick);

  // Üst minik ahşap tepe boncuğu
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), stickMat);
  finial.position.y = 0.22;
  umb.add(finial);

  // Kâğıt pilili sekizgen pasta şemsiyesi kubbesi (Canvas dokulu çizgili)
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = canopyColorHex;
  ctx.fillRect(0, 0, 256, 128);

  // Zarif radyal kâğıt pilileri ve şeritler
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? stripeColorHex : canopyColorHex;
    ctx.fillRect(i * 16, 0, 8, 128);
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(i * 16, 0, 1.5, 128);
  }
  // Alt kenarda zarif altın şerit
  ctx.fillStyle = 'rgba(232, 205, 148, 0.85)';
  ctx.fillRect(0, 114, 256, 14);

  const canopyTex = new THREE.CanvasTexture(c);
  canopyTex.wrapS = THREE.RepeatWrapping;

  const canopyMat = new THREE.MeshPhysicalMaterial({
    map: canopyTex,
    roughness: 0.52,
    metalness: 0.04,
    sheen: 0.45,
    sheenColor: new THREE.Color('#fff9ee'),
    emissive: new THREE.Color(canopyColorHex),
    emissiveIntensity: 0.16,
    transparent: true,
    opacity: 1,
    side: THREE.DoubleSide,
  });

  // 10 dilimli zarif koni şemsiye kubbesi
  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(0.46, 0.24, 10, 1, true),
    canopyMat
  );
  canopy.position.y = 0.08;
  umb.add(canopy);

  // Alt destek telleri (ince kâğıt iskelet)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.34, 4), stickMat);
    rib.position.set(Math.cos(a) * 0.14, -0.05, Math.sin(a) * 0.14);
    rib.rotation.z = Math.cos(a) * 1.05;
    rib.rotation.x = -Math.sin(a) * 1.05;
    umb.add(rib);
  }

  return { group: umb, materials: [stickMat, canopyMat] };
}

export function createCakeUmbrellasScene() {
  const group = new THREE.Group();

  const palettes = [
    ['#fbf7f0', '#ecd9be'], // Fildişi & Şampanya
    ['#f7e2e4', '#fdf8f5'], // Pudra Gül & Beyaz
    ['#f3ead8', '#e6c993'], // Krem & Altın
    ['#e5edf5', '#ffffff'], // Uçuk Gökyüzü & İnci
    ['#f6e7dc', '#f0c9ba'], // Şeftali İnci
    ['#faf6ef', '#dfcaa5'], // Beyaz & Şampanya
    ['#f5e4ea', '#fffaf6'], // Pastel Pembe & Krem
  ];

  const umbrellas = [];
  const positions = [
    new THREE.Vector3(-1.15, 1.05, -0.8),
    new THREE.Vector3(0.15, 1.38, -1.2),
    new THREE.Vector3(1.22, 0.92, -0.9),
    new THREE.Vector3(-0.72, 0.18, -1.5),
    new THREE.Vector3(0.86, 0.22, -1.4),
    new THREE.Vector3(-1.45, 0.45, -2.1),
    new THREE.Vector3(1.48, 1.48, -2.0),
  ];

  for (let i = 0; i < positions.length; i++) {
    const pal = palettes[i % palettes.length];
    const built = createSingleCakeUmbrella(pal[0], pal[1]);
    built.group.position.copy(positions[i]);
    const scale = 0.72 + (i % 3) * 0.18;
    built.group.scale.setScalar(scale);
    built.group.rotation.set(
      (i % 2 === 0 ? 1 : -1) * 0.28,
      i * 0.9,
      (i % 2 === 0 ? -1 : 1) * 0.26
    );
    group.add(built.group);
    umbrellas.push({
      ...built,
      basePos: positions[i].clone(),
      spinSpeed: (i % 2 === 0 ? 1 : -1) * (0.45 + (i % 3) * 0.18),
      phase: i * 1.15,
    });
  }

  // Kristal damlacıklar -> sıcak altın yıldız tozuna dönüşen parıltılar
  const tearGeo = new THREE.SphereGeometry(0.032, 10, 10);
  const tearMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#eef6ff'),
    emissive: new THREE.Color('#e8c786'),
    emissiveIntensity: 0.45,
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0,
  });

  const drops = [];
  for (let i = 0; i < 34; i++) {
    const m = new THREE.Mesh(tearGeo, tearMat);
    m.scale.set(0.75, 1.35, 0.75);
    const st = {
      mesh: m,
      x: (Math.random() - 0.5) * 3.8,
      y: -1.4 + Math.random() * 3.4,
      z: -2.4 + Math.random() * 2.0,
      spd: 0.22 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
    };
    m.position.set(st.x, st.y, st.z);
    group.add(m);
    drops.push(st);
  }

  function update(dt, elapsed, weight, isMobile) {
    group.visible = weight > 0.005;
    if (!group.visible) return;

    const xScale = isMobile ? 0.68 : 1.0;
    for (const u of umbrellas) {
      u.group.rotation.y += u.spinSpeed * dt;
      u.group.position.x = u.basePos.x * xScale + Math.sin(elapsed * 0.65 + u.phase) * 0.1;
      u.group.position.y = u.basePos.y + Math.cos(elapsed * 0.85 + u.phase) * 0.14;
      for (const m of u.materials) {
        m.opacity = weight;
      }
    }

    tearMat.opacity = weight * 0.82;
    for (const d of drops) {
      d.y += d.spd * dt; // Gözyaşları umutla yıldız tozuna dönüşüp göğe yükseliyor
      if (d.y > 2.3) d.y = -1.5;
      d.mesh.position.set(
        d.x * xScale + Math.sin(elapsed * 1.1 + d.phase) * 0.08,
        d.y,
        d.z
      );
    }
  }

  return { group, update };
}

// ── 4. NARİNLİK & AZİM — BİRBİRİNE SARILAN İKİ IŞIK KURDELESİ ──
export function createNarinlikRibbonsScene() {
  const group = new THREE.Group();

  function buildHelixRibbon(phaseOffset, colorHex, emissiveHex) {
    const pts = [];
    const turns = 2.6;
    const steps = 90;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = t * Math.PI * 2 * turns + phaseOffset;
      const radius = 0.68 + Math.sin(t * Math.PI) * 0.58;
      const y = (t - 0.5) * 4.4 + 0.35;
      pts.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius - 0.8));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, 120, 0.022, 8, false);
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(colorHex),
      emissive: new THREE.Color(emissiveHex),
      emissiveIntensity: 0.72,
      roughness: 0.25,
      metalness: 0.2,
      transparent: true,
      opacity: 0,
    });
    return { mesh: new THREE.Mesh(geo, mat), mat };
  }

  const ribbonA = buildHelixRibbon(0, '#ffffff', '#efe7da');
  const ribbonB = buildHelixRibbon(Math.PI, '#e8d5b5', '#b98f4d');
  group.add(ribbonA.mesh);
  group.add(ribbonB.mesh);

  // Merkezde sıcak kalp/aura parıltısı
  const auraMat = new THREE.SpriteMaterial({
    map: createGlowSpriteTexture('rgba(255,248,236,0.75)', 'rgba(232,202,150,0.06)'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const aura = new THREE.Sprite(auraMat);
  aura.position.set(0, 0.45, -1.2);
  aura.scale.set(4.5, 4.5, 1);
  group.add(aura);

  function update(dt, elapsed, weight) {
    group.visible = weight > 0.005;
    if (!group.visible) return;

    group.rotation.y += dt * 0.26;
    ribbonA.mat.opacity = weight * 0.85;
    ribbonB.mat.opacity = weight * 0.85;
    auraMat.opacity = weight * (0.48 + Math.sin(elapsed * 1.4) * 0.08);
  }

  return { group, update };
}

// ── 5. GÖZLERİ: SONSUZ DENİZ & YILDIZLI GÖKYÜZÜ (GLSL YAKAMOZ SHADER) ──
export function createOceanSkyScene() {
  const group = new THREE.Group();

  // Sonsuz animasyonlu gece denizi (Custom GLSL Shader)
  const oceanGeo = new THREE.PlaneGeometry(46, 36, 96, 72);
  oceanGeo.rotateX(-Math.PI / 2);

  const oceanMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying vec3 vNormalDir;
      varying float vElev;

      void main() {
        vec3 pos = position;
        float x = pos.x;
        float z = pos.z;

        float a1 = x * 0.55 + uTime * 1.15;
        float a2 = z * 0.72 + uTime * 0.92;
        float a3 = (x * 0.35 - z * 0.45) + uTime * 1.45;
        float a4 = (x * 1.10 + z * 0.90) - uTime * 1.80;

        float elev =
          sin(a1) * 0.14 +
          cos(a2) * 0.13 +
          sin(a3) * 0.08 +
          cos(a4) * 0.035;

        // Analitik türevlerle ipeksi pürüzsüz dalga normalleri (yakamoz yansıması için)
        float dhdx =
          cos(a1) * 0.14 * 0.55 +
          cos(a3) * 0.08 * 0.35 -
          sin(a4) * 0.035 * 1.10;
        float dhdz =
          -sin(a2) * 0.13 * 0.72 -
          cos(a3) * 0.08 * 0.45 -
          sin(a4) * 0.035 * 0.90;

        pos.y += elev;
        vElev = elev;
        vNormalDir = normalize(vec3(-dhdx, 1.0, -dhdz));

        vec4 world = modelMatrix * vec4(pos, 1.0);
        vWorldPos = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      varying vec3 vWorldPos;
      varying vec3 vNormalDir;
      varying float vElev;

      void main() {
        vec3 normal = normalize(vNormalDir);

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.2);

        // Derin gece okyanusu -> ufukta safir/gece mavisi
        vec3 deepSea = vec3(0.012, 0.030, 0.064);
        vec3 crestSea = vec3(0.060, 0.145, 0.240);
        vec3 skyRefl = vec3(0.34, 0.49, 0.70);

        vec3 col = mix(deepSea, crestSea, smoothstep(-0.22, 0.24, vElev));
        col = mix(col, skyRefl, fresnel * 0.58);

        // Ay ışığı yakamozu (suyun üzerinde parlayan şampanya-gümüş yol)
        vec3 moonDir = normalize(vec3(0.0, 0.38, -1.0));
        vec3 halfVec = normalize(moonDir + viewDir);
        float spec = pow(max(dot(normal, halfVec), 0.0), 46.0);
        float shimmer = 0.55 + 0.45 * sin(vWorldPos.z * 3.4 - uTime * 2.8 + vWorldPos.x * 2.1);
        float moonPath = exp(-abs(vWorldPos.x) * 0.40) * smoothstep(2.0, -16.0, vWorldPos.z);

        vec3 moonTint = vec3(0.99, 0.95, 0.86);
        col += moonTint * (spec * 1.25 + moonPath * shimmer * 0.36);

        // Ufukta kadife sis erimesi
        float distFade = smoothstep(22.0, 5.5, length(vWorldPos.xz));
        float nearFade = smoothstep(4.5, 1.5, vWorldPos.z);
        float alpha = clamp(distFade * nearFade, 0.0, 1.0) * uOpacity;

        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.position.set(0, -1.05, -6.5);
  group.add(oceanMesh);

  // Ufuktaki huzurlu dolunay & gökyüzü parıltısı
  const horizonMoonMat = new THREE.SpriteMaterial({
    map: createGlowSpriteTexture('rgba(255,252,244,1)', 'rgba(170,205,245,0.16)'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const horizonMoon = new THREE.Sprite(horizonMoonMat);
  horizonMoon.position.set(0, 2.35, -16.5);
  horizonMoon.scale.set(4.8, 4.8, 1);
  group.add(horizonMoon);

  // Ufuk gece mavisi atmosfer sisi
  const horizonGlowMat = new THREE.SpriteMaterial({
    map: createGlowSpriteTexture('rgba(95,148,215,0.48)', 'rgba(20,40,80,0.0)'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const horizonGlow = new THREE.Sprite(horizonGlowMat);
  horizonGlow.position.set(0, 0.65, -17.0);
  horizonGlow.scale.set(24, 7.5, 1);
  group.add(horizonGlow);

  function update(dt, elapsed, weight) {
    group.visible = weight > 0.005;
    if (!group.visible) return;

    oceanMat.uniforms.uTime.value = elapsed;
    oceanMat.uniforms.uOpacity.value = weight;
    horizonMoonMat.opacity = weight * 0.92;
    horizonGlowMat.opacity = weight * 0.72;
  }

  return { group, update };
}
