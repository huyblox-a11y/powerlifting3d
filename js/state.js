const PB_STORAGE_KEYS = {
  SQUAT: 'powerlifting3d_squat_pb',
  BENCH: 'powerlifting3d_bench_pb',
  DEADLIFT: 'powerlifting3d_deadlift_pb',
};

export const LIFT_TYPES = ['SQUAT', 'BENCH', 'DEADLIFT'];

export const LIFT_META = {
  SQUAT: {
    id: 'SQUAT',
    label: 'SQUAT',
    shortLabel: 'SQ',
    arenaTitle: 'SQUAT ARENA',
    stageTag: 'CHẶNG 2 • SQUAT',
    startLabel: 'BẮT ĐẦU SQUAT',
    unrackCommand: 'UNRACK',
    startCommand: 'SQUAT!',
    timingTitle: 'CANH NHỊP HẠ TẠ',
    descentCommand: 'HẠ TẠ...',
    pushCommand: 'ĐẨY LÊN!',
    lockoutCommand: 'KHÓA KHỚP!',
    finishCommand: 'RACK!',
    goodTimingText: 'GOOD DEPTH',
    criteriaLabels: ['Độ sâu', 'Khóa khớp', 'Kiểm soát'],
    defaultWeight: 140,
    tips: {
      UNRACK: 'Đang nhấc tạ ra khỏi giá đỡ...',
      DESCENT: 'Đang hạ xuống độ sâu Squat...',
      LOCKOUT: 'Giữ thăng bằng và khóa khớp!',
      RACK: 'Đang đặt tạ lại vào giá đỡ...',
    },
  },
  BENCH: {
    id: 'BENCH',
    label: 'BENCH PRESS',
    shortLabel: 'BP',
    arenaTitle: 'BENCH ARENA',
    stageTag: 'CHẶNG 2 • BENCH PRESS',
    startLabel: 'BẮT ĐẦU BENCH',
    unrackCommand: 'UNRACK',
    startCommand: 'START!',
    timingTitle: 'CANH NHỊP HẠ NGỰC',
    descentCommand: 'HẠ NGỰC...',
    pushCommand: 'PRESS!',
    lockoutCommand: 'KHÓA TAY!',
    finishCommand: 'RACK!',
    goodTimingText: 'TOUCH CHEST',
    criteriaLabels: ['Chạm ngực', 'Khóa tay', 'Kiểm soát'],
    defaultWeight: 100,
    tips: {
      UNRACK: 'Đang nhấc thanh đòn khỏi giá ghế...',
      DESCENT: 'Đang hạ tạ xuống chạm ngực...',
      LOCKOUT: 'Khóa thẳng hai tay trên đỉnh!',
      RACK: 'Đang đặt thanh đòn về giá ghế...',
    },
  },
  DEADLIFT: {
    id: 'DEADLIFT',
    label: 'DEADLIFT',
    shortLabel: 'DL',
    arenaTitle: 'DEADLIFT ARENA',
    stageTag: 'CHẶNG 2 • DEADLIFT',
    startLabel: 'BẮT ĐẦU DEADLIFT',
    unrackCommand: 'SET UP',
    startCommand: 'PULL!',
    timingTitle: 'CANH NHỊP GỒNG LƯNG',
    descentCommand: 'TẠO LỰC...',
    pushCommand: 'KÉO LÊN!',
    lockoutCommand: 'KHÓA HÔNG!',
    finishCommand: 'DOWN!',
    goodTimingText: 'SOLID BRACE',
    criteriaLabels: ['Thẳng lưng', 'Khóa hông', 'Kiểm soát'],
    defaultWeight: 160,
    tips: {
      UNRACK: 'Đang cúi người vào thế nắm tạ...',
      DESCENT: 'Đang gồng lưng giữ chặt thanh đòn...',
      LOCKOUT: 'Đứng thẳng và khóa hông!',
      RACK: 'Đang hạ tạ có kiểm soát xuống sàn...',
    },
  },
};

export const BAR_WEIGHT = 20;

