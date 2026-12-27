window.addEventListener('error', (event) => {
  const missionEl = document.getElementById('mission-text');
  if (missionEl) missionEl.textContent = `Error: ${event.message || 'Gagal memuat skrip'}`;
});

import * as THREE from 'three';
import { createSceneWorld } from './scene-world.js';
import { createPlayerController } from './player-control.js';
import { createGhostSystem } from './ghosts.js';
import { createLanSync } from './lan-sync.js';

const container = document.getElementById('game-container');
const mainMenu = document.getElementById('main-menu');
const menuButtons = document.getElementById('menu-buttons');
const coopPanel = document.getElementById('coop-panel');
const storyPanel = document.getElementById('story-panel');
const introOverlay = document.getElementById('intro-overlay');
const introText = document.getElementById('intro-text');
const gameHud = document.getElementById('game-hud');

const statusBadge = document.getElementById('status-badge');
const missionText = document.getElementById('mission-text');
const flashValueEl = document.getElementById('flash-value');
const btnInteract = document.getElementById('btn-interact');
const btnFlash = document.getElementById('btn-flash');
const modalOverlay = document.getElementById('modal-overlay');
const modalTitle = document.getElementById('modal-title');
const modalDesc = document.getElementById('modal-desc');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1b263b);
scene.fog = new THREE.FogExp2(0x1b263b, 0.012);

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 120);
scene.add(camera);

const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'low-power' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
container.appendChild(renderer.domElement);

const world = createSceneWorld(scene);
const player = createPlayerController(camera);
const ghosts = createGhostSystem(world, player);

let gameMode = 'solo';
let currentRole = 'P1';
let phase = 'menu';
let isTransitioning = false;

const lan = createLanSync(currentRole, (remote) => {
  if (gameMode !== 'coop') return;
  if (remote.position) {
    world.partnerMesh.visible = true;
    world.partnerMesh.position.set(remote.position.x, 0.8, remote.position.z);
  }
  if (remote.phase === 'fog_chase' && phase === 'to_warung') {
    triggerSleepToFogTransition();
  }
});

function openIntro(mode, role) {
  gameMode = mode;
  currentRole = role;
  lan.setRole(role);
  world.partnerMesh.visible = mode === 'coop';
  player.state.position.set(role === 'P2' ? 1.3 : 0, 1.65, 12);
  player.state.yaw = 0;

  mainMenu.classList.add('hidden');
  introOverlay.classList.remove('hidden');
  phase = 'intro';

  introText.textContent =
    mode === 'coop'
      ? `Mode Mabar (${role === 'P1' ? 'Pemain 1' : 'Pemain 2'}). Bus malam mendadak rusak dan hanya tersisa kalian berdua. Di depan terlihat sebuah warung yang masih ramai...`
      : 'Bus malam mendadak rusak di jalan sepi dan hanya tersisa kamu seorang. Tak jauh di sisi kanan jalan, ada warung terang yang masih buka...';
}

document.getElementById('btn-mode-solo').addEventListener('click', () => openIntro('solo', 'P1'));
document.getElementById('btn-mode-coop').addEventListener('click', () => {
  menuButtons.classList.add('hidden');
  coopPanel.classList.remove('hidden');
});
document.getElementById('btn-open-story').addEventListener('click', () => {
  menuButtons.classList.add('hidden');
  storyPanel.classList.remove('hidden');
});
document.getElementById('btn-back-coop').addEventListener('click', () => {
  coopPanel.classList.add('hidden');
  menuButtons.classList.remove('hidden');
});
document.getElementById('btn-back-story').addEventListener('click', () => {
  storyPanel.classList.add('hidden');
  menuButtons.classList.remove('hidden');
});

const pickP1 = document.getElementById('pick-p1');
const pickP2 = document.getElementById('pick-p2');
pickP1.addEventListener('click', () => {
  currentRole = 'P1';
  pickP1.classList.add('active');
  pickP2.classList.remove('active');
});
pickP2.addEventListener('click', () => {
  currentRole = 'P2';
  pickP2.classList.add('active');
  pickP1.classList.remove('active');
});

document.getElementById('btn-start-coop').addEventListener('click', () => openIntro('coop', currentRole));

document.getElementById('btn-enter-game').addEventListener('click', () => {
  introOverlay.classList.add('hidden');
  gameHud.classList.remove('hidden');
  phase = 'to_warung';
});

document.getElementById('btn-menu-pause').addEventListener('click', () => {
  location.reload();
});

document.querySelectorAll('[data-move]').forEach((btn) => {
  const dir = btn.getAttribute('data-move');
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); player.setMoveInput(dir, true); });
  btn.addEventListener('pointerup', (e) => { e.preventDefault(); player.setMoveInput(dir, false); });
  btn.addEventListener('pointercancel', () => player.setMoveInput(dir, false));
  btn.addEventListener('pointerleave', () => player.setMoveInput(dir, false));
});

