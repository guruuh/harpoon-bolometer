"use strict";

const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");
const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const state = {
  screen: "main",
  selected: 0,
  mouse: { x: -100, y: -100 },
  rawMouse: null,
  hovered: -1,
  message: "",
  messageUntil: 0,
  shake: 0,
  fade: 1,
  clickPulse: 0,
  audioContext: null,
  ambienceStarted: false,
  masterGain: null,
  ambienceGain: null,
  sfxGain: null,
  ambienceNodes: null,
  ambienceLevel: -1,
  ambienceWindBase: 0,
  ambienceWindCutoff: 300,
  noiseBuffer: null,
  nextDistantSound: 0,
  nextWindAudioUpdate: 0,
  nextFootstepAt: 0,
  draggingSetting: "",
  endScreenSelection: 0,
  lastScareZone: "",
  cinematic: {
    active: false,
    kind: "",
    pages: [],
    index: 0,
  },
  settings: {
    volume: 65,
    musicVolume: 65,
    sfxVolume: 80,
    brightness: 100,
    mouseSensitivity: 100,
    screenShake: true,
    fullscreen: false,
  },
};

const keys = new Set();
const mainItems = [
  { label: "NEW GAME", action: "new" },
  { label: "CONTINUE", action: "continue" },
  { label: "SETTINGS", action: "settings" },
  { label: "CONTROLS", action: "controls" },
  { label: "CREDITS", action: "credits" },
  { label: "EXIT", action: "exit" },
];

const player = {
  x: 170,
  y: 386,
  w: 32,
  h: 54,
  vx: 0,
  vy: 0,
  grounded: false,
  facing: 1,
  step: 0,
  sensor: 100,
  sensorReady: true,
  ridingPlatform: null,
  health: 100,
  maxHealth: 100,
};

const bolometer = {
  energy: 100,
  maxEnergy: 100,
  heat: 0,
  pulse: 0,
  lockedTarget: null,
  tetherState: "disconnected",
  tetherAnchor: null,
  tetherProgress: 0,
  tension: 0,
  mechanismActive: false,
  winchRotation: 0,
  cableLength: 0,
  aimingAngle: 0,
  scanConfidence: 0,
  sensorReading: "AWAITING SCAN",
  sensorStatus: "STANDBY",
  targets: [
    { id: "weak", x: 450, y: 290, intensity: 42, radius: 145, phase: 0.3, name: "WEAK THERMAL", strength: "LOW", discovered: false },
    { id: "core", x: 1240, y: 255, intensity: 68, radius: 170, phase: 1.7, name: "CORE RESIDUE", strength: "MEDIUM", discovered: false },
    { id: "living", x: 2040, y: 300, intensity: 92, radius: 180, phase: 3.1, name: "LIVING HEAT", strength: "HIGH", discovered: false },
    { id: "engine", x: 920, y: 210, intensity: 55, radius: 155, phase: 2.4, name: "COLD ENGINE", strength: "MEDIUM", discovered: false },
    { id: "trace", x: 1810, y: 360, intensity: 78, radius: 165, phase: 4.1, name: "ANOMALOUS TRACE", strength: "HIGH", discovered: false },
    { id: "echo", x: 2850, y: 270, intensity: 48, radius: 145, phase: 0.9, name: "GHOST ECHO", strength: "LOW", discovered: false },
    { id: "core-l2", x: 3540, y: 245, intensity: 72, radius: 160, phase: 2.1, name: "RELAY CORE", strength: "MEDIUM", discovered: false },
    { id: "storm-heart", x: 4380, y: 255, intensity: 98, radius: 180, phase: 4.8, name: "STORM HEART", strength: "HIGH", discovered: false },
    { id: "shiver", x: 3200, y: 345, intensity: 63, radius: 150, phase: 3.5, name: "COLD SHIVER", strength: "MEDIUM", discovered: false },
    { id: "undertow", x: 4020, y: 215, intensity: 82, radius: 175, phase: 5.7, name: "UNDERTOW TRACE", strength: "HIGH", discovered: false },
    { id: "cold-shaft", x: 5450, y: 272, intensity: 34, radius: 155, phase: 0.4, name: "COLD SHAFT", strength: "LOW", discovered: false },
    { id: "broken-core", x: 6190, y: 248, intensity: 67, radius: 165, phase: 1.8, name: "BROKEN CORE", strength: "MEDIUM", discovered: false },
    { id: "echo-three", x: 6710, y: 274, intensity: 52, radius: 155, phase: 3.2, name: "THIRD ECHO", strength: "LOW", discovered: false },
    { id: "deep-heart", x: 7480, y: 236, intensity: 96, radius: 185, phase: 4.6, name: "DEEP HEART", strength: "HIGH", discovered: false },
    { id: "false-wake", x: 5840, y: 310, intensity: 74, radius: 145, phase: 2.5, name: "FALSE WAKE", strength: "MEDIUM", discovered: false },
    { id: "dead-bell", x: 7040, y: 230, intensity: 83, radius: 150, phase: 5.4, name: "DEAD BELL", strength: "HIGH", discovered: false },
    { id: "storm-low", x: 8330, y: 266, intensity: 38, radius: 150, phase: 0.6, name: "STORM LOW", strength: "LOW", discovered: false },
    { id: "storm-bridge", x: 9200, y: 244, intensity: 59, radius: 160, phase: 1.9, name: "BRIDGE RETURN", strength: "MEDIUM", discovered: false },
    { id: "storm-coil", x: 9940, y: 258, intensity: 81, radius: 175, phase: 3.1, name: "LIVE COIL", strength: "HIGH", discovered: false },
    { id: "storm-heart-l4", x: 10980, y: 230, intensity: 98, radius: 190, phase: 4.5, name: "CHAMBER HEART", strength: "HIGH", discovered: false },
    { id: "wind-ghost", x: 9600, y: 222, intensity: 76, radius: 145, phase: 2.7, name: "WIND GHOST", strength: "HIGH", discovered: false },
    { id: "pressure-false", x: 10420, y: 276, intensity: 68, radius: 150, phase: 5.2, name: "FALSE PRESSURE", strength: "MEDIUM", discovered: false },
    { id: "heart-echo", x: 12580, y: 258, intensity: 42, radius: 155, phase: 0.8, name: "HEART ECHO", strength: "LOW", discovered: false },
    { id: "heart-vent", x: 13680, y: 238, intensity: 69, radius: 175, phase: 2.6, name: "WARM VENT", strength: "MEDIUM", discovered: false },
    { id: "heart-core", x: 15540, y: 250, intensity: 100, radius: 690, phase: 4.8, name: "CENTRAL HEAT SOURCE", strength: "CRITICAL", discovered: false },
    { id: "heart-phantom", x: 13220, y: 286, intensity: 76, radius: 150, phase: 5.4, name: "HOLLOW PULSE", strength: "HIGH", discovered: false },
  ],
};

const puzzles = {
  sequence: {
    expected: ["weak", "core", "living"],
    entered: [],
    solved: false,
  },
  winchNodes: [],
  powerRestored: false,
  firstDoorOpen: false,
  hiddenChamberOpen: false,
  advanced: {
    expected: ["echo", "core-l2", "storm-heart"],
    entered: [],
    solved: false,
    nodes: [],
    powerRestored: false,
    bulkheadOpen: false,
    chamberOpen: false,
  },
  forgotten: {
    expectedSensors: ["cold-shaft", "broken-core", "echo-three", "deep-heart"],
    entered: [],
    solved: false,
    expectedNodes: ["sluice-valve", "broken-crank", "bell-line"],
    nodes: [],
    powerRestored: false,
    passageOpen: false,
    chamberOpen: false,
  },
  storm: {
    expectedSensors: ["storm-low", "storm-bridge", "storm-coil", "storm-heart-l4"],
    entered: [],
    solved: false,
    expectedTethers: ["storm-mooring", "lightning-rod", "pressure-gate"],
    tethers: [],
    shieldStable: false,
    chamberOpen: false,
    exitOpen: false,
    complete: false,
  },
  heart: {
    expectedSensors: ["heart-echo", "heart-vent", "heart-core"],
    entered: [],
    solved: false,
    expectedNodes: ["intake-vane", "flywheel-lock", "resonance-bell", "heart-conduit"],
    nodes: [],
    machineryRestored: false,
    chamberOpen: false,
    introSeen: false,
    endingStarted: false,
    complete: false,
  },
};

const endingPages = [
  "THE WHALE IS NOT BOUND TO THE DOCK. THE DOCK WAS BUILT AROUND ITS HEART.",
  "THE ANCIENT WINCHES DO NOT HOLD THE GIANT DOWN. THEY CARRY ITS RHYTHM THROUGH THE CLOUDS.",
  "EACH DOCK IS A RESONATOR. TOGETHER, THEY KEEP THE CLOUD SEA ALOFT.",
  "THE LAST KEEPER'S NOTE: WE DID NOT MAKE A PRISON. WE MADE A PROMISE TO KEEP THE SKY.",
];

const tutorial = {
  active: true,
  step: "move",
  moveDistance: 0,
  aimOrigin: null,
  tokenBaseline: 0,
  completionUntil: 0,
};

const tutorialSteps = [
  "move",
  "jump",
  "aim",
  "activate",
  "detect",
  "tether",
  "collect",
  "complete",
];

const world = {
  width: 16400,
  height: HEIGHT,
  cameraX: 0,
  level2Start: 2600,
  level3Start: 5100,
  level4Start: 8100,
  level5Start: 12000,
  heartDoorX: 15000,
  forgottenPassageX: 7120,
  stormExitX: 11400,
  stormGoalX: 11820,
  level2Unlocked: false,
  level3Unlocked: false,
  level4Unlocked: false,
  level5Unlocked: false,
  currentLevel: 1,
  checkpoint: { level: 1, x: 170, y: 386 },
  completedLevels: [],
  levelIntroSeen: { 2: false, 3: false, 4: false },
  unknownPresence: {
    nextAt: 0,
    visibleUntil: 0,
    afterimageUntil: 0,
    x: 0,
    y: 0,
    glances: 0,
  },
  shadowThreat: {
    state: "hidden",
    x: 0,
    y: 0,
    nextAt: 0,
    stateUntil: 0,
    strikeCooldownUntil: 0,
  },
  heartSurge: {
    state: "idle",
    nextAt: 0,
    stateUntil: 0,
  },
  wind: {
    direction: 1,
    intensity: 0,
    gust: 0,
    phase: 0,
  },
  energyTokens: [
    { id: "token-01", x: 230, y: 407, baseY: 407, speed: 18, phase: 0.3, energy: 16, hidden: false, discovered: true, collected: false },
    { id: "token-02", x: 480, y: 326, baseY: 326, speed: 23, phase: 1.1, energy: 16, hidden: false, discovered: true, collected: false },
    { id: "token-03", x: 690, y: 402, baseY: 402, speed: 26, phase: 1.8, energy: 16, hidden: false, discovered: true, collected: false },
    { id: "token-04", x: 1050, y: 308, baseY: 308, speed: 19, phase: 2.5, energy: 16, hidden: false, discovered: true, collected: false },
    { id: "token-05", x: 1255, y: 402, baseY: 402, speed: 28, phase: 3.2, energy: 16, hidden: false, discovered: true, collected: false },
    { id: "token-06", x: 1590, y: 328, baseY: 328, speed: 22, phase: 3.9, energy: 16, hidden: false, discovered: true, collected: false },
    { id: "token-07", x: 1770, y: 402, baseY: 402, speed: 31, phase: 4.6, energy: 16, hidden: false, discovered: true, collected: false },
    { id: "token-08", x: 1980, y: 405, baseY: 405, speed: 20, phase: 5.3, energy: 16, hidden: false, discovered: true, collected: false },
    { id: "token-09", x: 2290, y: 405, baseY: 405, speed: 25, phase: 6, energy: 16, hidden: false, discovered: true, collected: false },
    { id: "token-10", x: 2810, y: 305, baseY: 305, speed: 32, phase: 0.5, energy: 20, hidden: false, discovered: true, collected: false },
    { id: "token-11", x: 3370, y: 402, baseY: 402, speed: 34, phase: 2.2, energy: 20, hidden: false, discovered: true, collected: false },
    { id: "token-12", x: 3780, y: 302, baseY: 302, speed: 29, phase: 3.7, energy: 20, hidden: false, discovered: true, collected: false },
    { id: "token-13", x: 4590, y: 402, baseY: 402, speed: 36, phase: 5.4, energy: 20, hidden: false, discovered: true, collected: false },
    { id: "token-14", x: 5360, y: 402, baseY: 402, speed: 28, phase: 1.2, energy: 22, hidden: false, discovered: true, collected: false },
    { id: "token-15", x: 5740, y: 355, baseY: 355, speed: 38, phase: 2.8, energy: 22, hidden: false, discovered: true, collected: false },
    { id: "token-16", x: 6330, y: 402, baseY: 402, speed: 30, phase: 4.1, energy: 22, hidden: false, discovered: true, collected: false },
    { id: "token-17", x: 6660, y: 305, baseY: 305, speed: 42, phase: 5.2, energy: 22, hidden: false, discovered: true, collected: false },
    { id: "token-18", x: 6990, y: 402, baseY: 402, speed: 35, phase: 0.6, energy: 22, hidden: false, discovered: true, collected: false },
    { id: "token-19", x: 7730, y: 402, baseY: 402, speed: 32, phase: 3.6, energy: 22, hidden: false, discovered: true, collected: false },
    { id: "token-20", x: 8260, y: 402, baseY: 402, speed: 36, phase: 0.9, energy: 24, hidden: false, discovered: true, collected: false },
    { id: "token-21", x: 8820, y: 350, baseY: 350, speed: 48, phase: 2.3, energy: 24, hidden: false, discovered: true, collected: false },
    { id: "token-22", x: 9340, y: 402, baseY: 402, speed: 38, phase: 3.7, energy: 24, hidden: false, discovered: true, collected: false },
    { id: "token-23", x: 10020, y: 402, baseY: 402, speed: 50, phase: 5.1, energy: 24, hidden: false, discovered: true, collected: false },
    { id: "token-24", x: 10760, y: 286, baseY: 286, speed: 42, phase: 1.4, energy: 24, hidden: false, discovered: true, collected: false },
    { id: "token-25", x: 11700, y: 402, baseY: 402, speed: 35, phase: 4.4, energy: 24, hidden: false, discovered: true, collected: false },
    { id: "cache-01", x: 550, y: 226, baseY: 226, speed: 10, phase: 0.8, energy: 34, hidden: true, discovered: false, collected: false },
    { id: "cache-02", x: 1120, y: 206, baseY: 206, speed: 12, phase: 2.7, energy: 34, hidden: true, discovered: false, collected: false },
    { id: "cache-03", x: 1650, y: 230, baseY: 230, speed: 9, phase: 4.4, energy: 34, hidden: true, discovered: false, collected: false },
    { id: "cache-04", x: 3010, y: 236, baseY: 236, speed: 14, phase: 1.3, energy: 42, hidden: true, discovered: false, collected: false },
    { id: "cache-05", x: 4180, y: 205, baseY: 205, speed: 16, phase: 3.8, energy: 42, hidden: true, discovered: false, collected: false },
    { id: "cache-06", x: 5840, y: 230, baseY: 230, speed: 13, phase: 1.7, energy: 46, hidden: true, discovered: false, collected: false },
    { id: "cache-07", x: 7310, y: 220, baseY: 220, speed: 11, phase: 4.7, energy: 46, hidden: true, discovered: false, collected: false },
    { id: "cache-08", x: 9610, y: 214, baseY: 214, speed: 17, phase: 2.1, energy: 50, hidden: true, discovered: false, collected: false },
    { id: "cache-09", x: 11280, y: 184, baseY: 184, speed: 14, phase: 5.6, energy: 50, hidden: true, discovered: false, collected: false },
    { id: "token-26", x: 12320, y: 402, baseY: 402, speed: 34, phase: 1.1, energy: 26, hidden: false, discovered: true, collected: false },
    { id: "token-27", x: 13420, y: 306, baseY: 306, speed: 40, phase: 2.9, energy: 26, hidden: false, discovered: true, collected: false },
    { id: "token-28", x: 14240, y: 402, baseY: 402, speed: 38, phase: 4.2, energy: 26, hidden: false, discovered: true, collected: false },
    { id: "token-29", x: 15360, y: 288, baseY: 288, speed: 44, phase: 5.6, energy: 28, hidden: false, discovered: true, collected: false },
    { id: "token-30", x: 16080, y: 402, baseY: 402, speed: 36, phase: 0.4, energy: 28, hidden: false, discovered: true, collected: false },
    { id: "cache-10", x: 12880, y: 218, baseY: 218, speed: 12, phase: 2.4, energy: 52, hidden: true, discovered: false, collected: false },
    { id: "cache-11", x: 14680, y: 198, baseY: 198, speed: 15, phase: 4.8, energy: 52, hidden: true, discovered: false, collected: false },
  ],
  anchors: [
    { id: "dock", x: 520, y: 292, radius: 62, mechanism: "DOCK LATCH" },
    { id: "elevator", x: 1080, y: 270, radius: 68, mechanism: "ELEVATOR LOCK" },
    { id: "archive", x: 1700, y: 260, radius: 72, mechanism: "ARCHIVE NODE" },
    { id: "seal", x: 2180, y: 285, radius: 64, mechanism: "CHAMBER SEAL" },
    { id: "relay-a", level: 2, x: 2920, y: 250, radius: 76, mechanism: "RELAY A" },
    { id: "relay-b", level: 2, x: 3430, y: 260, radius: 80, mechanism: "RELAY B" },
    { id: "relay-c", level: 2, x: 3970, y: 250, radius: 82, mechanism: "RELAY C" },
    { id: "relay-d", level: 2, x: 4510, y: 245, radius: 86, mechanism: "CHAMBER RELAY" },
    { id: "sluice-valve", level: 3, x: 5480, y: 276, radius: 74, mechanism: "SLUICE VALVE" },
    { id: "broken-crank", level: 3, x: 6260, y: 252, radius: 78, mechanism: "BROKEN CRANK" },
    { id: "bell-line", level: 3, x: 6860, y: 254, radius: 82, mechanism: "BELL LINE" },
    { id: "buried-relay", level: 3, x: 7500, y: 240, radius: 88, mechanism: "BURIED RELAY" },
    { id: "storm-mooring", level: 4, x: 8410, y: 272, radius: 82, mechanism: "STORM MOORING" },
    { id: "lightning-rod", level: 4, x: 9270, y: 258, radius: 86, mechanism: "LIGHTNING ROD" },
    { id: "pressure-gate", level: 4, x: 10150, y: 250, radius: 90, mechanism: "PRESSURE GATE" },
    { id: "eye-relay", level: 4, x: 11120, y: 238, radius: 96, mechanism: "EYE RELAY" },
    { id: "intake-vane", level: 5, x: 12460, y: 270, radius: 86, mechanism: "INTAKE VANE" },
    { id: "flywheel-lock", level: 5, x: 13320, y: 244, radius: 90, mechanism: "FLYWHEEL LOCK" },
    { id: "resonance-bell", level: 5, x: 14080, y: 252, radius: 92, mechanism: "RESONANCE BELL" },
    { id: "heart-conduit", level: 5, x: 14720, y: 236, radius: 96, mechanism: "HEART CONDUIT" },
    { id: "heart-terminal", level: 5, x: 15620, y: 242, radius: 104, mechanism: "HEART TERMINAL" },
  ],
  platforms: [
    { x: 0, y: 440, w: 760, h: 100 },
    { x: 820, y: 440, w: 520, h: 100 },
    { x: 1410, y: 440, w: 420, h: 100 },
    { x: 1900, y: 440, w: 700, h: 100 },
    { x: 410, y: 348, w: 180, h: 18 },
    { x: 980, y: 330, w: 210, h: 18 },
    { x: 1528, y: 350, w: 220, h: 18 },
    { x: 760, y: 424, w: 60, h: 16 },
    { x: 1340, y: 424, w: 70, h: 16 },
    { x: 1830, y: 424, w: 70, h: 16 },
    { x: 2600, y: 424, w: 90, h: 16 },
    { x: 2690, y: 440, w: 430, h: 100 },
    { x: 3120, y: 424, w: 100, h: 16 },
    { x: 3220, y: 440, w: 390, h: 100 },
    { x: 3610, y: 424, w: 90, h: 16 },
    { x: 3700, y: 440, w: 390, h: 100 },
    { x: 4090, y: 424, w: 100, h: 16 },
    { x: 4190, y: 440, w: 810, h: 100 },
    { x: 2760, y: 330, w: 170, h: 18 },
    { x: 3290, y: 320, w: 190, h: 18 },
    { x: 3740, y: 330, w: 190, h: 18 },
    { x: 4270, y: 300, w: 200, h: 18 },
    { x: 5100, y: 440, w: 500, h: 100 },
    { x: 6040, y: 440, w: 440, h: 100 },
    { x: 6480, y: 440, w: 320, h: 100 },
    { x: 6800, y: 440, w: 390, h: 100 },
    { x: 7550, y: 440, w: 550, h: 100 },
    { x: 5320, y: 340, w: 190, h: 18 },
    { x: 6000, y: 324, w: 190, h: 18 },
    { x: 6500, y: 318, w: 170, h: 18 },
    { x: 6820, y: 306, w: 190, h: 18 },
    { x: 7290, y: 300, w: 190, h: 18 },
    { x: 8100, y: 440, w: 480, h: 100 },
    { x: 9000, y: 440, w: 490, h: 100 },
    { x: 9800, y: 440, w: 500, h: 100 },
    { x: 10650, y: 440, w: 550, h: 100 },
    { x: 11200, y: 440, w: 200, h: 100 },
    { x: 11400, y: 440, w: 600, h: 100 },
    { x: 8260, y: 330, w: 180, h: 18 },
    { x: 9080, y: 304, w: 190, h: 18 },
    { x: 9870, y: 312, w: 180, h: 18 },
    { x: 10560, y: 300, w: 190, h: 18 },
    { x: 11050, y: 282, w: 180, h: 18 },
    { x: 12000, y: 440, w: 420, h: 100 },
    { x: 12420, y: 440, w: 510, h: 100 },
    { x: 12930, y: 440, w: 490, h: 100 },
    { x: 13420, y: 440, w: 540, h: 100 },
    { x: 13960, y: 440, w: 500, h: 100 },
    { x: 14460, y: 440, w: 570, h: 100 },
    { x: 15030, y: 440, w: 520, h: 100 },
    { x: 15550, y: 440, w: 850, h: 100 },
    { x: 12280, y: 334, w: 190, h: 18 },
    { x: 13080, y: 318, w: 200, h: 18 },
    { x: 13720, y: 304, w: 190, h: 18 },
    { x: 14380, y: 318, w: 200, h: 18 },
    { x: 15120, y: 292, w: 210, h: 18 },
    { x: 15720, y: 322, w: 200, h: 18 },
  ],
  movingPlatforms: [
    { id: "west-dolly", x: 5790, y: 380, w: 150, h: 16, baseX: 5790, baseY: 380, axis: "x", range: 180, speed: 0.0007, phase: 0.7, dx: 0, dy: 0 },
    { id: "lift-car", x: 6600, y: 350, w: 140, h: 16, baseX: 6600, baseY: 350, axis: "y", range: 48, speed: 0.001, phase: 2.2, dx: 0, dy: 0 },
    { id: "relic-car", x: 7280, y: 368, w: 140, h: 16, baseX: 7280, baseY: 368, axis: "x", range: 80, speed: 0.0008, phase: 1.9, dx: 0, dy: 0 },
    { id: "storm-sled", level: 4, x: 8710, y: 378, w: 140, h: 16, baseX: 8710, baseY: 378, axis: "x", range: 150, speed: 0.0012, phase: 0.8, windSway: 14, dx: 0, dy: 0 },
    { id: "surge-lift", level: 4, x: 9650, y: 360, w: 140, h: 16, baseX: 9650, baseY: 360, axis: "y", range: 50, speed: 0.0015, phase: 2.5, windSway: 0, dx: 0, dy: 0 },
    { id: "eye-bridge", level: 4, x: 10490, y: 378, w: 140, h: 16, baseX: 10490, baseY: 378, axis: "x", range: 160, speed: 0.0014, phase: 4.2, windSway: 18, dx: 0, dy: 0 },
    { id: "storm-cage", level: 4, x: 11240, y: 366, w: 150, h: 16, baseX: 11240, baseY: 366, axis: "x", range: 110, speed: 0.0017, phase: 1.2, windSway: 22, dx: 0, dy: 0 },
    { id: "heart-elevator", level: 5, x: 13520, y: 376, w: 150, h: 16, baseX: 13520, baseY: 376, axis: "y", range: 58, speed: 0.0009, phase: 2.1, dx: 0, dy: 0 },
    { id: "resonance-carriage", level: 5, x: 14550, y: 376, w: 160, h: 16, baseX: 14550, baseY: 376, axis: "x", range: 120, speed: 0.0008, phase: 5.2, windSway: 14, dx: 0, dy: 0 },
  ],
  stormHazards: [
    { id: "arc-west", x: 8870, y: 318, w: 48, h: 122, period: 5100, phase: 600, warning: 1650, active: 720, cooldownUntil: 0 },
    { id: "arc-mid", x: 10030, y: 310, w: 54, h: 130, period: 4700, phase: 1900, warning: 1500, active: 760, cooldownUntil: 0 },
    { id: "arc-east", x: 10890, y: 300, w: 62, h: 140, period: 5400, phase: 3300, warning: 1800, active: 820, cooldownUntil: 0 },
  ],
};

const collectibles = {
  count: 0,
  hiddenCount: 0,
  total: world.energyTokens.length,
};
const initialTokenPositions = world.energyTokens.map((token) => token.x);

