(function () {
  "use strict";

  var stage = document.getElementById("gameStage");
  var runner = document.getElementById("runner");
  var obstacle = document.getElementById("obstacle");
  var scoreValue = document.getElementById("scoreValue");
  var bestValue = document.getElementById("bestValue");
  var speedValue = document.getElementById("speedValue");
  var stateMessage = document.getElementById("stateMessage");
  var startButtons = document.querySelectorAll("[data-start-game], #startBtn");
  var jumpBtn = document.getElementById("jumpBtn");
  var resetBtn = document.getElementById("resetBtn");
  var bestStorageKey = "canopy-runner-best-score";

  var state = {
    running: false,
    ended: false,
    jumping: false,
    jumpStartedAt: 0,
    score: 0,
    best: readBestScore(),
    speedMultiplier: 1,
    lastFrameAt: 0,
    obstacleX: 0,
    obstacleWidth: 38,
    stageWidth: 0,
  };

  var settings = {
    baseSpeed: 285,
    maxMultiplier: 2.25,
    jumpDuration: 620,
    minJumpHeight: 92,
    scoreRate: 48,
  };

  bestValue.textContent = state.best;
  resetGame();
  requestAnimationFrame(tick);

  startButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      startGame();
      stage.focus({ preventScroll: true });
    });
  });

  jumpBtn.addEventListener("click", function () {
    jump();
    stage.focus({ preventScroll: true });
  });

  resetBtn.addEventListener("click", function () {
    resetGame();
    stage.focus({ preventScroll: true });
  });

  stage.addEventListener("pointerdown", function () {
    jump();
  });

  window.addEventListener("keydown", function (event) {
    var key = event.key.toLowerCase();

    if (key === " " || key === "arrowup" || key === "w") {
      event.preventDefault();
      jump();
    }

    if (key === "r") {
      resetGame();
    }
  });

  window.addEventListener("resize", function () {
    measureStage();

    if (!state.running) {
      placeObstacle(true);
    }
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden && state.running) {
      state.running = false;
      stateMessage.textContent = "Paused";
      stage.classList.add("is-idle");
      stage.classList.remove("is-running");
    }
  });

  function startGame() {
    if (state.ended) {
      resetGame();
    }

    measureStage();
    state.running = true;
    state.ended = false;
    state.lastFrameAt = 0;
    stateMessage.textContent = "Run";
    stage.classList.remove("is-idle", "is-ended");
    stage.classList.add("is-running");
  }

  function resetGame() {
    measureStage();
    state.running = false;
    state.ended = false;
    state.jumping = false;
    state.jumpStartedAt = 0;
    state.score = 0;
    state.speedMultiplier = 1;
    state.lastFrameAt = 0;

    runner.style.setProperty("--runner-y", "0px");
    scoreValue.textContent = "0";
    speedValue.textContent = "1.0x";
    stateMessage.textContent = "Ready";
    stage.classList.add("is-idle");
    stage.classList.remove("is-running", "is-ended");
    placeObstacle(true);
  }

  function endGame() {
    state.running = false;
    state.ended = true;
    state.jumping = false;
    stateMessage.textContent = "Game Over";
    runner.style.setProperty("--runner-y", "0px");
    stage.classList.remove("is-running", "is-idle");
    stage.classList.add("is-ended");

    var finalScore = Math.floor(state.score);
    if (finalScore > state.best) {
      state.best = finalScore;
      bestValue.textContent = state.best;
      saveBestScore(state.best);
    }
  }

  function jump() {
    if (state.ended) {
      startGame();
    }

    if (!state.running) {
      startGame();
    }

    if (state.jumping) {
      return;
    }

    state.jumping = true;
    state.jumpStartedAt = performance.now();
  }

  function tick(timestamp) {
    if (!state.lastFrameAt) {
      state.lastFrameAt = timestamp;
    }

    var delta = Math.min((timestamp - state.lastFrameAt) / 1000, 0.04);
    state.lastFrameAt = timestamp;

    updateJump(timestamp);

    if (state.running) {
      updateRun(delta);

      if (hasCollision()) {
        endGame();
      }
    }

    requestAnimationFrame(tick);
  }

  function updateRun(delta) {
    state.speedMultiplier = Math.min(
      settings.maxMultiplier,
      1 + state.score / 850
    );

    state.score += settings.scoreRate * state.speedMultiplier * delta;
    state.obstacleX -= settings.baseSpeed * state.speedMultiplier * delta;

    if (state.obstacleX < -state.obstacleWidth - 22) {
      placeObstacle(false);
      state.score += 22;
    }

    obstacle.style.setProperty("--obstacle-x", Math.round(state.obstacleX) + "px");
    scoreValue.textContent = Math.floor(state.score);
    speedValue.textContent = state.speedMultiplier.toFixed(1) + "x";
  }

  function updateJump(timestamp) {
    if (!state.jumping) {
      return;
    }

    var elapsed = timestamp - state.jumpStartedAt;
    var progress = Math.min(elapsed / settings.jumpDuration, 1);
    var jumpHeight = Math.max(
      settings.minJumpHeight,
      Math.min(138, stage.clientHeight * 0.34)
    );
    var y = -Math.sin(progress * Math.PI) * jumpHeight;

    runner.style.setProperty("--runner-y", y.toFixed(1) + "px");

    if (progress >= 1) {
      state.jumping = false;
      runner.style.setProperty("--runner-y", "0px");
    }
  }

  function placeObstacle(isInitial) {
    measureStage();

    var width = randomNumber(30, 44);
    var height = randomNumber(46, 72);
    var gap = isInitial
      ? randomNumber(80, 160)
      : randomNumber(state.stageWidth * 0.3, state.stageWidth * 0.62);

    state.obstacleWidth = width;
    state.obstacleX = state.stageWidth + gap;
    obstacle.style.setProperty("--obstacle-width", width + "px");
    obstacle.style.setProperty("--obstacle-height", height + "px");
    obstacle.style.setProperty("--obstacle-x", Math.round(state.obstacleX) + "px");
  }

  function hasCollision() {
    var runnerBox = runner.getBoundingClientRect();
    var obstacleBox = obstacle.getBoundingClientRect();
    var runnerHitbox = insetBox(runnerBox, 12, 10, 8, 14);
    var obstacleHitbox = insetBox(obstacleBox, 7, 8, 3, 7);

    return !(
      runnerHitbox.right < obstacleHitbox.left ||
      runnerHitbox.left > obstacleHitbox.right ||
      runnerHitbox.bottom < obstacleHitbox.top ||
      runnerHitbox.top > obstacleHitbox.bottom
    );
  }

  function insetBox(box, top, right, bottom, left) {
    return {
      top: box.top + top,
      right: box.right - right,
      bottom: box.bottom - bottom,
      left: box.left + left,
    };
  }

  function measureStage() {
    state.stageWidth = stage.clientWidth || 800;
  }

  function randomNumber(min, max) {
    return Math.round(min + Math.random() * (max - min));
  }

  function readBestScore() {
    try {
      return Number(window.localStorage.getItem(bestStorageKey)) || 0;
    } catch (error) {
      return 0;
    }
  }

  function saveBestScore(value) {
    try {
      window.localStorage.setItem(bestStorageKey, String(value));
    } catch (error) {
      return;
    }
  }
})();
