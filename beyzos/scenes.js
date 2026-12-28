import * as THREE from 'three';
import {
  createMoonPBRTextures,
  createUmbrellaPBRTextures,
  createRibbonTextures,
} from './textures.js';

/**
 * Yüksek Detaylı & Dokulu 3D Hikaye Sahneleri (scenes.js)
 * 0: Yıldızlı Gece & Ön Plan Altın Toz Parçacıkları
 * 1: Geceleri Ayım, Gündüzleri Güneşim (Kabartmalı 3D Ay + Plazma Shader 3D Güneş)
 * 2: Küçük Beyzoş (Kristal Yıldız Takımı + Yansımalı Anı Küreleri)
 * 3: Pasta Şemsiyeleri (Gerçek Pilili & Dilimli Washi Kâğıdı 3D Şemsiyeler + Lathe Kristal Damlalar)
 * 4: Narinlik & Azim (Dokumalı Geniş İpek Kurdeleler + Altın Işıltılar)
 * 5: Sonsuz Deniz & Gökyüzü (Kılcal Dalgalı GLSL Yakamoz Denizi + Aurora Gökyüzü + Kabartmalı Dolunay)
 */

function createGlowSpriteTexture(innerColor = '#ffffff', outerColor = 'rgba(255,255,255,0)') {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0.0, innerColor);
  grad.addColorStop(0.26, innerColor);
  grad.addColorStop(0.62, outerColor);
  grad.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// ── 0. SÜREKLİ YILDIZLI KOZMOS + DERİNLİK VEREN ALTIN TOZ PARÇACIKLARI ──