document.querySelectorAll('[data-look]').forEach((btn) => {
  const dir = btn.getAttribute('data-look');
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); player.setLookInput(dir, true); });
  btn.addEventListener('pointerup', (e) => { e.preventDefault(); player.setLookInput(dir, false); });
  btn.addEventListener('pointercancel', () => player.setLookInput(dir, false));
  btn.addEventListener('pointerleave', () => player.setLookInput(dir, false));
});

function triggerSleepToFogTransition() {
  if (isTransitioning || phase !== 'to_warung') return;
  isTransitioning = true;
  phase = 'waking_up';
  statusBadge.textContent = 'Selesai Makan...';
  missionText.textContent = 'Matamu terasa berat dan perlahan tertutup...';
  document.body.classList.add('eyes-closed');

  setTimeout(() => {
    world.setFoggyNightMode();
    player.state.position.set(0, 1.65, 4);
    player.state.yaw = 0;
    document.body.classList.remove('eyes-closed');

    phase = 'fog_chase';
    isTransitioning = false;
    statusBadge.textContent = 'Babak 2: Jalan Berkabut';
    missionText.textContent =
      'Bus hilang dan kabut turun! Cari jalan keluar, jangan menoleh saat ada suara di belakang, dan pakai Flash HP untuk Genderuwo.';
    if (gameMode === 'coop') lan.sendState({ phase: 'fog_chase' }, true);
  }, 1600);
}

btnInteract.addEventListener('click', () => {
  if (phase !== 'to_warung' || isTransitioning) return;
  const distToSnack = player.state.position.distanceTo(world.snackTray.position);
  if (distToSnack < 6.5) {
    triggerSleepToFogTransition();
  } else {
    missionText.textContent = 'Jalan sedikit ke kanan depan menuju meja warung untuk membeli jajanan tradisional.';
  }
});

btnFlash.addEventListener('click', () => {
  const active = player.toggleFlash();
  btnFlash.classList.toggle('flash-on', active);
  btnFlash.classList.toggle('flash-off', !active);
});

function showEndModal(title, desc) {
  phase = 'gameover';
  modalTitle.textContent = title;
  modalDesc.textContent = desc;
  modalOverlay.classList.remove('hidden');
}

document.getElementById('btn-restart').addEventListener('click', () => location.reload());

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

let lastTime = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  if (phase === 'menu') {
    const t = now * 0.00035;
    camera.position.set(Math.sin(t) * 2.5, 2.2, 13 + Math.cos(t) * 1.5);
    camera.lookAt(2.5, 1.8, 5);
  } else if (phase === 'to_warung' || phase === 'fog_chase' || phase === 'morning_ending') {
    player.update(dt);
    flashValueEl.textContent = Math.round(player.state.flashBattery);
    btnFlash.classList.toggle('flash-on', player.state.flashOn);
    btnFlash.classList.toggle('flash-off', !player.state.flashOn);

    if (phase === 'to_warung') {
      missionText.classList.remove('alert-ghost');
      const dist = player.state.position.distanceTo(world.snackTray.position);
      if (dist < 6.5) {
        missionText.textContent = 'Sudah dekat jajanan tradisional. Tekan INTERAKSI untuk membeli dan makan.';
      }
    } else if (phase === 'fog_chase') {
      const ghostResult = ghosts.update(dt, phase);
      if (ghostResult.warningText) {
        missionText.textContent = ghostResult.warningText;
        missionText.classList.toggle(
          'alert-ghost',
          ghostResult.warningText.includes('JANGAN MENOLEH') || ghostResult.warningText.includes('Genderuwo menghadang')
        );
      } else {
        missionText.classList.remove('alert-ghost');
      }
      if (ghostResult.caughtByGhost) showEndModal('Tertangkap!', ghostResult.caughtByGhost);

      if (player.state.position.z <= -60) {
        phase = 'morning_ending';
        missionText.classList.remove('alert-ghost');
        world.setBrightMorningMode();
        statusBadge.textContent = 'Jalan Keluar — Pagi Hari';
        missionText.textContent =
          'Suasana mendadak cerah seperti pagi hari... namun ada bayangan yang mengintai dari balik pepohonan.';
        setTimeout(() => {
          if (phase === 'morning_ending') {
            showEndModal(
              'Selamat Sampai Jalan Keluar',
              'Pagi hari menyambut dengan hangat, tetapi bayangan di balik pepohonan seolah belum benar-benar pergi...'
            );
          }
        }, 3200);
      }
    }

    if (gameMode === 'coop') {
      lan.sendState({
        position: { x: player.state.position.x, z: player.state.position.z },
        flashOn: player.state.flashOn,
        phase,
      });
    }
  }

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