let lastTime = performance.now();

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem("harpoon-bolometer-settings"));
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return;
    state.settings.volume = settingValue(saved.volume, 65, 0, 100);
    state.settings.musicVolume = settingValue(saved.musicVolume, 65, 0, 100);
    state.settings.sfxVolume = settingValue(saved.sfxVolume, 80, 0, 100);
    state.settings.brightness = settingValue(saved.brightness, 100, 20, 120);
    state.settings.mouseSensitivity = settingValue(
      saved.mouseSensitivity,
      100,
      25,
      200,
    );
    state.settings.screenShake =
      typeof saved.screenShake === "boolean" ? saved.screenShake : true;
    state.settings.fullscreen = Boolean(document.fullscreenElement);
  } catch {
    showMessage("SETTINGS COULD NOT BE READ // USING DEFAULTS");
  }
}

function settingValue(value, fallback, min, max) {
  return Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
}

function saveSettings() {
  try {
    localStorage.setItem(
      "harpoon-bolometer-settings",
      JSON.stringify(state.settings),
    );
    setAmbienceVolume();
  } catch {
    showMessage("SETTINGS COULD NOT BE SAVED", 3000);
  }
}

function hasSave() {
  try {
    return Boolean(localStorage.getItem("harpoon-bolometer-save"));
  } catch {
    return false;
  }
}

function isRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function checkpointForLevel(level) {
  const starts = {
    1: 170,
    2: world.level2Start + 110,
    3: world.level3Start + 35,
    4: world.level4Start + 35,
    5: world.level5Start + 35,
  };
  return { level, x: starts[level] || starts[1], y: 386 };
}

function puzzleSnapshot() {
  return {
    sequence: {
      entered: [...puzzles.sequence.entered],
      solved: puzzles.sequence.solved,
      winchNodes: [...puzzles.winchNodes],
      powerRestored: puzzles.powerRestored,
      firstDoorOpen: puzzles.firstDoorOpen,
      hiddenChamberOpen: puzzles.hiddenChamberOpen,
    },
    advanced: {
      entered: [...puzzles.advanced.entered],
      solved: puzzles.advanced.solved,
      nodes: [...puzzles.advanced.nodes],
      powerRestored: puzzles.advanced.powerRestored,
      bulkheadOpen: puzzles.advanced.bulkheadOpen,
      chamberOpen: puzzles.advanced.chamberOpen,
    },
    forgotten: {
      entered: [...puzzles.forgotten.entered],
      solved: puzzles.forgotten.solved,
      nodes: [...puzzles.forgotten.nodes],
      powerRestored: puzzles.forgotten.powerRestored,
      passageOpen: puzzles.forgotten.passageOpen,
      chamberOpen: puzzles.forgotten.chamberOpen,
    },
    storm: {
      entered: [...puzzles.storm.entered],
      solved: puzzles.storm.solved,
      tethers: [...puzzles.storm.tethers],
      shieldStable: puzzles.storm.shieldStable,
      chamberOpen: puzzles.storm.chamberOpen,
      exitOpen: puzzles.storm.exitOpen,
      complete: puzzles.storm.complete,
    },
    heart: {
      entered: [...puzzles.heart.entered],
      solved: puzzles.heart.solved,
      nodes: [...puzzles.heart.nodes],
      machineryRestored: puzzles.heart.machineryRestored,
      chamberOpen: puzzles.heart.chamberOpen,
      introSeen: puzzles.heart.introSeen,
      endingStarted: puzzles.heart.endingStarted,
      complete: puzzles.heart.complete,
    },
  };
}

function createSaveData() {
  const unlockedLevels = [1];
  if (world.level2Unlocked) unlockedLevels.push(2);
  if (world.level3Unlocked) unlockedLevels.push(3);
  if (world.level4Unlocked) unlockedLevels.push(4);
  if (world.level5Unlocked) unlockedLevels.push(5);
  return {
    version: 2,
    checkpoint: { ...world.checkpoint },
    unlockedLevels,
    completedLevels: [...world.completedLevels],
    puzzles: puzzleSnapshot(),
    levelIntroSeen: { ...world.levelIntroSeen },
    discoveredTargets: bolometer.targets
      .filter((target) => target.discovered)
      .map((target) => target.id),
    collectedTokens: world.energyTokens
      .filter((token) => token.collected)
      .map((token) => token.id),
    discoveredCaches: world.energyTokens
      .filter((token) => token.hidden && token.discovered)
      .map((token) => token.id),
    endingPage:
      state.cinematic.active && state.cinematic.kind === "ending"
        ? state.cinematic.index
        : null,
    energy: bolometer.energy,
    health: player.health,
  };
}

function saveGame() {
  try {
    localStorage.setItem(
      "harpoon-bolometer-save",
      JSON.stringify(createSaveData()),
    );
    return true;
  } catch {
    showMessage("SAVE FAILED // STORAGE UNAVAILABLE", 3000);
    return false;
  }
}

function validSaveData(data) {
  if (
    !isRecord(data) ||
    data.version !== 2 ||
    !isRecord(data.checkpoint) ||
    !Number.isInteger(data.checkpoint.level) ||
    data.checkpoint.level < 1 ||
    data.checkpoint.level > 5 ||
    !Array.isArray(data.unlockedLevels) ||
    !Array.isArray(data.completedLevels) ||
    !isRecord(data.puzzles) ||
    !isRecord(data.levelIntroSeen) ||
    !Array.isArray(data.discoveredTargets) ||
    !Array.isArray(data.collectedTokens) ||
    !Array.isArray(data.discoveredCaches) ||
    (data.endingPage !== undefined &&
      data.endingPage !== null &&
      (!Number.isInteger(data.endingPage) ||
        data.endingPage < 0 ||
        data.endingPage >= endingPages.length)) ||
    !Number.isFinite(data.energy) ||
    !Number.isFinite(data.health)
  ) {
    return false;
  }
  const puzzleArrays = {
    sequence: ["entered", "winchNodes"],
    advanced: ["entered", "nodes"],
    forgotten: ["entered", "nodes"],
    storm: ["entered", "tethers"],
    heart: ["entered", "nodes"],
  };
  return Object.entries(puzzleArrays).every(([key, fields]) =>
    isRecord(data.puzzles[key]) &&
    fields.every((field) => Array.isArray(data.puzzles[key][field])),
  );
}

function restorePuzzleSnapshot(saved) {
  const ids = (value, allowed) =>
    Array.isArray(value) ? value.filter((id) => allowed.includes(id)) : [];
  const flag = (value) => value === true;
  const sequence = saved.sequence;
  puzzles.sequence.entered = ids(sequence.entered, puzzles.sequence.expected);
  puzzles.sequence.solved = flag(sequence.solved);
  puzzles.winchNodes = ids(sequence.winchNodes, [
    "dock",
    "elevator",
    "archive",
    "seal",
  ]);
  puzzles.powerRestored = flag(sequence.powerRestored);
  puzzles.firstDoorOpen = flag(sequence.firstDoorOpen);
  puzzles.hiddenChamberOpen = flag(sequence.hiddenChamberOpen);

  const advanced = saved.advanced;
  puzzles.advanced.entered = ids(advanced.entered, puzzles.advanced.expected);
  puzzles.advanced.solved = flag(advanced.solved);
  puzzles.advanced.nodes = ids(advanced.nodes, [
    "relay-a",
    "relay-b",
    "relay-c",
    "relay-d",
  ]);
  puzzles.advanced.powerRestored = flag(advanced.powerRestored);
  puzzles.advanced.bulkheadOpen = flag(advanced.bulkheadOpen);
  puzzles.advanced.chamberOpen = flag(advanced.chamberOpen);

  const forgotten = saved.forgotten;
  puzzles.forgotten.entered = ids(
    forgotten.entered,
    puzzles.forgotten.expectedSensors,
  );
  puzzles.forgotten.solved = flag(forgotten.solved);
  puzzles.forgotten.nodes = ids(forgotten.nodes, [
    "sluice-valve",
    "broken-crank",
    "bell-line",
    "buried-relay",
  ]);
  puzzles.forgotten.powerRestored = flag(forgotten.powerRestored);
  puzzles.forgotten.passageOpen = flag(forgotten.passageOpen);
  puzzles.forgotten.chamberOpen = flag(forgotten.chamberOpen);

  const storm = saved.storm;
  puzzles.storm.entered = ids(storm.entered, puzzles.storm.expectedSensors);
  puzzles.storm.solved = flag(storm.solved);
  puzzles.storm.tethers = ids(storm.tethers, [
    "storm-mooring",
    "lightning-rod",
    "pressure-gate",
    "eye-relay",
  ]);
  puzzles.storm.shieldStable = flag(storm.shieldStable);
  puzzles.storm.chamberOpen = flag(storm.chamberOpen);
  puzzles.storm.exitOpen = flag(storm.exitOpen);
  puzzles.storm.complete = flag(storm.complete);

  const heart = saved.heart;
  puzzles.heart.entered = ids(heart.entered, puzzles.heart.expectedSensors);
  puzzles.heart.solved = flag(heart.solved);
  puzzles.heart.nodes = ids(heart.nodes, [
    "intake-vane",
    "flywheel-lock",
    "resonance-bell",
    "heart-conduit",
  ]);
  puzzles.heart.machineryRestored = flag(heart.machineryRestored);
  puzzles.heart.chamberOpen = flag(heart.chamberOpen);
  puzzles.heart.introSeen = flag(heart.introSeen);
  puzzles.heart.endingStarted = flag(heart.endingStarted);
  puzzles.heart.complete = flag(heart.complete);
}

function startNewGame() {
  world.completedLevels = [];
  world.currentLevel = 1;
  world.checkpoint = checkpointForLevel(1);
  resetCollectibles();
  resetPlayer();
  resetTutorial();
  saveGame();
}

function loadGame() {
  let data;
  try {
    const raw = localStorage.getItem("harpoon-bolometer-save");
    if (!raw) {
      showMessage("NO SAVE DATA FOUND");
      return false;
    }
    data = JSON.parse(raw);
  } catch {
    showMessage("SAVE DATA COULD NOT BE READ", 3000);
    return false;
  }

  if (isRecord(data) && data.version === undefined && Number.isFinite(data.startedAt)) {
    startNewGame();
    showMessage("LEGACY SAVE MIGRATED // STARTING AT DOCK");
    return true;
  }
  if (!validSaveData(data)) {
    showMessage("SAVE DATA INVALID // START A NEW GAME", 3000);
    return false;
  }

  restorePuzzleSnapshot(data.puzzles);
  const unlocked = data.unlockedLevels.filter(
    (level) => Number.isInteger(level) && level >= 1 && level <= 5,
  );
  world.level2Unlocked =
    unlocked.includes(2) && puzzles.hiddenChamberOpen;
  world.level3Unlocked =
    world.level2Unlocked &&
    unlocked.includes(3) &&
    puzzles.advanced.chamberOpen;
  world.level4Unlocked =
    world.level3Unlocked &&
    unlocked.includes(4) &&
    puzzles.forgotten.chamberOpen;
  world.level5Unlocked =
    world.level4Unlocked && unlocked.includes(5) && puzzles.storm.complete;
  world.completedLevels = [
    ...new Set(
      data.completedLevels.filter(
        (level) => Number.isInteger(level) && level >= 1 && level <= 5,
      ),
    ),
  ];
  world.levelIntroSeen = {
    2: data.levelIntroSeen[2] === true,
    3: data.levelIntroSeen[3] === true,
    4: data.levelIntroSeen[4] === true,
  };

  resetCollectibles();
  const collected = new Set(
    data.collectedTokens.filter((id) =>
      world.energyTokens.some((token) => token.id === id),
    ),
  );
  const discovered = new Set(data.discoveredCaches);
  for (const token of world.energyTokens) {
    token.collected = collected.has(token.id);
    token.discovered = !token.hidden || discovered.has(token.id) || token.collected;
  }
  collectibles.count = world.energyTokens.filter((token) => token.collected).length;
  collectibles.hiddenCount = world.energyTokens.filter(
    (token) => token.hidden && token.collected,
  ).length;
  bolometer.maxEnergy =
    100 +
    world.energyTokens.reduce(
      (capacity, token) =>
        capacity +
        (token.collected ? (token.hidden ? 15 : 4) : 0),
      0,
    );
  bolometer.energy = settingValue(data.energy, bolometer.maxEnergy, 0, bolometer.maxEnergy);
  player.sensor = 100;
  player.sensorReady = bolometer.energy >= 18;
  for (const target of bolometer.targets) {
    target.discovered = data.discoveredTargets.includes(target.id);
  }

  const highestUnlocked = world.level5Unlocked
    ? 5
    : world.level4Unlocked
      ? 4
      : world.level3Unlocked
        ? 3
        : world.level2Unlocked
          ? 2
          : 1;
  const checkpointLevel = Math.min(data.checkpoint.level, highestUnlocked);
  world.checkpoint = checkpointForLevel(checkpointLevel);
  world.currentLevel = checkpointLevel;
  player.x = world.checkpoint.x;
  player.y = world.checkpoint.y;
  player.vx = 0;
  player.vy = 0;
  player.health = settingValue(data.health, player.maxHealth, 0, player.maxHealth);
  player.grounded = false;
  player.ridingPlatform = null;
  world.cameraX = Math.max(0, player.x - WIDTH * 0.36);
  world.unknownPresence.visibleUntil = 0;
  world.unknownPresence.afterimageUntil = 0;
  world.unknownPresence.nextAt =
    checkpointLevel === 4 ? performance.now() + 3200 : 0;
  world.unknownPresence.glances = 0;
  world.shadowThreat.state = "hidden";
  world.shadowThreat.nextAt =
    checkpointLevel === 5 ? performance.now() + 6000 : 0;
  world.shadowThreat.stateUntil = 0;
  world.shadowThreat.strikeCooldownUntil = 0;
  world.heartSurge.state = "idle";
  world.heartSurge.nextAt =
    checkpointLevel === 5 ? performance.now() + 6500 : 0;
  world.heartSurge.stateUntil = 0;
  world.stormHazards.forEach((hazard) => {
    hazard.cooldownUntil = 0;
  });
  bolometer.heat = 0;
  bolometer.pulse = 0;
  bolometer.lockedTarget = null;
  bolometer.tetherState = "disconnected";
  bolometer.tetherAnchor = null;
  bolometer.tetherProgress = 0;
  bolometer.tension = 0;
  bolometer.mechanismActive = false;
  bolometer.cableLength = 0;
  bolometer.scanConfidence = 0;
  bolometer.sensorReading = "AWAITING SCAN";
  bolometer.sensorStatus = "STANDBY";
  state.cinematic = { active: false, kind: "", pages: [], index: 0 };
  if (puzzles.heart.endingStarted && !puzzles.heart.complete) {
    state.cinematic = {
      active: true,
      kind: "ending",
      pages: endingPages,
      index: Number.isInteger(data.endingPage) ? data.endingPage : 0,
    };
  }
  state.lastScareZone = "";
  resetTutorial();
  if (checkpointLevel > 1) tutorial.active = false;
  showMessage(`CONTINUED // CHECKPOINT ${checkpointLevel}`);
  return true;
}

function markLevelComplete(level) {
  if (!world.completedLevels.includes(level)) {
    world.completedLevels.push(level);
    saveGame();
  }
}

function setCheckpoint(level) {
  world.checkpoint = checkpointForLevel(level);
  saveGame();
}

function showMessage(text, duration = 2200) {
  state.message = text;
  state.messageUntil = performance.now() + duration;
}

function beginCinematic(kind, pages) {
  state.cinematic = { active: true, kind, pages, index: 0 };
  player.vx = 0;
  player.vy = 0;
}

function advanceCinematic() {
  if (!state.cinematic.active) return;
  if (state.cinematic.index < state.cinematic.pages.length - 1) {
    state.cinematic.index += 1;
    playTone(180 + state.cinematic.index * 24, 0.42, 0.04, "sine");
    if (state.cinematic.kind === "ending") saveGame();
    return;
  }

  const finished = state.cinematic.kind;
  state.cinematic.active = false;
  state.cinematic.pages = [];
  if (finished === "ending") {
    puzzles.heart.complete = true;
    markLevelComplete(5);
    showMessage("THE SKY REMEMBERS // THE WHALE'S HEART");
    playTone(220, 1.8, 0.075, "sine");
    saveGame();
    state.screen = "victory";
    state.fade = 1;
    state.endScreenSelection = 0;
  }
}

function getScalePoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * HEIGHT,
  };
}

function menuRect(index) {
  return { x: 116, y: 258 + index * 43, w: 298, h: 34 };
}

function pointInRect(point, rect) {
  return point.x >= rect.x &&
    point.x <= rect.x + rect.w &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.h;
}

function switchScreen(screen) {
  state.screen = screen;
  state.fade = 1;
  state.selected = 0;
  state.endScreenSelection = 0;
  state.hovered = -1;
  state.rawMouse = null;
  updateAmbienceForLevel(screen === "game" ? world.currentLevel : 0);
}

