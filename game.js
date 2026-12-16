// ==================== STORAGE & STATE MANAGEMENT ====================
const STORAGE_KEYS = {
  QUESTIONS: 'ccr_prog_questions_v1',
  HIGH_SCORE: 'ccr_prog_highscore_v1',
  TOTAL_QUIZ: 'ccr_prog_totalquiz_v1',
  LEADERBOARD: 'ccr_prog_leaderboard_v1',
  ACHIEVEMENTS: 'ccr_prog_achievements_v1',
  SELECTED_CHAR: 'ccr_prog_char_v1',
  PLAYER_NAME: 'ccr_prog_playername_v1'
};
const BGM_TRACKS = [
  'music/ไปต่อไหวไปต่อไหม.mp3',
  'music/ไอติม.mp3',
  'music/ไม่ได้เลวขนาดนั้น.mp3'
];

const BGM_STORAGE_KEYS = {
  MUTED: 'ccr_prog_bgm_muted_v1',
  VOLUME: 'ccr_prog_bgm_volume_v1'
};

let bgmAudio = null;
let bgmPausedForQuiz = false;
let lastTrackIndex = -1;
let currentTrackPath = '';
let isBgmMuted = localStorage.getItem(BGM_STORAGE_KEYS.MUTED) === 'true';
let bgmVolume = Math.min(1, Math.max(0, Number(localStorage.getItem(BGM_STORAGE_KEYS.VOLUME) ?? 0.3)));

function getTrackTitle(trackPath) {
  if (!trackPath) return 'ไม่มีเพลง';
  const fileName = trackPath.split('/').pop() || trackPath;
  return decodeURIComponent(fileName).replace(/\.mp3$/i, '');
}

function updateBgmUI() {
  const titleEl = document.getElementById('bgm-track-name');
  const toggleBtn = document.getElementById('btn-bgm-toggle');
  const volInput = document.getElementById('bgm-volume');

  if (titleEl) {
    titleEl.textContent = isBgmMuted
      ? `🔇 ปิดเสียง (${getTrackTitle(currentTrackPath)})`
      : `🎵 ${getTrackTitle(currentTrackPath)}`;
  }
  if (toggleBtn) {
    toggleBtn.textContent = isBgmMuted ? '🔇 เปิดเพลง' : '🔊 ปิดเพลง';
    toggleBtn.setAttribute('aria-pressed', String(isBgmMuted));
  }
  if (volInput && document.activeElement !== volInput) {
    volInput.value = bgmVolume;
  }
}

function ensureBgmAudio() {
  if (!bgmAudio) {
    bgmAudio = new Audio();
    bgmAudio.volume = isBgmMuted ? 0 : bgmVolume;
    bgmAudio.addEventListener('ended', () => {
      if (!bgmPausedForQuiz) {
        playRandomBgm(false); // เล่นจบเพลงแล้วสุ่มเพลงถัดไปอัตโนมัติ
      }
    });
  }
}

function pickRandomTrackIndex() {
  if (BGM_TRACKS.length === 0) return -1;
  if (BGM_TRACKS.length === 1) return 0;

  let idx = Math.floor(Math.random() * BGM_TRACKS.length);
  if (idx === lastTrackIndex) {
    idx = (idx + 1) % BGM_TRACKS.length;
  }
  lastTrackIndex = idx;
  return idx;
}

function playRandomBgm(notify = false) {
  const idx = pickRandomTrackIndex();
  if (idx === -1) return;

  ensureBgmAudio();
  currentTrackPath = BGM_TRACKS[idx];
  bgmAudio.src = currentTrackPath;
  bgmAudio.volume = isBgmMuted ? 0 : bgmVolume;
  updateBgmUI();

  if (notify && typeof showToast === 'function') {
    showToast(`🎵 กำลังเล่น: ${getTrackTitle(currentTrackPath)}`);
  }

  bgmAudio.play().catch(() => {
    // รอการโต้ตอบของผู้เล่นตามนโยบาย Autoplay ของเบราว์เซอร์
  });
}

// เรียกตอนกดเริ่มเกม หรือเริ่มเล่นรอบใหม่
function startBgmIfNeeded() {
  ensureBgmAudio();
  if (!bgmAudio.src) {
    playRandomBgm(true);
  } else if (bgmAudio.paused && !bgmPausedForQuiz) {
    bgmAudio.play().catch(() => {});
    updateBgmUI();
  }
}

// เรียกตอน "เปิดหน้าต่างข้อสอบ"
function pauseBgmForQuiz() {
  if (bgmAudio && !bgmAudio.paused) {
    bgmAudio.pause();
    bgmPausedForQuiz = true;
  }
}

// เรียกตอน "ปิดหน้าต่างข้อสอบ / ตอบเสร็จ"
function resumeBgmAfterQuiz() {
  if (bgmAudio && bgmPausedForQuiz) {
    bgmAudio.play().catch(() => {});
  }
  bgmPausedForQuiz = false;
  updateBgmUI();
}

// สลับเปิด/ปิดเสียงเพลงพื้นหลัง
function toggleBgmMute() {
  isBgmMuted = !isBgmMuted;
  localStorage.setItem(BGM_STORAGE_KEYS.MUTED, String(isBgmMuted));
  ensureBgmAudio();
  bgmAudio.volume = isBgmMuted ? 0 : bgmVolume;

  if (!isBgmMuted && !bgmAudio.src) {
    playRandomBgm(false);
  } else if (!isBgmMuted && bgmAudio.paused && !bgmPausedForQuiz && gameState?.status === 'PLAYING') {
    bgmAudio.play().catch(() => {});
  }

  updateBgmUI();
  if (typeof showToast === 'function') {
    showToast(isBgmMuted ? '🔇 ปิดเสียงเพลงพื้นหลังแล้ว' : '🔊 เปิดเสียงเพลงพื้นหลังแล้ว');
  }
}

// กดข้ามไปสุ่มเพลงถัดไป
function skipBgmTrack() {
  playRandomBgm(true);
}

// ปรับระดับความดัง (0.0 - 1.0)
function setBgmVolume(newVol) {
  bgmVolume = Math.min(1, Math.max(0, Number(newVol)));
  localStorage.setItem(BGM_STORAGE_KEYS.VOLUME, String(bgmVolume));
  if (bgmAudio) {
    bgmAudio.volume = isBgmMuted ? 0 : bgmVolume;
  }
  updateBgmUI();
}
const CHARACTERS = [
  {
    id: 'byte',
    name: 'BYTE-01',
    icon: '🤖',
    color: 0x00f0ff,
    accent: 0x0077b6,
    desc: 'หุ่นยนต์ไซเบอร์สมดุลสูง คล่องแคล่วทุกเส้นทาง',
    perk: 'โบนัสคะแนนตอบคำถาม +15%',
    quizBonusMult: 1.15,
    coinBonusMult: 1.0,
    shieldStart: false
  },
  {
    id: 'pybot',
    name: 'PY-SNAKE X',
    icon: '🐍',
    color: 0x06d6a0,
    accent: 0xffd166,
    desc: 'สายอัลกอริทึมและความเร็ว เก็บ Data Bits เก่งเป็นพิเศษ',
    perk: 'คะแนนเหรียญ (Data Bits) x1.5',
    quizBonusMult: 1.0,
    coinBonusMult: 1.5,
    shieldStart: false
  },
  {
    id: 'rustguard',
    name: 'RUST-GUARD',
    icon: '🛡️',
    color: 0xff2a85,
    accent: 0x9d4edd,
    desc: 'หุ่นยนต์เกราะเหล็ก Memory-Safe พร้อมโล่ป้องกันเริ่มต้น',
    perk: 'เริ่มเกมพร้อม Firewall Shield ฟรี!',
    quizBonusMult: 1.0,
    coinBonusMult: 1.0,
    shieldStart: true
  }
];

