import { CAMERA_MODES, state, subscribe, notify, setTargetWeight } from './state.js';
import { createScene } from './scene.js';
import { createLifter } from './lifter.js';
import { createLiftController } from './lifts.js';
import { createUI } from './ui.js';
import { audio } from './audio.js';

const container = document.getElementById('scene-container');
const sceneController = createScene(container);
const lifter = createLifter(sceneController.scene);
const liftController = createLiftController({ sceneController });

function applyWeight(weight) {
  setTargetWeight(weight);
  lifter.setWeight(state.targetWeight);
}

function cycleCamera() {
  const idx = CAMERA_MODES.indexOf(state.cameraMode);
  const next = CAMERA_MODES[(idx + 1) % CAMERA_MODES.length];
  state.cameraMode = next;
  sceneController.setCameraMode(next);
  notify();
}

function toggleMute() {
  state.muted = !state.muted;
  audio.setMuted(state.muted);
  notify();
}

const ui = createUI({
  onWeightChange: (w) => applyWeight(w),
  onWeightDelta: (d) => applyWeight(state.targetWeight + d),
  onStart: () => liftController.startAttempt(),
  onReset: () => liftController.resetToSetup(),
  onCycleCamera: () => cycleCamera(),
  onToggleMute: () => toggleMute(),
  onActionPress: () => liftController.handleActionPress(),
  onActionHold: (held) => liftController.setActionHeld(held),
});

subscribe((nextState) => ui.sync(nextState));

// Initialize weight plates & UI
lifter.setWeight(state.targetWeight);
sceneController.setCameraMode(state.cameraMode);
sceneController.setStageLights(state.lights);
ui.sync(state);

// Keyboard controls
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    if (!e.repeat) {
      liftController.handleActionPress();
    }
    liftController.setActionHeld(true);
    return;
  }

  if (e.repeat) return;

  if (e.code === 'KeyC') {
    cycleCamera();
  } else if (e.code === 'KeyM') {
    toggleMute();
  } else if (e.code === 'KeyR' && state.phase === 'RESULT') {
    liftController.resetToSetup();
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') {
    liftController.setActionHeld(false);
  }
});

window.addEventListener('blur', () => {
  liftController.setActionHeld(false);
});

// Animation Loop
let lastTime = performance.now();
let elapsed = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  elapsed += dt;

  liftController.update(dt);
  lifter.update(dt, state.pose, elapsed);
  ui.updateContinuous(state);
  sceneController.update(dt);
}

requestAnimationFrame(animate);
