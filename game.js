"use strict";

const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");
const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const state = {
  screen: "main",
  selected: 0,
  mouse: { x: -100, y: -100 },
  hovered: -1,
  message: "",
  messageUntil: 0,
  shake: 0,
  settings: {
    volume: 65,
    screenShake: true,
    fullscreen: false,
  },
};

const mainItems = [
  { label: "NEW GAME", action: "new" },
  { label: "CONTINUE", action: "continue" },
  { label: "SETTINGS", action: "settings" },
  { label: "CONTROLS", action: "controls" },
  { label: "CREDITS", action: "credits" },
  { label: "EXIT", action: "exit" },
];

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem("harpoon-bolometer-settings"));
    if (saved && typeof saved === "object") {
      state.settings.volume = Number.isFinite(saved.volume) ? saved.volume : 65;
      state.settings.screenShake =
        typeof saved.screenShake === "boolean" ? saved.screenShake : true;
    }
  } catch {
    state.settings.volume = 65;
    state.settings.screenShake = true;
  }
}

function saveSettings() {
  localStorage.setItem(
    "harpoon-bolometer-settings",
    JSON.stringify(state.settings),
  );
}

function hasSave() {
  try {
    return Boolean(localStorage.getItem("harpoon-bolometer-save"));
  } catch {
    return false;
  }
}

function showMessage(text, duration = 2200) {
  state.message = text;
  state.messageUntil = performance.now() + duration;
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
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.w &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.h
  );
}

function drawBackground(time) {
  context.fillStyle = "#080b0c";
  context.fillRect(0, 0, WIDTH, HEIGHT);

  const vignette = context.createRadialGradient(
    650,
    280,
    40,
    650,
    280,
    610,
  );
  vignette.addColorStop(0, "rgba(63, 75, 71, 0.16)");
  vignette.addColorStop(0.55, "rgba(20, 25, 24, 0.08)");
  vignette.addColorStop(1, "rgba(0, 0, 0, 0.94)");
  context.fillStyle = vignette;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.save();
  context.globalAlpha = 0.13;
  context.strokeStyle = "#82908a";
  context.lineWidth = 1;
  for (let i = 0; i < 15; i++) {
    const x = 530 + i * 31 + Math.sin(time * 0.00008 + i) * 18;
    context.beginPath();
    context.moveTo(x, 36);
    context.bezierCurveTo(x - 32, 170, x + 28, 300, x - 8, 524);
    context.stroke();
  }
  context.restore();

  context.save();
  context.globalAlpha = 0.2;
  context.fillStyle = "#dce5e1";
  for (let i = 0; i < 42; i++) {
    const x = (i * 137 + 91) % WIDTH;
    const y = (i * 83 + 31 + time * (0.003 + (i % 4) * 0.001)) % HEIGHT;
    const size = i % 7 === 0 ? 1.4 : 0.7;
    context.fillRect(x, y, size, size);
  }
  context.restore();

  context.fillStyle = "rgba(0, 0, 0, 0.32)";
  context.fillRect(0, HEIGHT - 92, WIDTH, 92);
}

function drawTitle() {
  context.save();
  context.textAlign = "left";
  context.fillStyle = "rgba(215, 223, 219, 0.12)";
  context.font = "700 74px Georgia, serif";
  context.fillText("HARPOON", 112, 132);
  context.fillStyle = "#b8c1bd";
  context.font = "700 74px Georgia, serif";
  context.fillText("HARPOON", 116, 128);

  context.fillStyle = "#d4dad7";
  context.font = "700 28px Georgia, serif";
  context.fillText("BOLOMETER", 118, 172);

  context.fillStyle = "#65706c";
  context.fillRect(118, 190, 292, 1);
  context.fillStyle = "#77827e";
  context.font = "600 11px 'Segoe UI', sans-serif";
  context.letterSpacing = "3px";
  context.fillText("THE DEEP SIGNAL", 118, 211);
  context.restore();
}