const ACHIEVEMENTS_DEF = [
  { id: 'first_run', icon: '🚀', title: 'Hello, World!', desc: 'เล่นจบเกมครั้งแรก' },
  { id: 'score_2000', icon: '⚡', title: 'Junior Coder', desc: 'ทำคะแนนได้ถึง 2,000 คะแนน' },
  { id: 'score_8000', icon: '🔥', title: 'Senior Developer', desc: 'ทำคะแนนได้ถึง 8,000 คะแนน' },
  { id: 'quiz_5', icon: '🧠', title: 'Bug Hunter', desc: 'ตอบคำถาม Programming ถูกสะสม 5 ข้อ' },
  { id: 'quiz_20', icon: '🎓', title: 'Algorithm Master', desc: 'ตอบคำถาม Programming ถูกสะสม 20 ข้อ' },
  { id: 'dist_500', icon: '🏃', title: 'Infinite Loop Runner', desc: 'วิ่งได้ระยะทางเกิน 500 เมตรในรอบเดียว' }
];

// Load / Save Data
let questionBank = [];
function loadQuestions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.QUESTIONS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        questionBank = parsed;
        return;
      }
    }
  } catch (e) { console.error(e); }
  questionBank = JSON.parse(JSON.stringify(DEFAULT_QUESTIONS));
  saveQuestions();
}

function saveQuestions() {
  localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(questionBank));
  updateTeacherCount();
}

function getStats() {
  return {
    highScore: Number(localStorage.getItem(STORAGE_KEYS.HIGH_SCORE) || 0),
    totalQuiz: Number(localStorage.getItem(STORAGE_KEYS.TOTAL_QUIZ) || 0),
    leaderboard: JSON.parse(localStorage.getItem(STORAGE_KEYS.LEADERBOARD) || '[]'),
    achievements: JSON.parse(localStorage.getItem(STORAGE_KEYS.ACHIEVEMENTS) || '[]'),
    selectedChar: localStorage.getItem(STORAGE_KEYS.SELECTED_CHAR) || 'byte',
    playerName: localStorage.getItem(STORAGE_KEYS.PLAYER_NAME) || 'Coder_01'
  };
}

// ==================== WEB AUDIO SYNTHESIZER (NO EXTERNAL MP3 NEEDED) ====================
const AudioFX = {
  ctx: null,
  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) this.ctx = new AudioContext();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
  playTone(freq, type = 'sine', duration = 0.12, vol = 0.12) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  },
  jump() { this.playTone(360, 'triangle', 0.16, 0.15); setTimeout(() => this.playTone(540, 'triangle', 0.12, 0.1), 50); },
  lane() { this.playTone(280, 'sine', 0.08, 0.09); },
  coin() { this.playTone(880, 'sine', 0.08, 0.12); setTimeout(() => this.playTone(1320, 'sine', 0.12, 0.12), 55); },
  powerup() { this.playTone(523, 'triangle', 0.1, 0.15); setTimeout(() => this.playTone(659, 'triangle', 0.1, 0.15), 80); setTimeout(() => this.playTone(1046, 'triangle', 0.2, 0.15), 160); },
  correct() { this.playTone(587, 'sine', 0.12, 0.16); setTimeout(() => this.playTone(880, 'sine', 0.25, 0.18), 110); },
  wrong() { this.playTone(220, 'sawtooth', 0.25, 0.15); setTimeout(() => this.playTone(165, 'sawtooth', 0.3, 0.15), 140); },
  crash() { this.playTone(130, 'sawtooth', 0.35, 0.22); }
};

// ==================== THREE.JS 3D ENGINE ====================
let scene, camera, renderer, clock;
let playerGroup, leftArm, rightArm, leftLeg, rightLeg, headMesh, shieldBubble;
let roadSegments = [];
let sidePillars = [];
let entities = []; // obstacles, coins, quizNodes, powerups
let particles = [];

const LANES = [-2.4, 0, 2.4];
const ROAD_WIDTH = 7.6;
const SEGMENT_LENGTH = 20;
const NUM_SEGMENTS = 8;

// Runtime Game State
const gameState = {
  status: 'MENU', // MENU, PLAYING, PAUSED, QUIZ, GAMEOVER
  currentLane: 1, // 0: Left, 1: Center, 2: Right
  targetX: 0,
  playerY: 0,
  velocityY: 0,
  isJumping: false,
  isCrashed: false,
  crashTimer: 0,
  speed: 18,
  baseSpeed: 18,
  maxSpeed: 42,
  score: 0,
  coins: 0,
  distance: 0,
  level: 1,
  knowledgeScore: 0,
  correctCount: 0,
  hasShield: false,
  magnetTimer: 0,
  nextSpawnZ: -35,
  nextAutoQuizDist: 160,
  usedQuestionIds: new Set(),
  quizTimerInterval: null,
  quizTimeLeft: 15
};

function initThree() {
  const container = document.getElementById('game-container');
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x121836);
  scene.fog = new THREE.FogExp2(0x060918, 0.013);

  camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 160);
  camera.position.set(0, 5.2, 8.8);
  camera.lookAt(0, 1.5, -10);

  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  clock = new THREE.Clock();

  // Lights
  const ambientLight = new THREE.AmbientLight(0x8ea8ff, 1.05);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
  dirLight.position.set(12, 24, 14);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 1024;
  dirLight.shadow.mapSize.height = 1024;
  dirLight.shadow.camera.near = 1;
  dirLight.shadow.camera.far = 80;
  const d = 18;
  dirLight.shadow.camera.left = -d;
  dirLight.shadow.camera.right = d;
  dirLight.shadow.camera.top = d;
  dirLight.shadow.camera.bottom = -d;
  scene.add(dirLight);

  const cyanPoint = new THREE.PointLight(0x00f0ff, 1.2, 30);
  cyanPoint.position.set(0, 4, -5);
  scene.add(cyanPoint);
  
  const pinkPoint = new THREE.PointLight(0xff2a85, 1.1, 30);
  pinkPoint.position.set(0, 5, -18);
  scene.add(pinkPoint);
  
  buildEnvironment();
  buildPlayerModel();

  window.addEventListener('resize', onWindowResize);
  animate();
}

