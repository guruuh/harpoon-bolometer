"use strict";

const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");

function initializeGame() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#0b1117";
  context.fillRect(0, 0, canvas.width, canvas.height);
}

initializeGame();
