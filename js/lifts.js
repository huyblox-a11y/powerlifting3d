import { LIFT_META, PHASES, state, notify, saveBestWeight } from './state.js';
import { audio } from './audio.js';

export function createLiftController({ sceneController }) {
  let phaseTimer = 0;
  let judgeStep = 0;
  let targetDescentDepth = 1.0;
  let feedbackTimer = 0;
  let footstepFlag = false;
  let lowStaminaTimer = 0;
  let tapCooldown = 0;

  function meta() {
    return LIFT_META[state.liftType] || LIFT_META.SQUAT;
  }

  function difficultyFactor() {
    // 0.0 at 60kg -> 1.0 at 300kg
    return Math.min(1, Math.max(0, (state.targetWeight - 60) / 240));
  }

  function resetToSetup() {
    state.phase = PHASES.SETUP;
    state.commandText = '';
    state.commandTone = 'normal';
    state.stamina = 100;
    state.stickingProgress = 0;
    state.timingQuality = 'none';
    state.feedbackText = '';
    state.feedbackTone = '';
    state.isSpaceHeld = false;
    state.lights = [null, null, null];
    state.isGoodLift = false;

    state.pose.unrackOffset = 0;
    state.pose.depth = 0;
    state.pose.lean = 0;
    state.pose.tremor = 0;
    state.pose.barDocked = true;
    state.pose.barDropped = false;
    state.pose.lockoutFlash = 0;

    sceneController.setStageLights(state.lights);
    notify();
  }

  function startAttempt() {
    if (state.phase !== PHASES.SETUP && state.phase !== PHASES.RESULT) return;

    const m = meta();
    audio.ensureContext();
    state.phase = PHASES.UNRACK;
    state.commandText = m.unrackCommand;
    state.commandTone = 'normal';
    state.stamina = 100;
    state.stickingProgress = 0;
    state.timingQuality = 'none';
    state.feedbackText = '';
    state.feedbackTone = '';
    state.isSpaceHeld = false;
    state.lights = [null, null, null];
    state.criteria = { depth: true, lockout: true, control: true };
    state.isGoodLift = false;

    state.pose.unrackOffset = 0;
    state.pose.depth = 0;
    state.pose.lean = 0;
    state.pose.tremor = 0;
    state.pose.barDocked = state.liftType === 'DEADLIFT';
    state.pose.barDropped = false;

    phaseTimer = 0;
    footstepFlag = false;
    lowStaminaTimer = 0;
    sceneController.setStageLights(state.lights);
    audio.playMetalClank(0.95);
    sceneController.addShake(state.liftType === 'DEADLIFT' ? 0.015 : 0.03);
    notify();
  }

  function prepareTimingZone() {
    const diff = difficultyFactor();
    const goodWidth = Math.max(0.18, 0.36 - diff * 0.16);
    const perfectWidth = Math.max(0.065, 0.14 - diff * 0.065);
    const center = 0.5 + (Math.random() - 0.5) * 0.16;

    state.timingZone = {
      goodStart: Math.max(0.08, center - goodWidth / 2),
      goodEnd: Math.min(0.92, center + goodWidth / 2),
      perfectStart: Math.max(0.12, center - perfectWidth / 2),
      perfectEnd: Math.min(0.88, center + perfectWidth / 2),
    };
    state.timingCursor = 0.08;
    state.timingDir = 1;
  }

  function handleActionPress() {
    audio.ensureContext();

    if (state.phase === PHASES.SETUP || state.phase === PHASES.RESULT) {
      startAttempt();
      return;
    }

    if (state.phase === PHASES.TIMING) {
      resolveTimingHit();
      return;
    }

    if (state.phase === PHASES.STICKING_POINT) {
      // Tap burst gives explosive drive through sticking point
      if (tapCooldown <= 0) {
        const diff = difficultyFactor();
        const pushPower = 0.105 - diff * 0.045;
        const staminaCost = 3.2 + diff * 2.8;
        state.stickingProgress = Math.min(1, state.stickingProgress + Math.max(0.038, pushPower));
        state.stamina = Math.max(0, state.stamina - staminaCost);
        tapCooldown = 0.065;
        audio.playPushPulse(state.stickingProgress);
      }
    }
  }

  function setActionHeld(held) {
    state.isSpaceHeld = held;
  }

  function resolveTimingHit() {
    const m = meta();
    const c = state.timingCursor;
    const z = state.timingZone;

    if (c >= z.perfectStart && c <= z.perfectEnd) {
      state.timingQuality = 'perfect';
      state.feedbackText = 'PERFECT! +LỰC';
      state.feedbackTone = 'perfect';
      targetDescentDepth = state.liftType === 'DEADLIFT' ? 1.0 : 1.02;
      state.criteria.depth = true;
      state.criteria.control = true;
      state.stamina = 100;
    } else if (c >= z.goodStart && c <= z.goodEnd) {
      state.timingQuality = 'good';
      state.feedbackText = m.goodTimingText;
      state.feedbackTone = 'good';
      targetDescentDepth = state.liftType === 'DEADLIFT' ? 1.0 : 0.96;
      state.criteria.depth = true;
      state.criteria.control = true;
      state.stamina = 90;
    } else {
      state.timingQuality = 'miss';
      state.feedbackText = 'TRƯỢT NHỊP!';
      state.feedbackTone = 'miss';
      // Missing timing makes depth/touch/brace faulty & harder on stamina
      targetDescentDepth = state.liftType === 'DEADLIFT' ? 1.0 : 0.8;
      state.criteria.depth = false;
      state.criteria.control = false;
      state.stamina = 68;
    }

    feedbackTimer = 1.4;
    audio.playTimingHit(state.timingQuality);
    state.phase = PHASES.DESCENT;
    state.commandText = m.descentCommand;
    state.commandTone = 'normal';
    phaseTimer = 0;
    notify();
  }

  function beginJudging(isFailure) {
    state.phase = PHASES.JUDGING;
    phaseTimer = 0;
    judgeStep = 0;
    state.lights = [null, null, null];
    state.isSpaceHeld = false;

    if (isFailure) {
      state.criteria.lockout = false;
      state.criteria.control = false;
    } else {
      state.criteria.lockout = true;
    }

    state.commandText = 'CHẤM ĐIỂM...';
    state.commandTone = 'normal';
    notify();
  }

  function update(dt) {
    if (tapCooldown > 0) tapCooldown -= dt;

    if (feedbackTimer > 0) {
      feedbackTimer -= dt;
      if (feedbackTimer <= 0) {
        state.feedbackText = '';
        state.feedbackTone = '';
      }
    }

    phaseTimer += dt;

    switch (state.phase) {
      case PHASES.SETUP:
      case PHASES.RESULT:
        state.pose.tremor = 0;
        break;

      case PHASES.UNRACK: {
        const m = meta();
        const isDeadlift = state.liftType === 'DEADLIFT';
        const dur = state.liftType === 'BENCH' ? 0.95 : 1.15;
        const t = Math.min(1, phaseTimer / dur);
        // Smooth ease-in-out
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        state.pose.unrackOffset = eased;

        if (isDeadlift) {
          // Hinge down cleanly to grasp the bar resting on the floor
          state.pose.depth = eased;
          state.pose.barDocked = true;
        }

        if (t > 0.45 && !footstepFlag) {
          audio.playFootstep();
          footstepFlag = true;
        }
        if (t >= 1) {
          audio.playFootstep();
          prepareTimingZone();
          state.phase = PHASES.TIMING;
          state.commandText = m.startCommand;
          state.commandTone = 'normal';
          phaseTimer = 0;
          audio.playCommand('squat');
          notify();
        }
        break;
      }

      case PHASES.TIMING: {
        const diff = difficultyFactor();
        const speed = 1.15 + diff * 0.72;
        state.timingCursor += state.timingDir * speed * dt;
        if (state.timingCursor >= 0.96) {
          state.timingCursor = 0.96;
          state.timingDir = -1;
        } else if (state.timingCursor <= 0.04) {
          state.timingCursor = 0.04;
          state.timingDir = 1;
        }
        // Subtle bracing tremor on heavy lifts
        state.pose.tremor = diff * 0.25;
        break;
      }

      case PHASES.DESCENT: {
        const m = meta();
        const isDeadlift = state.liftType === 'DEADLIFT';
        const dur = isDeadlift ? 0.55 : state.liftType === 'BENCH' ? 0.88 : 0.85;
        const t = Math.min(1, phaseTimer / dur);
        const eased = 1 - Math.pow(1 - t, 2.2);

        if (isDeadlift) {
          // Pull slack out of the bar & brace straight back
          state.pose.depth = 1.0;
          state.pose.lean = state.timingQuality === 'miss' ? eased * 0.45 : eased * 0.08;
          state.pose.tremor = 0.12 + t * 0.18;
        } else {
          state.pose.depth = eased * targetDescentDepth;
          state.pose.lean = eased * (0.28 + difficultyFactor() * 0.4);
          state.pose.tremor = t > 0.7 ? 0.22 : 0.08;
        }

        if (t >= 1) {
          state.phase = PHASES.STICKING_POINT;
          state.commandText = m.pushCommand;
          state.commandTone = 'normal';
          state.stickingProgress = 0.08;
          state.pose.barDocked = false;
          phaseTimer = 0;
          audio.playBeep(520, 0.09, 0.14, 'triangle');
          notify();
        }
        break;
      }

      case PHASES.STICKING_POINT: {
        const m = meta();
        const isDeadlift = state.liftType === 'DEADLIFT';
        const diff = difficultyFactor();
        const gravity = 0.18 + diff * 0.22 + (state.timingQuality === 'miss' ? 0.08 : 0);

        if (state.isSpaceHeld) {
          const holdPush = 0.56 - diff * 0.16;
          state.stickingProgress += (holdPush - gravity) * dt;
          state.stamina = Math.max(0, state.stamina - (20 + diff * 18) * dt);
        } else {
          state.stickingProgress -= gravity * dt;
          // Tiny stamina recovery when pausing (risking gravity drop)
          state.stamina = Math.min(100, state.stamina + 3.5 * dt);
        }

        state.stickingProgress = Math.max(0, Math.min(1, state.stickingProgress));

        // Drive pose visually from sticking progress
        state.pose.depth = THREE_LERP(targetDescentDepth, isDeadlift ? 0.14 : 0.18, state.stickingProgress);
        state.pose.lean = isDeadlift
          ? THREE_LERP(state.timingQuality === 'miss' ? 0.45 : 0.08, 0.0, state.stickingProgress)
          : THREE_LERP(0.32 + diff * 0.42, 0.12, state.stickingProgress);
        state.pose.tremor = 0.25 + (1 - state.stamina / 100) * 0.75 + (1 - state.stickingProgress) * 0.2;

        // Check success lockout
        if (state.stickingProgress >= 1) {
          state.phase = PHASES.LOCKOUT;
          state.commandText = m.lockoutCommand;
          state.commandTone = 'good';
          state.pose.tremor = 0;
          phaseTimer = 0;
          audio.playCommand('lockout');
          sceneController.addShake(0.025);
          notify();
          break;
        }

        // Check fail (out of stamina or pinned down too long)
        if (state.stamina <= 0.1) {
          lowStaminaTimer += dt;
        } else {
          lowStaminaTimer = 0;
        }

        if (lowStaminaTimer > 0.35 || (state.stickingProgress <= 0 && phaseTimer > 0.9)) {
          state.phase = PHASES.FAIL;
          state.commandText = 'HỤT LỰC!';
          state.commandTone = 'danger';
          state.pose.barDropped = true;
          state.pose.tremor = 0;
          phaseTimer = 0;
          audio.playMetalClank(1.65);
          sceneController.addShake(0.14);
          notify();
        }
        break;
      }

      case PHASES.LOCKOUT: {
        const m = meta();
        const isDeadlift = state.liftType === 'DEADLIFT';
        const dur = 0.85;
        const t = Math.min(1, phaseTimer / dur);
        state.pose.depth = THREE_LERP(isDeadlift ? 0.14 : 0.18, 0, Math.min(1, t * 1.4));
        state.pose.lean = THREE_LERP(state.pose.lean, 0, Math.min(1, t * 1.4));
        state.pose.tremor = 0;

        if (t >= 1) {
          state.phase = PHASES.RACK;
          state.commandText = m.finishCommand;
          state.commandTone = 'good';
          phaseTimer = 0;
          audio.playCommand('rack');
          notify();
        }
        break;
      }

      case PHASES.RACK: {
        const isDeadlift = state.liftType === 'DEADLIFT';
        const dur = isDeadlift ? 0.95 : 0.9;
        const t = Math.min(1, phaseTimer / dur);
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

        if (isDeadlift) {
          // Lower bar cleanly back down to the platform floor
          state.pose.depth = eased;
        } else {
          state.pose.unrackOffset = 1 - eased;
        }

        if (t >= 1) {
          state.pose.barDocked = true;
          audio.playMetalClank(isDeadlift ? 1.3 : 1.1);
          sceneController.addShake(isDeadlift ? 0.08 : 0.05);
          beginJudging(false);
        }
        break;
      }

      case PHASES.FAIL: {
        const dur = 1.1;
        const t = Math.min(1, phaseTimer / dur);
        state.pose.depth = THREE_LERP(state.pose.depth, 0.96, Math.min(1, t * 2.2));
        state.pose.lean = THREE_LERP(state.pose.lean, 0.55, Math.min(1, t * 2));

        if (t >= 1) {
          beginJudging(true);
        }
        break;
      }

      case PHASES.JUDGING: {
        // Reveal 3 referee lights sequentially (every 0.48s)
        const lightOrder = [
          state.criteria.depth ? 'white' : 'red',
          state.criteria.lockout ? 'white' : 'red',
          state.criteria.control ? 'white' : 'red',
        ];

        const nextStep = Math.floor(phaseTimer / 0.48) + 1;
        if (nextStep > judgeStep && judgeStep < 3) {
          state.lights[judgeStep] = lightOrder[judgeStep];
          sceneController.setStageLights(state.lights);
          audio.playLightBeep(lightOrder[judgeStep] === 'white');
          judgeStep++;
          notify();
        }

        if (phaseTimer >= 1.9) {
          const whiteCount = state.lights.filter((l) => l === 'white').length;
          state.isGoodLift = whiteCount >= 2;
          state.attempts += 1;

          if (state.isGoodLift) {
            state.goodLifts += 1;
            if (state.targetWeight > state.bestWeight) {
              state.bestWeight = state.targetWeight;
              state.bestWeights[state.liftType] = state.bestWeight;
              saveBestWeight(state.bestWeight, state.liftType);
            }
          }

          state.phase = PHASES.RESULT;
          state.commandText = state.isGoodLift ? 'GOOD LIFT' : 'NO LIFT';
          state.commandTone = state.isGoodLift ? 'good' : 'danger';
          audio.playWhistle(state.isGoodLift);
          notify();
        }
        break;
      }

      default:
        break;
    }
  }

  return {
    startAttempt,
    resetToSetup,
    handleActionPress,
    setActionHeld,
    update,
  };
}

function THREE_LERP(a, b, t) {
  return a + (b - a) * t;
}