function buildEnvironment() {
  // Road segments
  const roadGeo = new THREE.BoxGeometry(ROAD_WIDTH, 0.5, SEGMENT_LENGTH);
  const roadMat = new THREE.MeshStandardMaterial({
    color: 0x0d1530,
    roughness: 0.45,
    metalness: 0.6
  });

  const lineGeo = new THREE.BoxGeometry(0.12, 0.05, SEGMENT_LENGTH);
  const lineMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
  const borderMat = new THREE.MeshBasicMaterial({ color: 0xff2a85 });

  for (let i = 0; i < NUM_SEGMENTS; i++) {
    
    const segGroup = new THREE.Group();
    // เพิ่มคานซุ้มประตูเรืองแสงเหนือถนนทุกๆ 2 ช่วง
    if (i % 2 === 0) {
      const archMat = new THREE.MeshBasicMaterial({ color: i % 4 === 0 ? 0x00f0ff : 0xff2a85 });
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(ROAD_WIDTH + 0.8, 0.22, 0.35), archMat);
      topBar.position.set(0, 5.2, 0);
      segGroup.add(topBar);
    }
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.receiveShadow = true;
    roadMesh.position.y = -0.25;
    segGroup.add(roadMesh);

    // Lane dividers
    [-1.2, 1.2].forEach(lx => {
      const div = new THREE.Mesh(lineGeo, lineMat);
      div.position.set(lx, 0.02, 0);
      segGroup.add(div);
    });

    // Neon side rails
    [-ROAD_WIDTH / 2 + 0.1, ROAD_WIDTH / 2 - 0.1].forEach(bx => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, SEGMENT_LENGTH), borderMat);
      rail.position.set(bx, 0.12, 0);
      segGroup.add(rail);
    });

    // Cyber Data Towers on sides
    [-7.5, 7.5].forEach(px => {
      const h = 6 + (i % 3) * 4;
      const towerGeo = new THREE.BoxGeometry(2.2, h, 2.2);
      const towerMat = new THREE.MeshStandardMaterial({
        color: 0x101c42,
        emissive: 0x081a3a,
        roughness: 0.3,
        metalness: 0.8
      });
      const tower = new THREE.Mesh(towerGeo, towerMat);
      tower.position.set(px, h / 2 - 1, 0);
      segGroup.add(tower);

      // Glowing strip on tower
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, h * 0.7, 2.3),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x00f0ff : 0x9d4edd })
      );
      strip.position.set(px, h / 2 - 1, 0);
      segGroup.add(strip);
    });

    segGroup.position.z = -i * SEGMENT_LENGTH;
    scene.add(segGroup);
    roadSegments.push(segGroup);
  }
}

function buildPlayerModel() {
  if (playerGroup) scene.remove(playerGroup);
  const stats = getStats();
  const charData = CHARACTERS.find(c => c.id === stats.selectedChar) || CHARACTERS[0];

  playerGroup = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: charData.color,
    roughness: 0.25,
    metalness: 0.5
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: charData.accent,
    roughness: 0.3,
    metalness: 0.6
  });
  const visorMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.1, 0.7), bodyMat);
  torso.position.y = 1.25;
  torso.castShadow = true;
  playerGroup.add(torso);

  // Backpack jet
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.75, 0.35), accentMat);
  pack.position.set(0, 1.3, 0.48);
  // เพิ่มหางการ์ตูนด้านหลังตัวละคร
  const tailMat = new THREE.MeshStandardMaterial({
    color: charData.accent,
    roughness: 0.35,
    metalness: 0.3
  });
  const tailMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.75, 10), tailMat);
  tailMesh.position.set(0, 1.05, 0.72);
  tailMesh.rotation.x = 0.65;
  tailMesh.castShadow = true;
  playerGroup.add(tailMesh);

  // เพิ่มปีกการ์ตูน 2 ข้างด้านหลัง
  const wingGeo = new THREE.BoxGeometry(0.55, 0.24, 0.08);
  const wingL = new THREE.Mesh(wingGeo, accentMat);
  wingL.position.set(-0.62, 1.52, 0.45);
  wingL.rotation.set(0.15, -0.35, 0.28);
  wingL.castShadow = true;

  const wingR = new THREE.Mesh(wingGeo, accentMat);
  wingR.position.set(0.62, 1.52, 0.45);
  wingR.rotation.set(0.15, 0.35, -0.28);
  wingR.castShadow = true;
  playerGroup.add(wingL, wingR);

  // Cute Robot Head
  headMesh = new THREE.Group();
  headMesh.position.set(0, 2.15, 0);

  const headBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.8, 0.85), bodyMat);
  headBox.castShadow = true;
  headMesh.add(headBox);
  // เพิ่มหูการ์ตูน 2 ข้างบนหัว
  const earGeo = new THREE.ConeGeometry(0.18, 0.36, 12);
  const earL = new THREE.Mesh(earGeo, accentMat);
  earL.position.set(-0.32, 0.52, 0);
  earL.rotation.z = 0.22;

  const earR = new THREE.Mesh(earGeo, accentMat);
  earR.position.set(0.32, 0.52, 0);
  earR.rotation.z = -0.22;
  headMesh.add(earL, earR);
  // Visor Screen
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.36, 0.1), new THREE.MeshBasicMaterial({ color: 0x070b19 }));
  visor.position.set(0, 0.02, -0.41);
  headMesh.add(visor);

  // Glowing Cute Eyes
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), visorMat);
  eyeL.position.set(-0.18, 0.03, -0.45);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), visorMat);
  eyeR.position.set(0.18, 0.03, -0.45);
  headMesh.add(eyeL, eyeR);

  // Antenna
  const antStick = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.35), accentMat);
  antStick.position.set(0, 0.55, 0);
  const antTip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffd166 }));
  antTip.position.set(0, 0.75, 0);
  headMesh.add(antStick, antTip);

  playerGroup.add(headMesh);

  // Arms
  const armGeo = new THREE.BoxGeometry(0.28, 0.75, 0.28);
  leftArm = new THREE.Mesh(armGeo, accentMat);
  leftArm.position.set(-0.7, 1.25, 0);
  leftArm.castShadow = true;

  rightArm = new THREE.Mesh(armGeo, accentMat);
  rightArm.position.set(0.7, 1.25, 0);
  rightArm.castShadow = true;
  playerGroup.add(leftArm, rightArm);

  // Legs
  const legGeo = new THREE.BoxGeometry(0.32, 0.7, 0.34);
  leftLeg = new THREE.Mesh(legGeo, accentMat);
  leftLeg.position.set(-0.28, 0.35, 0);
  leftLeg.castShadow = true;

  rightLeg = new THREE.Mesh(legGeo, accentMat);
  rightLeg.position.set(0.28, 0.35, 0);
  rightLeg.castShadow = true;
  playerGroup.add(leftLeg, rightLeg);

  // Shield Bubble
  shieldBubble = new THREE.Mesh(
    new THREE.SphereGeometry(1.65, 20, 20),
    new THREE.MeshBasicMaterial({
      color: 0xc77dff,
      transparent: true,
      opacity: 0.28,
      wireframe: true
    })
  );
  shieldBubble.position.y = 1.3;
  shieldBubble.visible = false;
  playerGroup.add(shieldBubble);

  scene.add(playerGroup);
}

// ==================== SPAWNING OBSTACLES, COINS & QUIZ NODES ====================
function clearEntities() {
  entities.forEach(e => scene.remove(e.mesh));
  entities = [];
  particles.forEach(p => scene.remove(p.mesh));
  particles = [];
}

