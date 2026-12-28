import * as THREE from 'three';
import { createStudioEnvironment } from './textures.js';
import { createWhiteBouquet, createFloatingPetalsSystem } from './bouquet.js';
import {
  createStarfieldBackdrop,
  createMoonSunScene,
  createLittleBeyzosScene,
  createCakeUmbrellasScene,
  createNarinlikRibbonsScene,
  createOceanSkyScene,
} from './scenes.js';
import { RomanticAudio } from './audio.js';

// ── DOM REFERANSLARI ──
const canvas = document.getElementById('scene-canvas');
const introOverlay = document.getElementById('intro-overlay');
const startBtn = document.getElementById('start-btn');
const soundToggle = document.getElementById('sound-toggle');
const iconSoundOn = document.getElementById('icon-sound-on');
const iconSoundOff = document.getElementById('icon-sound-off');
const chapterLabel = document.getElementById('chapter-label');
const progressFill = document.getElementById('progress-fill');
const progressDots = Array.from(document.querySelectorAll('.p-dot'));
const sections = Array.from(document.querySelectorAll('.story-section'));
const storyCards = Array.from(document.querySelectorAll('.story-card'));
const petalsBtn = document.getElementById('petals-btn');
const inspectBtn = document.getElementById('inspect-btn');
const replayBtn = document.getElementById('replay-btn');
const inspectBar = document.getElementById('inspect-bar');
const exitInspectBtn = document.getElementById('exit-inspect-btn');

const audio = new RomanticAudio();

// ── THREE.JS RENDERER & SAHNE ──
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance',
});
renderer.setClearColor(0x000000, 1);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
scene.fog = new THREE.FogExp2(0x000000, 0.032);
// Özel prosedürel stüdyo softbox yansıma haritası (tüm PBR dokuları, çiy damlaları ve saten kurdele canlanır)
scene.environment = createStudioEnvironment(renderer);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 80);
camera.position.set(0, 0.45, 5.4);

// ── SİYAH STÜDYO IŞIKLANDIRMASI (Damar & kabartma dokularını heykelsi gösteren raking light) ──
const hemiLight = new THREE.HemisphereLight(0xf6f8ff, 0x161412, 0.62);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.35);
keyLight.position.set(3.4, 4.6, 3.8);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xcbe0ff, 1.85);
rimLight.position.set(-4.2, 2.9, -3.4);
scene.add(rimLight);

const warmCoreLight = new THREE.PointLight(0xffdfb0, 1.55, 9, 1.6);
warmCoreLight.position.set(0.2, 0.85, 1.4);
scene.add(warmCoreLight);

const underFill = new THREE.PointLight(0xcbd9f0, 0.52, 8, 1.8);
underFill.position.set(-1.4, -1.6, 2.0);
scene.add(underFill);

// ── 3D ÖĞELERİ SAHNEYE EKLE ──
const starfield = createStarfieldBackdrop(720);
scene.add(starfield.group);

const bouquetPivot = new THREE.Group();
const bouquet = createWhiteBouquet();
bouquetPivot.add(bouquet);
scene.add(bouquetPivot);

const floatingPetals = createFloatingPetalsSystem(64);
scene.add(floatingPetals.group);

const moonSunScene = createMoonSunScene();
scene.add(moonSunScene.group);

const littleBeyzosScene = createLittleBeyzosScene();
scene.add(littleBeyzosScene.group);

const cakeUmbrellasScene = createCakeUmbrellasScene();
scene.add(cakeUmbrellasScene.group);

const narinlikScene = createNarinlikRibbonsScene();
scene.add(narinlikScene.group);

const oceanSkyScene = createOceanSkyScene();
scene.add(oceanSkyScene.group);

// ── DURUM & ETKİLEŞİM DEĞİŞKENLERİ ──
let isMobile = window.innerWidth < 768;
let inspectMode = false;
let targetScrollChapter = 0; // 0..6 sürekli değer
let smoothChapter = 0;
let activeChapterIdx = 0;

