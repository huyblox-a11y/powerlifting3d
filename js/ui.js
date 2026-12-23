import { LIFT_META, PHASES, calculatePlatesPerSide } from './state.js';

const CAMERA_LABELS = {
  arena: '3/4',
  side: 'NGANG',
  front: 'TRƯỚC',
};

export function createUI(handlers) {
  const el = {
    eventBadge: document.getElementById('event-badge'),
    liftTabs: document.querySelectorAll('.lift-tab'),

    hudWeight: document.getElementById('hud-weight'),
    hudPb: document.getElementById('hud-pb'),
    hudGoodCount: document.getElementById('hud-good-count'),

    btnCamera: document.getElementById('btn-camera'),
    cameraLabel: document.getElementById('camera-label'),
    btnMute: document.getElementById('btn-mute'),
    muteLabel: document.getElementById('mute-label'),

    commandBanner: document.getElementById('command-banner'),
    commandText: document.getElementById('command-text'),

    refereePanel: document.getElementById('referee-panel'),
    refLights: [
      document.getElementById('ref-light-0'),
      document.getElementById('ref-light-1'),
      document.getElementById('ref-light-2'),
    ],
    refLabels: [
      document.getElementById('ref-label-0'),
      document.getElementById('ref-label-1'),
      document.getElementById('ref-label-2'),
    ],

    setupPanel: document.getElementById('setup-panel'),
    setupWeightValue: document.getElementById('setup-weight-value'),
    weightSlider: document.getElementById('weight-slider'),
    weightStepButtons: document.querySelectorAll('.weight-step-buttons button'),
    platesList: document.getElementById('plates-list'),
    btnStart: document.getElementById('btn-start'),
    btnStartLabel: document.getElementById('btn-start-label'),

    liftHud: document.getElementById('lift-hud'),
    timingWidget: document.getElementById('timing-widget'),
    timingTitle: document.getElementById('timing-title'),
    timingGoodZone: document.getElementById('timing-good-zone'),
    timingPerfectZone: document.getElementById('timing-perfect-zone'),
    timingCursor: document.getElementById('timing-cursor'),

    stickingWidget: document.getElementById('sticking-widget'),
    stickingFill: document.getElementById('sticking-fill'),
    stickingPct: document.getElementById('sticking-pct'),
    staminaFill: document.getElementById('stamina-fill'),
    staminaValue: document.getElementById('stamina-value'),
    btnAction: document.getElementById('btn-action'),

    feedbackBadge: document.getElementById('feedback-badge'),

    resultOverlay: document.getElementById('result-overlay'),
    resultVerdict: document.getElementById('result-verdict'),
    resultSub: document.getElementById('result-sub'),
    critNames: [
      document.getElementById('crit-name-0'),
      document.getElementById('crit-name-1'),
      document.getElementById('crit-name-2'),
    ],
    critDepth: document.getElementById('crit-depth'),
    critLockout: document.getElementById('crit-lockout'),
    critControl: document.getElementById('crit-control'),
    btnRetry: document.getElementById('btn-retry'),
    btnChangeWeight: document.getElementById('btn-change-weight'),

    bottomTip: document.getElementById('bottom-tip'),
    bottomTipText: document.getElementById('bottom-tip-text'),
  };

  // Wire controls
  el.liftTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextLift = btn.dataset.lift;
      if (nextLift) handlers.onSelectLift(nextLift);
    });
  });

  el.weightSlider.addEventListener('input', (e) => {
    handlers.onWeightChange(Number(e.target.value));
  });

  el.weightStepButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.delta || 0);
      handlers.onWeightDelta(delta);
    });
  });

  el.btnStart.addEventListener('click', () => handlers.onStart());
  el.btnRetry.addEventListener('click', () => handlers.onStart());
  el.btnChangeWeight.addEventListener('click', () => handlers.onReset());
  el.btnCamera.addEventListener('click', () => handlers.onCycleCamera());
  el.btnMute.addEventListener('click', () => handlers.onToggleMute());

  // Touch / Mouse support for sticking point button
  const pressDown = (e) => {
    e.preventDefault();
    handlers.onActionPress();
    handlers.onActionHold(true);
  };
  const pressUp = () => {
    handlers.onActionHold(false);
  };
  el.btnAction.addEventListener('pointerdown', pressDown);
  window.addEventListener('pointerup', pressUp);
  window.addEventListener('pointercancel', pressUp);

  let lastRenderedPlatesWeight = -1;

  function renderPlateChips(weight) {
    if (weight === lastRenderedPlatesWeight) return;
    lastRenderedPlatesWeight = weight;

    const perSide = calculatePlatesPerSide(weight);
    el.platesList.innerHTML = '';

    if (perSide.length === 0) {
      const empty = document.createElement('span');
      empty.className = 'bar-note';
      empty.textContent = 'Chỉ thanh đòn (20 kg)';
      el.platesList.appendChild(empty);
      return;
    }

    // Group identical plates for clean badge display
    const counts = new Map();
    for (const p of perSide) {
      const prev = counts.get(p.weight);
      if (prev) {
        prev.count += 1;
      } else {
        counts.set(p.weight, { ...p, count: 1 });
      }
    }

    for (const item of counts.values()) {
      const chip = document.createElement('span');
      chip.className = 'plate-chip';
      const dot = document.createElement('span');
      dot.className = 'plate-dot';
      dot.style.background = item.color;
      chip.appendChild(dot);

      const text = document.createElement('span');
      text.textContent = `${item.count}×${item.label}`;
      chip.appendChild(text);

      el.platesList.appendChild(chip);
    }
  }

  function setCriterion(node, ok) {
    node.textContent = ok ? 'ĐẠT' : 'LỖI';
    node.className = `criteria-val ${ok ? 'pass' : 'fail'}`;
  }

  function sync(state) {
    const meta = LIFT_META[state.liftType] || LIFT_META.SQUAT;

    // Lift badge & quick-select tabs
    el.eventBadge.textContent = meta.stageTag;
    el.liftTabs.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lift === state.liftType);
    });

    // Dynamic criteria labels for current lift
    meta.criteriaLabels.forEach((lbl, idx) => {
      if (el.refLabels[idx]) el.refLabels[idx].textContent = lbl.toUpperCase();
      if (el.critNames[idx]) el.critNames[idx].textContent = lbl;
    });

    // Top stats
    el.hudWeight.textContent = `${state.targetWeight} kg`;
    el.hudPb.textContent = state.bestWeight > 0 ? `${state.bestWeight} kg` : '—';
    el.hudGoodCount.textContent = `${state.goodLifts} / ${state.attempts}`;

    el.cameraLabel.textContent = CAMERA_LABELS[state.cameraMode] || '3/4';
    el.btnMute.classList.toggle('muted', state.muted);
    el.muteLabel.textContent = state.muted ? 'TẮT' : 'SFX';

    // Setup panel
    const isSetup = state.phase === PHASES.SETUP;
    el.setupPanel.classList.toggle('hidden', !isSetup);
    if (isSetup) {
      el.setupWeightValue.textContent = String(state.targetWeight);
      el.weightSlider.value = String(state.targetWeight);
      el.btnStartLabel.textContent = meta.startLabel;
      renderPlateChips(state.targetWeight);
    }

    // Command banner
    const showCommand = Boolean(state.commandText) && state.phase !== PHASES.SETUP && state.phase !== PHASES.RESULT;
    el.commandBanner.classList.toggle('hidden', !showCommand);
    if (showCommand) {
      el.commandText.textContent = state.commandText;
      el.commandBanner.className = 'command-banner';
      if (state.commandTone === 'good') el.commandBanner.classList.add('good');
      if (state.commandTone === 'danger') el.commandBanner.classList.add('danger');
    }

    // Active Lift HUD
    const isTiming = state.phase === PHASES.TIMING;
    const isSticking = state.phase === PHASES.STICKING_POINT;
    const showFeedback = Boolean(state.feedbackText) && (state.phase === PHASES.DESCENT || state.phase === PHASES.STICKING_POINT);
    el.liftHud.classList.toggle('hidden', !(isTiming || isSticking || showFeedback));
    el.timingWidget.classList.toggle('hidden', !isTiming);
    el.stickingWidget.classList.toggle('hidden', !isSticking);

    if (isTiming) {
      el.timingTitle.textContent = meta.timingTitle;
      const z = state.timingZone;
      el.timingGoodZone.style.left = `${z.goodStart * 100}%`;
      el.timingGoodZone.style.width = `${(z.goodEnd - z.goodStart) * 100}%`;
      el.timingPerfectZone.style.left = `${z.perfectStart * 100}%`;
      el.timingPerfectZone.style.width = `${(z.perfectEnd - z.perfectStart) * 100}%`;
    }

    el.feedbackBadge.classList.toggle('hidden', !showFeedback);
    if (showFeedback) {
      el.feedbackBadge.textContent = state.feedbackText;
      el.feedbackBadge.className = `feedback-badge ${state.feedbackTone}`;
    }

    // Referee lights
    const showLights = state.phase === PHASES.JUDGING || state.phase === PHASES.RESULT;
    el.refereePanel.classList.toggle('hidden', !showLights);
    el.refLights.forEach((node, idx) => {
      node.className = 'ref-light';
      const val = state.lights[idx];
      if (val === 'white') node.classList.add('white');
      if (val === 'red') node.classList.add('red');
    });

    // Result overlay
    const isResult = state.phase === PHASES.RESULT;
    el.resultOverlay.classList.toggle('hidden', !isResult);
    if (isResult) {
      el.resultVerdict.textContent = state.isGoodLift ? 'GOOD LIFT' : 'NO LIFT';
      el.resultVerdict.className = `result-verdict ${state.isGoodLift ? 'good' : 'bad'}`;
      el.resultSub.textContent = state.isGoodLift
        ? `${meta.label} • ${state.targetWeight} kg • Hoàn thành hợp lệ!`
        : `${meta.label} • ${state.targetWeight} kg • Chưa đạt tiêu chí trọng tài`;

      setCriterion(el.critDepth, state.criteria.depth);
      setCriterion(el.critLockout, state.criteria.lockout);
      setCriterion(el.critControl, state.criteria.control);
    }

    // Bottom subtle hint during non-interactive phases
    const showBottomTip = state.phase === PHASES.UNRACK || state.phase === PHASES.DESCENT || state.phase === PHASES.LOCKOUT || state.phase === PHASES.RACK;
    el.bottomTip.classList.toggle('hidden', !showBottomTip);
    if (showBottomTip) {
      el.bottomTipText.textContent = meta.tips[state.phase] || '';
    }
  }

  function updateContinuous(state) {
    if (state.phase === PHASES.TIMING) {
      el.timingCursor.style.left = `${state.timingCursor * 100}%`;
    }

    if (state.phase === PHASES.STICKING_POINT) {
      const pct = Math.round(state.stickingProgress * 100);
      el.stickingFill.style.width = `${pct}%`;
      el.stickingPct.textContent = `${pct}%`;

      const stam = Math.round(state.stamina);
      el.staminaFill.style.width = `${stam}%`;
      el.staminaValue.textContent = `${stam}%`;
      const isLow = stam < 30;
      el.staminaFill.classList.toggle('low', isLow);
      el.staminaValue.classList.toggle('low', isLow);
    }

    // Keep feedback badge hidden when timer clears in lifts.js
    const shouldHideFeedback = !state.feedbackText && !el.feedbackBadge.classList.contains('hidden');
    if (shouldHideFeedback) {
      el.feedbackBadge.classList.add('hidden');
    }
  }

  return {
    sync,
    updateContinuous,
  };
}