function spawnRow(zPos) {
  const availableLanes = [0, 1, 2];
  // Shuffle lanes
  availableLanes.sort(() => Math.random() - 0.5);

  // Always leave at least 1 lane safe or jumpable
  const obstacleCount = Math.random() < 0.45 ? 2 : 1;

  for (let i = 0; i < obstacleCount; i++) {
    const lane = availableLanes[i];
    const isLowBarrier = Math.random() < 0.45; // Can jump over!
    createObstacle(lane, zPos, isLowBarrier);
  }

  // Remaining lane gets coins, quiz node, or powerup
  const freeLane = availableLanes[obstacleCount];
  const roll = Math.random();

  if (roll < 0.22) {
    createQuizNode(freeLane, zPos);
  } else if (roll < 0.32) {
    createPowerup(freeLane, zPos, Math.random() < 0.5 ? 'shield' : 'magnet');
  } else {
    // Spawn a line of 3 coins
    for (let c = 0; c < 3; c++) {
      createCoin(freeLane, zPos - c * 2.5);
    }
  }
}

function createObstacle(lane, zPos, isLowBarrier) {
  const group = new THREE.Group();
  if (isLowBarrier) {
    // Jumpable Laser Hurdle
    const mat = new THREE.MeshStandardMaterial({
      color: 0xff4d6d,
      emissive: 0x990022,
      roughness: 0.3
    });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.85, 0.7), mat);
    bar.position.y = 0.45;
    bar.castShadow = true;
    group.add(bar);

    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(1.95, 0.18, 0.75),
      new THREE.MeshBasicMaterial({ color: 0xffd166 })
    );
    stripe.position.y = 0.75;
    group.add(stripe);
  } else {
    // Tall Firewall / Syntax Bug Block (Must dodge left/right)
    const mat = new THREE.MeshStandardMaterial({
      color: 0xd90429,
      emissive: 0x590012,
      roughness: 0.25,
      metalness: 0.5
    });
    const block = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.4, 1.3), mat);
    block.position.y = 1.2;
    block.castShadow = true;
    group.add(block);

    // X warning symbol
    const warn = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      new THREE.MeshBasicMaterial({ color: 0xffbe0b, wireframe: true })
    );
    warn.position.set(0, 1.5, 0.72);
    group.add(warn);
  }

  group.position.set(LANES[lane], 0, zPos);
  scene.add(group);
  entities.push({
    type: 'obstacle',
    isLow: isLowBarrier,
    lane,
    mesh: group
  });
}

function createCoin(lane, zPos) {
  const geo = new THREE.CylinderGeometry(0.45, 0.45, 0.16, 16);
  geo.rotateX(Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    emissive: 0xb37400,
    metalness: 0.8,
    roughness: 0.2
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(LANES[lane], 1.0, zPos);
  mesh.castShadow = true;
  scene.add(mesh);

  entities.push({
    type: 'coin',
    lane,
    mesh
  });
}

function createQuizNode(lane, zPos) {
  const group = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.75, 0),
    new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x0088aa,
      roughness: 0.1,
      metalness: 0.4
    })
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.0, 0.06, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  group.add(core, ring);
  group.position.set(LANES[lane], 1.25, zPos);
  scene.add(group);

  entities.push({
    type: 'quiz',
    lane,
    mesh: group
  });
}

function createPowerup(lane, zPos, subType) {
  const color = subType === 'shield' ? 0xc77dff : 0x06d6a0;
  const mesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.65, 0),
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.4,
      wireframe: false
    })
  );
  mesh.position.set(LANES[lane], 1.2, zPos);
  scene.add(mesh);

  entities.push({
    type: 'powerup',
    subType,
    lane,
    mesh
  });
}

function spawnParticles(pos, colorHex, count = 14) {
  const geo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
  const mat = new THREE.MeshBasicMaterial({ color: colorHex });
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    scene.add(mesh);
    particles.push({
      mesh,
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 8,
        Math.random() * 6 + 2,
        (Math.random() - 0.5) * 8
      ),
      life: 0.6
    });
  }
}

// ==================== GAMEPLAY LOOP & PHYSICS ====================
function startGame() {
  AudioFX.init();
  startBgmIfNeeded();
  const nameInput = document.getElementById('player-name-input').value.trim();
  if (nameInput) {
    localStorage.setItem(STORAGE_KEYS.PLAYER_NAME, nameInput);
  }

  buildPlayerModel();
  clearEntities();

  const stats = getStats();
  const charData = CHARACTERS.find(c => c.id === stats.selectedChar) || CHARACTERS[0];

  gameState.status = 'PLAYING';
  gameState.currentLane = 1;
  gameState.targetX = LANES[1];
  gameState.playerY = 0;
  gameState.velocityY = 0;
  gameState.isJumping = false;
  gameState.isCrashed = false;
  gameState.crashTimer = 0;
  gameState.speed = 18;
  gameState.score = 0;
  gameState.coins = 0;
  gameState.distance = 0;
  gameState.level = 1;
  gameState.knowledgeScore = 0;
  gameState.correctCount = 0;
  gameState.hasShield = charData.shieldStart;
  gameState.magnetTimer = 0;
  gameState.nextSpawnZ = -32;
  gameState.nextAutoQuizDist = 140;
  gameState.usedQuestionIds.clear();

  playerGroup.position.set(0, 0, 0);
  playerGroup.rotation.set(0, 0, 0);
  shieldBubble.visible = gameState.hasShield;

  // Pre-populate rows
  for (let z = -32; z >= -130; z -= 18) {
    spawnRow(z);
  }

  hideAllScreens();
  document.getElementById('hud').classList.remove('hidden');
  updateHUD();

  if (gameState.hasShield) {
    showToast('🛡️ RUST-GUARD PERK: เริ่มเกมพร้อม Firewall Shield!');
  }
}

function moveLane(dir) {
  if (gameState.status !== 'PLAYING' || gameState.isCrashed) return;
  const next = gameState.currentLane + dir;
  if (next >= 0 && next <= 2) {
    gameState.currentLane = next;
    gameState.targetX = LANES[next];
    AudioFX.lane();
  }
}

function jumpPlayer() {
  if (gameState.status !== 'PLAYING' || gameState.isCrashed) return;
  if (!gameState.isJumping) {
    gameState.isJumping = true;
    gameState.velocityY = 14.5;
    AudioFX.jump();
  }
}