export function createStarfieldBackdrop(count = 820) {
  const group = new THREE.Group();

  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const c1 = new THREE.Color('#ffffff');
  const c2 = new THREE.Color('#f6e1bc');
  const c3 = new THREE.Color('#c8ddf8');
  const tmp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const r = 10 + Math.random() * 28;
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
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const starMat = new THREE.PointsMaterial({
    size: 0.145,
    map: createGlowSpriteTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0.12)'),
    vertexColors: true,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const stars = new THREE.Points(geo, starMat);
  group.add(stars);

  // Yakın plan yüzen altın polen / yıldız tozu (sinematik derinlik hissi)
  const dustCount = 120;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 9.0;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
    dustPos[i * 3 + 2] = -3.0 + Math.random() * 5.8;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    size: 0.085,
    map: createGlowSpriteTexture('rgba(255,244,218,0.95)', 'rgba(232,196,132,0.08)'),
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  group.add(dust);

  function update(dt, elapsed, skyBoost = 0) {
    stars.rotation.y += dt * 0.011;
    stars.rotation.x = Math.sin(elapsed * 0.08) * 0.03;
    starMat.opacity = 0.65 + skyBoost * 0.32 + Math.sin(elapsed * 1.1) * 0.05;

    dust.rotation.y -= dt * 0.024;
    dust.position.y = Math.sin(elapsed * 0.35) * 0.14;
    dustMat.opacity = 0.38 + Math.sin(elapsed * 0.9) * 0.08;
  }

  return { group, update };
}

// ── 1. GECELERİ AYIM, GÜNDÜZLERİ GÜNEŞİM (KABARTMALI 3D AY + PLAZMA 3D GÜNEŞ) ──
export function createMoonSunScene() {
  const group = new THREE.Group();
  const moonTex = createMoonPBRTextures();

  // A) Kabartmalı 3D İnci Ay + Fresnel Atmosfer Halkası
  const moonPivot = new THREE.Group();
  const moonMat = new THREE.MeshStandardMaterial({
    map: moonTex.map,
    bumpMap: moonTex.bumpMap,
    bumpScale: 0.045,
    roughness: 0.88,
    metalness: 0.04,
    emissive: new THREE.Color('#cddbf0'),
    emissiveIntensity: 0.16,
    transparent: true,
    opacity: 0,
  });
  const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(0.88, 48, 48), moonMat);
  moonPivot.add(moonMesh);

  // Ay kenar parlaklığı (Fresnel atmosfer shader'ı)
  const moonAtmoMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uOpacity: { value: 0 } },
    vertexShader: `
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      void main() {
        vec4 wPos = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - wPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * wPos;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      void main() {
        float rim = pow(1.0 - max(dot(vNormalW, vViewDir), 0.0), 2.8);
        vec3 col = vec3(0.82, 0.90, 1.0);
        gl_FragColor = vec4(col, rim * 0.72 * uOpacity);
      }
    `,
  });
  moonPivot.add(new THREE.Mesh(new THREE.SphereGeometry(0.95, 36, 36), moonAtmoMat));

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

  // B) 3D Hareketli Plazma Güneş Küresi + Hacimsel Işın Koronası
  const sunPivot = new THREE.Group();
  const sunSurfaceMat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
    },
    vertexShader: `
      varying vec3 vPos;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      void main() {
        vPos = position;
        vec4 wPos = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - wPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * wPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      varying vec3 vPos;
      varying vec3 vNormalW;
      varying vec3 vViewDir;

      // Hafif 3D organik güneş yüzeyi dalgalanması
      float plasma(vec3 p) {
        float v = 0.0;
        v += sin(p.x * 5.2 + uTime * 0.8) * cos(p.y * 5.4 - uTime * 0.6);
        v += 0.55 * sin(p.y * 9.1 + p.z * 7.8 + uTime * 1.1);
        v += 0.35 * cos(p.z * 13.0 - p.x * 11.2 - uTime * 1.4);
        return v * 0.35 + 0.5;
      }

      void main() {
        float n = clamp(plasma(normalize(vPos) * 1.4), 0.0, 1.0);
        float fresnel = pow(1.0 - max(dot(vNormalW, vViewDir), 0.0), 2.1);

        vec3 deepAmber = vec3(0.92, 0.52, 0.14);
        vec3 warmGold = vec3(1.0, 0.82, 0.44);
        vec3 hotCore = vec3(1.0, 0.98, 0.88);

        vec3 col = mix(deepAmber, warmGold, smoothstep(0.18, 0.72, n));
        col = mix(col, hotCore, smoothstep(0.65, 1.0, n) * 0.75 + fresnel * 0.65);

        gl_FragColor = vec4(col, uOpacity);
      }
    `,
  });
  const sunSphere = new THREE.Mesh(new THREE.SphereGeometry(0.74, 42, 42), sunSurfaceMat);
  sunPivot.add(sunSphere);

  // Güneş ışın koronası
  const sunCoronaMat = new THREE.ShaderMaterial({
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

        float glow = exp(-dist * 2.5);
        float rays = 0.55 + 0.45 * sin(angle * 14.0 + uTime * 0.75) * sin(angle * 9.0 - uTime * 0.5);
        float rayMask = smoothstep(1.0, 0.22, dist) * (0.35 + 0.65 * rays) * exp(-dist * 1.35);

        vec3 col = mix(vec3(0.88, 0.50, 0.16), vec3(1.0, 0.94, 0.76), clamp(glow * 1.5, 0.0, 1.0));
        float alpha = clamp(glow * 0.68 + rayMask * 0.52, 0.0, 1.0) * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const sunPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 5.8), sunCoronaMat);
  sunPivot.add(sunPlane);
  sunPivot.position.set(1.45, 0.72, -2.5);
  group.add(sunPivot);

  // Çift ince altın astrolab yörünge halkaları
  const orbitMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ecd6ae'),
    roughness: 0.28,
    metalness: 0.75,
    emissive: new THREE.Color('#6b5227'),
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0,
  });
  const orbitRing1 = new THREE.Mesh(new THREE.TorusGeometry(2.18, 0.009, 10, 120), orbitMat);
  orbitRing1.position.set(0.05, 0.88, -2.4);
  orbitRing1.rotation.set(1.18, 0.25, 0.1);
  group.add(orbitRing1);

  const orbitRing2 = new THREE.Mesh(new THREE.TorusGeometry(2.42, 0.005, 8, 120), orbitMat);
  orbitRing2.position.set(0.05, 0.88, -2.4);
  orbitRing2.rotation.set(1.32, -0.18, 0.4);
  group.add(orbitRing2);

  function update(dt, elapsed, weight, isMobile) {
    group.visible = weight > 0.005;
    if (!group.visible) return;

    const spreadX = isMobile ? 0.98 : 1.55;
    moonPivot.position.x = -spreadX + Math.sin(elapsed * 0.35) * 0.14;
    moonPivot.position.y = 1.08 + Math.cos(elapsed * 0.42) * 0.12;
    moonMesh.rotation.y += dt * 0.14;

    sunPivot.position.x = spreadX + Math.cos(elapsed * 0.32) * 0.14;
    sunPivot.position.y = 0.78 + Math.sin(elapsed * 0.4) * 0.14;
    sunSphere.rotation.y -= dt * 0.18;

    orbitRing1.rotation.z += dt * 0.08;
    orbitRing2.rotation.z -= dt * 0.05;

    moonMat.opacity = weight;
    moonAtmoMat.uniforms.uOpacity.value = weight;
    moonHaloMat.opacity = weight * 0.72;
    sunSurfaceMat.uniforms.uTime.value = elapsed;
    sunSurfaceMat.uniforms.uOpacity.value = weight;
    sunCoronaMat.uniforms.uTime.value = elapsed;
    sunCoronaMat.uniforms.uOpacity.value = weight * 0.95;
    orbitMat.opacity = weight * 0.42;
  }

  return { group, update };
}