function drawCloud(time, x, y, scale, alpha) {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.fillStyle = `rgba(116, 130, 124, ${alpha})`;
  context.beginPath();
  context.arc(-80, 8, 34, 0, Math.PI * 2);
  context.arc(-48, -12, 50, 0, Math.PI * 2);
  context.arc(-4, -20, 62, 0, Math.PI * 2);
  context.arc(48, -5, 48, 0, Math.PI * 2);
  context.arc(84, 12, 32, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawBackground(time) {
  const sky = context.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#111719");
  sky.addColorStop(0.65, "#090d0e");
  sky.addColorStop(1, "#050707");
  context.fillStyle = sky;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  const cloudOffset = (time * 0.004) % 1200;
  drawCloud(time, 620 - cloudOffset * 0.12, 64, 1.25, 0.09);
  drawCloud(time, 950 - cloudOffset * 0.08, 118, 1.0, 0.055);
  drawCloud(time, 210 - cloudOffset * 0.05, 180, 1.35, 0.045);

  const light = context.createRadialGradient(690, 230, 20, 690, 230, 380);
  light.addColorStop(0, "rgba(128, 146, 138, 0.13)");
  light.addColorStop(0.45, "rgba(62, 74, 69, 0.055)");
  light.addColorStop(1, "rgba(0, 0, 0, 0)");
  context.fillStyle = light;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.save();
  context.fillStyle = "rgba(210, 220, 215, 0.18)";
  for (let i = 0; i < 48; i++) {
    const x = (i * 137 + 71) % WIDTH;
    const y = (i * 79 + time * (0.006 + (i % 5) * 0.001)) % HEIGHT;
    context.fillRect(x, y, i % 9 === 0 ? 1.5 : 0.7, i % 9 === 0 ? 1.5 : 0.7);
  }
  context.restore();

  const vignette = context.createRadialGradient(480, 270, 120, 480, 270, 610);
  vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
  vignette.addColorStop(1, "rgba(0, 0, 0, 0.82)");
  context.fillStyle = vignette;
  context.fillRect(0, 0, WIDTH, HEIGHT);
}

function drawWhale(time) {
  const x = ((time * 0.012) % 1180) - 220;
  const y = 170 + Math.sin(time * 0.00035) * 14;
  context.save();
  context.translate(x, y);
  context.globalAlpha = 0.12;
  context.fillStyle = "#020303";
  context.beginPath();
  context.moveTo(-145, 0);
  context.bezierCurveTo(-100, -36, 28, -48, 112, -10);
  context.bezierCurveTo(145, 1, 152, 18, 124, 26);
  context.bezierCurveTo(48, 46, -76, 38, -145, 0);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(-120, 2);
  context.lineTo(-180, -38);
  context.lineTo(-168, 24);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(20, 28);
  context.quadraticCurveTo(70, 78, 118, 52);
  context.quadraticCurveTo(62, 45, 20, 28);
  context.fill();
  context.restore();
}

function drawTitle(time) {
  const drift = Math.sin(time * 0.0011) * 1.5;
  const flicker = 0.96 + Math.sin(time * 0.004) * 0.04;
  context.save();
  context.textAlign = "left";
  context.translate(drift, 0);
  context.globalAlpha = 0.12;
  context.fillStyle = "#dfe7e3";
  context.font = "700 74px Georgia, serif";
  context.fillText("HARPOON", 112, 132);
  context.globalAlpha = flicker;
  context.fillStyle = "#b8c1bd";
  context.fillText("HARPOON", 116, 128);
  context.globalAlpha = 1;
  context.fillStyle = "#d4dad7";
  context.font = "700 28px Georgia, serif";
  context.fillText("BOLOMETER", 118, 172);
  context.fillStyle = "#65706c";
  context.fillRect(118, 190, 292, 1);
  context.fillStyle = "#77827e";
  context.font = "600 11px 'Segoe UI', sans-serif";
  context.fillText("THE DEEP SIGNAL", 118, 211);
  context.restore();
}

function drawMainMenu(time) {
  drawTitle(time);
  drawWhale(time);

  mainItems.forEach((item, index) => {
    const rect = menuRect(index);
    const active = index === state.selected || index === state.hovered;
    const hoverOffset = active ? Math.sin(time * 0.008) * 1.5 : 0;
    if (active) {
      context.fillStyle = "rgba(172, 188, 180, 0.09)";
      context.fillRect(rect.x - 8 + hoverOffset, rect.y - 5, rect.w + 16, rect.h + 10);
      context.fillStyle = "#b9c6c0";
      context.fillRect(rect.x - 8 + hoverOffset, rect.y - 5, 3, rect.h + 10);
    }
    context.font = active
      ? "700 17px 'Segoe UI', sans-serif"
      : "500 16px 'Segoe UI', sans-serif";
    context.fillStyle = active ? "#edf2ef" : "#89928f";
    context.textAlign = "left";
    context.fillText(item.label, rect.x + 8 + hoverOffset, rect.y + 23);
    if (item.action === "continue" && !hasSave()) {
      context.fillStyle = "#59615f";
      context.font = "500 11px 'Segoe UI', sans-serif";
      context.fillText("NO DATA", rect.x + 214, rect.y + 23);
    }
  });

  context.fillStyle = "#59615f";
  context.font = "500 10px 'Segoe UI', sans-serif";
  context.textAlign = "left";
  context.fillText("SECTOR 07  //  NIGHT WATCH", 118, 512);
  context.textAlign = "right";
  context.fillText("BUILD 1.0", 842, 512);

  const pulse = 0.5 + Math.sin(time * 0.002) * 0.22;
  context.save();
  context.strokeStyle = `rgba(183, 198, 190, ${pulse})`;
  context.lineWidth = 1;
  context.beginPath();
  context.arc(760, 270, 54, 0, Math.PI * 2);
  context.stroke();
  context.globalAlpha = 0.5;
  context.beginPath();
  context.arc(760, 270, 34, 0, Math.PI * 2);
  context.stroke();
  context.restore();
}

function drawPanel(title, subtitle) {
  context.fillStyle = "rgba(5, 7, 8, 0.82)";
  context.fillRect(74, 82, 812, 394);
  context.strokeStyle = "rgba(155, 169, 162, 0.13)";
  context.strokeRect(74.5, 82.5, 811, 393);
  context.fillStyle = "#dbe1de";
  context.textAlign = "left";
  context.font = "700 30px Georgia, serif";
  context.fillText(title, 118, 132);
  context.fillStyle = "#707a76";
  context.font = "600 10px 'Segoe UI', sans-serif";
  context.fillText(subtitle, 120, 154);
  context.fillStyle = "#56605d";
  context.fillRect(118, 171, 724, 1);
}

function drawBackButton() {
  const rect = { x: 118, y: 426, w: 150, h: 30 };
  const active = pointInRect(state.mouse, rect);
  context.fillStyle = active ? "rgba(177, 191, 184, 0.12)" : "transparent";
  context.fillRect(rect.x - 6, rect.y - 5, rect.w + 12, rect.h + 10);
  context.fillStyle = active ? "#dce3df" : "#7d8883";
  context.textAlign = "left";
  context.font = "700 14px 'Segoe UI', sans-serif";
  context.fillText("<  RETURN", rect.x + 8, rect.y + 21);
  return rect;
}

function drawToggle(x, y, on) {
  context.fillStyle = on ? "rgba(169, 190, 180, 0.18)" : "rgba(98, 108, 104, 0.14)";
  context.fillRect(x, y, 66, 26);
  context.strokeStyle = on ? "#99aaa2" : "#59625f";
  context.strokeRect(x + 0.5, y + 0.5, 65, 25);
  context.fillStyle = on ? "#bdcbc4" : "#69726f";
  context.fillRect(on ? x + 41 : x + 7, y + 7, 12, 12);
}

function drawSettings() {
  drawPanel("SETTINGS", "SYSTEM CONFIGURATION");
  drawSettingSlider("MASTER VOLUME", "volume", 198, 0, 100);
  drawSettingSlider("MUSIC VOLUME", "musicVolume", 238, 0, 100);
  drawSettingSlider("SOUND EFFECTS", "sfxVolume", 278, 0, 100);
  drawSettingSlider("BRIGHTNESS", "brightness", 318, 20, 120);
  drawSettingSlider("MOUSE SENSITIVITY", "mouseSensitivity", 358, 25, 200);

  context.textAlign = "left";
  context.font = "600 12px 'Segoe UI', sans-serif";
  context.fillStyle = "#bbc4c0";
  context.fillText("SCREEN SHAKE", 160, 408);
  drawToggle(390, 389, state.settings.screenShake);
  context.fillText("FULLSCREEN", 520, 408);
  drawToggle(700, 389, state.settings.fullscreen);
  drawBackButton();
}

function drawSettingSlider(label, key, y, min, max) {
  const value = state.settings[key];
  const ratio = (value - min) / (max - min);
  context.textAlign = "left";
  context.font = "600 12px 'Segoe UI', sans-serif";
  context.fillStyle = "#bbc4c0";
  context.fillText(label, 160, y + 9);
  context.fillStyle = "#4e5955";
  context.fillRect(390, y, 310, 4);
  context.fillStyle = "#aab8b1";
  context.fillRect(390, y, 310 * ratio, 4);
  context.fillStyle = "#dce3df";
  context.fillRect(390 + 310 * ratio - 5, y - 6, 10, 18);
  context.textAlign = "right";
  context.font = "600 12px 'Segoe UI', sans-serif";
  context.fillText(`${value}%`, 798, y + 9);
}

function updateSettingSlider(point, persist = false) {
  const sliders = [
    { key: "volume", y: 198, min: 0, max: 100 },
    { key: "musicVolume", y: 238, min: 0, max: 100 },
    { key: "sfxVolume", y: 278, min: 0, max: 100 },
    { key: "brightness", y: 318, min: 20, max: 120 },
    { key: "mouseSensitivity", y: 358, min: 25, max: 200 },
  ];
  const slider = sliders.find(
    (item) =>
      point.x >= 380 &&
      point.x <= 710 &&
      point.y >= item.y - 9 &&
      point.y <= item.y + 16,
  );
  if (!slider) return false;

  const ratio = Math.max(0, Math.min(1, (point.x - 390) / 310));
  state.settings[slider.key] = Math.round(
    slider.min + ratio * (slider.max - slider.min),
  );
  if (persist) saveSettings();
  return true;
}

function drawControls() {
  drawPanel("CONTROLS", "FIELD OPERATIONS");
  const controls = [
    ["A / D", "Walk"],
    ["SHIFT", "Run"],
    ["SPACE", "Jump"],
    ["MOUSE", "Aim"],
    ["LEFT CLICK", "Scan heat sources"],
    ["RIGHT CLICK", "Shoot / disconnect tether"],
    ["E", "Interact"],
    ["R", "Reset device"],
  ];
  controls.forEach(([key, action], index) => {
    const y = 199 + index * 27;
    context.textAlign = "left";
    context.fillStyle = "#737f79";
    context.font = "700 12px 'Segoe UI', sans-serif";
    context.fillText(key, 160, y);
    context.fillStyle = "#bbc4c0";
    context.font = "500 14px 'Segoe UI', sans-serif";
    context.fillText(action, 390, y);
  });
  drawBackButton();
}

function drawCredits() {
  drawPanel("CREDITS", "ABYSSAL ARCHIVES");
  context.textAlign = "left";
  context.fillStyle = "#bbc4c0";
  context.font = "500 15px 'Segoe UI', sans-serif";
  context.fillText("A small descent into the unknown", 160, 220);
  context.fillStyle = "#747f7a";
  context.font = "600 11px 'Segoe UI', sans-serif";
  context.fillText("DESIGN & DEVELOPMENT", 160, 268);
  context.fillStyle = "#d0d7d3";
  context.font = "600 14px 'Segoe UI', sans-serif";
  context.fillText("Harpoon Station", 160, 291);
  context.fillStyle = "#747f7a";
  context.font = "600 11px 'Segoe UI', sans-serif";
  context.fillText("SPECIAL THANKS", 160, 337);
  context.fillStyle = "#d0d7d3";
  context.font = "600 14px 'Segoe UI', sans-serif";
  context.fillText("The night watch", 160, 360);
  drawBackButton();
}

function updateWind(dt, time) {
  const directionWave = Math.sin(time * 0.0002 + 0.45);
  const gustWave = Math.max(0, Math.sin(time * 0.00074 + 1.2));
  world.wind.direction = directionWave >= 0 ? 1 : -1;
  world.wind.gust = Math.pow(gustWave, 5);
  const regionalIntensity = Math.min(
    1,
    0.12 +
      (0.5 + Math.sin(time * 0.00051 + 2.1) * 0.5) * 0.35 +
      world.wind.gust * 0.5,
  );
  const stormExposure = 0.22 + Math.min(1, player.x / 700) * 0.78;
  world.wind.intensity =
    world.currentLevel === 4
      ? Math.min(1, 0.72 + regionalIntensity * 0.24 + world.wind.gust * 0.12)
      : world.currentLevel === 5
        ? regionalIntensity * 0.28
      : world.currentLevel === 2
        ? Math.min(1, regionalIntensity * 1.35)
        : regionalIntensity * stormExposure;
  if (
    world.currentLevel === 5 &&
    world.heartSurge.state === "surge"
  ) {
    world.wind.intensity = Math.max(world.wind.intensity, 0.68);
  }
  updateWindAudio(time);

  for (const token of world.energyTokens) {
    if (token.collected) continue;
    token.x += world.wind.direction * world.wind.intensity * token.speed * dt;
    token.y = token.baseY + Math.sin(time * 0.0015 + token.phase) * 9;
    if (token.x < 0) token.x += world.width;
    if (token.x > world.width) token.x -= world.width;
  }
}

function resetTutorial() {
  tutorial.active = true;
  tutorial.step = "move";
  tutorial.moveDistance = 0;
  tutorial.aimOrigin = null;
  tutorial.tokenBaseline = 0;
  tutorial.completionUntil = 0;
}

function advanceTutorial(expectedStep, nextStep) {
  if (!tutorial.active || tutorial.step !== expectedStep) return;
  tutorial.step = nextStep;
  if (nextStep === "aim") {
    tutorial.aimOrigin = { x: state.mouse.x, y: state.mouse.y };
  }
  if (nextStep === "collect") {
    tutorial.tokenBaseline = collectibles.count;
    if (collectibles.count >= collectibles.total) {
      tutorial.step = "complete";
    }
  }
  if (tutorial.step === "complete") {
    tutorial.completionUntil = performance.now() + 4500;
    showMessage("STARTER ROUTE COMPLETE");
  }
}

function updateEnergyTokens(dt) {
  const playerX = player.x + player.w * 0.5;
  const playerY = player.y + player.h * 0.5;
  const aim = getBolometerAim();

  for (const token of world.energyTokens) {
    if (token.collected) continue;

    const dx = token.x - playerX;
    const dy = token.y - playerY;
    const distance = Math.hypot(dx, dy);

    if (token.hidden && !token.discovered) {
      const tokenAngle = Math.atan2(token.y - aim.originY, token.x - aim.originX);
      let angleDifference = Math.abs(tokenAngle - aim.angle);
      angleDifference = Math.atan2(Math.sin(angleDifference), Math.cos(angleDifference));
      const revealedBySensor =
        bolometer.pulse > 0 &&
        distance <= 300 &&
        Math.abs(angleDifference) <= 0.42;

      if (distance <= 82 || revealedBySensor) {
        token.discovered = true;
        playTone(330, 0.42, 0.035, "sine");
        showMessage("HIDDEN ENERGY CACHE DETECTED");
        saveGame();
      }
    }

    if (token.discovered && distance <= 25) {
      collectEnergyToken(token);
    }
  }
}

function collectEnergyToken(token) {
  token.collected = true;
  collectibles.count += 1;
  if (token.hidden) collectibles.hiddenCount += 1;

  const capacityReward = token.hidden ? 15 : 4;
  bolometer.maxEnergy += capacityReward;
  bolometer.energy = Math.min(
    bolometer.maxEnergy,
    bolometer.energy + token.energy,
  );

  const milestone = collectibles.count % 4 === 0;
  if (milestone) {
    bolometer.energy = Math.min(bolometer.maxEnergy, bolometer.energy + 20);
  }

  startAmbience();
  playTone(440, 0.12, 0.06, "sine");
  playTone(token.hidden ? 660 : 550, 0.32, 0.05, "triangle", 0.1);
  showMessage(
    milestone
      ? `TOKEN CACHE BONUS // ${collectibles.count}/${collectibles.total}`
      : token.hidden
        ? `HIDDEN CACHE // CAPACITY +${capacityReward} // ${collectibles.count}/${collectibles.total}`
        : `ENERGY +${token.energy} // CAPACITY +${capacityReward}`,
  );
  if (
    tutorial.step === "collect" &&
    collectibles.count > tutorial.tokenBaseline
  ) {
    advanceTutorial("collect", "complete");
  }
  saveGame();
}

function resetCollectibles() {
  collectibles.count = 0;
  collectibles.hiddenCount = 0;
  bolometer.maxEnergy = 100;
  bolometer.energy = bolometer.maxEnergy;
  world.energyTokens.forEach((token, index) => {
    token.collected = false;
    token.discovered = !token.hidden;
    token.x = initialTokenPositions[index];
  });
}

function updatePlayer(dt, time) {
  if (state.cinematic.active) return;
  updateWind(dt, time);
  updateMovingPlatforms(time);
  const left = keys.has("KeyA") || keys.has("ArrowLeft");
  const right = keys.has("KeyD") || keys.has("ArrowRight");
  const running = keys.has("ShiftLeft") || keys.has("ShiftRight");
  const direction = (right ? 1 : 0) - (left ? 1 : 0);
  const maxSpeed = (running ? 300 : 175) + world.wind.intensity * 40;
  const acceleration = player.grounded ? 1700 : 1000;
  const deceleration =
    (player.grounded ? 2100 : 420) *
    (1 - world.wind.intensity * (player.grounded ? 0.7 : 0.55));

  if (direction !== 0) {
    player.vx += direction * acceleration * dt;
    player.vx = Math.max(-maxSpeed, Math.min(maxSpeed, player.vx));
    player.facing = direction;
  } else {
    if (Math.abs(player.vx) <= deceleration * dt) player.vx = 0;
    else player.vx -= Math.sign(player.vx) * deceleration * dt;
  }
  player.vx +=
    world.wind.direction *
    world.wind.intensity *
    (player.grounded ? 1500 : 900) *
    dt;
  player.vx = Math.max(-maxSpeed, Math.min(maxSpeed, player.vx));

  player.vy += 1500 * dt;
  player.vy = Math.min(player.vy, 900);

  const previousX = player.x;
  player.x += player.vx * dt;
  resolveHorizontalCollisions();
  const worldLimit = getWorldLimit();
  player.x = Math.max(0, Math.min(worldLimit - player.w, player.x));
  const previousLevel = world.currentLevel;
  world.currentLevel =
    world.level5Unlocked && player.x >= world.level5Start
      ? 5
      : world.level4Unlocked && player.x >= world.level4Start
      ? 4
      : world.level3Unlocked && player.x >= world.level3Start
        ? 3
        : world.level2Unlocked && player.x >= world.level2Start
          ? 2
          : 1;
  if (world.currentLevel !== previousLevel && world.currentLevel === 5) {
    tutorial.active = false;
    updateAmbienceForLevel(5);
    world.shadowThreat.state = "hidden";
    world.shadowThreat.nextAt = time + 8800;
    world.shadowThreat.stateUntil = 0;
    world.shadowThreat.strikeCooldownUntil = 0;
    world.heartSurge.state = "idle";
    world.heartSurge.nextAt = time + 6200;
    showMessage("LEVEL 5 // THE WHALE'S HEART");
    if (!puzzles.heart.introSeen) {
      puzzles.heart.introSeen = true;
      beginCinematic("arrival", [
        "THE STORM FALLS AWAY. BENEATH THE DOCKS, A MACHINE BREATHES.",
        "THE OLD LOGS CALLED THIS PLACE A MOORING. THE WALLS ARE TOO WIDE FOR A SHIP.",
        "A SINGLE WARM PULSE ANSWERS FROM THE HEART OF THE CHAMBER. FIND ITS PATTERN.",
      ]);
      playTone(48, 2.4, 0.06, "sine");
    }
  } else if (world.currentLevel !== previousLevel && world.currentLevel === 4) {
    tutorial.active = false;
    updateAmbienceForLevel(4);
    world.unknownPresence.nextAt = time + 3200;
    world.unknownPresence.visibleUntil = 0;
    world.unknownPresence.afterimageUntil = 0;
    world.unknownPresence.glances = 0;
    showMessage("LEVEL 4 // STORM CHAMBER");
    if (!world.levelIntroSeen[4]) {
      world.levelIntroSeen[4] = true;
      beginCinematic("chapter", [
        "LEVEL 4 // STORM CHAMBER. LIGHTNING CRAWLS THROUGH THE OLD TETHER NETWORK. SOMETHING MOVES WHEN THE LIGHTS FAIL.",
      ]);
    }
  } else if (world.currentLevel !== previousLevel && world.currentLevel === 3) {
    tutorial.active = false;
    updateAmbienceForLevel(3);
    showMessage("LEVEL 3 // THE FORGOTTEN DOCK");
    if (!world.levelIntroSeen[3]) {
      world.levelIntroSeen[3] = true;
      beginCinematic("chapter", [
        "LEVEL 3 // THE FORGOTTEN DOCK. THE THIRD BELL RINGS FROM SOMEWHERE BELOW THE DECK.",
      ]);
    }
  } else if (world.currentLevel !== previousLevel && world.currentLevel === 2) {
    tutorial.active = false;
    updateAmbienceForLevel(2);
    showMessage("LEVEL 2 // MULTI-NODE DOCK");
    if (!world.levelIntroSeen[2]) {
      world.levelIntroSeen[2] = true;
      beginCinematic("chapter", [
        "LEVEL 2 // MULTI-NODE DOCK. THE STORM SIGNAL IS NOT WEATHER; IT IS A LOCK.",
      ]);
    }
  }
  if (world.currentLevel > previousLevel) {
    setCheckpoint(world.currentLevel);
  }
  updateUnknownPresence(time);
  updateHeartSurge(dt, time);
  if (
    world.currentLevel === 4 &&
    puzzles.storm.exitOpen &&
    player.x >= world.stormGoalX &&
    !puzzles.storm.complete
  ) {
    puzzles.storm.complete = true;
    world.level5Unlocked = true;
    markLevelComplete(4);
    showMessage("STORM EYE // SIGNAL SILENCED");
    playTone(390, 1.2, 0.06, "sine");
    saveGame();
  }
  if (tutorial.active && tutorial.step === "move" && direction !== 0) {
    tutorial.moveDistance += Math.abs(player.x - previousX);
    if (tutorial.moveDistance >= 60) {
      advanceTutorial("move", "jump");
    }
  }

  player.y += player.vy * dt;
  player.grounded = false;
  player.ridingPlatform = null;
  resolveVerticalCollisions();
  checkStormHazards(time);
  if (state.screen !== "game") return;
  updateShadowThreat(dt, time);
  if (state.screen !== "game") return;
  if (player.y > HEIGHT + 180) resetPlayer();

  if (player.grounded && Math.abs(player.vx) > 12) {
    player.step += dt * (running ? 13 : 8);
    if (time >= state.nextFootstepAt) {
      playFootstep(running);
      state.nextFootstepAt = time + (running ? 265 : 390);
    }
  } else {
    player.step *= 0.96;
  }

  const cameraWorldLimit =
    world.currentLevel === 5 && !puzzles.heart.chamberOpen
      ? Math.max(getWorldLimit(), world.heartDoorX + WIDTH * 0.62)
      : world.currentLevel === 4 && !puzzles.storm.exitOpen
      ? Math.max(getWorldLimit(), world.stormExitX + WIDTH * 0.62)
      : world.currentLevel === 3 && !puzzles.forgotten.passageOpen
        ? Math.max(getWorldLimit(), world.forgottenPassageX + WIDTH * 0.62)
        : getWorldLimit();
  const targetCamera = player.x - WIDTH * 0.38;
  world.cameraX +=
    (Math.max(0, Math.min(cameraWorldLimit - WIDTH, targetCamera)) -
      world.cameraX) *
    Math.min(1, 6 * dt);

  if (!player.sensorReady) {
    player.sensor = Math.max(0, player.sensor - 55 * dt);
    if (player.sensor === 0) player.sensorReady = true;
  }
  updateBolometer(dt);
  updateEnergyTokens(dt);
}

function getWorldLimit() {
  let limit = !world.level2Unlocked
    ? world.level2Start
    : !world.level3Unlocked
      ? world.level3Start
      : !world.level4Unlocked
        ? world.level4Start
        : !world.level5Unlocked
          ? world.level5Start
          : world.width;
  if (world.currentLevel === 3 && !puzzles.forgotten.passageOpen) {
    limit = Math.min(limit, world.forgottenPassageX);
  } else if (world.currentLevel === 4 && !puzzles.storm.exitOpen) {
    limit = Math.min(limit, world.stormExitX);
  } else if (world.currentLevel === 5 && !puzzles.heart.chamberOpen) {
    limit = Math.min(limit, world.heartDoorX);
  }
  return limit;
}

function updateMovingPlatforms(time) {
  for (const platform of world.movingPlatforms) {
    const previousX = platform.x;
    const previousY = platform.y;
    const offset = Math.sin(time * platform.speed + platform.phase) * platform.range;
    const windSway =
      platform.level === 4 ||
      (platform.level === 5 && world.heartSurge.state === "surge")
        ? world.wind.direction *
          world.wind.intensity *
          (platform.windSway || 0) *
          Math.sin(time * 0.003 + platform.phase)
        : 0;
    platform.x =
      platform.baseX +
      (platform.axis === "x" ? offset + windSway : 0);
    platform.y = platform.baseY + (platform.axis === "y" ? offset : 0);
    platform.dx = platform.x - previousX;
    platform.dy = platform.y - previousY;
    if (player.ridingPlatform === platform) {
      player.x += platform.dx;
      player.y += platform.dy;
    }
  }
}

function updateUnknownPresence(time) {
  const presence = world.unknownPresence;
  if (world.currentLevel !== 4) return;
  if (presence.nextAt === 0) {
    presence.nextAt = time + 3200;
    return;
  }
  if (time < presence.nextAt) return;

  const side = Math.random() < 0.5 ? -1 : 1;
  presence.x = player.x + side * (280 + Math.random() * 240);
  presence.y = 258 + Math.random() * 78;
  presence.visibleUntil = time + 750 + Math.random() * 550;
  presence.afterimageUntil = presence.visibleUntil + 1450;
  presence.glances += 1;
  presence.nextAt = time + 5400 + Math.random() * 4800;
  state.lastScareZone = "storm-chamber";
  playTone(52 + Math.random() * 16, 1.8, 0.035, "triangle");
  playTone(88, 0.55, 0.018, "sine", 0.28);
  if (presence.glances === 1 || presence.glances % 3 === 0) {
    showMessage("UNTRACKED MASS // RANGE UNSTABLE");
  }
}

function updateHeartSurge(dt, time) {
  const surge = world.heartSurge;
  if (
    world.currentLevel !== 5 ||
    puzzles.heart.complete ||
    state.cinematic.active
  ) {
    return;
  }

  if (surge.state === "idle") {
    if (time < surge.nextAt) return;
    surge.state = "warning";
    surge.stateUntil = time + 1900;
    showMessage("ANCIENT MACHINE // PRESSURE RISING", 2100);
    playTone(58, 1.6, 0.045, "triangle");
    playTone(92, 0.6, 0.025, "sine", 0.2);
  } else if (surge.state === "warning" && time >= surge.stateUntil) {
    surge.state = "surge";
    surge.stateUntil = time + 1100;
    player.vx += world.wind.direction * 115;
    state.shake = Math.max(state.shake, 3);
    showMessage("PRESSURE RELEASE // HOLD YOUR FOOTING", 1500);
    playTone(42, 0.9, 0.055, "sine");
  } else if (surge.state === "surge" && time >= surge.stateUntil) {
    surge.state = "idle";
    surge.nextAt = time + 11000 + Math.random() * 7000;
  }
}

function updateShadowThreat(dt, time) {
  const threat = world.shadowThreat;
  if (world.currentLevel !== 5) {
    threat.state = "hidden";
    threat.nextAt = 0;
    return;
  }
  if (puzzles.heart.complete) {
    threat.state = "hidden";
    return;
  }
  if (state.cinematic.active) return;

  if (threat.state === "hidden") {
    if (time < threat.nextAt) return;
    const side =
      player.x < world.level5Start + 700
        ? 1
        : player.x > world.width - 700
          ? -1
          : Math.random() < 0.5
            ? -1
            : 1;
    threat.x = Math.max(
      world.level5Start + 220,
      Math.min(world.width - 180, player.x + side * 560),
    );
    threat.y = player.y + player.h * 0.48;
    threat.state = "stalking";
    threat.stateUntil = time + 12000;
    showMessage("A SHADOW MOVES AGAINST THE LIGHT", 1900);
    playTone(54, 1.5, 0.035, "triangle");
    return;
  }

  const playerX = player.x + player.w * 0.5;
  const playerY = player.y + player.h * 0.48;
  let dx = playerX - threat.x;
  let dy = playerY - threat.y;
  let distance = Math.hypot(dx, dy);

  if (threat.state === "stalking") {
    const trailingX = Math.max(
      world.level5Start + 140,
      Math.min(world.width - 120, playerX - player.facing * 330),
    );
    threat.x += Math.max(-75 * dt, Math.min(75 * dt, trailingX - threat.x));
    threat.y += Math.max(-60 * dt, Math.min(60 * dt, playerY - threat.y));
    dx = playerX - threat.x;
    dy = playerY - threat.y;
    distance = Math.hypot(dx, dy);
    if (time >= threat.stateUntil) {
      threat.state = "retreating";
      threat.stateUntil = time + 1300;
      return;
    }

    const playerIsLoud =
      Math.abs(player.vx) > 175 ||
      Math.abs(player.vy) > 130 ||
      bolometer.pulse > 0.35;
    if (distance < 520 && (playerIsLoud || distance < 260)) {
      threat.state = "warning";
      threat.stateUntil = time + 1450;
      showMessage("SHADOW LOCK // MOVE NOW", 1700);
      playTone(76, 0.8, 0.045, "sawtooth");
    }
    return;
  }

  if (threat.state === "warning") {
    threat.y += Math.max(-42 * dt, Math.min(42 * dt, playerY - threat.y));
    dx = playerX - threat.x;
    dy = playerY - threat.y;
    distance = Math.hypot(dx, dy);
    if (distance > 740) {
      threat.state = "retreating";
      threat.stateUntil = time + 1300;
    } else if (time >= threat.stateUntil) {
      threat.state = "pursuing";
      threat.stateUntil = time + 2400;
      playTone(104, 0.45, 0.045, "square");
    }
    return;
  }

  if (threat.state === "pursuing") {
    const direction = Math.sign(dx) || player.facing;
    threat.x += direction * 235 * dt;
    threat.y += Math.max(-110 * dt, Math.min(110 * dt, playerY - threat.y));
    dx = playerX - threat.x;
    dy = playerY - threat.y;
    distance = Math.hypot(dx, dy);
    if (distance < 31 && time >= threat.strikeCooldownUntil) {
      threat.strikeCooldownUntil = time + 1400;
      threat.state = "retreating";
      threat.stateUntil = time + 1500;
      player.vx = (Math.sign(dx) || player.facing) * 195;
      player.vy = -245;
      player.grounded = false;
      player.ridingPlatform = null;
      bolometer.energy = Math.max(0, bolometer.energy - 14);
      state.shake = Math.max(state.shake, 5);
      if (damagePlayer(20, "SHADOW STRIKE // DEVICE ENERGY -14")) return;
      playTone(68, 0.5, 0.055, "sawtooth");
    } else if (distance > 780 || time >= threat.stateUntil) {
      threat.state = "retreating";
      threat.stateUntil = time + 1300;
    }
    return;
  }

  if (threat.state === "retreating") {
    threat.x += (threat.x < playerX ? -1 : 1) * 105 * dt;
    if (time >= threat.stateUntil) {
      threat.state = "hidden";
      threat.nextAt = time + 12000 + Math.random() * 7000;
    }
  }
}

function damagePlayer(amount, message) {
  player.health = Math.max(0, player.health - amount);
  if (player.health === 0) {
    state.screen = "failure";
    state.fade = 1;
    state.endScreenSelection = 0;
    showMessage("SUIT INTEGRITY LOST");
    return true;
  }
  showMessage(message);
  saveGame();
  return false;
}

function stormHazardState(hazard, time) {
  const phase = (time + hazard.phase) % hazard.period;
  if (phase < hazard.warning) return "warning";
  if (phase < hazard.warning + hazard.active) return "active";
  return "idle";
}

function checkStormHazards(time) {
  if (world.currentLevel !== 4) return;
  for (const hazard of world.stormHazards) {
    if (
      time < hazard.cooldownUntil ||
      stormHazardState(hazard, time) !== "active" ||
      !overlap(player, hazard)
    ) {
      continue;
    }

    hazard.cooldownUntil = time + 1800;
    player.vx = -world.wind.direction * 270;
    player.vy = -290;
    player.grounded = false;
    player.ridingPlatform = null;
    bolometer.energy = Math.max(0, bolometer.energy - 24);
    state.shake = Math.max(state.shake, 7);
    if (damagePlayer(18, "ARC SURGE // DEVICE ENERGY LOST")) break;
    playTone(96, 0.42, 0.045, "square");
    break;
  }
}

function resolveHorizontalCollisions() {
  for (const platform of world.platforms.concat(world.movingPlatforms)) {
    if (!overlap(player, platform)) continue;
    if (player.vx > 0) player.x = platform.x - player.w;
    if (player.vx < 0) player.x = platform.x + platform.w;
  }
}

function resolveVerticalCollisions() {
  for (const platform of world.platforms.concat(world.movingPlatforms)) {
    if (!overlap(player, platform)) continue;
    if (player.vy >= 0 && player.y + player.h - player.vy * 0.016 <= platform.y + 8) {
      player.y = platform.y - player.h;
      player.vy = 0;
      player.grounded = true;
      player.ridingPlatform = platform;
    } else if (player.vy < 0) {
      player.y = platform.y + platform.h;
      player.vy = 0;
    }
  }
}

function overlap(a, b) {
  return a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y;
}

function resetPlayer(message = "RETURNED TO CHECKPOINT") {
  const checkpointLevel = world.checkpoint.level || world.currentLevel;
  world.currentLevel = checkpointLevel;
  state.nextFootstepAt = 0;
  player.x = world.checkpoint.x;
  player.y = world.checkpoint.y;
  player.vx = 0;
  player.vy = 0;
  player.ridingPlatform = null;
  player.health = player.maxHealth;
  bolometer.energy = bolometer.maxEnergy;
  bolometer.heat = 0;
  bolometer.pulse = 0;
  bolometer.lockedTarget = null;
  bolometer.tetherState = "disconnected";
  bolometer.tetherAnchor = null;
  bolometer.tetherProgress = 0;
  bolometer.tension = 0;
  bolometer.mechanismActive = false;
  bolometer.cableLength = 0;
  bolometer.scanConfidence = 0;
  bolometer.sensorReading = "AWAITING SCAN";
  bolometer.sensorStatus = "STANDBY";
  if (checkpointLevel === 1) {
    bolometer.targets.forEach((target) => {
      target.discovered = false;
    });
    puzzles.sequence.entered = [];
    puzzles.sequence.solved = false;
    puzzles.winchNodes = [];
    puzzles.powerRestored = false;
    puzzles.firstDoorOpen = false;
    puzzles.hiddenChamberOpen = false;
    world.level2Unlocked = false;
    world.level3Unlocked = false;
    puzzles.advanced.entered = [];
    puzzles.advanced.solved = false;
    puzzles.advanced.nodes = [];
    puzzles.advanced.powerRestored = false;
    puzzles.advanced.bulkheadOpen = false;
    puzzles.advanced.chamberOpen = false;
    puzzles.forgotten.entered = [];
    puzzles.forgotten.solved = false;
    puzzles.forgotten.nodes = [];
    puzzles.forgotten.powerRestored = false;
    puzzles.forgotten.passageOpen = false;
    puzzles.forgotten.chamberOpen = false;
    world.level4Unlocked = false;
    world.level5Unlocked = false;
    world.levelIntroSeen = { 2: false, 3: false, 4: false };
    puzzles.storm.entered = [];
    puzzles.storm.solved = false;
    puzzles.storm.tethers = [];
    puzzles.storm.shieldStable = false;
    puzzles.storm.chamberOpen = false;
    puzzles.storm.exitOpen = false;
    puzzles.storm.complete = false;
    puzzles.heart.entered = [];
    puzzles.heart.solved = false;
    puzzles.heart.nodes = [];
    puzzles.heart.machineryRestored = false;
    puzzles.heart.chamberOpen = false;
    puzzles.heart.introSeen = false;
    puzzles.heart.endingStarted = false;
    puzzles.heart.complete = false;
    state.cinematic = { active: false, kind: "", pages: [], index: 0 };
    world.unknownPresence.nextAt = 0;
    world.unknownPresence.visibleUntil = 0;
    world.unknownPresence.afterimageUntil = 0;
    world.unknownPresence.glances = 0;
    world.shadowThreat.state = "hidden";
    world.shadowThreat.x = 0;
    world.shadowThreat.y = 0;
    world.shadowThreat.nextAt = 0;
    world.shadowThreat.stateUntil = 0;
    world.shadowThreat.strikeCooldownUntil = 0;
    world.heartSurge.state = "idle";
    world.heartSurge.nextAt = 0;
    world.heartSurge.stateUntil = 0;
    world.stormHazards.forEach((hazard) => {
      hazard.cooldownUntil = 0;
    });
  } else if (checkpointLevel === 4) {
    world.unknownPresence.visibleUntil = 0;
    world.unknownPresence.afterimageUntil = 0;
    world.unknownPresence.nextAt = performance.now() + 3200;
  } else if (checkpointLevel === 5) {
    state.cinematic = { active: false, kind: "", pages: [], index: 0 };
    world.shadowThreat.state = "hidden";
    world.shadowThreat.nextAt = performance.now() + 6000;
    world.shadowThreat.stateUntil = 0;
    world.heartSurge.state = "idle";
    world.heartSurge.nextAt = performance.now() + 6500;
    world.heartSurge.stateUntil = 0;
  }
  world.cameraX = Math.max(0, player.x - WIDTH * 0.38);
  showMessage(message);
  saveGame();
}

function jump() {
  if (player.grounded) {
    player.vy = -610;
    player.grounded = false;
    player.ridingPlatform = null;
    advanceTutorial("jump", "aim");
  }
}

function activateSensor() {
  if (bolometer.energy < 18) {
    showMessage("INSUFFICIENT DEVICE ENERGY");
    return;
  }
  startAmbience();
  playNoiseBurst(0.22, 0.05, 1450);
  bolometer.energy -= 18;
  bolometer.pulse = 1;
  player.sensorReady = bolometer.energy >= 18;
  advanceTutorial("activate", "detect");
  state.shake = 5;
  bolometer.lockedTarget = detectHeatSource();
  if (bolometer.lockedTarget) {
    const source = bolometer.lockedTarget;
    source.discovered = true;
    const origin = getBolometerAim();
    const distance = Math.hypot(source.x - origin.originX, source.y - origin.originY);
    const rangeFactor = Math.max(0, 1 - distance / source.radius);
    bolometer.heat = Math.round(source.intensity * (0.55 + rangeFactor * 0.45));
    bolometer.scanConfidence = Math.round(
      Math.max(0, Math.min(100, (1 - distance / source.radius) * 100)),
    );
    bolometer.sensorReading = `${source.name} // ${bolometer.heat}%`;
    bolometer.sensorStatus = "SOURCE CONFIRMED";
    if (source.id === "weak") {
      advanceTutorial("detect", "tether");
    }
    showMessage(`HEAT SOURCE IDENTIFIED // ${source.strength}`);
    recordHeatSequence(source);
    playTone(source.intensity > 80 ? 260 : source.intensity > 55 ? 185 : 150, 0.7, 0.07, "sine");
  } else {
    const unknownSignal = Math.max(
      calculateUnknownPresenceSignal(),
      calculateShadowSignal(),
    );
    bolometer.heat = Math.max(calculateAmbientHeat(), unknownSignal);
    bolometer.scanConfidence = Math.round(bolometer.heat * 0.35);
    if (unknownSignal >= 18) {
      bolometer.sensorReading = `UNCLASSIFIED MASS // ${unknownSignal}%`;
      bolometer.sensorStatus = "UNKNOWN RETURN";
      showMessage("UNTRACKED RETURN // NO SIGNATURE");
    } else {
      bolometer.sensorReading = `NO SIGNAL // ${bolometer.heat}%`;
      bolometer.sensorStatus = "SCAN CLEAR";
      showMessage("NO CONFIRMED HEAT SOURCE");
    }
  }
  playTone(220, 0.15, 0.06, "sine");
  playTone(110, 0.65, 0.045, "triangle", 0.12);
  saveGame();
}

function resetDevice() {
  startAmbience();
  bolometer.energy = bolometer.maxEnergy;
  bolometer.heat = 0;
  bolometer.pulse = 0;
  bolometer.lockedTarget = null;
  bolometer.tetherState = "disconnected";
  bolometer.tetherAnchor = null;
  bolometer.tetherProgress = 0;
  bolometer.tension = 0;
  bolometer.mechanismActive = false;
  bolometer.scanConfidence = 0;
  bolometer.sensorReading = "AWAITING SCAN";
  bolometer.sensorStatus = "STANDBY";
  bolometer.cableLength = 0;
  player.sensor = 100;
  player.sensorReady = true;
  showMessage("DEVICE RESET");
  playWinchSound("reset");
}

function shootTether() {
  if (bolometer.tetherState === "connected") {
    disconnectTether();
    return;
  }

  const aim = getBolometerAim();
  let closest = null;
  let closestDistance = Infinity;

  for (const anchor of world.anchors) {
    const dx = anchor.x - aim.originX;
    const dy = anchor.y - aim.originY;
    const distance = Math.hypot(dx, dy);
    const targetAngle = Math.atan2(dy, dx);
    let angleDifference = Math.abs(targetAngle - aim.angle);
    angleDifference = Math.atan2(
      Math.sin(angleDifference),
      Math.cos(angleDifference),
    );
    if (distance <= 500 && Math.abs(angleDifference) <= 0.28 && distance < closestDistance) {
      closest = anchor;
      closestDistance = distance;
    }
  }

  if (!closest) {
    bolometer.tetherState = "searching";
    bolometer.tetherAnchor = null;
    bolometer.tetherProgress = 0;
    showMessage("NO ANCHOR IN LINE");
    return;
  }

  bolometer.tetherAnchor = closest;
  bolometer.tetherState = "connecting";
  bolometer.tetherProgress = 0;
  showMessage("TETHER EXTENDING");
  playWinchSound("deploy");
}

function disconnectTether() {
  bolometer.tetherState = "disconnected";
  bolometer.tetherAnchor = null;
  bolometer.tetherProgress = 0;
  bolometer.tension = 0;
  bolometer.mechanismActive = false;
  bolometer.cableLength = 0;
  showMessage("TETHER DISCONNECTED");
  playWinchSound("release");
}

function startAmbience() {
  if (state.ambienceStarted) {
    if (state.audioContext.state === "suspended") {
      state.audioContext.resume().catch(() => {});
    }
    updateAmbienceForLevel(world.currentLevel);
    return;
  }
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  const audio = new AudioContext();
  if (audio.state === "suspended") audio.resume().catch(() => {});
  const master = audio.createGain();
  master.gain.value = state.settings.volume / 100 * 0.055;
  master.connect(audio.destination);
  const musicBus = audio.createGain();
  musicBus.gain.value = state.settings.musicVolume / 100;
  musicBus.connect(master);
  const sfxBus = audio.createGain();
  sfxBus.gain.value = state.settings.sfxVolume / 100;
  sfxBus.connect(master);

  const low = audio.createOscillator();
  const lowGain = audio.createGain();
  low.type = "sine";
  low.frequency.value = 43;
  lowGain.gain.value = 0.42;
  low.connect(lowGain);
  lowGain.connect(musicBus);
  low.start();

  const rotor = audio.createOscillator();
  const rotorGain = audio.createGain();
  const rotorFilter = audio.createBiquadFilter();
  rotor.type = "sawtooth";
  rotor.frequency.value = 57;
  rotorFilter.type = "lowpass";
  rotorFilter.frequency.value = 150;
  rotorGain.gain.value = 0.08;
  rotor.connect(rotorFilter);
  rotorFilter.connect(rotorGain);
  rotorGain.connect(musicBus);
  rotor.start();

  const noiseBuffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
  const noiseSamples = noiseBuffer.getChannelData(0);
  for (let index = 0; index < noiseSamples.length; index++) {
    noiseSamples[index] = Math.random() * 2 - 1;
  }

  const windSource = audio.createBufferSource();
  const windFilter = audio.createBiquadFilter();
  const windGain = audio.createGain();
  windSource.buffer = noiseBuffer;
  windSource.loop = true;
  windFilter.type = "lowpass";
  windFilter.frequency.value = 280;
  windGain.gain.value = 0.0001;
  windSource.connect(windFilter);
  windFilter.connect(windGain);
  windGain.connect(musicBus);
  windSource.start();

  const levelDrone = audio.createOscillator();
  const levelDroneGain = audio.createGain();
  levelDrone.type = "sine";
  levelDrone.frequency.value = 72;
  levelDroneGain.gain.value = 0.0001;
  levelDrone.connect(levelDroneGain);
  levelDroneGain.connect(musicBus);
  levelDrone.start();

  state.audioContext = audio;
  state.masterGain = master;
  state.ambienceGain = musicBus;
  state.sfxGain = sfxBus;
  state.noiseBuffer = noiseBuffer;
  state.ambienceNodes = {
    rotorGain,
    windGain,
    windFilter,
    levelDrone,
    levelDroneGain,
  };
  state.ambienceStarted = true;
  state.nextDistantSound = performance.now() + 8000;
  updateAmbienceForLevel(world.currentLevel);
  updateWindAudio(performance.now(), true);
}

function playTone(
  frequency,
  duration,
  volume = 0.08,
  type = "sine",
  delay = 0,
  bus = "sfx",
) {
  const destination = bus === "music" ? state.ambienceGain : state.sfxGain;
  if (!state.audioContext || !destination) return;
  const audio = state.audioContext;
  const start = audio.currentTime + delay;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  const filter = audio.createBiquadFilter();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.frequency.exponentialRampToValueAtTime(
    Math.max(20, frequency * 0.72),
    start + duration,
  );
  filter.type = "lowpass";
  filter.frequency.value = 520;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

function playNoiseBurst(
  duration,
  volume,
  frequency,
  filterType = "bandpass",
  bus = "sfx",
) {
  const destination = bus === "music" ? state.ambienceGain : state.sfxGain;
  if (!state.audioContext || !state.noiseBuffer || !destination) return;
  const audio = state.audioContext;
  const start = audio.currentTime;
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  source.buffer = state.noiseBuffer;
  filter.type = filterType;
  filter.frequency.value = frequency;
  filter.Q.value = 0.75;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  source.start(start, Math.random() * Math.max(0, state.noiseBuffer.duration - duration));
  source.stop(start + duration + 0.02);
}

function updateAmbienceForLevel(level) {
  const nodes = state.ambienceNodes;
  if (!nodes || state.ambienceLevel === level) return;
  const profiles = {
    0: { drone: 82, droneGain: 0.045, rotor: 0.025, wind: 0.012, cutoff: 260 },
    1: { drone: 74, droneGain: 0.07, rotor: 0.065, wind: 0.025, cutoff: 360 },
    2: { drone: 64, droneGain: 0.075, rotor: 0.06, wind: 0.075, cutoff: 560 },
    3: { drone: 49, droneGain: 0.055, rotor: 0.022, wind: 0.055, cutoff: 270 },
    4: { drone: 39, droneGain: 0.085, rotor: 0.08, wind: 0.18, cutoff: 920 },
    5: { drone: 31, droneGain: 0.11, rotor: 0.12, wind: 0.065, cutoff: 390 },
  };
  const profile = profiles[level] || profiles[0];
  const now = state.audioContext.currentTime;
  nodes.levelDrone.frequency.setTargetAtTime(profile.drone, now, 1.2);
  nodes.levelDroneGain.gain.setTargetAtTime(profile.droneGain, now, 1.4);
  nodes.rotorGain.gain.setTargetAtTime(profile.rotor, now, 1.5);
  state.ambienceWindBase = profile.wind;
  state.ambienceWindCutoff = profile.cutoff;
  state.ambienceLevel = level;
  updateWindAudio(performance.now(), true);
}

function updateWindAudio(time, force = false) {
  const nodes = state.ambienceNodes;
  if (!nodes || (!force && time < state.nextWindAudioUpdate)) return;
  state.nextWindAudioUpdate = time + 180;
  const now = state.audioContext.currentTime;
  nodes.windGain.gain.setTargetAtTime(
    state.ambienceWindBase + world.wind.intensity * 0.14,
    now,
    0.28,
  );
  nodes.windFilter.frequency.setTargetAtTime(
    state.ambienceWindCutoff + world.wind.intensity * 760,
    now,
    0.36,
  );
}

function playFootstep(running) {
  const variation = Math.sin(player.step) * 5;
  playTone(running ? 58 + variation : 52 + variation, 0.085, running ? 0.055 : 0.035, "triangle");
  playNoiseBurst(0.07, running ? 0.027 : 0.018, running ? 340 : 250, "lowpass");
}

function playWinchSound(action) {
  if (action === "deploy") {
    playNoiseBurst(0.32, 0.05, 510, "lowpass");
    playTone(136, 0.38, 0.045, "triangle");
  } else if (action === "lock") {
    playNoiseBurst(0.16, 0.05, 820);
    playTone(78, 0.32, 0.045, "square");
    playTone(164, 0.22, 0.028, "triangle", 0.08);
  } else if (action === "release") {
    playNoiseBurst(0.22, 0.035, 380, "lowpass");
    playTone(92, 0.24, 0.03, "sawtooth");
  } else {
    playNoiseBurst(0.2, 0.035, 620);
    playTone(action === "engage" ? 196 : 112, 0.42, 0.035, "square");
  }
}

function playDoorMechanismSound() {
  playNoiseBurst(0.58, 0.045, 240, "lowpass");
  playTone(54, 0.8, 0.06, "sawtooth");
  playTone(108, 0.62, 0.04, "triangle", 0.18);
  playTone(182, 0.42, 0.028, "square", 0.42);
}

function announceDoorMechanism(message) {
  playDoorMechanismSound();
  return message;
}

function playDistantSound(time) {
  if (!state.ambienceStarted || time < state.nextDistantSound) return;
  const roll = Math.random();
  if (world.currentLevel === 4) {
    playNoiseBurst(1.8, 0.035, 380, "lowpass", "music");
    playTone(48 + Math.random() * 12, 2.5, 0.035, "triangle", 0.12, "music");
  } else if (world.currentLevel === 5) {
    playTone(31, 3.2, 0.045, "sine", 0, "music");
    playTone(62, 1.1, 0.026, "triangle", 0.48, "music");
    playNoiseBurst(0.9, 0.025, 220, "lowpass", "music");
  } else if (world.currentLevel === 3) {
    playTone(63, 1.6, 0.025, "sawtooth", 0, "music");
    playNoiseBurst(0.4, 0.018, 880, "bandpass", "music");
  } else if (roll < 0.45) {
    playTone(74, 2.8, 0.045, "triangle", 0, "music");
  } else if (roll < 0.75) {
    playTone(118, 1.1, 0.025, "sawtooth", 0, "music");
    playTone(92, 1.7, 0.018, "sine", 0.18, "music");
  } else {
    playTone(42, 3.5, 0.04, "sine", 0, "music");
  }
  state.nextDistantSound = time + 9000 + Math.random() * 14000;
}

function setAmbienceVolume() {
  if (!state.audioContext) return;
  const now = state.audioContext.currentTime;
  if (state.masterGain) {
    state.masterGain.gain.setTargetAtTime(
      state.settings.volume / 100 * 0.055,
      now,
      0.08,
    );
  }
  if (state.ambienceGain) {
    state.ambienceGain.gain.setTargetAtTime(
      state.settings.musicVolume / 100,
      now,
      0.08,
    );
  }
  if (state.sfxGain) {
    state.sfxGain.gain.setTargetAtTime(state.settings.sfxVolume / 100, now, 0.08);
  }
}

function drawEnvironmentWhales(time) {
  context.save();
  context.translate(-world.cameraX * 0.08, 0);
  for (let i = 0; i < 3; i++) {
    const loop = 1500;
    const x = ((time * (0.004 + i * 0.001) + i * 620) % loop) - 240;
    const y = 72 + i * 58 + Math.sin(time * 0.00022 + i) * 18;
    context.save();
    context.translate(x, y);
    context.scale(0.7 + i * 0.16, 0.7 + i * 0.16);
    context.globalAlpha = 0.035 + i * 0.018;
    context.fillStyle = "#c1ccc7";
    context.beginPath();
    context.moveTo(-110, 0);
    context.bezierCurveTo(-70, -30, 40, -34, 92, -7);
    context.quadraticCurveTo(120, 5, 96, 20);
    context.bezierCurveTo(30, 38, -66, 26, -110, 0);
    context.fill();
    context.beginPath();
    context.moveTo(-88, 3);
    context.lineTo(-145, -25);
    context.lineTo(-132, 18);
    context.closePath();
    context.fill();
    context.restore();
  }
  context.restore();
}

function drawMovingClouds(time) {
  context.save();
  context.translate(-world.cameraX * 0.14, 0);
  for (let i = 0; i < 9; i++) {
    const drift =
      time *
      (0.006 + (i % 3) * 0.002) *
      (1 + world.wind.direction * world.wind.intensity * 0.35);
    const baseX = i * 410 - (drift % 410);
    const y = 48 + (i * 67) % 210;
    context.globalAlpha = 0.035 + (i % 4) * 0.012;
    context.fillStyle = "#abb8b2";
    context.beginPath();
    context.ellipse(baseX, y + Math.sin(time * 0.00018 + i) * 8, 150, 18, 0, 0, Math.PI * 2);
    context.ellipse(baseX + 85, y - 12, 90, 24, 0, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function drawSuspendedBridge(x, y, w, time, phase) {
  context.save();
  context.strokeStyle = "#424e49";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(x, y - 78);
  context.quadraticCurveTo(
    x + w * 0.5 + world.wind.direction * world.wind.intensity * 4,
    y - 56 +
      Math.sin(time * 0.001 + phase) * 2 +
      world.wind.gust * 5,
    x + w,
    y - 78,
  );
  context.stroke();

  context.lineWidth = 2;
  context.strokeStyle = "rgba(109, 124, 117, 0.55)";
  for (let px = x + 12; px < x + w; px += 24) {
    context.beginPath();
    context.moveTo(px, y - 62);
    context.lineTo(px, y - 12);
    context.stroke();
  }

  context.fillStyle = "#252e2c";
  context.fillRect(x, y, w, 16);
  context.fillStyle = "#52615b";
  context.fillRect(x, y, w, 3);
  context.fillStyle = "#121716";
  for (let px = x + 8; px < x + w - 8; px += 18) {
    context.fillRect(px, y + 5, 10, 8);
  }
  context.restore();
}

function drawHangingCables(time) {
  context.save();
  context.strokeStyle = "rgba(55, 66, 62, 0.9)";
  context.lineWidth = 3;
  for (let i = 0; i < 31; i++) {
    const x = 170 + i * 390 - world.cameraX * 0.22;
    const sway =
      world.wind.direction *
      world.wind.intensity *
      (8 + world.wind.gust * 20);
    context.beginPath();
    context.moveTo(x, -10);
    context.bezierCurveTo(
      x - 28,
      90,
      x + 38 + sway * 0.55,
      230 + i * 12,
      x + 8 +
        Math.sin(time * 0.0005 + i) * 4 +
        sway,
      330,
    );
    context.stroke();
  }
  context.restore();
}

function drawMechanicalDoor(x, y, time, open = false) {
  context.save();
  context.fillStyle = "#101514";
  context.fillRect(x - 58, y - 130, 116, 130);
  context.strokeStyle = "#48544f";
  context.lineWidth = 4;
  context.strokeRect(x - 58, y - 130, 116, 130);
  context.fillStyle = "#1d2825";
  context.fillRect(x - 43, y - 115, 86, 115);

  const opening = open ? 72 : 10 + Math.sin(time * 0.0012) * 3;
  context.fillStyle = "#090b0b";
  context.fillRect(x - opening - 30, y - 105, 60 + opening * 2, 105);
  context.fillStyle = "rgba(137, 157, 148, 0.13)";
  context.fillRect(x - 10, y - 105, 20, 105);

  context.fillStyle = open ? "#a8bfb3" : "#74827d";
  context.beginPath();
  context.arc(x, y - 118, 8, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#19201e";
  context.beginPath();
  context.arc(x, y - 118, 4, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#6f7d77";
  for (let yy = y - 100; yy < y - 10; yy += 22) {
    context.fillRect(x - 38, yy, 76, 2);
  }
  context.restore();
}

function drawDarkChamber(x, y, w, h, active = false) {
  context.save();
  context.fillStyle = "#050707";
  context.fillRect(x, y, w, h);
  context.strokeStyle = "rgba(116, 132, 125, 0.2)";
  context.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  context.fillStyle = "rgba(86, 100, 94, 0.12)";
  for (let lx = x + 24; lx < x + w - 10; lx += 42) {
    context.fillRect(lx, y + 18, 18, 2);
  }
  if (active) {
    const lamp = context.createRadialGradient(x + w * 0.5, y + 34, 4, x + w * 0.5, y + 34, 88);
    lamp.addColorStop(0, "rgba(148, 176, 163, 0.16)");
    lamp.addColorStop(1, "rgba(148, 176, 163, 0)");
    context.fillStyle = lamp;
    context.fillRect(x, y, w, h);
  }
  context.restore();
}

function drawBrokenMachinery(x, y, time, phase) {
  context.save();
  context.translate(x, y);
  context.fillStyle = "#141a18";
  context.fillRect(-50, -30, 92, 30);
  context.fillRect(-38, -58, 48, 28);
  context.fillStyle = "#303a35";
  context.fillRect(-45, -26, 80, 4);
  context.strokeStyle = "#66756d";
  context.lineWidth = 3;
  context.beginPath();
  context.arc(-14, -43, 20, 0, Math.PI * 2);
  context.stroke();
  context.save();
  context.translate(-14, -43);
  context.rotate(time * 0.0004 + phase);
  context.strokeStyle = "#526059";
  context.lineWidth = 4;
  for (let spoke = 0; spoke < 6; spoke++) {
    context.rotate(Math.PI / 3);
    context.beginPath();
    context.moveTo(0, -5);
    context.lineTo(0, -18);
    context.stroke();
  }
  context.restore();
  context.fillStyle = "#090c0b";
  context.beginPath();
  context.arc(-14, -43, 6, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#59665f";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(16, -54);
  context.lineTo(29, -43);
  context.lineTo(20, -34);
  context.moveTo(35, -29);
  context.lineTo(54, -38);
  context.lineTo(64, -28);
  context.stroke();

  const spark = Math.max(0, Math.sin(time * 0.004 + phase) - 0.68);
  if (spark > 0) {
    context.fillStyle = `rgba(194, 196, 159, ${spark * 0.8})`;
    context.beginPath();
    context.arc(30, -43, 2 + spark * 3, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function drawStoryPlaque(x, y, firstLine, secondLine) {
  context.save();
  context.fillStyle = "rgba(8, 11, 10, 0.9)";
  context.fillRect(x, y, 184, 42);
  context.strokeStyle = "rgba(127, 145, 136, 0.42)";
  context.strokeRect(x + 0.5, y + 0.5, 183, 41);
  context.fillStyle = "#aab8b0";
  context.font = "700 8px 'Segoe UI', sans-serif";
  context.textAlign = "left";
  context.fillText(firstLine, x + 8, y + 16);
  context.fillStyle = "#68766f";
  context.font = "500 8px 'Segoe UI', sans-serif";
  context.fillText(secondLine, x + 8, y + 31);
  context.restore();
}

function drawMovingPlatforms(time) {
  for (const platform of world.movingPlatforms) {
    const center = platform.x + platform.w * 0.5;
    context.strokeStyle = "rgba(84, 99, 91, 0.78)";
    context.lineWidth = 2;
    context.beginPath();
    if (platform.axis === "x") {
      context.moveTo(platform.baseX - platform.range, platform.baseY - 42);
      context.lineTo(platform.baseX + platform.range + platform.w, platform.baseY - 42);
      context.moveTo(center, platform.y - 42);
      context.lineTo(center, platform.y);
    } else {
      context.moveTo(center, platform.baseY - platform.range - 48);
      context.lineTo(center, platform.baseY + platform.range - 12);
      context.moveTo(center - 26, platform.y - 45);
      context.lineTo(center - 26, platform.y);
      context.moveTo(center + 26, platform.y - 45);
      context.lineTo(center + 26, platform.y);
    }
    context.stroke();
    context.fillStyle = "#252e2c";
    context.fillRect(platform.x, platform.y, platform.w, platform.h);
    context.fillStyle = "#78877f";
    context.fillRect(platform.x, platform.y, platform.w, 3);
    context.fillStyle = "#111615";
    for (let x = platform.x + 10; x < platform.x + platform.w - 6; x += 24) {
      context.fillRect(x, platform.y + 6, 12, 7);
    }
    const lamp = 0.45 + Math.sin(time * 0.006 + platform.phase) * 0.2;
    context.fillStyle = `rgba(196, 201, 169, ${lamp})`;
    context.fillRect(platform.x + platform.w * 0.5 - 3, platform.y - 4, 6, 3);
  }
}

function drawStormHazards(time) {
  if (world.currentLevel !== 4) return;
  for (const hazard of world.stormHazards) {
    const phase = stormHazardState(hazard, time);
    context.save();
    context.fillStyle = "rgba(17, 22, 20, 0.88)";
    context.fillRect(hazard.x - 10, hazard.y - 28, hazard.w + 20, hazard.h + 28);
    context.strokeStyle =
      phase === "active"
        ? "rgba(205, 219, 211, 0.84)"
        : phase === "warning"
          ? "rgba(189, 164, 133, 0.68)"
          : "rgba(83, 98, 90, 0.55)";
    context.lineWidth = phase === "active" ? 2.5 : 1.5;
    context.strokeRect(hazard.x - 10.5, hazard.y - 28.5, hazard.w + 21, hazard.h + 29);
    context.fillStyle =
      phase === "active"
        ? "rgba(205, 219, 211, 0.82)"
        : phase === "warning"
          ? "rgba(200, 165, 127, 0.75)"
          : "rgba(83, 98, 90, 0.38)";
    context.fillRect(hazard.x + hazard.w * 0.5 - 4, hazard.y - 22, 8, 5);

    if (phase === "active") {
      const glow = context.createRadialGradient(
        hazard.x + hazard.w * 0.5,
        hazard.y + hazard.h * 0.5,
        4,
        hazard.x + hazard.w * 0.5,
        hazard.y + hazard.h * 0.5,
        90,
      );
      glow.addColorStop(0, "rgba(193, 212, 201, 0.28)");
      glow.addColorStop(1, "rgba(193, 212, 201, 0)");
      context.fillStyle = glow;
      context.fillRect(hazard.x - 70, hazard.y - 20, hazard.w + 140, hazard.h + 40);
      context.strokeStyle = "rgba(218, 229, 221, 0.86)";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(hazard.x + hazard.w * 0.5, hazard.y - 4);
      context.lineTo(hazard.x + 8, hazard.y + 30);
      context.lineTo(hazard.x + hazard.w - 12, hazard.y + 58);
      context.lineTo(hazard.x + 9, hazard.y + 86);
      context.lineTo(hazard.x + hazard.w * 0.5, hazard.y + hazard.h + 8);
      context.stroke();
    } else if (phase === "warning") {
      context.fillStyle = "rgba(204, 173, 133, 0.7)";
      context.font = "700 7px 'Segoe UI', sans-serif";
      context.textAlign = "center";
      context.fillText("ARC WARNING", hazard.x + hazard.w * 0.5, hazard.y - 34);
    }
    context.restore();
  }
}

function drawUnknownPresence(time) {
  const presence = world.unknownPresence;
  if (
    world.currentLevel !== 4 ||
    time > presence.afterimageUntil
  ) {
    return;
  }
  const visible = time <= presence.visibleUntil;
  const fade = visible
    ? 0.2 + Math.sin(time * 0.018) * 0.045
    : 0.11 * (1 - (time - presence.visibleUntil) / 1450);
  context.save();
  context.translate(presence.x, presence.y);
  context.globalAlpha = Math.max(0, fade);
  context.shadowColor = "rgba(198, 214, 206, 0.55)";
  context.shadowBlur = visible ? 18 : 8;
  context.fillStyle = "#020404";
  context.beginPath();
  context.ellipse(0, -38, 12, 17, 0.08, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.moveTo(-9, -25);
  context.quadraticCurveTo(-25, 4, -15, 34);
  context.lineTo(-7, 14);
  context.lineTo(1, 43);
  context.lineTo(8, 9);
  context.lineTo(17, 33);
  context.quadraticCurveTo(22, -5, 8, -26);
  context.closePath();
  context.fill();
  context.strokeStyle = "rgba(3, 5, 5, 0.9)";
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(-8, -12);
  context.lineTo(-30, 18);
  context.moveTo(8, -10);
  context.lineTo(29, 12);
  context.stroke();
  context.restore();
}

function drawShadowThreat(time) {
  const threat = world.shadowThreat;
  if (world.currentLevel !== 5 || threat.state === "hidden") return;

  const retreatFade =
    threat.state === "retreating"
      ? Math.max(0, Math.min(1, (threat.stateUntil - time) / 1500))
      : 1;
  const alpha =
    (threat.state === "pursuing"
      ? 0.42
      : threat.state === "warning"
        ? 0.34
        : 0.22) * retreatFade;
  const trail =
    Math.sign(player.x + player.w * 0.5 - threat.x) || player.facing;

  context.save();
  if (threat.state === "warning") {
    context.strokeStyle = `rgba(183, 191, 177, ${0.22 + Math.sin(time * 0.018) * 0.12})`;
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(threat.x, threat.y, 32 + Math.sin(time * 0.012) * 4, 0, Math.PI * 2);
    context.stroke();
  }

  for (const offset of [58, 34, 0]) {
    const echoAlpha = offset === 0 ? alpha : alpha * (offset === 34 ? 0.34 : 0.18);
    context.save();
    context.translate(threat.x - trail * offset, threat.y + Math.sin(time * 0.004 + offset) * 3);
    context.globalAlpha = echoAlpha;
    context.shadowColor = "rgba(180, 202, 188, 0.55)";
    context.shadowBlur = threat.state === "warning" ? 16 : 9;
    context.fillStyle = "#010303";
    context.beginPath();
    context.ellipse(0, -28, 10, 14, 0, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.moveTo(-9, -16);
    context.quadraticCurveTo(-19, 2, -14, 27);
    context.lineTo(-4, 18);
    context.lineTo(0, 35);
    context.lineTo(7, 16);
    context.lineTo(15, 28);
    context.quadraticCurveTo(20, 0, 8, -16);
    context.closePath();
    context.fill();
    context.restore();
  }

  if (threat.state === "warning") {
    context.fillStyle = "rgba(200, 194, 167, 0.9)";
    context.font = "700 9px 'Segoe UI', sans-serif";
    context.textAlign = "center";
    context.fillText("MOVE", threat.x, threat.y - 50);
  }
  context.restore();
}

function drawSteam(time) {
  context.save();
  context.fillStyle = "rgba(178, 191, 185, 0.09)";
  for (let i = 0; i < 5; i++) {
    const px =
      330 +
      i * 470 -
      world.cameraX * 0.15 +
      world.wind.direction * world.wind.intensity * (time * 0.018 % 90);
    const py = 352 - ((time * 0.018 + i * 24) % 75);
    context.beginPath();
    context.ellipse(px + Math.sin(time * 0.001 + i) * 12, py, 16 + i % 3 * 4, 7, 0, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function industrialLightLevel(time, index) {
  const cycle = time * 0.001 + index * 2.37;
  const fault = Math.sin(cycle * 8.7) > 0.82 ||
    (cycle % 13 > 12.72 && cycle % 13 < 12.93);
  return fault ? 0.08 : 0.68 + Math.sin(cycle * 1.7) * 0.09;
}

function drawIndustrialLights(time) {
  context.save();
  for (let i = 0; i < 24; i++) {
    const x = 170 + i * 500 - world.cameraX;
    const y = 170 + (i % 2) * 46;
    const level =
      player.x < 700 && i < 2
        ? 0.52
        : world.currentLevel === 4 &&
            Math.sin(time * 0.006 + i * 1.9) > 0.76
          ? 0.06
          : world.currentLevel === 5 &&
              Math.sin(time * 0.003 + i * 1.5) > 0.84
            ? 0.12
          : industrialLightLevel(time, i);
    context.fillStyle = `rgba(173, 191, 182, ${0.32 * level})`;
    context.fillRect(x - 18, y - 3, 36, 5);

    const glow = context.createRadialGradient(x, y + 3, 2, x, y + 3, 150);
    glow.addColorStop(0, `rgba(166, 188, 177, ${0.19 * level})`);
    glow.addColorStop(1, "rgba(166, 188, 177, 0)");
    context.fillStyle = glow;
    context.fillRect(x - 150, y - 150, 300, 300);
  }
  context.restore();
}

function drawMysteriousSilhouette(time) {
  context.save();
  const cycle = ((time * 0.006) % 2100) - 300;
  const x = 840 - world.cameraX * 0.52 + cycle * 0.18;
  const y = 308 + Math.sin(time * 0.0004) * 5;
  context.translate(x, y);
  context.globalAlpha = 0.055;
  context.fillStyle = "#020303";
  context.beginPath();
  context.ellipse(0, -30, 11, 13, 0, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.moveTo(-12, -17);
  context.quadraticCurveTo(-25, 38, -18, 90);
  context.lineTo(18, 90);
  context.quadraticCurveTo(25, 38, 12, -17);
  context.closePath();
  context.fill();
  context.restore();

  context.save();
  context.translate(2070 - world.cameraX * 0.7, 340);
  context.globalAlpha = 0.08;
  context.fillStyle = "#020303";
  context.beginPath();
  context.moveTo(-42, 70);
  context.quadraticCurveTo(-42, 5, -18, -28);
  context.quadraticCurveTo(0, -70, 18, -28);
  context.quadraticCurveTo(42, 5, 42, 70);
  context.fill();
  context.restore();
}

function drawDeepFog(time) {
  context.save();
  for (let i = 0; i < 7; i++) {
    const x = ((time * (0.009 + i * 0.001) + i * 210) % 1180) - 110;
    const y = 315 + (i * 29) % 150 + Math.sin(time * 0.0005 + i) * 10;
    context.globalAlpha = 0.018 + (i % 3) * 0.006;
    context.fillStyle = "#b1bdb7";
    context.beginPath();
    context.ellipse(x, y, 130 + i * 8, 18 + i % 2 * 8, 0, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function drawChamberVisibility(time) {
  const screenX = player.x - world.cameraX + player.w * 0.5;
  const screenY = player.y + player.h * 0.45;
  const movementPulse = 0.92 + Math.sin(time * 0.003) * 0.025;

  context.save();
  context.fillStyle = "rgba(0, 2, 2, 0.58)";
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.globalCompositeOperation = "destination-out";

  const radius =
    (world.currentLevel === 5
      ? puzzles.heart.chamberOpen
        ? 112
        : 78
      : world.currentLevel === 4
        ? 76
        : world.currentLevel === 3
          ? 94
          : 122) * movementPulse;
  const lamp = context.createRadialGradient(screenX, screenY, 12, screenX, screenY, radius);
  lamp.addColorStop(0, "rgba(0, 0, 0, 0.98)");
  lamp.addColorStop(0.55, "rgba(0, 0, 0, 0.72)");
  lamp.addColorStop(1, "rgba(0, 0, 0, 0)");
  context.fillStyle = lamp;
  context.beginPath();
  context.arc(screenX, screenY, radius, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawHeartSurge(time) {
  if (world.currentLevel !== 5) return;
  const surge = world.heartSurge;
  if (surge.state === "warning") {
    context.fillStyle = `rgba(122, 104, 78, ${0.025 + Math.sin(time * 0.012) * 0.012})`;
    context.fillRect(0, 0, WIDTH, HEIGHT);
    context.fillStyle = "rgba(191, 172, 137, 0.9)";
    context.font = "700 9px 'Segoe UI', sans-serif";
    context.textAlign = "center";
    context.fillText("PRESSURE RISING // FIND YOUR FOOTING", WIDTH / 2, 108);
  } else if (surge.state === "surge") {
    context.fillStyle = `rgba(188, 204, 190, ${0.025 + Math.sin(time * 0.027) * 0.02})`;
    context.fillRect(0, 0, WIDTH, HEIGHT);
  }
}

function drawWindTokens(time) {
  context.save();
  for (const token of world.energyTokens) {
    if (token.collected || (token.hidden && !token.discovered)) continue;
    const bob = Math.sin(time * 0.002 + token.phase) * 3;
    context.save();
    context.translate(token.x, token.y + bob);
    context.rotate(time * 0.0012 + token.phase);
    const tint = token.hidden ? "#d4c99a" : "#a9c5b7";
    context.shadowColor = tint;
    context.shadowBlur = token.hidden ? 13 : 8;
    context.fillStyle = tint;
    context.beginPath();
    context.moveTo(0, -9);
    context.lineTo(7, 0);
    context.lineTo(0, 9);
    context.lineTo(-7, 0);
    context.closePath();
    context.fill();
    context.shadowBlur = 0;
    context.fillStyle = "#26332e";
    context.fillRect(-1, -5, 2, 10);
    context.restore();
  }
  context.restore();
}

function drawTokenCounter() {
  const hiddenTotal = world.energyTokens.filter((token) => token.hidden).length;
  context.save();
  context.fillStyle = "rgba(5, 8, 8, 0.88)";
  context.fillRect(490, 24, 190, 66);
  context.strokeStyle = "rgba(157, 172, 164, 0.16)";
  context.strokeRect(490.5, 24.5, 189, 65);
  context.fillStyle = "#87958f";
  context.font = "600 10px 'Segoe UI', sans-serif";
  context.textAlign = "left";
  context.fillText("ENERGY TOKENS", 508, 47);
  context.fillStyle = "#cbd6d0";
  context.textAlign = "right";
  context.font = "700 14px 'Segoe UI', sans-serif";
  context.fillText(`${collectibles.count}/${collectibles.total}`, 662, 48);
  context.fillStyle = "#68766f";
  context.textAlign = "left";
  context.font = "600 9px 'Segoe UI', sans-serif";
  context.fillText(
    `HIDDEN CACHES  ${collectibles.hiddenCount}/${hiddenTotal}`,
    508,
    72,
  );
  context.restore();
}

function drawWindParticles(time) {
  const direction = world.wind.direction;
  const velocity = direction * (0.025 + world.wind.intensity * 0.075);
  context.save();
  context.strokeStyle = `rgba(190, 205, 198, ${0.08 + world.wind.intensity * 0.18})`;
  context.lineWidth = 1;
  const particleCount =
    world.currentLevel === 4 ? 50 : world.currentLevel === 5 ? 42 : 30;
  for (let i = 0; i < particleCount; i++) {
    const rawX = i * 83 + time * velocity;
    const x = ((rawX % (WIDTH + 120)) + (WIDTH + 120)) % (WIDTH + 120) - 60;
    const y = (i * 47 + 29) % (HEIGHT - 100) + 28;
    const length = 5 + world.wind.intensity * (8 + (i % 4) * 3);
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + direction * length, y + Math.sin(time * 0.003 + i) * 1.5);
    context.stroke();
  }
  context.restore();
}

function drawWindIndicator(time) {
  const severe = world.wind.intensity > 0.72;
  const directionArrow = world.wind.direction > 0 ? ">>" : "<<";
  context.save();
  context.fillStyle = "rgba(5, 8, 8, 0.88)";
  context.fillRect(710, 24, 226, 66);
  context.strokeStyle = severe
    ? `rgba(190, 158, 142, ${0.22 + Math.sin(time * 0.012) * 0.12})`
    : "rgba(157, 172, 164, 0.16)";
  context.strokeRect(710.5, 24.5, 225, 65);
  context.textAlign = "left";
  context.font = "600 10px 'Segoe UI', sans-serif";
  context.fillStyle = severe ? "#c5a99c" : "#87958f";
  context.fillText(
    severe ? `WIND WARNING  ${directionArrow}` : `CROSSWIND  ${directionArrow}`,
    728,
    47,
  );
  context.fillStyle = "#303936";
  context.fillRect(728, 59, 184, 5);
  context.fillStyle = severe ? "#c18f7d" : "#9eb7aa";
  context.fillRect(728, 59, 184 * world.wind.intensity, 5);
  context.font = "700 8px 'Segoe UI', sans-serif";
  context.fillStyle = severe ? "#c5a99c" : "#68766f";
  context.fillText(
    severe
      ? "SEVERE GUST // SECURE YOUR FOOTING"
      : `${Math.round(world.wind.intensity * 100)}% // ${world.wind.direction > 0 ? "EASTWARD" : "WESTWARD"}`,
    728,
    79,
  );
  context.restore();
}

function drawTutorialMarker(time) {
  if (!tutorial.active || tutorial.step === "complete") return;
  let target = null;
  let label = "";

  if (tutorial.step === "move") {
    target = { x: 380, y: 404 };
    label = "WALK";
  } else if (tutorial.step === "jump") {
    target = { x: 790, y: 401 };
    label = "JUMP";
  } else if (tutorial.step === "tether") {
    target = world.anchors.find((anchor) => anchor.id === "dock");
    label = "DOCK LATCH";
  } else if (tutorial.step === "collect") {
    target = world.energyTokens.find(
      (token) => !token.collected && token.discovered,
    );
    if (target) label = "ENERGY TOKEN";
  }

  if (!target) return;
  const pulse = 0.6 + Math.sin(time * 0.005) * 0.2;
  const markerY = target.y - 22 - Math.sin(time * 0.004) * 4;
  context.save();
  context.globalAlpha = pulse;
  context.strokeStyle = "#b7ccc1";
  context.fillStyle = "#b7ccc1";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(target.x, markerY, 12, 0, Math.PI * 2);
  context.stroke();
  context.beginPath();
  context.moveTo(target.x, markerY + 17);
  context.lineTo(target.x - 6, markerY + 8);
  context.lineTo(target.x + 6, markerY + 8);
  context.closePath();
  context.fill();
  context.font = "700 8px 'Segoe UI', sans-serif";
  context.textAlign = "center";
  context.fillText(label, target.x, markerY - 19);
  context.restore();
}

function drawTutorial(time) {
  if (!tutorial.active) return;
  if (
    tutorial.step === "complete" &&
    performance.now() >= tutorial.completionUntil
  ) {
    tutorial.active = false;
    return;
  }

  const instructions = {
    move: ["MOVE", "A / D - walk along the mooring deck."],
    jump: ["JUMP", "SPACE - clear the small gap between platforms."],
    aim: ["AIM", "Move the mouse; the Bolometer follows your aim."],
    activate: ["ACTIVATE", "LEFT CLICK - send a Bolometer pulse."],
    detect: ["DETECT", "Move closer until heat rises; aim at WEAK THERMAL and pulse."],
    tether: ["CONNECT", "Aim at the DOCK LATCH, then RIGHT-CLICK."],
    collect: ["COLLECT", "Walk through an energy token to recover charge."],
    complete: ["ROUTE COMPLETE", "Starter route complete. Explore at your own pace."],
  };
  const index = tutorialSteps.indexOf(tutorial.step);
  const [title, instruction] = instructions[tutorial.step];
  const x = 310;
  const y = 108;
  const width = 410;

  context.save();
  context.fillStyle = "rgba(5, 8, 8, 0.93)";
  context.fillRect(x, y, width, 112);
  context.strokeStyle = "rgba(171, 191, 181, 0.35)";
  context.strokeRect(x + 0.5, y + 0.5, width - 1, 111);
  context.fillStyle = "#9ba9a3";
  context.font = "600 9px 'Segoe UI', sans-serif";
  context.textAlign = "left";
  context.fillText("LEVEL 1 // QUIET MOORING", x + 16, y + 18);
  context.textAlign = "right";
  context.fillText(
    tutorial.step === "complete" ? "FIELD GUIDE" : `STEP ${index + 1}/7`,
    x + width - 16,
    y + 18,
  );

  context.textAlign = "left";
  context.fillStyle = "#e0e7e3";
  context.font = "700 17px Georgia, serif";
  context.fillText(title, x + 16, y + 44);
  context.fillStyle = "#aab6b1";
  context.font = "500 11px 'Segoe UI', sans-serif";
  context.fillText(instruction, x + 16, y + 66);

  context.fillStyle = "#252f2b";
  context.fillRect(x + 16, y + 84, width - 32, 3);
  context.fillStyle = "#9fb5aa";
  const progress = tutorial.step === "complete" ? 1 : index / 7;
  context.fillRect(x + 16, y + 84, (width - 32) * progress, 3);

  context.fillStyle = "#68766f";
  context.font = "500 8px 'Segoe UI', sans-serif";
  context.fillText(
    tutorial.step === "complete"
      ? "OPTIONAL CACHE TOKENS CAN BE FOUND WITH THE SENSOR"
      : "FOLLOW THE PROMPT — YOU CAN EXPLORE FREELY AFTER THE STARTER ROUTE",
    x + 16,
    y + 102,
  );
  context.restore();
}

function drawHeartChamber(time) {
  context.fillStyle = "rgba(5, 9, 9, 0.68)";
  context.fillRect(world.level5Start, 122, world.width - world.level5Start, 290);

  context.save();
  context.lineWidth = 7;
  context.strokeStyle = "rgba(93, 111, 103, 0.25)";
  for (let x = 12120; x < world.width; x += 420) {
    context.beginPath();
    context.moveTo(x, 128);
    context.bezierCurveTo(x - 118, 192, x - 86, 328, x + 6, 406);
    context.bezierCurveTo(x + 92, 332, x + 122, 192, x + 24, 128);
    context.stroke();
  }
  context.lineWidth = 3;
  context.strokeStyle = "rgba(122, 142, 132, 0.18)";
  for (let x = 12240; x < world.width; x += 840) {
    context.beginPath();
    context.moveTo(x, 136);
    context.lineTo(x, 392);
    context.moveTo(x + 20, 172);
    context.lineTo(x + 270, 172);
    context.lineTo(x + 320, 228);
    context.stroke();
  }
  context.restore();

  const coreX = 15540;
  const coreY = 250 + Math.sin(time * 0.0012) * 4;
  const pulse = 0.5 + Math.sin(time * 0.0021) * 0.5;
  const open = puzzles.heart.chamberOpen;
  const glow = context.createRadialGradient(coreX, coreY, 12, coreX, coreY, open ? 380 : 220);
  glow.addColorStop(0, `rgba(173, 203, 187, ${open ? 0.24 + pulse * 0.08 : 0.08})`);
  glow.addColorStop(0.45, "rgba(99, 133, 116, 0.07)");
  glow.addColorStop(1, "rgba(61, 83, 73, 0)");
  context.fillStyle = glow;
  context.fillRect(coreX - 390, coreY - 390, 780, 780);

  context.save();
  context.translate(coreX, coreY);
  context.rotate(time * 0.00008);
  context.strokeStyle = open ? "rgba(187, 211, 197, 0.56)" : "rgba(123, 144, 132, 0.28)";
  context.lineWidth = 4;
  context.beginPath();
  context.ellipse(0, 0, 118, 76, 0, 0, Math.PI * 2);
  context.ellipse(0, 0, 86, 126, 0, 0, Math.PI * 2);
  context.stroke();
  for (let spoke = 0; spoke < 8; spoke++) {
    const angle = spoke * Math.PI / 4;
    context.beginPath();
    context.moveTo(Math.cos(angle) * 82, Math.sin(angle) * 82);
    context.lineTo(Math.cos(angle) * 148, Math.sin(angle) * 148);
    context.stroke();
  }
  context.restore();

  const heart = context.createRadialGradient(coreX, coreY, 4, coreX, coreY, 54);
  heart.addColorStop(0, `rgba(218, 230, 214, ${open ? 0.82 : 0.38 + pulse * 0.08})`);
  heart.addColorStop(0.32, "rgba(114, 153, 130, 0.56)");
  heart.addColorStop(1, "rgba(52, 75, 64, 0)");
  context.fillStyle = heart;
  context.beginPath();
  context.ellipse(coreX, coreY, 54, 68 + pulse * 5, 0, 0, Math.PI * 2);
  context.fill();

  context.save();
  context.strokeStyle = `rgba(177, 203, 188, ${0.16 + pulse * 0.12})`;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(coreX - 340, coreY + 2);
  context.bezierCurveTo(coreX - 258, coreY - 54, coreX - 192, coreY + 54, coreX - 112, coreY);
  context.bezierCurveTo(coreX - 38, coreY - 48, coreX + 24, coreY + 44, coreX + 96, coreY);
  context.bezierCurveTo(coreX + 176, coreY - 52, coreX + 242, coreY + 48, coreX + 336, coreY);
  context.stroke();
  context.restore();
}

function drawWorld(time) {
  const sky = context.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#101718");
  sky.addColorStop(0.58, "#090d0e");
  sky.addColorStop(1, "#050707");
  context.fillStyle = sky;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  drawEnvironmentWhales(time);
  drawMovingClouds(time);
  drawDeepFog(time);
  drawMysteriousSilhouette(time);
  drawIndustrialLights(time);

  context.save();
  context.translate(-world.cameraX * 0.28, 0);
  context.globalAlpha = 0.16;
  context.fillStyle = "#1b2522";
  for (let i = 0; i < 30; i++) {
    const x = i * 420 - 180;
    context.fillRect(x, 205 + (i % 3) * 38, 230, 235);
    context.fillRect(x + 45, 168 + (i % 3) * 38, 110, 272);
    context.fillStyle = "rgba(130, 145, 137, 0.12)";
    for (let wy = 220; wy < 390; wy += 28) {
      context.fillRect(x + 24, wy, 34, 5);
      context.fillRect(x + 145, wy, 34, 5);
    }
    context.fillStyle = "#1b2522";
  }
  context.restore();

  drawHangingCables(time);

  context.save();
  context.translate(-world.cameraX, 0);

  drawDarkChamber(100, 210, 260, 230, true);
  drawMechanicalDoor(520, 440, time, puzzles.firstDoorOpen);
  drawDarkChamber(1120, 188, 180, 252, false);
  drawMechanicalDoor(1460, 440, time, puzzles.hiddenChamberOpen);
  drawDarkChamber(2030, 210, 290, 230, puzzles.hiddenChamberOpen);
  drawMechanicalDoor(2600, 440, time, world.level2Unlocked);
  drawDarkChamber(2800, 182, 260, 258, puzzles.advanced.powerRestored);
  drawMechanicalDoor(
    3300,
    440,
    time,
    puzzles.advanced.bulkheadOpen,
  );
  drawDarkChamber(3470, 190, 230, 250, puzzles.advanced.chamberOpen);
  drawMechanicalDoor(
    3940,
    440,
    time,
    puzzles.advanced.chamberOpen,
  );
  drawDarkChamber(4100, 202, 270, 238, puzzles.advanced.chamberOpen);
  drawMechanicalDoor(5100, 440, time, world.level3Unlocked);
  drawDarkChamber(5200, 204, 220, 236, false);
  drawDarkChamber(5770, 198, 250, 242, false);
  drawDarkChamber(6410, 184, 260, 256, puzzles.forgotten.powerRestored);
  drawDarkChamber(6860, 192, 230, 248, puzzles.forgotten.passageOpen);
  drawMechanicalDoor(
    world.forgottenPassageX,
    440,
    time,
    puzzles.forgotten.passageOpen,
  );
  drawDarkChamber(7300, 180, 300, 260, puzzles.forgotten.chamberOpen);
  drawMechanicalDoor(8100, 440, time, world.level4Unlocked);
  drawDarkChamber(8170, 188, 270, 252, false);
  drawDarkChamber(9000, 190, 230, 250, false);
  drawDarkChamber(9800, 184, 280, 256, puzzles.storm.shieldStable);
  drawDarkChamber(10560, 188, 250, 252, puzzles.storm.chamberOpen);
  drawMechanicalDoor(world.stormExitX, 440, time, puzzles.storm.exitOpen);
  drawDarkChamber(11480, 180, 330, 260, puzzles.storm.exitOpen);
  drawHeartChamber(time);
  drawMechanicalDoor(world.level5Start, 440, time, world.level5Unlocked);
  drawDarkChamber(12080, 184, 300, 256, false);
  drawDarkChamber(13520, 180, 280, 260, false);
  drawMechanicalDoor(world.heartDoorX, 440, time, puzzles.heart.chamberOpen);
  drawDarkChamber(15030, 172, 390, 268, puzzles.heart.chamberOpen);

  context.save();
  context.textAlign = "center";
  context.font = "700 10px 'Segoe UI', sans-serif";
  context.fillStyle = world.level2Unlocked
    ? "rgba(191, 210, 201, 0.72)"
    : "rgba(137, 151, 145, 0.58)";
  context.fillText(
    world.level2Unlocked ? "LEVEL 2 // STORM DOCKS" : "SEALED // RESTORE DOCK POWER",
    2600,
    282,
  );
  context.fillStyle = world.level3Unlocked
    ? "rgba(191, 210, 201, 0.72)"
    : "rgba(137, 151, 145, 0.58)";
  context.fillText(
    world.level3Unlocked
      ? "LEVEL 3 // THE FORGOTTEN DOCK"
      : "SEALED // OPEN THE STORM CHAMBER",
    5350,
    286,
  );
  context.fillStyle = puzzles.forgotten.passageOpen
    ? "rgba(210, 220, 214, 0.82)"
    : "rgba(137, 151, 145, 0.6)";
  context.fillText(
    puzzles.forgotten.passageOpen
      ? "HIDDEN PASSAGE // OPEN"
      : "FALSE WALL // SIGNAL REQUIRED",
    world.forgottenPassageX,
    282,
  );
  context.fillStyle = world.level4Unlocked
    ? "rgba(191, 210, 201, 0.72)"
    : "rgba(137, 151, 145, 0.58)";
  context.fillText(
    world.level4Unlocked
      ? "LEVEL 4 // STORM CHAMBER"
      : "SEALED // OPEN THE LAST WATCH ROOM",
    8370,
    282,
  );
  context.fillStyle = puzzles.storm.exitOpen
    ? "rgba(210, 220, 214, 0.82)"
    : "rgba(137, 151, 145, 0.6)";
  context.fillText(
    puzzles.storm.exitOpen
      ? "STORM EYE // EXIT OPEN"
      : "STORM EXIT // SHIELD + EYE RELAY",
    world.stormExitX,
    282,
  );
  context.fillStyle = world.level5Unlocked
    ? "rgba(191, 210, 201, 0.82)"
    : "rgba(137, 151, 145, 0.58)";
  context.fillText(
    world.level5Unlocked
      ? "LEVEL 5 // THE WHALE'S HEART"
      : "SEALED // SILENCE THE STORM EYE",
    world.level5Start + 220,
    282,
  );
  context.fillStyle = puzzles.heart.chamberOpen
    ? "rgba(210, 220, 214, 0.88)"
    : "rgba(137, 151, 145, 0.6)";
  context.fillText(
    puzzles.heart.chamberOpen
      ? "ANCIENT MACHINERY // RESTORED"
      : "FINAL CHAMBER // FOUR NODES + HEART SIGNAL",
    world.heartDoorX,
    282,
  );
  context.restore();

  drawBrokenMachinery(5370, 412, time, 0.4);
  drawBrokenMachinery(6140, 412, time, 1.7);
  drawBrokenMachinery(6800, 412, time, 3.3);
  drawBrokenMachinery(7440, 412, time, 5.1);
  drawStoryPlaque(5160, 236, "SHIFT 09 // NIGHT WATCH", "NO CREW DEPARTURE WAS LOGGED");
  drawStoryPlaque(6000, 226, "MAINTENANCE NOTE 441", "THE MACHINERY STARTS BY ITSELF");
  drawStoryPlaque(6780, 226, "BELL PROTOCOL", "DO NOT ANSWER THE THIRD RING");
  drawBrokenMachinery(8340, 412, time, 0.7);
  drawBrokenMachinery(9240, 412, time, 2.5);
  drawBrokenMachinery(10020, 412, time, 4.2);
  drawBrokenMachinery(10900, 412, time, 5.8);
  drawStoryPlaque(8120, 226, "WATCH LOG // LAST CONTACT", "THE THING MOVES IN THE BLACKOUT");
  drawStoryPlaque(9790, 218, "STORM SHIELD // FAILING", "FOUR SIGNALS. THREE WINCH LINES.");
  drawStoryPlaque(10640, 224, "EYE RELAY // DO NOT LOOK BACK", "IT STANDS WHERE THE LIGHT ENDS");
  drawStoryPlaque(12120, 230, "DIVE LOG // 01", "THE WALLS ARE TOO WIDE FOR A SHIP");
  drawStoryPlaque(12980, 224, "FOUNDATION ETCHING", "NOT A MOORING. A LIFELINE.");
  drawStoryPlaque(13820, 216, "RESONANCE RECORD", "THE WHALES CARRY THE CLOUD SEA.");
  drawStoryPlaque(14530, 222, "KEEPER'S NOTE", "WE HEARD THE HEART BEFORE WE SAW IT.");
  drawStoryPlaque(15180, 210, "ARCHIVE PLATE // ZERO", "EVERY DOCK IS PART OF THE SAME SONG.");

  context.fillStyle = "#1a2220";
  context.fillRect(0, 412, world.width, 28);
  context.fillStyle = "#35413d";
  context.fillRect(0, 412, world.width, 4);

  for (const platform of world.platforms) {
    if (platform.y === 424) continue;
    context.fillStyle = platform.h > 30 ? "#171e1d" : "#252e2c";
    context.fillRect(platform.x, platform.y, platform.w, platform.h);
    context.fillStyle = "#52615b";
    context.fillRect(platform.x, platform.y, platform.w, 3);
    context.fillStyle = "rgba(95, 110, 104, 0.18)";
    for (let x = platform.x + 18; x < platform.x + platform.w; x += 42) {
      context.fillRect(x, platform.y + 9, 16, 2);
    }
  }
  drawMovingPlatforms(time);
  drawStormHazards(time);
  drawUnknownPresence(time);
  drawShadowThreat(time);

  drawSuspendedBridge(760, 424, 60, time, 0);
  drawSuspendedBridge(1340, 424, 70, time, 1.4);
  drawSuspendedBridge(1830, 424, 70, time, 2.8);
  drawSuspendedBridge(2700, 424, 78, time, 3.9);
  drawSuspendedBridge(3180, 424, 68, time, 5.2);
  drawSuspendedBridge(3650, 424, 82, time, 6.4);
  drawSuspendedBridge(4240, 424, 74, time, 7.7);
  drawSuspendedBridge(12840, 424, 72, time, 8.2);
  drawSuspendedBridge(14240, 424, 78, time, 9.1);
  drawSuspendedBridge(15880, 424, 84, time, 10.3);
  drawWindTokens(time);
  drawTutorialMarker(time);

  context.strokeStyle = "rgba(106, 122, 115, 0.42)";
  context.lineWidth = 2;
  for (const x of [
    310,
    880,
    1588,
    2200,
    2750,
    3220,
    3720,
    4300,
    5200,
    5900,
    6450,
    6950,
    7380,
    8200,
    9020,
    9880,
    10680,
    11450,
    12100,
    13000,
    13900,
    14800,
    15700,
  ]) {
    context.beginPath();
    context.moveTo(x - 32, 0);
    context.lineTo(x - 32, 220);
    context.moveTo(x + 32, 0);
    context.lineTo(x + 32, 220);
    context.stroke();
  }

  drawSteam(time);
  drawCharacter(time);
  drawInteractor(time);
  drawSensor(time);
  context.restore();

  context.save();
  const fog = context.createLinearGradient(0, 330, 0, 520);
  fog.addColorStop(0, "rgba(139, 153, 146, 0)");
  fog.addColorStop(0.55, "rgba(139, 153, 146, 0.055)");
  fog.addColorStop(1, "rgba(139, 153, 146, 0)");
  context.fillStyle = fog;
  context.fillRect(0, 300, WIDTH, 220);
  context.restore();

  const light = context.createRadialGradient(520 - world.cameraX * 0.18, 250, 20, 520 - world.cameraX * 0.18, 250, 260);
  light.addColorStop(0, "rgba(170, 191, 180, 0.12)");
  light.addColorStop(1, "rgba(170, 191, 180, 0)");
  context.fillStyle = light;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  drawWindParticles(time);
  drawChamberVisibility(time);
  drawHeartSurge(time);

  const flicker = Math.sin(time * 0.011);
  if (flicker > 0.996 || (time % 17000 > 16880 && time % 17000 < 16910)) {
    context.fillStyle = "rgba(191, 205, 197, 0.12)";
    context.fillRect(0, 0, WIDTH, HEIGHT);
  }

  drawWorldHud(time);
}

function drawCharacter(time) {
  const x = player.x + player.w / 2;
  const y = player.y;
  const moving = player.grounded && Math.abs(player.vx) > 12;
  const walk = moving ? Math.sin(player.step) : Math.sin(time * 0.002) * 0.04;

  context.save();
  context.translate(x, y);
  context.scale(player.facing, 1);
  context.lineCap = "round";

  context.fillStyle = "rgba(0, 0, 0, 0.28)";
  context.beginPath();
  context.ellipse(0, player.h + 4, 18, 5, 0, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "#2b3431";
  context.lineWidth = 7;
  context.beginPath();
  context.moveTo(-5, 38);
  context.lineTo(-7 + walk * 5, 53);
  context.moveTo(5, 38);
  context.lineTo(7 - walk * 5, 53);
  context.stroke();

  context.fillStyle = "#3f4a46";
  context.beginPath();
  context.moveTo(-13, 20);
  context.quadraticCurveTo(-13, 10, -6, 7);
  context.lineTo(7, 9);
  context.quadraticCurveTo(14, 15, 12, 34);
  context.lineTo(-10, 34);
  context.closePath();
  context.fill();

  context.fillStyle = "#202825";
  context.beginPath();
  context.arc(1, 9, 8, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#9baba4";
  context.fillRect(7, 10, 3, 3);

  context.strokeStyle = "#596760";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(8, 19);
  context.lineTo(17 + walk * 2, 30);
  context.stroke();

  context.restore();
}

function drawInteractor(time) {
  const x = 1700;
  const y = 350;
  context.fillStyle = "#6f7d77";
  context.fillRect(x, y, 24, 90);
  context.fillStyle = "#9aa8a2";
  context.fillRect(x - 6, y - 8, 36, 8);

  const near =
    Math.abs(player.x - x) < 72 &&
    Math.abs(player.y - y) < 120;
  if (near) {
    context.fillStyle = "rgba(210, 220, 215, 0.9)";
    context.font = "700 12px 'Segoe UI', sans-serif";
    context.textAlign = "center";
    context.fillText("E  INTERACT", x + 12, y - 24 + Math.sin(time * 0.004) * 2);
  }
}

function getBolometerAim() {
  const worldMouseX = state.mouse.x + world.cameraX;
  const worldMouseY = state.mouse.y;
  const originX = player.x + player.w / 2;
  const originY = player.y + 18;
  return {
    originX,
    originY,
    angle: Math.atan2(worldMouseY - originY, worldMouseX - originX),
  };
}

function detectHeatSource() {
  const aim = getBolometerAim();
  let best = null;
  let bestScore = -1;
  for (const target of bolometer.targets) {
    const dx = target.x - aim.originX;
    const dy = target.y - aim.originY;
    const distance = Math.hypot(dx, dy);
    if (distance > target.radius * 1.12) continue;
    const targetAngle = Math.atan2(dy, dx);
    let angleDifference = Math.abs(targetAngle - aim.angle);
    angleDifference = Math.atan2(Math.sin(angleDifference), Math.cos(angleDifference));
    if (Math.abs(angleDifference) > 0.32) continue;
    const alignment = 1 - Math.abs(angleDifference) / 0.32;
    const proximity = Math.max(0, 1 - distance / target.radius);
    const score = target.intensity * 0.5 + alignment * 38 + proximity * 32;
    if (score > bestScore) {
      best = target;
      bestScore = score;
    }
  }
  return best;
}

function recordHeatSequence(source) {
  if (world.currentLevel === 5) {
    recordHeartSequence(source);
    return;
  }
  if (world.currentLevel === 4) {
    recordStormSequence(source);
    return;
  }
  if (world.currentLevel === 3) {
    recordForgottenSequence(source);
    return;
  }
  if (world.currentLevel === 2) {
    recordAdvancedSequence(source);
    return;
  }
  if (puzzles.sequence.solved) return;
  const nextIndex = puzzles.sequence.entered.length;
  if (source.id === puzzles.sequence.expected[nextIndex]) {
    puzzles.sequence.entered.push(source.id);
    if (puzzles.sequence.entered.length === puzzles.sequence.expected.length) {
      puzzles.sequence.solved = true;
      const milestone = evaluatePuzzleProgress();
      showMessage(milestone || "SENSOR SEQUENCE ACCEPTED");
      playTone(310, 0.9, 0.06, "sine");
    } else {
      showMessage(
        `SIGNAL ${puzzles.sequence.entered.length}/3 ACCEPTED // NEXT ${puzzles.sequence.expected[nextIndex + 1].toUpperCase()}`,
      );
    }
  } else {
    puzzles.sequence.entered = [];
    showMessage(`WRONG SOURCE // RESTART WITH ${puzzles.sequence.expected[0].toUpperCase()}`);
    playTone(72, 0.55, 0.06, "sawtooth");
  }
}

function recordAdvancedSequence(source) {
  const advanced = puzzles.advanced;
  if (advanced.solved) return;
  const expected = advanced.expected[advanced.entered.length];
  if (source.id !== expected) {
    advanced.entered = [];
    showMessage(`WRONG RELAY // RESTART WITH ${advanced.expected[0].toUpperCase()}`);
    playTone(72, 0.6, 0.06, "sawtooth");
    return;
  }

  advanced.entered.push(source.id);
  if (advanced.entered.length === advanced.expected.length) {
    advanced.solved = true;
    const milestone = evaluateAdvancedProgress();
    showMessage(milestone || "RELAY ORDER ACCEPTED");
    playTone(310, 0.9, 0.06, "sine");
  } else {
    showMessage(
      `RELAY ${advanced.entered.length}/3 ACCEPTED // NEXT ${advanced.expected[advanced.entered.length].toUpperCase()}`,
    );
  }
}

function recordForgottenSequence(source) {
  const forgotten = puzzles.forgotten;
  if (forgotten.solved) return;
  const expected = forgotten.expectedSensors[forgotten.entered.length];
  if (source.id !== expected) {
    forgotten.entered = [];
    showMessage("FALSE RETURN // RESTART AT COLD SHAFT");
    playTone(68, 0.7, 0.055, "sawtooth");
    return;
  }

  forgotten.entered.push(source.id);
  if (forgotten.entered.length === forgotten.expectedSensors.length) {
    forgotten.solved = true;
    const milestone = evaluateForgottenProgress();
    showMessage(milestone || "FORGOTTEN SIGNAL PATTERN LOCKED");
    playTone(286, 1.1, 0.065, "sine");
  } else {
    const next = forgotten.expectedSensors[forgotten.entered.length];
    showMessage(
      `RETURN ${forgotten.entered.length}/4 ACCEPTED // NEXT ${next.toUpperCase()}`,
    );
  }
}

function recordStormSequence(source) {
  const storm = puzzles.storm;
  if (storm.solved) return;
  const expected = storm.expectedSensors[storm.entered.length];
  if (source.id !== expected) {
    storm.entered = [];
    showMessage("PHASE LOST // RESTART AT STORM LOW");
    playTone(62, 0.8, 0.06, "sawtooth");
    return;
  }

  storm.entered.push(source.id);
  if (storm.entered.length === storm.expectedSensors.length) {
    storm.solved = true;
    const milestone = evaluateStormProgress();
    showMessage(milestone || "STORM SIGNAL PATTERN LOCKED");
    playTone(248, 1.2, 0.07, "sine");
  } else {
    const next = storm.expectedSensors[storm.entered.length];
    showMessage(
      `STORM PHASE ${storm.entered.length}/4 // NEXT ${next.toUpperCase()}`,
    );
  }
}

function recordHeartSequence(source) {
  const heart = puzzles.heart;
  if (heart.solved) return;
  const expected = heart.expectedSensors[heart.entered.length];
  if (source.id !== expected) {
    heart.entered = [];
    showMessage("FALSE PULSE // RESTART AT HEART ECHO");
    playTone(62, 0.8, 0.06, "sawtooth");
    return;
  }

  heart.entered.push(source.id);
  if (heart.entered.length === heart.expectedSensors.length) {
    heart.solved = true;
    const milestone = evaluateHeartProgress();
    showMessage(milestone || "CENTRAL HEAT SOURCE CONFIRMED");
    playTone(220, 1.4, 0.075, "sine");
  } else {
    const next = heart.expectedSensors[heart.entered.length];
    showMessage(
      `HEART RETURN ${heart.entered.length}/3 ACCEPTED // NEXT ${next.toUpperCase()}`,
    );
  }
}

function evaluatePuzzleProgress() {
  const hadPower = puzzles.powerRestored;
  const hadFirstDoor = puzzles.firstDoorOpen;
  const hadHiddenChamber = puzzles.hiddenChamberOpen;
  if (puzzles.winchNodes.length >= 3) {
    puzzles.powerRestored = true;
  }
  puzzles.firstDoorOpen =
    puzzles.powerRestored && puzzles.sequence.solved;
  puzzles.hiddenChamberOpen =
    puzzles.powerRestored &&
    puzzles.sequence.solved &&
    puzzles.winchNodes.length >= 4;
  world.level2Unlocked = puzzles.hiddenChamberOpen;
  if (puzzles.hiddenChamberOpen) markLevelComplete(1);
  if (!hadHiddenChamber && puzzles.hiddenChamberOpen) return announceDoorMechanism("HIDDEN CHAMBER UNSEALED");
  if (!hadFirstDoor && puzzles.firstDoorOpen) return announceDoorMechanism("MECHANICAL DOOR UNLOCKED");
  if (!hadPower && puzzles.powerRestored) return announceDoorMechanism("DOCK POWER RESTORED");
  return "";
}

function evaluateAdvancedProgress() {
  const advanced = puzzles.advanced;
  const hadPower = advanced.powerRestored;
  const hadBulkhead = advanced.bulkheadOpen;
  const hadChamber = advanced.chamberOpen;
  advanced.powerRestored = advanced.nodes.length >= 3;
  advanced.bulkheadOpen = advanced.powerRestored && advanced.solved;
  advanced.chamberOpen =
    advanced.powerRestored &&
    advanced.solved &&
    advanced.nodes.length >= 4;
  world.level3Unlocked = advanced.chamberOpen;
  if (advanced.chamberOpen) markLevelComplete(2);
  if (!hadChamber && advanced.chamberOpen) return announceDoorMechanism("LEVEL 2 CHAMBER OPEN");
  if (!hadBulkhead && advanced.bulkheadOpen) return announceDoorMechanism("RELAY BULKHEAD OPEN");
  if (!hadPower && advanced.powerRestored) return announceDoorMechanism("LEVEL 2 POWER RESTORED");
  return "";
}

function evaluateForgottenProgress() {
  const forgotten = puzzles.forgotten;
  const hadPower = forgotten.powerRestored;
  const hadPassage = forgotten.passageOpen;
  const hadChamber = forgotten.chamberOpen;
  forgotten.powerRestored = forgotten.expectedNodes.every(
    (id, index) => forgotten.nodes[index] === id,
  );
  forgotten.passageOpen = forgotten.powerRestored && forgotten.solved;
  forgotten.chamberOpen =
    forgotten.passageOpen && forgotten.nodes.includes("buried-relay");
  world.level4Unlocked = forgotten.chamberOpen;
  if (forgotten.chamberOpen) markLevelComplete(3);
  if (!hadChamber && forgotten.chamberOpen) return announceDoorMechanism("LAST WATCH ROOM OPEN");
  if (!hadPassage && forgotten.passageOpen) return announceDoorMechanism("HIDDEN PASSAGE REVEALED");
  if (!hadPower && forgotten.powerRestored) return announceDoorMechanism("FORGOTTEN MACHINERY POWERED");
  return "";
}

function evaluateStormProgress() {
  const storm = puzzles.storm;
  const hadShield = storm.shieldStable;
  const hadExit = storm.exitOpen;
  storm.shieldStable =
    storm.solved &&
    storm.expectedTethers.every((id, index) => storm.tethers[index] === id);
  storm.chamberOpen = storm.shieldStable;
  storm.exitOpen =
    storm.chamberOpen && storm.tethers.includes("eye-relay");
  if (!hadExit && storm.exitOpen) return announceDoorMechanism("STORM EXIT // EYE RELAY OPEN");
  if (!hadShield && storm.shieldStable) return announceDoorMechanism("STORM SHIELD STABILIZED");
  return "";
}

function evaluateHeartProgress() {
  const heart = puzzles.heart;
  const wasRestored = heart.machineryRestored;
  heart.machineryRestored =
    heart.solved &&
    heart.expectedNodes.every((id, index) => heart.nodes[index] === id);
  heart.chamberOpen = heart.machineryRestored;
  if (!wasRestored && heart.machineryRestored) {
    return announceDoorMechanism("ANCIENT MACHINERY RESTORED // FINAL CHAMBER OPEN");
  }
  return "";
}

function engagePuzzleNode(anchor) {
  if (!bolometer.mechanismActive) return "";
  if (anchor.level === 5) {
    const heart = puzzles.heart;
    if (anchor.id === "heart-terminal") {
      if (!heart.chamberOpen) {
        return "HEART TERMINAL SEALED // RESTORE THE FOUR NODE CIRCUIT";
      }
      if (heart.endingStarted) return "THE HEART'S MEMORY IS ALREADY OPEN";
      heart.endingStarted = true;
      beginCinematic("ending", endingPages);
      playTone(54, 2.8, 0.07, "triangle");
      return "THE HEART'S MEMORY // RECEIVED";
    }
    if (heart.machineryRestored) {
      return "ANCIENT MACHINERY // ALREADY RESTORED";
    }
    if (heart.nodes.includes(anchor.id)) {
      return `${anchor.mechanism} ALREADY LINKED`;
    }

    const nextNode = heart.expectedNodes[heart.nodes.length];
    if (anchor.id !== nextNode) {
      heart.nodes = [];
      evaluateHeartProgress();
      return "RESONANCE LOST // RESTART AT THE INTAKE VANE";
    }

    heart.nodes.push(anchor.id);
    const milestone = evaluateHeartProgress();
    if (milestone) return milestone;
    return `ANCIENT NODE ${heart.nodes.length}/4 LINKED${
      heart.nodes.length === 4 ? " // CENTRAL SIGNAL REQUIRED" : ""
    }`;
  }
  if (anchor.level === 4) {
    const storm = puzzles.storm;
    if (storm.tethers.includes(anchor.id)) {
      return `${anchor.mechanism} ALREADY LINKED`;
    }
    if (anchor.id === "eye-relay" && !storm.shieldStable) {
      return "EYE RELAY NEEDS THE SIGNAL AND THREE LINES";
    }

    const nextTether = storm.expectedTethers[storm.tethers.length];
    if (
      (nextTether && anchor.id !== nextTether) ||
      (!nextTether && anchor.id !== "eye-relay")
    ) {
      storm.tethers = [];
      evaluateStormProgress();
      return "TETHER ORDER LOST // START AT WEST MOORING";
    }

    storm.tethers.push(anchor.id);
    const milestone = evaluateStormProgress();
    if (milestone) return milestone;
    return nextTether
      ? `STORM LINE ${storm.tethers.length}/3 CONNECTED`
      : "EYE RELAY LINKED";
  }
  if (anchor.level === 3) {
    const forgotten = puzzles.forgotten;
    if (forgotten.nodes.includes(anchor.id)) {
      return `${anchor.mechanism} ALREADY LINKED`;
    }

    const nextNode = forgotten.expectedNodes[forgotten.nodes.length];
    if (
      (nextNode && anchor.id !== nextNode) ||
      (!nextNode && anchor.id !== "buried-relay")
    ) {
      forgotten.nodes = [];
      evaluateForgottenProgress();
      return "MACHINERY ORDER BROKEN // START AT THE SLUICE";
    }

    forgotten.nodes.push(anchor.id);
    const milestone = evaluateForgottenProgress();
    if (milestone) return milestone;
    return nextNode
      ? `MACHINERY NODE ${forgotten.nodes.length}/3 ACCEPTED`
      : "BURIED RELAY // LAST WATCH ROOM OPEN";
  }
  if (anchor.level === 2) {
    const advanced = puzzles.advanced;
    if (advanced.nodes.includes(anchor.id)) {
      return `${anchor.mechanism} ALREADY LINKED`;
    }
    advanced.nodes.push(anchor.id);
    const milestone = evaluateAdvancedProgress();
    if (milestone) return milestone;
    return advanced.powerRestored
      ? `CHAMBER NODE ${advanced.nodes.length}/4 LINKED`
      : `RELAY NODE ${advanced.nodes.length}/3 LINKED`;
  }
  if (puzzles.winchNodes.includes(anchor.id)) {
    return `${anchor.mechanism} ALREADY LINKED`;
  }
  puzzles.winchNodes.push(anchor.id);
  const milestone = evaluatePuzzleProgress();
  if (milestone) return milestone;
  if (!puzzles.powerRestored) {
    return `WINCH NODE ${puzzles.winchNodes.length}/3 LINKED`;
  }
  return `CHAMBER NODE ${puzzles.winchNodes.length}/4 LINKED // SEQUENCE REQUIRED`;
}

function calculateUnknownPresenceSignal() {
  const presence = world.unknownPresence;
  if (
    world.currentLevel !== 4 ||
    performance.now() > presence.visibleUntil
  ) {
    return 0;
  }
  const aim = getBolometerAim();
  const dx = presence.x - aim.originX;
  const dy = presence.y - aim.originY;
  const distance = Math.hypot(dx, dy);
  if (distance > 430) return 0;
  const targetAngle = Math.atan2(dy, dx);
  let angleDifference = Math.abs(targetAngle - aim.angle);
  angleDifference = Math.atan2(
    Math.sin(angleDifference),
    Math.cos(angleDifference),
  );
  const alignment = Math.max(0, 1 - Math.abs(angleDifference) / 0.8);
  const proximity = Math.max(0, 1 - distance / 430);
  return Math.round(86 * alignment * proximity);
}

function calculateShadowSignal() {
  const threat = world.shadowThreat;
  if (
    world.currentLevel !== 5 ||
    threat.state === "hidden" ||
    threat.state === "retreating"
  ) {
    return 0;
  }
  const aim = getBolometerAim();
  const dx = threat.x - aim.originX;
  const dy = threat.y - aim.originY;
  const distance = Math.hypot(dx, dy);
  const range = 610;
  if (distance > range) return 0;
  const targetAngle = Math.atan2(dy, dx);
  let angleDifference = Math.abs(targetAngle - aim.angle);
  angleDifference = Math.atan2(
    Math.sin(angleDifference),
    Math.cos(angleDifference),
  );
  const alignment = Math.max(0, 1 - Math.abs(angleDifference) / 0.82);
  const proximity = Math.max(0, 1 - distance / range);
  const strength = threat.state === "pursuing" ? 96 : threat.state === "warning" ? 84 : 72;
  return Math.round(strength * alignment * proximity);
}

function calculateAmbientHeat() {
  const aim = getBolometerAim();
  let heat = 4 + Math.sin(performance.now() * 0.0017) * 3;
  for (const target of bolometer.targets) {
    const dx = target.x - aim.originX;
    const dy = target.y - aim.originY;
    const distance = Math.hypot(dx, dy);
    if (distance < target.radius * 1.25) {
      const targetAngle = Math.atan2(dy, dx);
      let angleDifference = Math.abs(targetAngle - aim.angle);
      angleDifference = Math.atan2(
        Math.sin(angleDifference),
        Math.cos(angleDifference),
      );
      const alignment = Math.max(0, 1 - Math.abs(angleDifference) / 0.5);
      const proximity = Math.max(0, 1 - distance / (target.radius * 1.25));
      heat = Math.max(heat, target.intensity * alignment * proximity * 0.72);
    }
  }
  heat = Math.max(
    heat,
    calculateUnknownPresenceSignal(),
    calculateShadowSignal(),
  );
  return Math.round(Math.max(0, Math.min(100, heat)));
}

function updateBolometer(dt) {
  bolometer.aimingAngle = getBolometerAim().angle;
  bolometer.energy = Math.min(bolometer.maxEnergy, bolometer.energy + 7 * dt);
  if (!bolometer.lockedTarget) {
    bolometer.heat = calculateAmbientHeat();
  } else {
    const dx = bolometer.lockedTarget.x - player.x;
    const dy = bolometer.lockedTarget.y - player.y;
    const distance = Math.hypot(dx, dy);
    if (distance > bolometer.lockedTarget.radius * 1.8) {
      bolometer.lockedTarget = null;
      bolometer.cableLength = 0;
      bolometer.heat = calculateAmbientHeat();
    } else {
      bolometer.heat = Math.round(
        bolometer.lockedTarget.intensity *
          Math.max(0.35, 1 - distance / (bolometer.lockedTarget.radius * 2)),
      );
      bolometer.scanConfidence = Math.round(
        Math.max(0, 1 - distance / (bolometer.lockedTarget.radius * 1.8)) * 100,
      );
      bolometer.sensorReading =
        `${bolometer.lockedTarget.name} // ${bolometer.heat}%`;
    }
    bolometer.cableLength += (distance - bolometer.cableLength) * Math.min(1, dt * 5);
  }
  if (bolometer.tetherState === "connecting") {
    bolometer.tetherProgress = Math.min(1, bolometer.tetherProgress + dt * 2.4);
    if (bolometer.tetherProgress >= 1) {
      bolometer.tetherState = "connected";
      bolometer.cableLength = Math.hypot(
        bolometer.tetherAnchor.x - (player.x + player.w * 0.5),
        bolometer.tetherAnchor.y - (player.y + 18),
      );
      showMessage("TETHER LOCKED");
      playWinchSound("lock");
      if (
        tutorial.step === "tether" &&
        bolometer.tetherAnchor.id === "dock"
      ) {
        advanceTutorial("tether", "collect");
      } else if (tutorial.step === "tether") {
        showMessage("FIRST CONNECT THE DOCK LATCH");
      }
    }
  } else if (bolometer.tetherState === "searching") {
    bolometer.tetherProgress = Math.max(0, bolometer.tetherProgress - dt);
    if (bolometer.tetherProgress === 0) bolometer.tetherState = "disconnected";
  }

  if (bolometer.tetherState === "connected" && bolometer.tetherAnchor) {
    const originX = player.x + player.w * 0.5;
    const originY = player.y + 18;
    const distance = Math.hypot(
      bolometer.tetherAnchor.x - originX,
      bolometer.tetherAnchor.y - originY,
    );
    const slack = bolometer.cableLength - distance;
    const targetTension = Math.max(
      0,
      Math.min(100, 100 - slack * 2.2 + Math.abs(player.vx) * 0.08),
    );
    bolometer.tension += (targetTension - bolometer.tension) * Math.min(1, dt * 7);

    if (slack < -38 && Math.abs(player.vx) > 130) {
      player.vx *= 0.86;
      state.shake = Math.max(state.shake, bolometer.tension / 18);
    }
  } else {
    bolometer.tension *= Math.max(0, 1 - dt * 8);
  }
  bolometer.pulse = Math.max(0, bolometer.pulse - dt * 0.85);
}

function drawSensor(time) {
  const aim = getBolometerAim();
  bolometer.aimingAngle = aim.angle;

  context.save();
  context.translate(aim.originX, aim.originY);
  context.rotate(aim.angle);

  context.fillStyle = "#c0cbc6";
  context.fillRect(10, -3, 34, 6);
  context.fillStyle = "#59645f";
  context.fillRect(38, -7, 11, 14);

  if (bolometer.pulse > 0) {
    const radius = 48 + (1 - bolometer.pulse) * 210;
    context.save();
    context.rotate(-aim.angle);
    context.strokeStyle = `rgba(194, 220, 207, ${bolometer.pulse * 0.72})`;
    context.lineWidth = 2;
    context.beginPath();
    context.arc(0, 0, radius, -0.42, 0.42);
    context.stroke();
    context.restore();
  }

  context.restore();

  drawWinchCable(time);
  drawHeatSources(time);
}

function drawWinchCable(time) {
  for (const anchor of world.anchors) {
    const stormLinked =
      anchor.level === 4 && puzzles.storm.tethers.includes(anchor.id);
    const selected = bolometer.tetherAnchor === anchor;
    context.save();
    context.fillStyle =
      selected || stormLinked
        ? "rgba(191, 211, 201, 0.42)"
        : "rgba(110, 127, 119, 0.24)";
    context.beginPath();
    context.arc(anchor.x, anchor.y, 9, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle =
      selected || stormLinked ? "#aebfb6" : "#58665f";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(anchor.x, anchor.y, 18, 0, Math.PI * 2);
    context.stroke();

    if (selected || stormLinked) {
      bolometer.winchRotation += bolometer.mechanismActive ? 0.16 : 0.025;
      context.save();
      context.translate(anchor.x, anchor.y);
      context.rotate(bolometer.winchRotation);
      context.fillStyle = "#7e8d86";
      context.fillRect(-2, -14, 4, 28);
      context.fillRect(-14, -2, 28, 4);
      context.restore();
    }
    context.restore();
  }

  for (const id of puzzles.storm.tethers) {
    const anchor = world.anchors.find((value) => value.id === id);
    if (!anchor) continue;
    const hubX = id === "eye-relay" ? world.stormExitX : 10650;
    const hubY = id === "eye-relay" ? 266 : 190;
    context.strokeStyle = "rgba(185, 207, 196, 0.52)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(anchor.x, anchor.y);
    context.quadraticCurveTo(
      (anchor.x + hubX) * 0.5,
      Math.min(anchor.y, hubY) - 30 + Math.sin(time * 0.003 + anchor.x) * 5,
      hubX,
      hubY,
    );
    context.stroke();
  }

  if (!bolometer.tetherAnchor) return;
  const originX = player.x + player.w * 0.5;
  const originY = player.y + 18;
  const target = bolometer.tetherAnchor;
  const connection =
    bolometer.tetherState === "connected"
      ? 1
      : bolometer.tetherProgress;
  const endX = originX + (target.x - originX) * connection;
  const endY = originY + (target.y - originY) * connection;
  const tensionOffset =
    bolometer.tetherState === "connected"
      ? Math.sin(time * (0.008 + bolometer.tension * 0.00018)) *
        (2 + bolometer.tension * 0.05)
      : 0;
  context.save();
  context.strokeStyle =
    bolometer.tetherState === "connected"
      ? `rgba(207, 220, 213, ${0.72 + bolometer.tension * 0.002})`
      : "rgba(191, 210, 201, 0.62)";
  context.lineWidth = bolometer.tetherState === "connected" ? 2 : 1.5;
  context.setLineDash([7, 5]);
  context.beginPath();
  context.moveTo(originX, originY);
  context.bezierCurveTo(
    originX + (endX - originX) * 0.35,
    originY - 28 + tensionOffset,
    originX + (endX - originX) * 0.72,
    endY - 22 + tensionOffset,
    endX,
    endY,
  );
  context.stroke();
  context.setLineDash([]);
  context.fillStyle = "#cbd8d2";
  context.beginPath();
  context.arc(target.x, target.y, 5, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawHeatSources(time) {
  for (const target of bolometer.targets) {
    const dx = target.x - (player.x + player.w * 0.5);
    const dy = target.y - (player.y + 18);
    const distance = Math.hypot(dx, dy);
    const shouldReveal = target.discovered || bolometer.lockedTarget === target;
    if (!shouldReveal && distance > target.radius) continue;

    context.save();
    const heatLevel = bolometer.lockedTarget === target
      ? 1
      : Math.max(0, 1 - distance / target.radius);
    const pulse = 0.75 + Math.sin(time * 0.004 + target.phase) * 0.25;
    context.globalAlpha = target.discovered ? 0.48 + heatLevel * 0.42 : heatLevel * pulse;
    context.fillStyle =
      target.strength === "HIGH"
        ? "#d2d4ba"
        : target.strength === "MEDIUM"
          ? "#b8d1c4"
          : "#91aaa0";
    context.beginPath();
    context.arc(target.x, target.y, 5 + heatLevel * 4, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle =
      target.strength === "HIGH"
        ? `rgba(210, 212, 186, ${0.35 + heatLevel * 0.6})`
        : `rgba(174, 204, 190, ${0.25 + heatLevel * 0.55})`;
    context.lineWidth = bolometer.lockedTarget === target ? 2.5 : 1.5;
    context.beginPath();
    context.arc(target.x, target.y, 14 + heatLevel * 12 + pulse * 3, 0, Math.PI * 2);
    context.stroke();

    if (target.discovered) {
      context.globalAlpha = 0.7;
      context.fillStyle = "#c7d2cd";
      context.font = "700 9px 'Segoe UI', sans-serif";
      context.textAlign = "center";
      context.fillText(`${target.name} // ${target.intensity}%`, target.x, target.y - 30);
    }
    context.restore();
  }
}

function drawHeatIndicator() {
  context.save();
  context.fillStyle = "rgba(5, 8, 8, 0.88)";
  context.fillRect(24, 100, 236, 98);
  context.strokeStyle = "rgba(157, 172, 164, 0.16)";
  context.strokeRect(24.5, 100.5, 235, 97);
  context.fillStyle = "#87958f";
  context.font = "600 10px 'Segoe UI', sans-serif";
  context.textAlign = "left";
  context.fillText("THERMAL RETURN", 42, 123);

  for (let i = 0; i < 12; i++) {
    const active = bolometer.heat >= (i + 1) / 12 * 100;
    context.fillStyle = active ? (i > 8 ? "#d4d8c5" : "#9eb7aa") : "#26302d";
    context.fillRect(42 + i * 14, 136, 10, 22);
  }

  context.fillStyle = bolometer.lockedTarget ? "#cbd6d0" : "#68766f";
  context.font = "700 12px 'Segoe UI', sans-serif";
  context.fillText(
    bolometer.lockedTarget ? `LOCK  ${bolometer.heat}%` : `SCAN  ${bolometer.heat}%`,
    42,
    168,
  );
  context.fillStyle = "#68766f";
  context.font = "700 8px 'Segoe UI', sans-serif";
  context.fillText(
    `${bolometer.sensorStatus} // CONF ${bolometer.scanConfidence}%`,
    42,
    184,
  );
  context.restore();
}

function drawPuzzleHud() {
  context.save();
  context.fillStyle = "rgba(5, 8, 8, 0.88)";
  context.fillRect(24, 264, 236, 152);
  context.strokeStyle = "rgba(157, 172, 164, 0.16)";
  context.strokeRect(24.5, 264.5, 235, 151);
  context.fillStyle = "#87958f";
  context.font = "600 10px 'Segoe UI', sans-serif";
  context.textAlign = "left";
  if (world.currentLevel === 5) {
    const heart = puzzles.heart;
    context.fillText("LEVEL 5 // THE WHALE'S HEART", 42, 284);

    context.fillStyle = "#26302d";
    context.fillRect(42, 295, 176, 5);
    context.fillStyle = heart.solved ? "#b8cbc1" : "#84958d";
    context.fillRect(
      42,
      295,
      176 * (heart.solved ? 1 : heart.entered.length / 3),
      5,
    );
    context.fillStyle = "#aab7b1";
    context.font = "700 9px 'Segoe UI', sans-serif";
    context.fillText(
      heart.solved
        ? "CENTRAL HEAT // CONFIRMED"
        : `NEXT PULSE // ${heart.expectedSensors[heart.entered.length].toUpperCase()}`,
      42,
      315,
    );
    context.fillStyle = "#78867f";
    context.font = "700 8px 'Segoe UI', sans-serif";
    context.fillText("SCAN // ECHO > VENT > HEART", 42, 334);
    context.fillText("NODES // VANE > WHEEL > BELL > CONDUIT", 42, 350);
    context.fillStyle = heart.machineryRestored ? "#b8cbc1" : "#68766f";
    context.font = "700 9px 'Segoe UI', sans-serif";
    context.fillText(
      heart.machineryRestored
        ? "ANCIENT MACHINERY // RESTORED"
        : `MACHINERY // ${heart.nodes.length}/4 NODES + SIGNAL`,
      42,
      368,
    );
    context.fillStyle = heart.chamberOpen ? "#d2d4ba" : "#68766f";
    context.fillText(
      heart.chamberOpen ? "FINAL CHAMBER // OPEN" : "FINAL CHAMBER // SEALED",
      42,
      386,
    );
    const threatState = world.shadowThreat.state;
    context.fillStyle =
      threatState === "warning" || threatState === "pursuing"
        ? "#c1ae91"
        : heart.complete
          ? "#bdc9c3"
          : "#68766f";
    context.fillText(
      threatState === "warning" || threatState === "pursuing"
        ? "SHADOW LOCK // MOVE"
        : threatState === "stalking"
          ? "UNKNOWN MASS // STALKING"
          : heart.complete
            ? "THE SKY // REMEMBERS"
            : "HEART TERMINAL // AWAITING",
      42,
      404,
    );
    context.fillStyle = "#56615c";
    context.font = "500 7px 'Segoe UI', sans-serif";
    context.fillText("LMB SCAN  //  RMB TETHER  //  E ENGAGE", 42, 414);
    context.restore();
    return;
  }

  if (world.currentLevel === 4) {
    const storm = puzzles.storm;
    context.fillText("LEVEL 4 // STORM CHAMBER", 42, 284);

    context.fillStyle = "#26302d";
    context.fillRect(42, 295, 176, 5);
    context.fillStyle = storm.solved ? "#b8cbc1" : "#84958d";
    context.fillRect(
      42,
      295,
      176 * (storm.solved ? 1 : storm.entered.length / 4),
      5,
    );
    context.fillStyle = "#aab7b1";
    context.font = "700 9px 'Segoe UI', sans-serif";
    context.fillText(
      storm.solved
        ? "STORM SIGNAL // LOCKED"
        : `NEXT PHASE // ${storm.expectedSensors[storm.entered.length].toUpperCase()}`,
      42,
      315,
    );
    context.fillStyle = "#78867f";
    context.font = "700 8px 'Segoe UI', sans-serif";
    context.fillText("SCAN // LOW > BRIDGE > COIL > HEART", 42, 334);
    context.fillText("LINES // MOOR > ROD > GATE", 42, 350);
    context.fillStyle = storm.shieldStable ? "#b8cbc1" : "#68766f";
    context.font = "700 9px 'Segoe UI', sans-serif";
    context.fillText(
      storm.shieldStable
        ? "STORM SHIELD // STABLE"
        : `SHIELD // ${Math.min(storm.tethers.length, 3)}/3 LINES + SIGNAL`,
      42,
      368,
    );
    context.fillStyle = storm.exitOpen ? "#d2d4ba" : "#68766f";
    context.fillText(
      storm.exitOpen ? "STORM EXIT // OPEN" : "EXIT // NEED SHIELD + EYE RELAY",
      42,
      386,
    );
    const presenceRecentlySeen =
      performance.now() < world.unknownPresence.afterimageUntil;
    context.fillStyle = presenceRecentlySeen ? "#bdc9c3" : "#68766f";
    context.fillText(
      presenceRecentlySeen
        ? "UNKNOWN MASS // IN THE BLACKOUT"
        : "UNKNOWN MASS // NO SIGNATURE",
      42,
      404,
    );
    context.fillStyle = "#56615c";
    context.font = "500 7px 'Segoe UI', sans-serif";
    context.fillText("LMB SCAN  //  RMB TETHER  //  E ENGAGE", 42, 414);
    context.restore();
    return;
  }

  if (world.currentLevel === 3) {
    const forgotten = puzzles.forgotten;
    context.fillText("LEVEL 3 // FORGOTTEN SIGNAL", 42, 284);

    context.fillStyle = "#26302d";
    context.fillRect(42, 295, 176, 5);
    context.fillStyle = forgotten.solved ? "#b8cbc1" : "#84958d";
    context.fillRect(
      42,
      295,
      176 * (forgotten.solved ? 1 : forgotten.entered.length / 4),
      5,
    );
    context.fillStyle = "#aab7b1";
    context.font = "700 9px 'Segoe UI', sans-serif";
    context.fillText(
      forgotten.solved
        ? "THERMAL ORDER // COMPLETE"
        : `NEXT RETURN // ${forgotten.expectedSensors[forgotten.entered.length].toUpperCase()}`,
      42,
      315,
    );

    context.fillStyle = "#78867f";
    context.font = "700 8px 'Segoe UI', sans-serif";
    context.fillText("SCAN // COLD > CORE > ECHO > HEART", 42, 336);
    context.fillText("NODES // VALVE > CRANK > BELL", 42, 352);
    context.fillStyle = forgotten.powerRestored ? "#b8cbc1" : "#68766f";
    context.font = "700 9px 'Segoe UI', sans-serif";
    context.fillText(
      forgotten.powerRestored
        ? "MACHINERY // POWER RESTORED"
        : `MACHINERY // ${forgotten.nodes.length}/3 NODES`,
      42,
      370,
    );
    context.fillStyle = forgotten.passageOpen ? "#b8cbc1" : "#68766f";
    context.fillText(
      forgotten.passageOpen
        ? "HIDDEN PASSAGE // OPEN"
        : "PASSAGE // SIGNAL + POWER",
      42,
      388,
    );
    context.fillStyle = forgotten.chamberOpen ? "#d2d4ba" : "#68766f";
    context.fillText(
      forgotten.chamberOpen
        ? "LAST WATCH ROOM // OPEN"
        : "LAST WATCH ROOM // SEALED",
      42,
      404,
    );
    context.fillStyle = "#56615c";
    context.font = "500 7px 'Segoe UI', sans-serif";
    context.fillText("LMB SCAN  //  RMB TETHER  //  E ENGAGE", 42, 414);
    context.restore();
    return;
  }

  if (world.currentLevel === 2) {
    const advanced = puzzles.advanced;
    context.fillText("LEVEL 2 // ECHO > CORE > STORM", 42, 284);

    context.fillStyle = "#26302d";
    context.fillRect(42, 295, 176, 5);
    context.fillStyle = advanced.solved ? "#b8cbc1" : "#84958d";
    context.fillRect(
      42,
      295,
      176 * (advanced.solved ? 1 : advanced.entered.length / 3),
      5,
    );
    context.fillStyle = "#aab7b1";
    context.font = "700 9px 'Segoe UI', sans-serif";
    context.fillText(
      advanced.solved
        ? "RELAY ORDER // COMPLETE"
        : `NEXT SENSOR // ${advanced.expected[advanced.entered.length].toUpperCase()}`,
      42,
      315,
    );

    context.fillStyle = advanced.powerRestored ? "#b8cbc1" : "#68766f";
    context.fillText(
      advanced.powerRestored
        ? "STORM POWER // RESTORED"
        : `POWER // NEEDS 3 RELAYS (${advanced.nodes.length}/3)`,
      42,
      336,
    );
    context.fillStyle = advanced.bulkheadOpen ? "#b8cbc1" : "#68766f";
    context.fillText(
      advanced.bulkheadOpen
        ? "RELAY BULKHEAD // OPEN"
        : "BULKHEAD // NEEDS ORDER + POWER",
      42,
      356,
    );
    context.fillStyle = advanced.chamberOpen ? "#d2d4ba" : "#68766f";
    context.fillText(
      advanced.chamberOpen
        ? "STORM CHAMBER // UNSEALED"
        : `CHAMBER // NEEDS 4 NODES (${advanced.nodes.length}/4)`,
      42,
      376,
    );
    context.fillStyle = "#56615c";
    context.font = "500 8px 'Segoe UI', sans-serif";
    context.fillText("LMB SCAN  //  RMB TETHER  //  E ENGAGE", 42, 396);
    context.restore();
    return;
  }

  context.fillText("PUZZLE // SCAN WEAK > CORE > LIVING", 42, 284);

  context.fillStyle = "#26302d";
  context.fillRect(42, 295, 176, 5);
  const sequenceProgress =
    puzzles.sequence.solved ? 1 : puzzles.sequence.entered.length / 3;
  context.fillStyle = puzzles.sequence.solved ? "#b8cbc1" : "#84958d";
  context.fillRect(42, 295, 176 * sequenceProgress, 5);
  context.fillStyle = "#aab7b1";
  context.font = "700 9px 'Segoe UI', sans-serif";
  context.fillText(
    puzzles.sequence.solved
      ? "SENSOR ORDER // COMPLETE"
      : `NEXT SENSOR // ${puzzles.sequence.expected[puzzles.sequence.entered.length].toUpperCase()}`,
    42,
    315,
  );

  context.fillStyle = puzzles.powerRestored ? "#b8cbc1" : "#68766f";
  context.fillText(
    puzzles.powerRestored
      ? "POWER // RESTORED"
      : `POWER // NEEDS ${puzzles.winchNodes.length}/3 NODES`,
    42,
    336,
  );
  context.fillStyle = puzzles.firstDoorOpen ? "#b8cbc1" : "#68766f";
  context.fillText(
    puzzles.firstDoorOpen
      ? "DOCK LATCH // OPEN"
      : "DOCK LATCH // NEEDS ORDER + POWER",
    42,
    356,
  );
  context.fillStyle = puzzles.hiddenChamberOpen ? "#d2d4ba" : "#68766f";
  context.fillText(
    puzzles.hiddenChamberOpen
      ? "CHAMBER // UNSEALED"
      : `CHAMBER // NEEDS 4 NODES (${puzzles.winchNodes.length}/4)`,
    42,
    376,
  );
  context.fillStyle = "#56615c";
  context.font = "500 8px 'Segoe UI', sans-serif";
  context.fillText("LMB SCAN  //  RMB TETHER  //  E ENGAGE", 42, 396);
  context.restore();
}

function getObjectiveStatus() {
  const sequence = puzzles.sequence;
  const advanced = puzzles.advanced;
  const forgotten = puzzles.forgotten;
  const storm = puzzles.storm;
  const heart = puzzles.heart;
  if (world.currentLevel === 1) {
    if (!sequence.solved) {
      return {
        title: "STARTER ROUTE",
        objective: "SCAN THERMAL ORDER",
        progress: sequence.entered.length / sequence.expected.length,
      };
    }
    if (puzzles.winchNodes.length < 4) {
      return {
        title: "STARTER ROUTE",
        objective: "LINK WINCH NODES",
        progress: 0.35 + puzzles.winchNodes.length / 4 * 0.65,
      };
    }
    return { title: "STARTER ROUTE", objective: "CHAMBER UNSEALED", progress: 1 };
  }
  if (world.currentLevel === 2) {
    if (!advanced.solved) {
      return {
        title: "MULTI-NODE DOCK",
        objective: "SCAN THREE HEAT RETURNS",
        progress: advanced.entered.length / advanced.expected.length * 0.4,
      };
    }
    if (advanced.nodes.length < 4) {
      return {
        title: "MULTI-NODE DOCK",
        objective: "CONNECT FOUR RELAYS",
        progress: 0.4 + advanced.nodes.length / 4 * 0.6,
      };
    }
    return { title: "MULTI-NODE DOCK", objective: "CHAMBER OPEN", progress: 1 };
  }
  if (world.currentLevel === 3) {
    if (!forgotten.solved) {
      return {
        title: "THE FORGOTTEN DOCK",
        objective: "TRACE FOUR HEAT ECHOES",
        progress: forgotten.entered.length / forgotten.expectedSensors.length * 0.45,
      };
    }
    if (!forgotten.chamberOpen) {
      return {
        title: "THE FORGOTTEN DOCK",
        objective: "RESTORE THE BURIED RELAY",
        progress: 0.45 + forgotten.nodes.length / 4 * 0.55,
      };
    }
    return { title: "THE FORGOTTEN DOCK", objective: "LAST WATCH ROOM OPEN", progress: 1 };
  }
  if (world.currentLevel === 4) {
    if (!storm.solved) {
      return {
        title: "STORM CHAMBER",
        objective: "SCAN FOUR STORM RETURNS",
        progress: storm.entered.length / storm.expectedSensors.length * 0.45,
      };
    }
    if (!storm.exitOpen) {
      return {
        title: "STORM CHAMBER",
        objective: "STABILIZE THE TETHER EYE",
        progress: 0.45 + storm.tethers.length / 4 * 0.55,
      };
    }
    return { title: "STORM CHAMBER", objective: "REACH THE STORM EXIT", progress: 1 };
  }
  if (!heart.solved) {
    return {
      title: "THE WHALE'S HEART",
      objective: "TRACE THE CENTRAL HEAT",
      progress: heart.entered.length / heart.expectedSensors.length * 0.4,
    };
  }
  if (!heart.machineryRestored) {
    return {
      title: "THE WHALE'S HEART",
      objective: "RESTORE FOUR ANCIENT NODES",
      progress: 0.4 + heart.nodes.length / 4 * 0.5,
    };
  }
  if (!heart.complete) {
    return {
      title: "THE WHALE'S HEART",
      objective: "ENTER THE FINAL CHAMBER",
      progress: 0.9,
    };
  }
  return { title: "THE WHALE'S HEART", objective: "ARCHIVE MEMORY COMPLETE", progress: 1 };
}

function drawObjectiveHud() {
  const objective = getObjectiveStatus();
  const completed = world.completedLevels.length;
  context.save();
  context.fillStyle = "rgba(5, 8, 8, 0.88)";
  context.fillRect(710, 100, 226, 90);
  context.strokeStyle = "rgba(157, 172, 164, 0.16)";
  context.strokeRect(710.5, 100.5, 225, 89);
  context.textAlign = "left";
  context.fillStyle = "#87958f";
  context.font = "600 9px 'Segoe UI', sans-serif";
  context.fillText("CURRENT OBJECTIVE", 726, 118);
  context.fillStyle = "#bac6c0";
  context.font = "700 9px 'Segoe UI', sans-serif";
  context.fillText(
    `LEVEL ${world.currentLevel} // ${objective.title}`,
    726,
    135,
    194,
  );
  context.fillStyle = "#d0d8d4";
  context.font = "600 9px 'Segoe UI', sans-serif";
  context.fillText(objective.objective, 726, 152, 194);
  context.fillStyle = "#303936";
  context.fillRect(726, 163, 194, 5);
  context.fillStyle = "#a9bbb3";
  context.fillRect(726, 163, 194 * Math.max(0, Math.min(1, objective.progress)), 5);
  context.fillStyle = "#68766f";
  context.font = "600 8px 'Segoe UI', sans-serif";
  context.fillText(`CAMPAIGN // ${completed}/5 LEVELS COMPLETE`, 726, 182);
  context.restore();
}

function drawWorldHud(time) {
  drawWindIndicator(time);
  drawTokenCounter();
  context.save();
  context.fillStyle = "rgba(5, 8, 8, 0.82)";
  context.fillRect(24, 24, 236, 66);
  context.strokeStyle = "rgba(157, 172, 164, 0.16)";
  context.strokeRect(24.5, 24.5, 235, 65);
  context.fillStyle = "#87958f";
  context.font = "600 9px 'Segoe UI', sans-serif";
  context.textAlign = "left";
  context.fillText("SUIT INTEGRITY", 42, 42);
  context.fillText("BOLOMETER ENERGY", 42, 73);

  context.fillStyle = "#303936";
  context.fillRect(42, 48, 176, 5);
  context.fillStyle =
    player.health > 35 ? "#a9bbb3" : player.health > 15 ? "#baaF9b" : "#c27f76";
  context.fillRect(
    42,
    48,
    176 * player.health / player.maxHealth,
    5,
  );
  context.fillStyle = "#303936";
  context.fillRect(42, 79, 176, 5);
  context.fillStyle = bolometer.energy > 18 ? "#a9bbb3" : "#7c625d";
  context.fillRect(
    42,
    79,
    176 * bolometer.energy / bolometer.maxEnergy,
    5,
  );
  context.fillStyle = "#9aa8a2";
  context.textAlign = "right";
  context.font = "700 8px 'Segoe UI', sans-serif";
  context.fillText(
    `${Math.ceil(player.health)}/${player.maxHealth}`,
    218,
    42,
  );
  context.fillText(
    `${Math.round(bolometer.energy)}/${bolometer.maxEnergy}`,
    218,
    73,
  );
  context.restore();

  drawHeatIndicator();
  drawPuzzleHud();
  drawObjectiveHud();
  drawTutorial(time);

  context.save();
  context.fillStyle = "rgba(5, 8, 8, 0.88)";
  context.fillRect(24, 188, 236, 66);
  context.strokeStyle = "rgba(157, 172, 164, 0.16)";
  context.strokeRect(24.5, 188.5, 235, 65);
  context.fillStyle = "#87958f";
  context.font = "600 10px 'Segoe UI', sans-serif";
  context.textAlign = "left";
  context.fillText("WINCH // CABLE", 42, 211);
  context.fillStyle =
    bolometer.tetherState === "connected"
      ? "#b8cbc1"
      : bolometer.tetherState === "connecting"
        ? "#9aa8a2"
        : "#68766f";
  context.font = "700 12px 'Segoe UI', sans-serif";
  context.fillText(bolometer.tetherState.toUpperCase(), 42, 232);

  context.fillStyle = "#303936";
  context.fillRect(42, 239, 176, 5);
  context.fillStyle =
    bolometer.tension > 72
      ? "#c9a5a0"
      : bolometer.tension > 38
        ? "#baaF9b"
        : "#94aaa0";
  context.fillRect(42, 239, 176 * bolometer.tension / 100, 5);
  context.restore();

  context.fillStyle = "#68746f";
  context.font = "600 10px 'Segoe UI', sans-serif";
  context.textAlign = "right";
  context.fillText("LMB TETHER  //  E INTERACT  //  R RESET", 936, 516);
}

function drawMessage() {
  if (performance.now() >= state.messageUntil) return;
  context.save();
  context.fillStyle = "rgba(8, 11, 11, 0.94)";
  context.fillRect(318, 472, 324, 38);
  context.strokeStyle = "rgba(155, 170, 163, 0.2)";
  context.strokeRect(318.5, 472.5, 323, 37);
  context.fillStyle = "#cbd4cf";
  context.font = "600 12px 'Segoe UI', sans-serif";
  context.textAlign = "center";
  context.fillText(state.message, 480, 496);
  context.restore();
}

function drawCinematic(time) {
  const cinematic = state.cinematic;
  if (!cinematic.active) return;

  context.save();
  context.fillStyle = "rgba(2, 5, 5, 0.82)";
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.fillStyle = "rgba(0, 0, 0, 0.88)";
  context.fillRect(0, 0, WIDTH, 70);
  context.fillRect(0, HEIGHT - 70, WIDTH, 70);

  const glow = context.createRadialGradient(480, 270, 12, 480, 270, 350);
  glow.addColorStop(0, `rgba(122, 158, 137, ${0.07 + Math.sin(time * 0.001) * 0.02})`);
  glow.addColorStop(1, "rgba(25, 38, 32, 0)");
  context.fillStyle = glow;
  context.fillRect(80, 80, 800, 380);

  context.textAlign = "center";
  context.fillStyle = "#7e9387";
  context.font = "700 10px 'Segoe UI', sans-serif";
  context.fillText(
    cinematic.kind === "ending"
      ? "ABYSSAL ARCHIVE // FINAL MEMORY"
      : cinematic.kind === "chapter"
        ? "ABYSSAL ARCHIVE // TRANSIT LOG"
        : "DIVE LOG // THE WHALE'S HEART",
    WIDTH / 2,
    156,
  );

  const words = cinematic.pages[cinematic.index].split(" ");
  const lines = [];
  let line = "";
  context.font = "500 17px Georgia, serif";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > 730) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  context.fillStyle = "#d0dad4";
  context.font = "500 17px Georgia, serif";
  lines.forEach((text, index) => {
    context.fillText(text, WIDTH / 2, 245 + index * 28);
  });

  context.fillStyle = "#697a70";
  context.font = "700 9px 'Segoe UI', sans-serif";
  context.fillText(
    `${cinematic.index + 1} / ${cinematic.pages.length}`,
    WIDTH / 2,
    363,
  );
  context.fillStyle = "#9baaa1";
  context.fillText("PRESS E / SPACE / CLICK TO CONTINUE", WIDTH / 2, 410);
  context.restore();
}

function endScreenItems() {
  return state.screen === "victory"
    ? [
        { label: "NEW GAME", action: "new" },
        { label: "MAIN MENU", action: "menu" },
      ]
    : [
        { label: "RETRY CHECKPOINT", action: "retry" },
        { label: "MAIN MENU", action: "menu" },
      ];
}

function endScreenRect(index) {
  return { x: 300, y: 326 + index * 54, w: 360, h: 42 };
}

function activateEndScreenItem(index) {
  const item = endScreenItems()[index];
  if (!item) return;
  if (item.action === "new") {
    startNewGame();
    switchScreen("game");
  } else if (item.action === "retry") {
    resetPlayer("CHECKPOINT RESTORED");
    switchScreen("game");
  } else {
    goBack();
  }
}

function drawEndScreen(time) {
  const victory = state.screen === "victory";
  context.save();
  context.fillStyle = "rgba(2, 4, 4, 0.82)";
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.fillStyle = "rgba(5, 8, 8, 0.94)";
  context.fillRect(170, 104, 620, 334);
  context.strokeStyle = "rgba(164, 183, 173, 0.24)";
  context.strokeRect(170.5, 104.5, 619, 333);
  context.textAlign = "center";
  context.fillStyle = victory ? "#bdcec4" : "#c29c92";
  context.font = "700 10px 'Segoe UI', sans-serif";
  context.fillText(
    victory ? "ABYSSAL ARCHIVE // SIGNAL RESTORED" : "ABYSSAL ARCHIVE // FIELD FAILURE",
    WIDTH / 2,
    151,
  );
  context.fillStyle = "#e0e5e2";
  context.font = "700 31px Georgia, serif";
  context.shadowColor = victory ? "#98b7a4" : "#a06d63";
  context.shadowBlur = 4 + (Math.sin(time * 0.002) + 1) * 2;
  context.fillText(victory ? "THE SKY REMEMBERS" : "SIGNAL LOST", WIDTH / 2, 195);
  context.shadowBlur = 0;
  context.fillStyle = "#899791";
  context.font = "500 12px 'Segoe UI', sans-serif";
  context.fillText(
    victory
      ? "THE FIVE DOCKS SING. THE CLOUD SEA HOLDS."
      : `SUIT INTEGRITY FAILED // CHECKPOINT ${world.checkpoint.level}`,
    WIDTH / 2,
    226,
  );
  context.fillStyle = "#69766f";
  context.font = "500 11px 'Segoe UI', sans-serif";
  context.fillText(
    victory
      ? "THE ARCHIVE IS COMPLETE. THE WHALE IS FREE TO CARRY THE SKY."
      : "YOUR FIELD LOG AND PUZZLE PROGRESS ARE PRESERVED.",
    WIDTH / 2,
    251,
  );

  endScreenItems().forEach((item, index) => {
    const rect = endScreenRect(index);
    const active = state.endScreenSelection === index;
    context.fillStyle = active
      ? "rgba(172, 188, 180, 0.12)"
      : "rgba(70, 82, 77, 0.08)";
    context.fillRect(rect.x, rect.y, rect.w, rect.h);
    context.strokeStyle = active
      ? "rgba(183, 198, 190, 0.48)"
      : "rgba(120, 137, 128, 0.18)";
    context.strokeRect(rect.x + 0.5, rect.y + 0.5, rect.w - 1, rect.h - 1);
    context.fillStyle = active ? "#e1e8e3" : "#8d9993";
    context.font = active
      ? "700 13px 'Segoe UI', sans-serif"
      : "600 12px 'Segoe UI', sans-serif";
    context.fillText(item.label, WIDTH / 2, rect.y + 26);
  });
  context.fillStyle = "#56635c";
  context.font = "600 8px 'Segoe UI', sans-serif";
  context.fillText("ARROWS // SELECT     ENTER // CONFIRM     ESC // MENU", WIDTH / 2, 421);
  context.restore();
}

function activateMainItem(index) {
  startAmbience();
  const action = mainItems[index].action;
  state.clickPulse = 1;
  if (action === "new") {
    startNewGame();
    switchScreen("game");
  } else if (action === "continue") {
    if (loadGame()) {
      switchScreen(puzzles.heart.complete ? "victory" : "game");
    }
  } else if (action === "settings") switchScreen("settings");
  else if (action === "controls") switchScreen("controls");
  else if (action === "credits") switchScreen("credits");
  else if (action === "exit") showMessage("EXIT REQUESTED");
}

function goBack() {
  if (state.screen === "game") saveGame();
  if (state.screen === "failure") resetPlayer("CHECKPOINT STORED");
  state.cinematic.active = false;
  if (world.currentLevel === 5) {
    world.shadowThreat.state = "hidden";
    world.shadowThreat.nextAt = performance.now() + 6000;
    world.heartSurge.state = "idle";
    world.heartSurge.nextAt = performance.now() + 6500;
  }
  switchScreen("main");
  saveSettings();
}

function draw(time) {
  const dt = Math.min(0.033, (time - lastTime) / 1000);
  lastTime = time;
  if (state.screen === "game") updatePlayer(dt, time);
  playDistantSound(time);
  state.fade = Math.max(0, state.fade - dt * 3.2);
  state.clickPulse = Math.max(0, state.clickPulse - dt * 3.5);

  context.save();
  if (state.settings.screenShake && state.shake > 0) {
    context.translate(Math.sin(time * 0.04) * state.shake, Math.cos(time * 0.045) * state.shake);
    state.shake *= 0.88;
  }
  if (state.clickPulse > 0) {
    context.translate(0, Math.sin(state.clickPulse * Math.PI) * -2);
  }

  drawBackground(time);
  if (state.screen === "main") drawMainMenu(time);
  if (state.screen === "settings") drawSettings();
  if (state.screen === "controls") drawControls();
  if (state.screen === "credits") drawCredits();
  if (state.screen === "game") {
    drawWorld(time);
    drawCinematic(time);
  } else if (state.screen === "victory" || state.screen === "failure") {
    drawWorld(time);
    drawEndScreen(time);
  }
  if (!state.cinematic.active) drawMessage();
  context.restore();

  if (state.fade > 0) {
    context.save();
    context.fillStyle = `rgba(4, 6, 6, ${state.fade})`;
    context.fillRect(0, 0, WIDTH, HEIGHT);
    context.restore();
  }
  const brightness = state.settings.brightness;
  if (brightness < 100) {
    context.save();
    context.fillStyle = `rgba(0, 0, 0, ${(100 - brightness) / 100 * 0.72})`;
    context.fillRect(0, 0, WIDTH, HEIGHT);
    context.restore();
  } else if (brightness > 100) {
    context.save();
    context.fillStyle = `rgba(255, 255, 255, ${(brightness - 100) / 100 * 0.3})`;
    context.fillRect(0, 0, WIDTH, HEIGHT);
    context.restore();
  }
  requestAnimationFrame(draw);
}

canvas.addEventListener("mousemove", (event) => {
  const point = getScalePoint(event);
  if (state.screen === "game") {
    if (state.rawMouse) {
      const sensitivity = state.settings.mouseSensitivity / 100;
      state.mouse = {
        x: Math.max(
          0,
          Math.min(WIDTH, state.mouse.x + (point.x - state.rawMouse.x) * sensitivity),
        ),
        y: Math.max(
          0,
          Math.min(HEIGHT, state.mouse.y + (point.y - state.rawMouse.y) * sensitivity),
        ),
      };
    } else {
      state.mouse = point;
    }
    state.rawMouse = point;
  } else {
    state.mouse = point;
    state.rawMouse = point;
  }
  if (state.screen === "settings" && state.draggingSetting) {
    updateSettingSlider(point);
  }
  state.hovered = -1;
  if (
    state.screen === "game" &&
    tutorial.step === "aim" &&
    tutorial.aimOrigin &&
    Math.hypot(
      state.mouse.x - tutorial.aimOrigin.x,
      state.mouse.y - tutorial.aimOrigin.y,
    ) >= 20
  ) {
    advanceTutorial("aim", "activate");
  }
  if (state.screen === "main") {
    mainItems.forEach((_, index) => {
      if (pointInRect(state.mouse, menuRect(index))) state.hovered = index;
    });
  } else if (state.screen === "victory" || state.screen === "failure") {
    endScreenItems().forEach((_, index) => {
      if (pointInRect(state.mouse, endScreenRect(index))) {
        state.endScreenSelection = index;
      }
    });
  }
});

canvas.addEventListener("mouseleave", () => {
  state.mouse = { x: -100, y: -100 };
  state.rawMouse = null;
  state.hovered = -1;
});

canvas.addEventListener("click", (event) => {
  const point = getScalePoint(event);
  if (state.screen === "game") {
    if (state.cinematic.active) {
      advanceCinematic();
      return;
    }
    activateSensor();
    return;
  }
  if (state.screen === "main") {
    mainItems.forEach((_, index) => {
      if (pointInRect(point, menuRect(index))) activateMainItem(index);
    });
    return;
  }
  if (state.screen === "victory" || state.screen === "failure") {
    endScreenItems().forEach((_, index) => {
      if (pointInRect(point, endScreenRect(index))) activateEndScreenItem(index);
    });
    return;
  }
  if (state.screen === "settings") {
    if (updateSettingSlider(point, true)) return;
    if (pointInRect(point, { x: 390, y: 389, w: 66, h: 26 })) {
      state.settings.screenShake = !state.settings.screenShake;
      saveSettings();
    }
    if (pointInRect(point, { x: 700, y: 389, w: 66, h: 26 })) {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {
          showMessage("COULD NOT EXIT FULLSCREEN");
        });
      } else if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {
          showMessage("FULLSCREEN UNAVAILABLE");
        });
      } else {
        showMessage("FULLSCREEN UNAVAILABLE");
      }
    }
  }
  if (pointInRect(point, { x: 112, y: 421, w: 156, h: 40 })) goBack();
});

canvas.addEventListener("contextmenu", (event) => {
  event.preventDefault();
});

canvas.addEventListener("mousedown", (event) => {
  if (state.screen === "settings" && event.button === 0) {
    const point = getScalePoint(event);
    if (updateSettingSlider(point)) {
      state.draggingSetting = "slider";
      event.preventDefault();
      return;
    }
  }
  if (state.screen === "game" && !state.cinematic.active && event.button === 2) {
    event.preventDefault();
    startAmbience();
    shootTether();
  }
});

window.addEventListener("mouseup", () => {
  if (state.draggingSetting) {
    state.draggingSetting = "";
    saveSettings();
  }
});

document.addEventListener("fullscreenchange", () => {
  state.settings.fullscreen = Boolean(document.fullscreenElement);
  saveSettings();
});

window.addEventListener("keydown", (event) => {
  keys.add(event.code);
  if (event.code === "Escape") {
    if (state.screen === "game" && state.cinematic.active) advanceCinematic();
    else if (state.screen !== "main") goBack();
    return;
  }
  if (state.screen === "game") {
    if (state.cinematic.active) {
      if (
        !event.repeat &&
        ["KeyE", "Space", "Enter", "ArrowRight"].includes(event.code)
      ) {
        if (event.code === "Space") event.preventDefault();
        advanceCinematic();
      }
      return;
    }
    if (event.code === "Space") {
      event.preventDefault();
      jump();
    }
    if (event.code === "KeyE") {
      if (
        bolometer.tetherState === "connected" &&
        bolometer.tetherAnchor &&
        Math.abs(player.x - bolometer.tetherAnchor.x) < 220
      ) {
        bolometer.mechanismActive = !bolometer.mechanismActive;
        bolometer.winchRotation = bolometer.mechanismActive ? 1 : 0;
        const feedback = bolometer.mechanismActive
          ? engagePuzzleNode(bolometer.tetherAnchor)
          : `${bolometer.tetherAnchor.mechanism} RELEASED`;
        showMessage(feedback || `${bolometer.tetherAnchor.mechanism} ENGAGED`);
        playWinchSound(
          bolometer.mechanismActive ? "engage" : "release",
        );
        saveGame();
      } else if (Math.abs(player.x - 1700) < 72) {
        showMessage("ARCHIVE NODE READ");
      } else {
        showMessage("NO CONNECTED MECHANISM");
      }
    }
    if (event.code === "KeyR") resetDevice();
    return;
  }
  if (state.screen === "victory" || state.screen === "failure") {
    if (event.code === "ArrowUp" || event.code === "ArrowLeft") {
      event.preventDefault();
      state.endScreenSelection =
        (state.endScreenSelection - 1 + endScreenItems().length) %
        endScreenItems().length;
    } else if (event.code === "ArrowDown" || event.code === "ArrowRight") {
      event.preventDefault();
      state.endScreenSelection =
        (state.endScreenSelection + 1) % endScreenItems().length;
    } else if (event.code === "Enter" || event.code === "Space") {
      event.preventDefault();
      activateEndScreenItem(state.endScreenSelection);
    }
    return;
  }
  if (state.screen !== "main") return;
  if (event.key === "ArrowUp" || event.key.toLowerCase() === "w") {
    event.preventDefault();
    state.selected = (state.selected - 1 + mainItems.length) % mainItems.length;
  } else if (event.key === "ArrowDown" || event.key.toLowerCase() === "s") {
    event.preventDefault();
    state.selected = (state.selected + 1) % mainItems.length;
  } else if (event.key === "Enter" || event.code === "Space") {
    event.preventDefault();
    activateMainItem(state.selected);
  }
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.code);
});

loadSettings();
requestAnimationFrame(draw);