function updateGame(dt) {
  if (gameState.status !== 'PLAYING') return;

  // Handle crash animation before Game Over screen
  if (gameState.isCrashed) {
    gameState.crashTimer -= dt;
    playerGroup.rotation.x -= dt * 5;
    playerGroup.position.z += dt * 4;
    updateParticles(dt);
    if (gameState.crashTimer <= 0) {
      finishGameOver();
    }
    return;
  }

  // Speed progression & Level up
  gameState.speed = Math.min(gameState.maxSpeed, gameState.baseSpeed + gameState.distance * 0.015);
  const newLevel = Math.floor(gameState.distance / 150) + 1;
  if (newLevel > gameState.level) {
    gameState.level = newLevel;
    showToast(`⚡ LEVEL UP! ระดับความเร็วที่ ${gameState.level}`);
  }

  // Distance & passive score
  const moveStep = gameState.speed * dt;
  gameState.distance += moveStep * 0.5;
  gameState.score += moveStep * 1.5;

  // Auto trigger Quiz every 140m if player didn't hit a Quiz Node
  if (gameState.distance >= gameState.nextAutoQuizDist) {
    gameState.nextAutoQuizDist += 150;
    triggerQuizModal();
    return;
  }

  // Powerup timers
  if (gameState.magnetTimer > 0) {
    gameState.magnetTimer -= dt;
    if (gameState.magnetTimer <= 0) gameState.magnetTimer = 0;
  }
  shieldBubble.visible = gameState.hasShield;
  if (gameState.hasShield) shieldBubble.rotation.y += dt * 2;

  // Player horizontal lerp
  playerGroup.position.x += (gameState.targetX - playerGroup.position.x) * Math.min(1, dt * 15);
  // Subtle tilt when changing lanes
  playerGroup.rotation.z = (playerGroup.position.x - gameState.targetX) * 0.14;

  // Player Jump & Gravity
  if (gameState.isJumping) {
    gameState.playerY += gameState.velocityY * dt;
    gameState.velocityY -= 38 * dt;
    if (gameState.playerY <= 0) {
      gameState.playerY = 0;
      gameState.velocityY = 0;
      gameState.isJumping = false;
    }
  }
  playerGroup.position.y = gameState.playerY;

  // Running limb animation
  const runTime = clock.getElapsedTime() * (gameState.speed * 0.65);
  if (!gameState.isJumping) {
    leftLeg.rotation.x = Math.sin(runTime) * 0.85;
    rightLeg.rotation.x = -Math.sin(runTime) * 0.85;
    leftArm.rotation.x = -Math.sin(runTime) * 0.7;
    rightArm.rotation.x = Math.sin(runTime) * 0.7;
    headMesh.position.y = 2.15 + Math.abs(Math.cos(runTime)) * 0.08;
  } else {
    leftLeg.rotation.x = 0.5;
    rightLeg.rotation.x = -0.4;
    leftArm.rotation.x = -0.9;
    rightArm.rotation.x = -0.9;
  }

  // Scroll Road Segments
  roadSegments.forEach(seg => {
    seg.position.z += moveStep;
    if (seg.position.z > SEGMENT_LENGTH) {
      seg.position.z -= NUM_SEGMENTS * SEGMENT_LENGTH;
    }
  });

  // Spawn new rows ahead
  let minZ = 0;
  entities.forEach(e => { if (e.mesh.position.z < minZ) minZ = e.mesh.position.z; });
  if (minZ > -115) {
    spawnRow(minZ - 18);
  }

  const stats = getStats();
  const charData = CHARACTERS.find(c => c.id === stats.selectedChar) || CHARACTERS[0];

  // Update Entities & Collision Detection
  for (let i = entities.length - 1; i >= 0; i--) {
    const ent = entities[i];
    ent.mesh.position.z += moveStep;

    if (ent.type === 'coin' || ent.type === 'quiz' || ent.type === 'powerup') {
      ent.mesh.rotation.y += dt * 3;
    }

    // Magnet effect on coins
    if (ent.type === 'coin' && gameState.magnetTimer > 0 && ent.mesh.position.z > -22 && ent.mesh.position.z < 3) {
      ent.mesh.position.x += (playerGroup.position.x - ent.mesh.position.x) * dt * 10;
      ent.mesh.position.y += (playerGroup.position.y + 1.0 - ent.mesh.position.y) * dt * 10;
    }

    const dx = Math.abs(ent.mesh.position.x - playerGroup.position.x);
    const dz = Math.abs(ent.mesh.position.z - playerGroup.position.z);

    if (dx < 0.95 && dz < 0.95) {
      if (ent.type === 'coin') {
        AudioFX.coin();
        gameState.coins += 1;
        gameState.score += Math.round(25 * charData.coinBonusMult);
        spawnParticles(ent.mesh.position, 0xffd166, 8);
        scene.remove(ent.mesh);
        entities.splice(i, 1);
        continue;
      }

      if (ent.type === 'powerup') {
        AudioFX.powerup();
        if (ent.subType === 'shield') {
          gameState.hasShield = true;
          showToast('🛡️ ได้รับ Firewall Shield!');
        } else {
          gameState.magnetTimer = 8.0;
          showToast('🧲 ได้รับ Code Magnet (8 วินาที)!');
        }
        spawnParticles(ent.mesh.position, 0x06d6a0, 14);
        scene.remove(ent.mesh);
        entities.splice(i, 1);
        continue;
      }

      if (ent.type === 'quiz') {
        AudioFX.powerup();
        spawnParticles(ent.mesh.position, 0x00f0ff, 16);
        scene.remove(ent.mesh);
        entities.splice(i, 1);
        gameState.nextAutoQuizDist = gameState.distance + 150;
        triggerQuizModal();
        return;
      }

      if (ent.type === 'obstacle') {
        // Check if player jumped cleanly over a low barrier
        if (ent.isLow && gameState.playerY > 0.85) {
          // Cleared!
        } else {
          if (gameState.hasShield) {
            gameState.hasShield = false;
            AudioFX.crash();
            spawnParticles(ent.mesh.position, 0xc77dff, 20);
            showToast('🛡️ Firewall Shield ป้องกันการชนไว้ได้!');
            scene.remove(ent.mesh);
            entities.splice(i, 1);
            continue;
          } else {
            // Crash!
            AudioFX.crash();
            spawnParticles(playerGroup.position, 0xff4d6d, 26);
            gameState.isCrashed = true;
            gameState.crashTimer = 0.85;
            return;
          }
        }
      }
    }

    // Remove off-screen entities
    if (ent.mesh.position.z > 12) {
      scene.remove(ent.mesh);
      entities.splice(i, 1);
    }
  }

  updateParticles(dt);
  updateHUD();
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    p.mesh.position.addScaledVector(p.vel, dt);
    p.vel.y -= 18 * dt;
    p.mesh.scale.setScalar(Math.max(0.01, p.life));
    if (p.life <= 0) {
      scene.remove(p.mesh);
      particles.splice(i, 1);
    }
  }
}