// ── 2. KÜÇÜK BEYZOŞ — KRİSTAL GÜLÜMSEYEN TAKIMYILDIZ & YANSIMALI ANI KÜRELERİ ──
export function createLittleBeyzosScene() {
  const group = new THREE.Group();

  const smilePts = [];
  const starCount = 11;
  for (let i = 0; i < starCount; i++) {
    const t = i / (starCount - 1);
    const x = (t - 0.5) * 2.8;
    const y = 0.65 - Math.sin(t * Math.PI) * 0.75 + Math.sin(t * Math.PI * 3) * 0.04;
    const z = -1.6 + Math.cos(t * Math.PI) * 0.22;
    smilePts.push(new THREE.Vector3(x, y, z));
  }
  const eyeStars = [
    new THREE.Vector3(-0.72, 1.38, -1.55),
    new THREE.Vector3(0.72, 1.38, -1.55),
  ];

  // Takımyıldız ince altın çizgisi
  const curve = new THREE.CatmullRomCurve3(smilePts);
  const lineMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#f4e2c2'),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
  });
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.006, 6, false), lineMat));

  // Fasetli 3D kristal yıldız taşları + parıltı sprite'ları
  const gemGeo = new THREE.OctahedronGeometry(0.052, 0);
  const gemMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#fff9ec'),
    emissive: new THREE.Color('#f0cf8e'),
    emissiveIntensity: 0.75,
    roughness: 0.08,
    metalness: 0.2,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0,
  });

  const glowTex = createGlowSpriteTexture('rgba(255,250,235,1)', 'rgba(232,202,145,0.12)');
  const starNodes = [];
  const allStars = [...smilePts, ...eyeStars];
  for (let i = 0; i < allStars.length; i++) {
    const isEye = i >= smilePts.length;
    const holder = new THREE.Group();
    holder.position.copy(allStars[i]);

    const gem = new THREE.Mesh(gemGeo, gemMat);
    gem.scale.setScalar(isEye ? 1.55 : 0.92 + (i % 3) * 0.16);
    holder.add(gem);

    const sMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: isEye ? new THREE.Color('#fff7e6') : new THREE.Color('#f4dca8'),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sp = new THREE.Sprite(sMat);
    const baseScale = isEye ? 0.56 : 0.28 + (i % 3) * 0.06;
    sp.scale.set(baseScale, baseScale, 1);
    holder.add(sp);

    group.add(holder);
    starNodes.push({ holder, gem, sp, mat: sMat, baseScale, phase: i * 0.85, basePos: allStars[i].clone() });
  }

  // Yansımalı cam anı küreleri (içinde sıcak altın öz taşıyan şeffaf baloncuklar)
  const bubbleGeo = new THREE.SphereGeometry(0.14, 24, 24);
  const bubbleMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#fff7e6'),
    roughness: 0.05,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    iridescence: 0.85,
    iridescenceIOR: 1.35,
    transparent: true,
    opacity: 0,
    envMapIntensity: 2.0,
  });
  const coreMat = new THREE.SpriteMaterial({
    map: createGlowSpriteTexture('rgba(255,244,218,0.92)', 'rgba(225,180,120,0.05)'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const orbs = [];
  for (let i = 0; i < 20; i++) {
    const holder = new THREE.Group();
    const sc = 0.45 + Math.random() * 0.95;
    holder.scale.setScalar(sc);

    holder.add(new THREE.Mesh(bubbleGeo, bubbleMat));
    const innerGlow = new THREE.Sprite(coreMat);
    innerGlow.scale.set(0.45, 0.45, 1);
    holder.add(innerGlow);

    const st = {
      holder,
      x: (Math.random() - 0.5) * 4.6,
      y: -1.8 + Math.random() * 4.2,
      z: -3.8 + Math.random() * 2.8,
      spd: 0.14 + Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2,
    };
    holder.position.set(st.x, st.y, st.z);
    group.add(holder);
    orbs.push(st);
  }

  function update(dt, elapsed, weight) {
    group.visible = weight > 0.005;
    if (!group.visible) return;

    lineMat.opacity = weight * 0.36;
    gemMat.opacity = weight;
    bubbleMat.opacity = weight * 0.36;
    coreMat.opacity = weight * 0.58;

    for (const s of starNodes) {
      const tw = 0.72 + Math.sin(elapsed * 2.2 + s.phase) * 0.28;
      s.mat.opacity = weight * tw;
      const sc = s.baseScale * (0.92 + tw * 0.18);
      s.sp.scale.set(sc, sc, 1);
      s.gem.rotation.y += dt * 1.1;
      s.gem.rotation.x += dt * 0.6;
      s.holder.position.y = s.basePos.y + Math.sin(elapsed * 0.9 + s.phase) * 0.05;
    }

    for (const o of orbs) {
      o.y += o.spd * dt;
      if (o.y > 2.8) o.y = -2.0;
      o.holder.position.set(o.x + Math.sin(elapsed * 0.6 + o.phase) * 0.2, o.y, o.z);
    }
  }

  return { group, update };
}

// ── 3. GERÇEK PİLİLİ & DİLİMLİ 3D PASTA ŞEMSİYELERİ + LATHE KRİSTAL DAMLALAR ──
function createPleatedUmbrellaCanopyGeometry(radius = 0.50, height = 0.24, panels = 12) {
  const segsPerPanel = 4;
  const radialSegs = panels * segsPerPanel;
  const ringSegs = 8;

  const positions = [];
  const uvs = [];
  const indices = [];

  for (let ir = 0; ir <= ringSegs; ir++) {
    const v = ir / ringSegs; // 0: tepe, 1: dış kenar
    for (let ia = 0; ia <= radialSegs; ia++) {
      const u = ia / radialSegs;
      const theta = u * Math.PI * 2;
      const panelPhase = (u * panels) % 1; // 0..1 her dilim içinde
      // Gerçek kâğıt şemsiye pilisi (dilim ortası hafif çukur, tel çizgisi kabarık)
      const ribCrest = Math.abs(panelPhase * 2 - 1); // 0: orta, 1: tel
      const pleatZ = (ribCrest - 0.5) * 0.038 * v;
      // Alt kenarda zarif dilimli (scalloped) dalga
      const scallopDrop = (1 - ribCrest) * 0.032 * Math.pow(v, 2.2);

      // Hafif kubbeli şemsiye profili
      const r = v * radius * (0.96 + ribCrest * 0.05);
      const y = height * (1 - Math.pow(v, 1.35)) + pleatZ - scallopDrop;

      positions.push(Math.cos(theta) * r, y, Math.sin(theta) * r);
      uvs.push(u, v);
    }
  }

  for (let ir = 0; ir < ringSegs; ir++) {
    for (let ia = 0; ia < radialSegs; ia++) {
      const a = ir * (radialSegs + 1) + ia;
      const b = a + 1;
      const c = a + (radialSegs + 1);
      const d = c + 1;
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createSingleCakeUmbrella(canopyGeo, canopyColorHex, stripeColorHex) {
  const umb = new THREE.Group();
  const tex = createUmbrellaPBRTextures(canopyColorHex, stripeColorHex);

  // Tornalı ahşap kokteyl kürdan sapı
  const stickMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d8b88a'),
    roughness: 0.64,
    metalness: 0.05,
    transparent: true,
    opacity: 1,
  });
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.007, 1.12, 10), stickMat);
  stick.position.y = -0.34;
  umb.add(stick);

  // Kâğıt kaydırma halkası (gerçek pasta şemsiyelerindeki minik beyaz silindir)
  const collarMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f6f0e4'),
    roughness: 0.55,
    transparent: true,
    opacity: 1,
  });
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.07, 12), collarMat);
  collar.position.y = -0.02;
  umb.add(collar);

  // Altın-ahşap üst tepe boncuğu
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), stickMat);
  finial.position.y = 0.255;
  finial.scale.set(1, 1.25, 1);
  umb.add(finial);

  // Washi kâğıdı dokulu, kabartmalı pilili şemsiye kubbesi
  const canopyMat = new THREE.MeshPhysicalMaterial({
    map: tex.map,
    bumpMap: tex.bumpMap,
    bumpScale: 0.022,
    roughness: 0.48,
    metalness: 0.06,
    sheen: 0.55,
    sheenColor: new THREE.Color('#fff9ee'),
    emissive: new THREE.Color(canopyColorHex),
    emissiveIntensity: 0.14,
    transparent: true,
    opacity: 1,
    side: THREE.DoubleSide,
  });

  const canopy = new THREE.Mesh(canopyGeo, canopyMat);
  canopy.position.y = 0.01;
  umb.add(canopy);

  // 8 adet ince bambu iç destek teli
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.0035, 0.38, 5), stickMat);
    rib.position.set(Math.cos(a) * 0.16, 0.02, Math.sin(a) * 0.16);
    rib.rotation.z = Math.cos(a) * 1.18;
    rib.rotation.x = -Math.sin(a) * 1.18;
    umb.add(rib);
  }

  return { group: umb, materials: [stickMat, collarMat, canopyMat] };
}