// Buket etkileşimli döndürme açıları
let targetRotY = 0.08;
let targetRotX = 0.10;
let currentRotY = 0.08;
let currentRotX = 0.10;
let targetZoom = 1.0;
let currentZoom = 1.0;

// Dokunmatik / Fare sürükleme & yumuşak paralaks durumu
let isDragging = false;
let dragMoved = false;
let pointerStartX = 0;
let pointerStartY = 0;
let lastPointerX = 0;
let lastPointerY = 0;
let pinchStartDist = 0;
let pinchStartZoom = 1.0;
let parallaxX = 0;
let parallaxY = 0;
let smoothParallaxX = 0;
let smoothParallaxY = 0;

// ── YARDIMCI EĞRİLER ──
function bellWeight(value, center, radius = 0.85) {
  const d = Math.abs(value - center) / radius;
  if (d >= 1) return 0;
  return 0.5 * (1 + Math.cos(d * Math.PI));
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

// ── KAYDIRMA HESABI (0..6 SÜREKLİ BÖLÜM İNDEKSİ) ──
function updateScrollTarget() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const progress = clamp(window.scrollY / maxScroll, 0, 1);
  targetScrollChapter = progress * (sections.length - 1);

  if (progressFill) {
    progressFill.style.height = `${(progress * 100).toFixed(1)}%`;
  }

  const nearest = Math.round(targetScrollChapter);
  if (nearest !== activeChapterIdx && sections[nearest]) {
    activeChapterIdx = nearest;
    const label = sections[nearest].dataset.label || 'Aşk Bahçem';
    if (chapterLabel) chapterLabel.textContent = label;
    progressDots.forEach((dot, i) => {
      dot.classList.toggle('active', i === nearest);
    });
  }
}

window.addEventListener('scroll', updateScrollTarget, { passive: true });

// Kartların görünür olma animasyonu
const cardObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    }
  },
  { threshold: 0.16 }
);
storyCards.forEach((card) => cardObserver.observe(card));