function updateHUD() {
  document.getElementById('hud-score').textContent = Math.floor(gameState.score).toLocaleString();
  document.getElementById('hud-coins').textContent = gameState.coins;
  document.getElementById('hud-dist').textContent = `${Math.floor(gameState.distance)}m`;
  document.getElementById('hud-level').textContent = gameState.level;
  document.getElementById('hud-knowledge').textContent = gameState.knowledgeScore;

  const puWrap = document.getElementById('active-powerups');
  puWrap.innerHTML = '';
  if (gameState.hasShield) {
    puWrap.innerHTML += `<div class="pu-indicator">🛡️ SHIELD ACTIVE</div>`;
  }
  if (gameState.magnetTimer > 0) {
    puWrap.innerHTML += `<div class="pu-indicator">🧲 MAGNET ${gameState.magnetTimer.toFixed(1)}s</div>`;
  }
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  updateGame(dt);
  renderer.render(scene, camera);
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// ==================== LEARNING QUIZ SYSTEM ====================
function pickRandomQuestion() {
  // Prefer difficulty matching current level
  let targetDiff = 'easy';
  if (gameState.level >= 4) targetDiff = 'hard';
  else if (gameState.level >= 2) targetDiff = 'medium';

  let pool = questionBank.filter(q => q.difficulty === targetDiff && !gameState.usedQuestionIds.has(q.id));
  if (pool.length === 0) {
    pool = questionBank.filter(q => !gameState.usedQuestionIds.has(q.id));
  }
  if (pool.length === 0) {
    gameState.usedQuestionIds.clear();
    pool = [...questionBank];
  }

  const chosen = pool[Math.floor(Math.random() * pool.length)];
  gameState.usedQuestionIds.add(chosen.id);
  return chosen;
}

  function triggerQuizModal() {
  gameState.status = 'QUIZ';
  pauseBgmForQuiz();
  const q = pickRandomQuestion();
  const modal = document.getElementById('screen-quiz');
  modal.classList.remove('hidden');

  const diffBadge = document.getElementById('quiz-diff-badge');
  diffBadge.className = `diff-badge ${q.difficulty}`;
  diffBadge.textContent = q.difficulty === 'easy' ? 'ง่าย (EASY)' : q.difficulty === 'medium' ? 'ปานกลาง (MEDIUM)' : 'ยาก (HARD)';

  document.getElementById('quiz-cat-badge').textContent = q.category;
  document.getElementById('quiz-question-text').textContent = q.question;

  const feedbackBox = document.getElementById('quiz-feedback');
  feedbackBox.classList.add('hidden');

  const optionsWrap = document.getElementById('quiz-options');
  optionsWrap.innerHTML = '';
  const letters = ['A', 'B', 'C', 'D'];

  q.options.forEach((optText, idx) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-opt-btn';
    btn.innerHTML = `<span class="opt-prefix">[${letters[idx]}]</span> <span>${escapeHTML(optText)}</span>`;
    btn.onclick = () => handleQuizAnswer(q, idx);
    optionsWrap.appendChild(btn);
  });

  // Start Countdown Timer (15s)
  clearInterval(gameState.quizTimerInterval);
  gameState.quizTimeLeft = 15;
  updateQuizTimerUI();

  gameState.quizTimerInterval = setInterval(() => {
    gameState.quizTimeLeft -= 0.2;
    if (gameState.quizTimeLeft <= 0) {
      gameState.quizTimeLeft = 0;
      clearInterval(gameState.quizTimerInterval);
      handleQuizAnswer(q, -1); // Timeout
    }
    updateQuizTimerUI();
  }, 200);
}

function updateQuizTimerUI() {
  document.getElementById('quiz-timer-text').textContent = Math.ceil(gameState.quizTimeLeft);
  const pct = Math.max(0, (gameState.quizTimeLeft / 15) * 100);
  document.getElementById('quiz-timer-bar').style.width = `${pct}%`;
}

function handleQuizAnswer(q, selectedIndex) {
  clearInterval(gameState.quizTimerInterval);
  const btns = document.querySelectorAll('.quiz-opt-btn');
  btns.forEach((b, idx) => {
    b.disabled = true;
    if (idx === q.answer) b.classList.add('correct');
    else if (idx === selectedIndex) b.classList.add('wrong');
  });

  const feedbackBox = document.getElementById('quiz-feedback');
  const titleEl = document.getElementById('quiz-feedback-title');
  const expEl = document.getElementById('quiz-feedback-exp');
  feedbackBox.classList.remove('hidden');

  const stats = getStats();
  const charData = CHARACTERS.find(c => c.id === stats.selectedChar) || CHARACTERS[0];

  if (selectedIndex === q.answer) {
    AudioFX.correct();
    const baseBonus = q.difficulty === 'hard' ? 1200 : q.difficulty === 'medium' ? 800 : 500;
    const totalBonus = Math.round(baseBonus * charData.quizBonusMult);
    gameState.score += totalBonus;
    gameState.knowledgeScore += 100;
    gameState.correctCount += 1;
    localStorage.setItem(STORAGE_KEYS.TOTAL_QUIZ, stats.totalQuiz + 1);

    titleEl.style.color = '#06d6a0';
    titleEl.textContent = `✅ ถูกต้อง! รับโบนัส +${totalBonus} คะแนน และ +100 Knowledge Score`;
  } else {
    AudioFX.wrong();
    titleEl.style.color = '#ff4d6d';
    titleEl.textContent = selectedIndex === -1
      ? `⏰ หมดเวลา! เฉลยคือข้อ ${['A', 'B', 'C', 'D'][q.answer]}`
      : `❌ ยังไม่ถูก! เฉลยคือข้อ ${['A', 'B', 'C', 'D'][q.answer]}`;
  }

  expEl.textContent = `💡 คำอธิบาย: ${q.explanation}`;
  updateHUD();
}

function resumeFromQuiz() {
  document.getElementById('screen-quiz').classList.add('hidden');
  // Clear obstacles very close to player so resume is fair
  for (let i = entities.length - 1; i >= 0; i--) {
    if (entities[i].type === 'obstacle' && entities[i].mesh.position.z > -18) {
      scene.remove(entities[i].mesh);
      entities.splice(i, 1);
    }
  }
  resumeBgmAfterQuiz();
  gameState.status = 'PLAYING';
}

// ==================== GAME OVER, LEADERBOARD & ACHIEVEMENTS ====================
function finishGameOver() {
  gameState.status = 'GAMEOVER';
  document.getElementById('hud').classList.add('hidden');

  const finalScore = Math.floor(gameState.score);
  const finalDist = Math.floor(gameState.distance);
  const stats = getStats();

  const isNewHigh = finalScore > stats.highScore;
  const highScore = Math.max(finalScore, stats.highScore);
  localStorage.setItem(STORAGE_KEYS.HIGH_SCORE, highScore);

  // Save to Leaderboard
  const lb = stats.leaderboard;
  lb.push({
    name: stats.playerName,
    score: finalScore,
    quiz: gameState.correctCount,
    dist: finalDist,
    date: new Date().toLocaleDateString('th-TH')
  });
  lb.sort((a, b) => b.score - a.score);
  localStorage.setItem(STORAGE_KEYS.LEADERBOARD, JSON.stringify(lb.slice(0, 15)));

  // Check Achievements
  const unlocked = new Set(stats.achievements);
  const newlyUnlocked = [];
  const checkAch = (id, cond) => {
    if (cond && !unlocked.has(id)) {
      unlocked.add(id);
      const def = ACHIEVEMENTS_DEF.find(a => a.id === id);
      if (def) newlyUnlocked.push(def);
    }
  };

  const totalQuizAllTime = Number(localStorage.getItem(STORAGE_KEYS.TOTAL_QUIZ) || 0);
  checkAch('first_run', true);
  checkAch('score_2000', finalScore >= 2000);
  checkAch('score_8000', finalScore >= 8000);
  checkAch('quiz_5', totalQuizAllTime >= 5);
  checkAch('quiz_20', totalQuizAllTime >= 20);
  checkAch('dist_500', finalDist >= 500);
  localStorage.setItem(STORAGE_KEYS.ACHIEVEMENTS, JSON.stringify([...unlocked]));

  // Populate Game Over UI
  document.getElementById('go-score').textContent = finalScore.toLocaleString();
  document.getElementById('go-coins').textContent = gameState.coins;
  document.getElementById('go-dist').textContent = `${finalDist}m`;
  document.getElementById('go-level').textContent = gameState.level;
  document.getElementById('go-knowledge').textContent = gameState.knowledgeScore;
  document.getElementById('go-highscore').textContent = highScore.toLocaleString();
  document.getElementById('gameover-reason').textContent = isNewHigh
    ? '🎉 ทำลายสถิติสูงสุดใหม่ (NEW HIGH SCORE)!'
    : 'ชนเข้ากับ Runtime Bug! ลองใหม่อีกครั้ง';

  const achBox = document.getElementById('new-achievements-box');
  if (newlyUnlocked.length > 0) {
    achBox.classList.remove('hidden');
    achBox.innerHTML = `🎖️ ปลดล็อกความสำเร็จใหม่: <strong>${newlyUnlocked.map(a => `${a.icon} ${a.title}`).join(', ')}</strong>`;
  } else {
    achBox.classList.add('hidden');
  }

  document.getElementById('screen-gameover').classList.remove('hidden');
  refreshMenuStats();
}