function drawMainMenu(time) {
  drawTitle();

  mainItems.forEach((item, index) => {
    const rect = menuRect(index);
    const active = index === state.selected || index === state.hovered;
    if (active) {
      context.fillStyle = "rgba(172, 188, 180, 0.09)";
      context.fillRect(rect.x - 8, rect.y - 5, rect.w + 16, rect.h + 10);
      context.fillStyle = "#b9c6c0";
      context.fillRect(rect.x - 8, rect.y - 5, 3, rect.h + 10);
    }

    context.font = active ? "700 17px 'Segoe UI', sans-serif" : "500 16px 'Segoe UI', sans-serif";
    context.fillStyle = active ? "#edf2ef" : "#89928f";
    context.textAlign = "left";
    context.fillText(item.label, rect.x + 8, rect.y + 23);

    if (item.action === "continue" && !hasSave()) {
      context.fillStyle = "#59615f";
      context.font = "500 11px 'Segoe UI', sans-serif";
      context.fillText("NO DATA", rect.x + 214, rect.y + 23);
    }
  });

  context.save();
  context.fillStyle = "#59615f";
  context.font = "500 10px 'Segoe UI', sans-serif";
  context.textAlign = "left";
  context.fillText("SECTOR 07  //  NIGHT WATCH", 118, 512);
  context.textAlign = "right";
  context.fillText("BUILD 1.0", 842, 512);
  context.restore();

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
  const active =
    pointInRect(state.mouse, rect) ||
    (state.screen !== "main" && state.selected === 0);
  context.fillStyle = active ? "rgba(177, 191, 184, 0.12)" : "transparent";
  context.fillRect(rect.x - 6, rect.y - 5, rect.w + 12, rect.h + 10);
  context.fillStyle = active ? "#dce3df" : "#7d8883";
  context.textAlign = "left";
  context.font = "700 14px 'Segoe UI', sans-serif";
  context.fillText("<  RETURN", rect.x + 8, rect.y + 21);
  return rect;
}

function drawSettings() {
  drawPanel("SETTINGS", "SYSTEM CONFIGURATION");

  context.textAlign = "left";
  context.font = "600 14px 'Segoe UI', sans-serif";
  context.fillStyle = "#bbc4c0";

  context.fillText("MASTER VOLUME", 160, 224);
  context.fillStyle = "#4e5955";
  context.fillRect(390, 215, 310, 4);
  context.fillStyle = "#aab8b1";
  context.fillRect(390, 215, 310 * state.settings.volume / 100, 4);
  context.fillStyle = "#dce3df";
  context.fillRect(
    390 + 310 * state.settings.volume / 100 - 5,
    208,
    10,
    18,
  );
  context.textAlign = "right";
  context.fillText(`${state.settings.volume}%`, 798, 224);

  context.textAlign = "left";
  context.fillStyle = "#bbc4c0";
  context.fillText("SCREEN SHAKE", 160, 290);
  drawToggle(700, 274, state.settings.screenShake);

  context.fillStyle = "#bbc4c0";
  context.fillText("FULLSCREEN", 160, 356);
  drawToggle(700, 340, state.settings.fullscreen);

  drawBackButton();
}

function drawToggle(x, y, on) {
  context.fillStyle = on ? "rgba(169, 190, 180, 0.18)" : "rgba(98, 108, 104, 0.14)";
  context.fillRect(x, y, 66, 26);
  context.strokeStyle = on ? "#99aaa2" : "#59625f";
  context.strokeRect(x + 0.5, y + 0.5, 65, 25);
  context.fillStyle = on ? "#bdcbc4" : "#69726f";
  context.fillRect(on ? x + 41 : x + 7, y + 7, 12, 12);
}