// Sağ kenardaki noktalara basınca ilgili bölüme yumuşak geçiş
progressDots.forEach((dot) => {
  dot.addEventListener('click', () => {
    const idx = Number(dot.dataset.section || 0);
    const target = sections[idx];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ── AÇILIŞ & SES KONTROLLERİ ──
function syncSoundIcon(muted) {
  iconSoundOn.classList.toggle('hidden', muted);
  iconSoundOff.classList.toggle('hidden', !muted);
}

startBtn?.addEventListener('click', () => {
  introOverlay.classList.add('fade-out');
  audio.start();
  syncSoundIcon(false);
  audio.playSparkleChime();
  floatingPetals.triggerBurst(new THREE.Vector3(0, 0.55, 0));
});

soundToggle?.addEventListener('click', () => {
  const muted = audio.toggleMute();
  syncSoundIcon(muted);
});

// ── FİNAL BUTONLARI ──
petalsBtn?.addEventListener('click', () => {
  floatingPetals.triggerBurst(new THREE.Vector3(0, 0.5, 0));
  audio.playSparkleChime();
});

function setInspectMode(enabled) {
  inspectMode = enabled;
  document.body.classList.toggle('inspect-mode', enabled);
  inspectBar.classList.toggle('hidden', !enabled);
  if (enabled) {
    targetZoom = 1.15;
    audio.playSparkleChime();
  } else {
    targetZoom = 1.0;
    targetRotX = 0.10;
  }
}

inspectBtn?.addEventListener('click', () => setInspectMode(true));
exitInspectBtn?.addEventListener('click', () => setInspectMode(false));

replayBtn?.addEventListener('click', () => {
  setInspectMode(false);
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ── DOKUNMATİK & FARE İLE 360° BUKET ÇEVİRME + YAPRAK UÇURMA ──
function onPointerDown(e) {
  if (!introOverlay.classList.contains('fade-out')) return;
  audio.ensurePlaybackOnGesture();
  // Kart veya buton üstündeyse sürüklemeyi engelle
  if (e.target && e.target.closest && e.target.closest('button, .story-card, .top-hud, .progress-rail, .inspect-bar')) {
    return;
  }
  isDragging = true;
  dragMoved = false;
  pointerStartX = e.clientX;
  pointerStartY = e.clientY;
  lastPointerX = e.clientX;
  lastPointerY = e.clientY;
}

function onPointerMove(e) {
  if (window.innerWidth > 0 && window.innerHeight > 0) {
    parallaxX = (e.clientX / window.innerWidth - 0.5) * 2;
    parallaxY = (e.clientY / window.innerHeight - 0.5) * 2;
  }
  if (!isDragging) return;
  const dx = e.clientX - lastPointerX;
  const dy = e.clientY - lastPointerY;
  lastPointerX = e.clientX;
  lastPointerY = e.clientY;

  if (Math.hypot(e.clientX - pointerStartX, e.clientY - pointerStartY) > 7) {
    dragMoved = true;
  }

  targetRotY += dx * 0.0095;
  if (inspectMode) {
    targetRotX = clamp(targetRotX + dy * 0.0065, -0.58, 0.68);
  }
}

function onPointerUp(e) {
  if (!isDragging) return;
  isDragging = false;

  // Kısa dokunuş -> buketten yaprak uçur + arp ışıltısı
  if (!dragMoved && (smoothChapter < 0.7 || smoothChapter > 5.2 || inspectMode)) {
    floatingPetals.triggerBurst(new THREE.Vector3(0, 0.5, 0));
    audio.playSparkleChime();
  }
}

window.addEventListener('pointerdown', onPointerDown, { passive: true });
window.addEventListener('pointermove', onPointerMove, { passive: true });
window.addEventListener('pointerup', onPointerUp, { passive: true });
window.addEventListener('pointercancel', onPointerUp, { passive: true });

// Yakından inceleme modunda iki parmakla yakınlaştırma (pinch zoom) & tekerlek zoom
canvas.addEventListener(
  'touchstart',
  (e) => {
    if (inspectMode && e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDist = Math.hypot(dx, dy);
      pinchStartZoom = targetZoom;
    }
  },
  { passive: true }
);

canvas.addEventListener(
  'touchmove',
  (e) => {
    if (inspectMode && e.touches.length === 2 && pinchStartDist > 0) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      targetZoom = clamp(pinchStartZoom * (dist / pinchStartDist), 0.75, 1.75);
    }
  },
  { passive: true }
);

window.addEventListener(
  'wheel',
  (e) => {
    if (!inspectMode) return;
    e.preventDefault();
    targetZoom = clamp(targetZoom - e.deltaY * 0.0008, 0.75, 1.75);
  },
  { passive: false }
);

// ── EKRAN BOYUTLANDIRMA (MOBİL & MASAÜSTÜ) ──
function handleResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  isMobile = w < 768;
  camera.aspect = w / h;
  camera.fov = isMobile ? 48 : 40;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h);
  updateScrollTarget();
}

window.addEventListener('resize', handleResize);
handleResize();

// ── ANA ANİMASYON DÖNGÜSÜ (60 FPS) ──
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  // Yumuşak bölüm enterpolasyonu
  const effectiveTarget = inspectMode ? 6.0 : targetScrollChapter;
  smoothChapter += (effectiveTarget - smoothChapter) * Math.min(1, dt * 4.8);

  // Her sahnenin görünürlük ağırlığı (0..1)
  const wHero = inspectMode ? 0 : bellWeight(smoothChapter, 0, 0.92);
  const wMoonSun = inspectMode ? 0 : bellWeight(smoothChapter, 1, 0.92);
  const wLittle = inspectMode ? 0 : bellWeight(smoothChapter, 2, 0.92);
  const wUmbrella = inspectMode ? 0 : bellWeight(smoothChapter, 3, 0.92);
  const wNarinlik = inspectMode ? 0 : bellWeight(smoothChapter, 4, 0.92);
  const wOcean = inspectMode ? 0 : bellWeight(smoothChapter, 5, 0.95);
  const wFinale = inspectMode ? 1.0 : bellWeight(smoothChapter, 6, 0.98);

  const wBouquet = Math.max(wHero, wFinale);

  // Buket görünürlüğü, konumu, ölçeği & nazik dönüşü
  bouquetPivot.visible = wBouquet > 0.01;
  if (bouquetPivot.visible) {
    if (!isDragging) {
      targetRotY += dt * (inspectMode ? 0.16 : 0.24);
    }
    currentRotY += (targetRotY - currentRotY) * Math.min(1, dt * 6.5);
    currentRotX += (targetRotX - currentRotX) * Math.min(1, dt * 6.5);
    currentZoom += (targetZoom - currentZoom) * Math.min(1, dt * 6.0);

    const mobileScale = isMobile ? 0.88 : 1.04;
    const scaleCurve = (0.35 + 0.65 * wBouquet) * mobileScale * currentZoom;
    bouquetPivot.scale.setScalar(scaleCurve);

    // Finalde buket üst kartın hemen üstünde, inceleme modunda tam merkezde
    const finaleOffsetY = inspectMode ? 0.05 : isMobile ? 0.72 : 0.42;
    const heroOffsetY = isMobile ? 0.18 : 0.05;
    const targetY = wFinale > wHero ? finaleOffsetY : heroOffsetY;

    bouquetPivot.position.y = targetY + Math.sin(elapsed * 1.15) * 0.055;
    bouquetPivot.position.z = (1 - wBouquet) * -2.2;
    bouquetPivot.rotation.y = currentRotY;
    bouquetPivot.rotation.x = currentRotX + Math.sin(elapsed * 0.8) * 0.025;
  }

  // Yumuşak paralaks & kamera nefesi + sahneye göre açılan ufuk
  smoothParallaxX += (parallaxX - smoothParallaxX) * Math.min(1, dt * 2.8);
  smoothParallaxY += (parallaxY - smoothParallaxY) * Math.min(1, dt * 2.8);

  const baseZ = isMobile ? 5.65 : 5.0;
  const camX = Math.sin(elapsed * 0.35) * 0.08 + smoothParallaxX * (inspectMode ? 0.06 : 0.22);
  const camY = 0.45 + wOcean * 0.45 + (inspectMode ? -0.15 : 0) - smoothParallaxY * (inspectMode ? 0.04 : 0.14);
  const camZ = baseZ - (inspectMode ? 0.85 : 0) + wOcean * 0.6;
  camera.position.x += (camX - camera.position.x) * Math.min(1, dt * 3.2);
  camera.position.y += (camY - camera.position.y) * Math.min(1, dt * 3.5);
  camera.position.z += (camZ - camera.position.z) * Math.min(1, dt * 3.5);
  camera.lookAt(0, wOcean > 0.3 ? 0.25 : 0.32, wOcean > 0.3 ? -4.0 : 0);

  // Yüzey kabartmalarını (lilyum damarı, Ay krateri, şemsiye pilisi) vurgulayan nazik gezinen ışık
  keyLight.position.x = 3.2 + Math.sin(elapsed * 0.42) * 0.9 + smoothParallaxX * 0.8;
  keyLight.position.y = 4.4 + Math.cos(elapsed * 0.35) * 0.45;
  warmCoreLight.intensity = 1.35 + wBouquet * 0.7 + wMoonSun * 0.45 + Math.sin(elapsed * 1.5) * 0.08;
  rimLight.intensity = 1.65 + wOcean * 0.8 + wBouquet * 0.4;

  // Tüm 3D hikaye sahnelerini güncelle
  starfield.update(dt, elapsed, wOcean + wLittle * 0.6);
  floatingPetals.update(dt, elapsed, clamp(wBouquet * 0.95 + wNarinlik * 1.0, 0, 1), wNarinlik);
  moonSunScene.update(dt, elapsed, wMoonSun, isMobile);
  littleBeyzosScene.update(dt, elapsed, wLittle);
  cakeUmbrellasScene.update(dt, elapsed, wUmbrella, isMobile);
  narinlikScene.update(dt, elapsed, wNarinlik);
  oceanSkyScene.update(dt, elapsed, wOcean);

  renderer.render(scene, camera);
}

animate();