// ==================== UI NAVIGATION & SCREENS ====================
function hideAllScreens() {
  document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
}

function refreshMenuStats() {
  const stats = getStats();
  document.getElementById('menu-highscore').textContent = stats.highScore.toLocaleString();
  document.getElementById('menu-quiz-solved').textContent = stats.totalQuiz;
  document.getElementById('player-name-input').value = stats.playerName;
}

function renderCharacters() {
  const stats = getStats();
  const grid = document.getElementById('character-grid');
  grid.innerHTML = '';
  CHARACTERS.forEach(c => {
    const card = document.createElement('div');
    card.className = `char-card ${stats.selectedChar === c.id ? 'selected' : ''}`;
    card.innerHTML = `
      <div class="char-avatar" style="background: #${c.color.toString(16).padStart(6, '0')}33; border: 1px solid #${c.color.toString(16).padStart(6, '0')}">
        ${c.icon}
      </div>
      <h3>${c.name}</h3>
      <p style="font-size:0.8rem; color:#94a3b8;">${c.desc}</p>
      <div class="char-perk">✨ ${c.perk}</div>
    `;
    card.onclick = () => {
      localStorage.setItem(STORAGE_KEYS.SELECTED_CHAR, c.id);
      renderCharacters();
      buildPlayerModel();
      showToast(`เลือกตัวละคร ${c.name} แล้ว!`);
    };
    grid.appendChild(card);
  });
}

function renderLeaderboard() {
  const stats = getStats();
  const tbody = document.getElementById('leaderboard-tbody');
  if (stats.leaderboard.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#94a3b8;">ยังไม่มีประวัติการเล่น ลองกด Start Game เลย!</td></tr>`;
    return;
  }
  tbody.innerHTML = stats.leaderboard.map((row, idx) => `
    <tr>
      <td>${idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}</td>
      <td>${escapeHTML(row.name)}</td>
      <td style="color:#ffd166;">${row.score.toLocaleString()}</td>
      <td style="color:#06d6a0;">${row.quiz} ข้อ</td>
      <td>${row.dist}m</td>
      <td style="color:#94a3b8;">${row.date}</td>
    </tr>
  `).join('');
}

function renderAchievements() {
  const stats = getStats();
  const unlocked = new Set(stats.achievements);
  const wrap = document.getElementById('achievements-list');
  wrap.innerHTML = ACHIEVEMENTS_DEF.map(a => {
    const isOk = unlocked.has(a.id);
    return `
      <div class="ach-item ${isOk ? 'unlocked' : ''}">
        <div class="ach-icon">${isOk ? a.icon : '🔒'}</div>
        <div class="ach-info">
          <h4>${a.title}</h4>
          <p>${a.desc}</p>
        </div>
      </div>
    `;
  }).join('');
}

// ==================== TEACHER MODE (CRUD + JSON IMPORT/EXPORT) ====================
function updateTeacherCount() {
  const el = document.getElementById('teacher-q-count');
  if (el) el.textContent = questionBank.length;
}

function renderTeacherList() {
  updateTeacherCount();
  const search = document.getElementById('teacher-search').value.toLowerCase();
  const diffFilter = document.getElementById('teacher-filter-diff').value;
  const listEl = document.getElementById('teacher-q-list');

  const filtered = questionBank.filter(q => {
    const matchDiff = diffFilter === 'ALL' || q.difficulty === diffFilter;
    const matchText = q.question.toLowerCase().includes(search) || q.category.toLowerCase().includes(search);
    return matchDiff && matchText;
  });

  if (filtered.length === 0) {
    listEl.innerHTML = `<p style="text-align:center; color:#94a3b8; padding:20px;">ไม่พบคำถามที่ตรงกับเงื่อนไข</p>`;
    return;
  }

  const letters = ['A', 'B', 'C', 'D'];
  listEl.innerHTML = filtered.map(q => `
    <div class="tq-item">
      <div>
        <div class="tq-meta">
          <span class="diff-badge ${q.difficulty}">${q.difficulty.toUpperCase()}</span>
          <span class="cat-badge">${escapeHTML(q.category)}</span>
        </div>
        <div class="tq-question">${escapeHTML(q.question)}</div>
        <div class="tq-ans">✔ เฉลย [${letters[q.answer]}]: ${escapeHTML(q.options[q.answer])}</div>
      </div>
      <div class="tq-actions">
        <button class="btn btn-secondary btn-sm" onclick="editQuestion(${q.id})">✏️</button>
        <button class="btn btn-danger btn-sm" onclick="deleteQuestion(${q.id})">🗑️</button>
      </div>
    </div>
  `).join('');
}

window.editQuestion = function(id) {
  const q = questionBank.find(item => item.id === id);
  if (!q) return;
  document.getElementById('form-q-title').textContent = 'แก้ไขคำถาม';
  document.getElementById('edit-q-id').value = q.id;
  document.getElementById('q-category').value = q.category;
  document.getElementById('q-difficulty').value = q.difficulty;
  document.getElementById('q-text').value = q.question;
  document.getElementById('q-opt-0').value = q.options[0];
  document.getElementById('q-opt-1').value = q.options[1];
  document.getElementById('q-opt-2').value = q.options[2];
  document.getElementById('q-opt-3').value = q.options[3];
  document.getElementById('q-answer').value = q.answer;
  document.getElementById('q-explanation').value = q.explanation;
  document.getElementById('teacher-q-form').classList.remove('hidden');
};

window.deleteQuestion = function(id) {
  if (questionBank.length <= 5) {
    showToast('⚠️ ควรมีคำถามอย่างน้อย 5 ข้อในคลัง');
    return;
  }
  questionBank = questionBank.filter(q => q.id !== id);
  saveQuestions();
  renderTeacherList();
  showToast('🗑️ ลบคำถามเรียบร้อย');
};