// Gerçek gözyaşı damlası profili (LatheGeometry)
function createTeardropGeometry() {
  const pts = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0: alt yuvarlak, 1: sivri tepe
    const y = (t - 0.35) * 0.11;
    const r = Math.sin(Math.pow(t, 0.55) * Math.PI) * 0.036 * (1 - t * 0.45);
    pts.push(new THREE.Vector2(Math.max(0.0005, r), y));
  }
  return new THREE.LatheGeometry(pts, 16);
}

export function createCakeUmbrellasScene() {
  const group = new THREE.Group();
  const canopyGeo = createPleatedUmbrellaCanopyGeometry(0.50, 0.24, 12);

  const palettes = [
    ['#fbf7f0', '#ebd6b8'], // Fildişi & Şampanya
    ['#f8dfe2', '#fffaf7'], // Pudra Gül & Beyaz
    ['#f4ead6', '#e5c68c'], // Krem & Altın
    ['#e4edf7', '#ffffff'], // Uçuk Gökyüzü & İnci
    ['#f7e5d9', '#efc4b3'], // Şeftali İnci
    ['#faf6ef', '#dec8a0'], // Beyaz & Şampanya
    ['#f5e1e8', '#fffaf6'], // Pastel Pembe & Krem
  ];

  const umbrellas = [];
  const positions = [
    new THREE.Vector3(-1.15, 1.05, -0.75),
    new THREE.Vector3(0.14, 1.40, -1.15),
    new THREE.Vector3(1.22, 0.92, -0.85),
    new THREE.Vector3(-0.74, 0.18, -1.45),
    new THREE.Vector3(0.86, 0.24, -1.35),
    new THREE.Vector3(-1.45, 0.48, -2.05),
    new THREE.Vector3(1.48, 1.48, -1.95),
  ];

  for (let i = 0; i < positions.length; i++) {
    const pal = palettes[i % palettes.length];
    const built = createSingleCakeUmbrella(canopyGeo, pal[0], pal[1]);
    built.group.position.copy(positions[i]);
    const scale = 0.74 + (i % 3) * 0.18;
    built.group.scale.setScalar(scale);
    built.group.rotation.set(
      (i % 2 === 0 ? 1 : -1) * 0.30,
      i * 0.9,
      (i % 2 === 0 ? -1 : 1) * 0.28
    );
    group.add(built.group);
    umbrellas.push({
      ...built,
      basePos: positions[i].clone(),
      spinSpeed: (i % 2 === 0 ? 1 : -1) * (0.42 + (i % 3) * 0.16),
      phase: i * 1.15,
    });
  }

  // Gerçek damla formlu, cam parlaklığında yıldız tozuna dönüşen gözyaşları
  const tearGeo = createTeardropGeometry();
  const tearMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#eef7ff'),
    emissive: new THREE.Color('#e8c682'),
    emissiveIntensity: 0.38,
    roughness: 0.04,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 2.2,
    transparent: true,
    opacity: 0,
  });

  const drops = [];
  for (let i = 0; i < 32; i++) {
    const m = new THREE.Mesh(tearGeo, tearMat);
    const sc = 0.75 + Math.random() * 0.55;
    m.scale.setScalar(sc);
    const st = {
      mesh: m,
      x: (Math.random() - 0.5) * 3.8,
      y: -1.4 + Math.random() * 3.4,
      z: -2.4 + Math.random() * 2.0,
      spd: 0.22 + Math.random() * 0.34,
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

    tearMat.opacity = weight * 0.88;
    for (const d of drops) {
      d.y += d.spd * dt;
      if (d.y > 2.3) d.y = -1.5;
      d.mesh.position.set(
        d.x * xScale + Math.sin(elapsed * 1.1 + d.phase) * 0.08,
        d.y,
        d.z
      );
      d.mesh.rotation.y += dt * 1.2;
    }
  }

  return { group, update };
}