function drawControls() {
  drawPanel("CONTROLS", "FIELD OPERATIONS");
  const controls = [
    ["W / A / S / D", "Move"],
    ["MOUSE", "Aim"],
    ["LEFT CLICK", "Use tool"],
    ["SHIFT", "Hold breath"],
    ["TAB", "Open equipment"],
    ["ESC", "Pause / Return"],
  ];

  context.textAlign = "left";
  controls.forEach(([key, action], index) => {
    const y = 214 + index * 34;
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

function drawInGamePlaceholder() {
  drawPanel("DESCENT ACTIVE", "NEW SESSION");
  context.fillStyle = "#bbc4c0";
  context.textAlign = "left";
  context.font = "500 16px 'Segoe UI', sans-serif";
  context.fillText("The sonar confirms a presence below.", 160, 230);
  context.fillStyle = "#707b76";
  context.font = "500 12px 'Segoe UI', sans-serif";
  context.fillText("The game phase is ready for the next development stage.", 160, 258);
  drawBackButton();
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

function draw(time) {
  context.save();
  if (state.shake > 0) {
    context.translate(
      Math.sin(time * 0.04) * state.shake,
      Math.cos(time * 0.045) * state.shake,
    );
    state.shake *= 0.88;
  }

  drawBackground(time);
  if (state.screen === "main") drawMainMenu(time);
  if (state.screen === "settings") drawSettings();
  if (state.screen === "controls") drawControls();
  if (state.screen === "credits") drawCredits();
  if (state.screen === "game") drawInGamePlaceholder();
  drawMessage();
  context.restore();

  requestAnimationFrame(draw);
}

function activateMainItem(index) {
  state.selected = index;
  const action = mainItems[index].action;
  if (action === "new") {
    localStorage.setItem(
      "harpoon-bolometer-save",
      JSON.stringify({ startedAt: Date.now(), chapter: 1 }),
    );
    state.screen = "game";
  } else if (action === "continue") {
    if (!hasSave()) {
      showMessage("NO SAVE DATA FOUND");
    } else {
      state.screen = "game";
    }
  } else if (action === "settings") {
    state.screen = "settings";
  } else if (action === "controls") {
    state.screen = "controls";
  } else if (action === "credits") {
    state.screen = "credits";
  } else if (action === "exit") {
    showMessage("EXIT REQUESTED");
  }
}

function goBack() {
  state.screen = "main";
  state.selected = 0;
  state.hovered = -1;
  saveSettings();
}

canvas.addEventListener("mousemove", (event) => {
  state.mouse = getScalePoint(event);
  state.hovered = -1;

  if (state.screen === "main") {
    mainItems.forEach((_, index) => {
      if (pointInRect(state.mouse, menuRect(index))) state.hovered = index;
    });
  }
});

canvas.addEventListener("mouseleave", () => {
  state.mouse = { x: -100, y: -100 };
  state.hovered = -1;
});

canvas.addEventListener("click", (event) => {
  const point = getScalePoint(event);

  if (state.screen === "main") {
    mainItems.forEach((_, index) => {
      if (pointInRect(point, menuRect(index))) activateMainItem(index);
    });
    return;
  }

  if (state.screen === "settings") {
    const volumeRect = { x: 390, y: 205, w: 310, h: 26 };
    if (pointInRect(point, volumeRect)) {
      state.settings.volume = Math.round(
        Math.max(0, Math.min(100, (point.x - 390) / 310 * 100)),
      );
      saveSettings();
    }
    if (pointInRect(point, { x: 700, y: 274, w: 66, h: 26 })) {
      state.settings.screenShake = !state.settings.screenShake;
      saveSettings();
      if (state.settings.screenShake) state.shake = 2;
    }
    if (pointInRect(point, { x: 700, y: 340, w: 66, h: 26 })) {
      state.settings.fullscreen = !state.settings.fullscreen;
      if (state.settings.fullscreen && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      saveSettings();
    }
  }

  if (pointInRect(point, { x: 112, y: 421, w: 156, h: 40 })) {
    goBack();
  }
});

canvas.addEventListener("dblclick", () => {});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (state.screen === "main") {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } else {
      goBack();
    }
    return;
  }

  if (state.screen !== "main") return;
  if (event.key === "ArrowUp" || event.key === "w") {
    event.preventDefault();
    state.selected = (state.selected - 1 + mainItems.length) % mainItems.length;
  } else if (event.key === "ArrowDown" || event.key === "s") {
    event.preventDefault();
    state.selected = (state.selected + 1) % mainItems.length;
  } else if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    activateMainItem(state.selected);
  }
});

loadSettings();
requestAnimationFrame(draw);