// ==================== CONTROLS & EVENT LISTENERS ====================
function setupControls() {
  // Keyboard
  window.addEventListener('keydown', e => {
    if (gameState.status === 'PLAYING') {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') moveLane(-1);
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') moveLane(1);
      else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        jumpPlayer();
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        pauseGame();
      }
    } else if (gameState.status === 'PAUSED' && (e.code === 'Escape' || e.code === 'KeyP')) {
      resumeGame();
    }
  });

  // Mobile Swipe Gestures
  let touchStartX = 0;
  let touchStartY = 0;
  const container = document.getElementById('game-container');
  container.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });

  container.addEventListener('touchend', e => {
    if (gameState.status !== 'PLAYING') return;
    const dx = e.changedTouches[0].screenX - touchStartX;
    const dy = e.changedTouches[0].screenY - touchStartY;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx > 30) moveLane(1);
      else if (dx < -30) moveLane(-1);
    } else {
      if (dy < -30) jumpPlayer();
    }
  }, { passive: true });

  // On-screen Touch Buttons
  document.getElementById('ctrl-left').addEventListener('click', () => moveLane(-1));
  document.getElementById('ctrl-right').addEventListener('click', () => moveLane(1));
  document.getElementById('ctrl-jump').addEventListener('click', () => jumpPlayer());

  // Main Menu Buttons
  document.getElementById('btn-start').onclick = startGame;
  document.getElementById('btn-characters').onclick = () => {
    renderCharacters();
    document.getElementById('screen-characters').classList.remove('hidden');
  };
  document.getElementById('btn-howto').onclick = () => {
    document.getElementById('screen-howto').classList.remove('hidden');
  };
  document.getElementById('btn-leaderboard').onclick = () => {
    renderLeaderboard();
    document.getElementById('screen-leaderboard').classList.remove('hidden');
  };
  document.getElementById('btn-achievements').onclick = () => {
    renderAchievements();
    document.getElementById('screen-achievements').classList.remove('hidden');
  };
  document.getElementById('btn-teacher').onclick = () => {
    renderTeacherList();
    document.getElementById('screen-teacher').classList.remove('hidden');
  };

  // Close Modals
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.onclick = () => {
      const targetId = btn.getAttribute('data-close');
      document.getElementById(targetId).classList.add('hidden');
    };
  });

  // Pause & Resume
  document.getElementById('btn-pause').onclick = pauseGame;
  document.getElementById('btn-resume').onclick = resumeGame;
  document.getElementById('btn-restart-pause').onclick = startGame;
  document.getElementById('btn-quit-menu').onclick = returnToMenu;

  // Quiz Continue
  document.getElementById('btn-quiz-continue').onclick = resumeFromQuiz;

  // Game Over Buttons
  document.getElementById('btn-play-again').onclick = startGame;
  document.getElementById('btn-go-leaderboard').onclick = () => {
    renderLeaderboard();
    document.getElementById('screen-leaderboard').classList.remove('hidden');
  };
  document.getElementById('btn-go-menu').onclick = returnToMenu;

  // Clear Leaderboard
  document.getElementById('btn-clear-lb').onclick = () => {
    localStorage.setItem(STORAGE_KEYS.LEADERBOARD, '[]');
    renderLeaderboard();
    showToast('ล้างตารางคะแนนแล้ว');
  };

  // Teacher Mode Form & Tools
  document.getElementById('teacher-search').oninput = renderTeacherList;
  document.getElementById('teacher-filter-diff').onchange = renderTeacherList;

  document.getElementById('btn-open-add-q').onclick = () => {
    document.getElementById('form-q-title').textContent = 'เพิ่มคำถามใหม่';
    document.getElementById('edit-q-id').value = '';
    document.getElementById('teacher-q-form').reset();
    document.getElementById('teacher-q-form').classList.remove('hidden');
  };

  document.getElementById('btn-cancel-q').onclick = () => {
    document.getElementById('teacher-q-form').classList.add('hidden');
  };

  document.getElementById('teacher-q-form').onsubmit = e => {
    e.preventDefault();
    const editId = document.getElementById('edit-q-id').value;
    const newQ = {
      id: editId ? Number(editId) : Date.now(),
      category: document.getElementById('q-category').value.trim(),
      difficulty: document.getElementById('q-difficulty').value,
      question: document.getElementById('q-text').value.trim(),
      options: [
        document.getElementById('q-opt-0').value.trim(),
        document.getElementById('q-opt-1').value.trim(),
        document.getElementById('q-opt-2').value.trim(),
        document.getElementById('q-opt-3').value.trim()
      ],
      answer: Number(document.getElementById('q-answer').value),
      explanation: document.getElementById('q-explanation').value.trim()
    };

    if (editId) {
      const idx = questionBank.findIndex(item => item.id === Number(editId));
      if (idx !== -1) questionBank[idx] = newQ;
      showToast('✅ อัปเดตคำถามเรียบร้อย');
    } else {
      questionBank.unshift(newQ);
      showToast('✅ เพิ่มคำถามใหม่เรียบร้อย');
    }

    saveQuestions();
    document.getElementById('teacher-q-form').classList.add('hidden');
    renderTeacherList();
  };

  // Export JSON
  document.getElementById('btn-export-q').onclick = () => {
    const blob = new Blob([JSON.stringify(questionBank, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'programming_questions.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import JSON
  document.getElementById('input-import-q').onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const imported = JSON.parse(ev.target.result);
        if (Array.isArray(imported) && imported.length > 0 && imported[0].question && Array.isArray(imported[0].options)) {
          questionBank = imported;
          saveQuestions();
          renderTeacherList();
          showToast(`✅ นำเข้าคำถามสำเร็จ ${imported.length} ข้อ!`);
        } else {
          showToast('❌ รูปแบบไฟล์ JSON ไม่ถูกต้อง');
        }
      } catch (err) {
        showToast('❌ อ่านไฟล์ JSON ไม่สำเร็จ');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Reset Default 80 Questions
  document.getElementById('btn-reset-q').onclick = () => {
    questionBank = JSON.parse(JSON.stringify(DEFAULT_QUESTIONS));
    saveQuestions();
    renderTeacherList();
    showToast('↺ รีเซ็ตคลังข้อสอบ 80 ข้อเริ่มต้นแล้ว');
  };
}

function pauseGame() {
  if (gameState.status !== 'PLAYING') return;
  gameState.status = 'PAUSED';
  document.getElementById('screen-pause').classList.remove('hidden');
}

function resumeGame() {
  if (gameState.status !== 'PAUSED') return;
  document.getElementById('screen-pause').classList.add('hidden');
  clock.getDelta(); // Reset delta spike
  gameState.status = 'PLAYING';
}

function returnToMenu() {
  clearInterval(gameState.quizTimerInterval);
  gameState.status = 'MENU';
  hideAllScreens();
  refreshMenuStats();
  document.getElementById('screen-menu').classList.remove('hidden');
}

function showToast(msg) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ==================== BOOTSTRAP ====================
window.addEventListener('DOMContentLoaded', () => {
  loadQuestions();
  refreshMenuStats();
  setupControls();
  initThree();
});