// ── 4. NARİNLİK & AZİM — GERÇEK GENİŞ DOKUMALI İPEK KURDELELER ──
function createFlowingSilkRibbonGeometry(phaseOffset, width = 0.14) {
  const segLen = 150;
  const segW = 4;
  const positions = [];
  const uvs = [];
  const indices = [];

  const turns = 2.5;
  for (let i = 0; i <= segLen; i++) {
    const t = i / segLen;
    const angle = t * Math.PI * 2 * turns + phaseOffset;
    const radius = 0.72 + Math.sin(t * Math.PI) * 0.62;
    const cx = Math.cos(angle) * radius;
    const cy = (t - 0.5) * 4.5 + 0.35;
    const cz = Math.sin(angle) * radius - 0.8;

    // Kurdele uçlara doğru incelir ve zarifçe kendi ekseninde bükülür
    const taper = Math.sin(t * Math.PI);
    const halfW = width * 0.5 * (0.25 + 0.75 * taper);
    const twist = t * Math.PI * 4.0 + phaseOffset;

    const radial = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
    const up = new THREE.Vector3(0, 1, 0);
    const binorm = radial
      .clone()
      .multiplyScalar(Math.cos(twist))
      .addScaledVector(up, Math.sin(twist));

    for (let j = 0; j <= segW; j++) {
      const u = (j / segW) * 2 - 1;
      const wave = Math.sin(t * Math.PI * 12 + u) * 0.015;
      positions.push(
        cx + binorm.x * u * halfW,
        cy + binorm.y * u * halfW + wave,
        cz + binorm.z * u * halfW
      );
      uvs.push(t * 6.0, j / segW);
    }
  }

  for (let i = 0; i < segLen; i++) {
    for (let j = 0; j < segW; j++) {
      const a = i * (segW + 1) + j;
      const b = a + 1;
      const c = a + (segW + 1);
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

export function createNarinlikRibbonsScene() {
  const group = new THREE.Group();
  const ribbonTex = createRibbonTextures();

  const matPearl = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    bumpMap: ribbonTex.bumpMap,
    bumpScale: 0.012,
    emissive: new THREE.Color('#eae1d2'),
    emissiveIntensity: 0.42,
    roughness: 0.26,
    metalness: 0.16,
    sheen: 1.0,
    sheenColor: new THREE.Color('#ffffff'),
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });

  const matGold = new THREE.MeshPhysicalMaterial({
    map: ribbonTex.map,
    bumpMap: ribbonTex.bumpMap,
    bumpScale: 0.016,
    emissive: new THREE.Color('#8f6b30'),
    emissiveIntensity: 0.36,
    roughness: 0.24,
    metalness: 0.38,
    sheen: 0.9,
    sheenColor: new THREE.Color('#fff4de'),
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });

  group.add(new THREE.Mesh(createFlowingSilkRibbonGeometry(0, 0.15), matPearl));
  group.add(new THREE.Mesh(createFlowingSilkRibbonGeometry(Math.PI, 0.14), matGold));

  const auraMat = new THREE.SpriteMaterial({
    map: createGlowSpriteTexture('rgba(255,248,236,0.75)', 'rgba(232,202,150,0.06)'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const aura = new THREE.Sprite(auraMat);
  aura.position.set(0, 0.45, -1.2);
  aura.scale.set(4.8, 4.8, 1);
  group.add(aura);

  function update(dt, elapsed, weight) {
    group.visible = weight > 0.005;
    if (!group.visible) return;

    group.rotation.y += dt * 0.24;
    matPearl.opacity = weight * 0.88;
    matGold.opacity = weight * 0.90;
    auraMat.opacity = weight * (0.48 + Math.sin(elapsed * 1.4) * 0.08);
  }

  return { group, update };
}

// ── 5. GÖZLERİ: SONSUZ DENİZ & YILDIZLI GÖKYÜZÜ (KILCAL DALGALI GLSL YAKAMOZ + AURORA) ──
export function createOceanSkyScene() {
  const group = new THREE.Group();
  const moonTex = createMoonPBRTextures();

  // Yüksek çözünürlüklü animasyonlu gece denizi
  const oceanGeo = new THREE.PlaneGeometry(48, 38, 110, 84);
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

        float a1 = x * 0.52 + uTime * 1.12;
        float a2 = z * 0.70 + uTime * 0.90;
        float a3 = (x * 0.36 - z * 0.48) + uTime * 1.42;
        float a4 = (x * 1.12 + z * 0.92) - uTime * 1.78;
        float a5 = (x * 1.85 - z * 1.45) + uTime * 2.25;

        float elev =
          sin(a1) * 0.14 +
          cos(a2) * 0.13 +
          sin(a3) * 0.08 +
          cos(a4) * 0.036 +
          sin(a5) * 0.018;

        float dhdx =
          cos(a1) * 0.14 * 0.52 +
          cos(a3) * 0.08 * 0.36 -
          sin(a4) * 0.036 * 1.12 +
          cos(a5) * 0.018 * 1.85;
        float dhdz =
          -sin(a2) * 0.13 * 0.70 -
          cos(a3) * 0.08 * 0.48 -
          sin(a4) * 0.036 * 0.92 -
          cos(a5) * 0.018 * 1.45;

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
        // Fragment düzeyinde yüksek frekanslı kılcal su kırışıklıkları (kristal yakamoz ışıltısı için)
        float rx = sin(vWorldPos.x * 4.8 + vWorldPos.z * 3.1 + uTime * 2.4) * 0.055
                 + cos(vWorldPos.x * 9.5 - vWorldPos.z * 7.2 - uTime * 3.3) * 0.032;
        float rz = cos(vWorldPos.z * 5.6 - vWorldPos.x * 2.7 + uTime * 2.1) * 0.055
                 + sin(vWorldPos.z * 11.0 + vWorldPos.x * 6.4 - uTime * 3.6) * 0.032;

        vec3 normal = normalize(vNormalDir + vec3(rx, 0.0, rz));
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.1);

        // Derin gece okyanusu -> safir dalga sırtları -> gümüş gökyüzü yansıması
        vec3 deepSea = vec3(0.010, 0.026, 0.058);
        vec3 crestSea = vec3(0.058, 0.148, 0.248);
        vec3 skyRefl = vec3(0.36, 0.52, 0.74);

        vec3 col = mix(deepSea, crestSea, smoothstep(-0.22, 0.24, vElev));
        col = mix(col, skyRefl, fresnel * 0.62);

        // Çok katmanlı ay ışığı yakamozu (keskin pırıltılar + yumuşak gümüş yol)
        vec3 moonDir = normalize(vec3(0.0, 0.34, -1.0));
        vec3 halfVec = normalize(moonDir + viewDir);
        float specSharp = pow(max(dot(normal, halfVec), 0.0), 110.0);
        float specSoft = pow(max(dot(normal, halfVec), 0.0), 22.0);
        float moonPath = exp(-abs(vWorldPos.x) * 0.36) * smoothstep(2.4, -17.0, vWorldPos.z);

        vec3 moonTint = vec3(0.99, 0.95, 0.87);
        col += moonTint * (specSharp * 2.2 + specSoft * 0.42 + moonPath * 0.22);

        // Ufukta yumuşak kadife sis erimesi
        float distFade = smoothstep(23.5, 5.2, length(vWorldPos.xz));
        float nearFade = smoothstep(4.6, 1.4, vWorldPos.z);
        float alpha = clamp(distFade * nearFade, 0.0, 1.0) * uOpacity;

        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.position.set(0, -1.05, -6.5);
  group.add(oceanMesh);

  // Ufuktaki gerçek kabartmalı Dolunay
  const horizonMoonMat = new THREE.MeshStandardMaterial({
    map: moonTex.map,
    bumpMap: moonTex.bumpMap,
    bumpScale: 0.03,
    roughness: 0.82,
    emissive: new THREE.Color('#fff5e0'),
    emissiveIntensity: 0.55,
    transparent: true,
    opacity: 0,
  });
  const horizonMoonSphere = new THREE.Mesh(new THREE.SphereGeometry(1.18, 40, 40), horizonMoonMat);
  horizonMoonSphere.position.set(0, 2.38, -16.8);
  group.add(horizonMoonSphere);

  const horizonHaloMat = new THREE.SpriteMaterial({
    map: createGlowSpriteTexture('rgba(255,252,244,0.9)', 'rgba(155,195,245,0.14)'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const horizonHalo = new THREE.Sprite(horizonHaloMat);
  horizonHalo.position.set(0, 2.38, -17.2);
  horizonHalo.scale.set(6.2, 6.2, 1);
  group.add(horizonHalo);

  // Gökyüzünde çok zarif akan gece aurora / samanyolu tülü (GLSL)
  const auroraMat = new THREE.ShaderMaterial({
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
        float x = vUv.x * 2.0 - 1.0;
        float y = vUv.y;
        float wave = 0.52 + 0.14 * sin(x * 3.2 + uTime * 0.35) + 0.06 * cos(x * 7.5 - uTime * 0.5);
        float band = exp(-pow((y - wave) * 4.5, 2.0));
        float shimmer = 0.65 + 0.35 * sin(x * 10.0 + uTime * 0.7);
        float edgeMask = smoothstep(1.0, 0.25, abs(x)) * smoothstep(0.0, 0.25, y);

        vec3 c1 = vec3(0.28, 0.52, 0.85);
        vec3 c2 = vec3(0.76, 0.78, 0.96);
        vec3 col = mix(c1, c2, 0.5 + 0.5 * sin(x * 2.2 + uTime * 0.25));

        gl_FragColor = vec4(col, band * shimmer * edgeMask * 0.26 * uOpacity);
      }
    `,
  });
  const auroraPlane = new THREE.Mesh(new THREE.PlaneGeometry(34, 11), auroraMat);
  auroraPlane.position.set(0, 4.2, -19.5);
  group.add(auroraPlane);

  function update(dt, elapsed, weight) {
    group.visible = weight > 0.005;
    if (!group.visible) return;

    oceanMat.uniforms.uTime.value = elapsed;
    oceanMat.uniforms.uOpacity.value = weight;
    horizonMoonMat.opacity = weight;
    horizonMoonSphere.rotation.y += dt * 0.04;
    horizonHaloMat.opacity = weight * 0.78;
    auroraMat.uniforms.uTime.value = elapsed;
    auroraMat.uniforms.uOpacity.value = weight;
  }

  return { group, update };
}