export const PLATE_SPECS = [
  { weight: 25, label: '25kg', color: '#d63031', radius: 0.225, thickness: 0.042 },
  { weight: 20, label: '20kg', color: '#0984e3', radius: 0.225, thickness: 0.036 },
  { weight: 15, label: '15kg', color: '#fdcb6e', radius: 0.205, thickness: 0.032 },
  { weight: 10, label: '10kg', color: '#00b894', radius: 0.175, thickness: 0.028 },
  { weight: 5, label: '5kg', color: '#dfe6e9', radius: 0.135, thickness: 0.024 },
  { weight: 2.5, label: '2.5kg', color: '#2d3436', radius: 0.105, thickness: 0.02 },
];

export const PHASES = {
  SETUP: 'SETUP',
  UNRACK: 'UNRACK',
  TIMING: 'TIMING',
  DESCENT: 'DESCENT',
  STICKING_POINT: 'STICKING_POINT',
  LOCKOUT: 'LOCKOUT',
  RACK: 'RACK',
  FAIL: 'FAIL',
  JUDGING: 'JUDGING',
  RESULT: 'RESULT',
};

export const CAMERA_MODES = ['arena', 'side', 'front'];

function loadBestWeight(liftType = 'SQUAT') {
  try {
    const key = PB_STORAGE_KEYS[liftType] || PB_STORAGE_KEYS.SQUAT;
    const val = Number(localStorage.getItem(key));
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

export function saveBestWeight(weight, liftType = state.liftType) {
  try {
    const key = PB_STORAGE_KEYS[liftType] || PB_STORAGE_KEYS.SQUAT;
    localStorage.setItem(key, String(weight));
  } catch {
    // Ignore storage errors (e.g., private browsing)
  }
}

export function loadAllBestWeights() {
  return {
    SQUAT: loadBestWeight('SQUAT'),
    BENCH: loadBestWeight('BENCH'),
    DEADLIFT: loadBestWeight('DEADLIFT'),
  };
}

/**
 * Compute plate list for ONE side of the barbell using IPF color priority:
 * 25kg (red), 20kg (blue), 15kg (yellow), 10kg (green), plus 5kg/2.5kg for 5kg increments.
 */
export function calculatePlatesPerSide(totalWeight) {
  const clamped = Math.max(BAR_WEIGHT, totalWeight);
  let remaining = (clamped - BAR_WEIGHT) / 2;
  const plates = [];

  for (const spec of PLATE_SPECS) {
    while (remaining + 0.001 >= spec.weight) {
      plates.push(spec);
      remaining -= spec.weight;
    }
  }

  return plates;
}

const initialBests = loadAllBestWeights();

export const state = {
  liftType: 'SQUAT',
  phase: PHASES.SETUP,
  targetWeight: 140,
  barWeight: BAR_WEIGHT,
  bestWeight: initialBests.SQUAT,
  bestWeights: initialBests,
  goodLifts: 0,
  attempts: 0,

  cameraMode: 'arena',
  muted: false,

  commandText: '',
  commandTone: 'normal', // 'normal' | 'good' | 'danger'

  // Active lift mechanics
  stamina: 100,
  timingCursor: 0.5,
  timingDir: 1,
  timingZone: {
    goodStart: 0.34,
    goodEnd: 0.66,
    perfectStart: 0.44,
    perfectEnd: 0.56,
  },
  timingQuality: 'none', // 'none' | 'perfect' | 'good' | 'miss'
  feedbackText: '',
  feedbackTone: '',

  stickingProgress: 0,
  isSpaceHeld: false,

  // Judging
  lights: [null, null, null], // null | 'white' | 'red'
  criteria: {
    depth: true,
    lockout: true,
    control: true,
  },
  isGoodLift: false,

  // Visual pose data consumed by lifter.js
  pose: {
    unrackOffset: 0, // 0 = in rack, 1 = on platform
    depth: 0, // 0 = standing, 1 = full squat depth
    lean: 0, // 0..1 forward lean
    tremor: 0, // 0..1 muscle/bar shake at sticking point
    barDocked: true, // true when resting on rack J-hooks
    barDropped: false, // true when failed onto safety arms
    lockoutFlash: 0,
  },
};

const listeners = new Set();

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function notify() {
  for (const fn of listeners) {
    fn(state);
  }
}

export function setTargetWeight(weight) {
  const rounded = Math.round(weight / 5) * 5;
  state.targetWeight = Math.min(300, Math.max(60, rounded));
  notify();
}

export function setLiftType(liftType) {
  if (!LIFT_META[liftType]) return;
  state.liftType = liftType;
  state.bestWeight = state.bestWeights[liftType] || 0;
  notify();
}
