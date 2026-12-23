import * as THREE from 'three';
import { calculatePlatesPerSide } from './state.js';
import { RACK_CONFIG, BENCH_CONFIG, DEADLIFT_CONFIG } from './scene.js';

const THIGH_LEN = 0.44;
const SHIN_LEN = 0.42;
const FOOT_H = 0.08;
const HIP_BASE_Y = FOOT_H + SHIN_LEN + THIGH_LEN; // 0.94
const UPPER_ARM_LEN = 0.28;
const FORE_ARM_LEN = 0.26;

function lowPolyMat(color, roughness = 0.72, metalness = 0.08) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    flatShading: true,
  });
}

export function createLifter(scene) {
  const root = new THREE.Group();
  root.position.set(0, 0, RACK_CONFIG.barDockZ);
  scene.add(root);

  // Color palette (Stylized competition singlet)
  const skinMat = lowPolyMat('#e6b89c', 0.68, 0.02);
  const singletMat = lowPolyMat('#1f4e79', 0.78, 0.06);
  const accentMat = lowPolyMat('#f5b942', 0.62, 0.14);
  const beltMat = lowPolyMat('#4a2c1d', 0.65, 0.08);
  const sleeveMat = lowPolyMat('#1b2029', 0.85, 0.04);
  const shoeMat = lowPolyMat('#d63031', 0.55, 0.1);
  const soleMat = lowPolyMat('#dfe6e9', 0.7, 0.05);
  const hairMat = lowPolyMat('#25201d', 0.82, 0.05);

  // Hips (pelvis root for procedural squat animation)
  const hips = new THREE.Group();
  hips.position.set(0, HIP_BASE_Y, 0);
  root.add(hips);

  const pelvisMesh = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.22), singletMat);
  pelvisMesh.castShadow = true;
  pelvisMesh.receiveShadow = true;
  hips.add(pelvisMesh);

  // Torso (child of hips)
  const torso = new THREE.Group();
  torso.position.set(0, 0.08, 0);
  hips.add(torso);

  const waist = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.2), singletMat);
  waist.position.y = 0.1;
  waist.castShadow = true;
  torso.add(waist);

  // Lifting belt
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.345, 0.11, 0.225), beltMat);
  belt.position.y = 0.095;
  belt.castShadow = true;
  torso.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.06, 0.02), accentMat);
  buckle.position.set(0, 0.095, 0.118);
  torso.add(buckle);

  // Upper back / chest
  const upperBack = new THREE.Group();
  upperBack.position.set(0, 0.2, 0);
  torso.add(upperBack);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.24), singletMat);
  chest.position.y = 0.14;
  chest.castShadow = true;
  chest.receiveShadow = true;
  upperBack.add(chest);

  // Yellow shoulder stripes on singlet
  [-0.145, 0.145].forEach((x) => {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.285, 0.248), accentMat);
    stripe.position.set(x, 0.14, 0);
    upperBack.add(stripe);
  });

  // Neck & Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.072, 0.09, 7), skinMat);
  neck.position.y = 0.31;
  neck.castShadow = true;
  upperBack.add(neck);

  const head = new THREE.Group();
  head.position.set(0, 0.42, 0.01);
  upperBack.add(head);

  const skull = new THREE.Mesh(new THREE.DodecahedronGeometry(0.115, 0), skinMat);
  skull.scale.set(0.95, 1.08, 0.96);
  skull.castShadow = true;
  head.add(skull);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.2), hairMat);
  hair.position.set(0, 0.085, -0.015);
  hair.castShadow = true;
  head.add(hair);

  // Minimalist headband
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.215, 0.028, 0.215), accentMat);
  band.position.set(0, 0.045, 0);
  head.add(band);

  // Helper to build a hierarchical leg
  function buildLeg(side) {
    const hipJoint = new THREE.Group();
    hipJoint.position.set(side * 0.125, -0.04, 0);
    hips.add(hipJoint);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.072, THIGH_LEN, 8), singletMat);
    thigh.position.y = -THIGH_LEN / 2;
    thigh.castShadow = true;
    thigh.receiveShadow = true;
    hipJoint.add(thigh);

    // Quad lower skin band
    const legSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.068, 0.12, 8), skinMat);
    legSkin.position.y = -THIGH_LEN + 0.07;
    hipJoint.add(legSkin);

    const kneeJoint = new THREE.Group();
    kneeJoint.position.set(0, -THIGH_LEN, 0);
    hipJoint.add(kneeJoint);

    // Knee sleeve
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.07, 0.15, 8), sleeveMat);
    sleeve.position.y = -0.02;
    sleeve.castShadow = true;
    kneeJoint.add(sleeve);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.052, SHIN_LEN, 8), skinMat);
    shin.position.y = -SHIN_LEN / 2;
    shin.castShadow = true;
    shin.receiveShadow = true;
    kneeJoint.add(shin);

    // Calf sock
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.053, 0.16, 8), sleeveMat);
    sock.position.y = -SHIN_LEN + 0.1;
    kneeJoint.add(sock);

    const footJoint = new THREE.Group();
    footJoint.position.set(0, -SHIN_LEN, 0);
    kneeJoint.add(footJoint);

    const shoeBody = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.06, 0.235), shoeMat);
    shoeBody.position.set(0, -0.032, 0.055);
    shoeBody.castShadow = true;
    shoeBody.receiveShadow = true;
    footJoint.add(shoeBody);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.122, 0.022, 0.242), soleMat);
    sole.position.set(0, -0.068, 0.055);
    sole.receiveShadow = true;
    footJoint.add(sole);

    return { hipJoint, kneeJoint, footJoint };
  }

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // Helper to build a hierarchical arm with realistic proportions for all 3 lifts (IK-ready)
  function buildArm(side) {
    const shoulderPos = new THREE.Vector3(side * 0.245, 0.23, -0.01);

    const shoulder = new THREE.Group();
    shoulder.position.copy(shoulderPos);
    upperBack.add(shoulder);

    const deltoid = new THREE.Mesh(new THREE.DodecahedronGeometry(0.072, 0), skinMat);
    deltoid.castShadow = true;
    shoulder.add(deltoid);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.048, UPPER_ARM_LEN, 7), skinMat);
    upperArm.position.y = -UPPER_ARM_LEN / 2;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -UPPER_ARM_LEN, 0);
    shoulder.add(elbow);

    const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(0.048, 7, 7), skinMat);
    elbow.add(elbowCap);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.038, FORE_ARM_LEN, 7), skinMat);
    forearm.position.y = -FORE_ARM_LEN / 2;
    forearm.castShadow = true;
    elbow.add(forearm);

    const wristWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.048, 7), accentMat);
    wristWrap.position.y = -FORE_ARM_LEN + 0.05;
    elbow.add(wristWrap);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.064, 0.076), skinMat);
    hand.position.y = -FORE_ARM_LEN;
    elbow.add(hand);

    return {
      shoulder,
      elbow,
      upperLen: UPPER_ARM_LEN,
      foreLen: FORE_ARM_LEN,
      side,
    };
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Reusable math scratch objects for analytical 2-bone arm IK
  const downAxis = new THREE.Vector3(0, -1, 0);
  const ikTargetLocal = new THREE.Vector3();
  const ikShoulderToTarget = new THREE.Vector3();
  const ikDir = new THREE.Vector3();
  const ikBendAxis = new THREE.Vector3();
  const ikElbowPos = new THREE.Vector3();
  const ikUpperDir = new THREE.Vector3();
  const ikForeDir = new THREE.Vector3();
  const ikQUpper = new THREE.Quaternion();
  const ikQUpperInv = new THREE.Quaternion();
  const ikForeLocal = new THREE.Vector3();
  const ikPoleLocal = new THREE.Vector3();

  /**
   * Analytical 2-bone IK solving shoulder & elbow orientations in upperBack local space.
   * Keeps hands accurately locked onto the barbell in Squat, Bench Press, and Deadlift.
   */
  function solveArmIK(arm, targetWorld, poleDirWorld) {
    root.updateMatrixWorld(true);
    ikTargetLocal.copy(targetWorld);
    upperBack.worldToLocal(ikTargetLocal);

    ikShoulderToTarget.copy(ikTargetLocal).sub(arm.shoulder.position);
    const maxReach = arm.upperLen + arm.foreLen - 0.008;
    const minReach = Math.abs(arm.upperLen - arm.foreLen) + 0.025;
    const dist = THREE.MathUtils.clamp(ikShoulderToTarget.length(), minReach, maxReach);

    ikDir.copy(ikShoulderToTarget).normalize();

    // Transform pole vector into upperBack local direction space
    const upperWorldQ = new THREE.Quaternion();
    upperBack.getWorldQuaternion(upperWorldQ);
    ikPoleLocal.copy(poleDirWorld).applyQuaternion(upperWorldQ.invert()).normalize();

    // Compute bend axis orthogonal to target direction
    ikBendAxis.copy(ikPoleLocal).sub(ikDir.clone().multiplyScalar(ikPoleLocal.dot(ikDir)));
    if (ikBendAxis.lengthSq() < 1e-5) {
      ikBendAxis.set(arm.side, -0.5, -0.5).normalize();
    } else {
      ikBendAxis.normalize();
    }

    // Law of cosines for shoulder angle
    const cosAngle = THREE.MathUtils.clamp(
      (arm.upperLen * arm.upperLen + dist * dist - arm.foreLen * arm.foreLen) / (2 * arm.upperLen * dist),
      -1,
      1,
    );
    const sinAngle = Math.sqrt(Math.max(0, 1 - cosAngle * cosAngle));

    ikUpperDir
      .copy(ikDir)
      .multiplyScalar(cosAngle)
      .addScaledVector(ikBendAxis, sinAngle)
      .normalize();

    ikElbowPos.copy(arm.shoulder.position).addScaledVector(ikUpperDir, arm.upperLen);
    ikForeDir.copy(ikTargetLocal).sub(ikElbowPos).normalize();

    ikQUpper.setFromUnitVectors(downAxis, ikUpperDir);
    arm.shoulder.quaternion.copy(ikQUpper);

    ikQUpperInv.copy(ikQUpper).invert();
    ikForeLocal.copy(ikForeDir).applyQuaternion(ikQUpperInv).normalize();
    arm.elbow.quaternion.setFromUnitVectors(downAxis, ikForeLocal);
  }

  // Barbell (separate world-space group for easy rack docking & safety drop)
  const barbell = createBarbell();
  barbell.group.position.set(0, RACK_CONFIG.barDockY, RACK_CONFIG.barDockZ);
  scene.add(barbell.group);

  // Anchor point on lifter's upper back (traps) for Squat
  const barAnchor = new THREE.Object3D();
  barAnchor.position.set(0, 0.24, -0.11);
  upperBack.add(barAnchor);

  const tmpBarPos = new THREE.Vector3();
  const tmpLeftGrip = new THREE.Vector3();
  const tmpRightGrip = new THREE.Vector3();
  const tmpLeftPole = new THREE.Vector3();
  const tmpRightPole = new THREE.Vector3();

  function setWeight(kg) {
    barbell.setWeight(kg);
  }

  function updateSquat(dt, pose, elapsed) {
    const d = Math.max(0, Math.min(1.08, pose.depth));
    const leanExtra = pose.lean * 0.14;

    // Smooth forward/back walkout from rack to platform center
    const standZ = THREE.MathUtils.lerp(RACK_CONFIG.barDockZ, RACK_CONFIG.standZ, pose.unrackOffset);

    // Subtle breathing / walking bob during unrack
    const walking = pose.unrackOffset > 0.04 && pose.unrackOffset < 0.96;
    const walkBob = walking ? Math.abs(Math.sin(pose.unrackOffset * Math.PI * 4)) * 0.025 : 0;

    // FK angles keeping feet planted on the platform (y = 0)
    const thighAngle = d * 1.42; // ~81 deg at full depth
    const shinAngle = d * 0.54;  // ~31 deg forward knee travel
    const hipY = FOOT_H + SHIN_LEN * Math.cos(shinAngle) + THIGH_LEN * Math.cos(thighAngle) + walkBob;
    const kneeZ = SHIN_LEN * Math.sin(shinAngle);
    const hipZ = kneeZ - THIGH_LEN * Math.sin(thighAngle);

    // Slight tremor at sticking point
    const shakeX = pose.tremor > 0 ? Math.sin(elapsed * 52) * pose.tremor * 0.014 : 0;
    const shakeY = pose.tremor > 0 ? Math.cos(elapsed * 47) * pose.tremor * 0.008 : 0;

    root.position.set(0, 0, standZ);
    root.rotation.set(0, 0, 0);
    hips.position.set(shakeX, hipY + shakeY, hipZ);

    // Leg joints
    leftLeg.hipJoint.rotation.set(-thighAngle, 0, -d * 0.14);
    rightLeg.hipJoint.rotation.set(-thighAngle, 0, d * 0.14);

    leftLeg.kneeJoint.rotation.set(thighAngle + shinAngle, 0, d * 0.14);
    rightLeg.kneeJoint.rotation.set(thighAngle + shinAngle, 0, -d * 0.14);

    leftLeg.footJoint.rotation.set(-shinAngle, 0, 0);
    rightLeg.footJoint.rotation.set(-shinAngle, 0, 0);

    // Torso forward lean
    const torsoLean = d * 0.48 + leanExtra + (pose.barDropped ? 0.25 : 0);
    torso.rotation.set(torsoLean, 0, shakeX * 2.2);

    // Keep head looking straight ahead
    head.rotation.set(-torsoLean * 0.85, 0, 0);

    // Position the barbell
    if (pose.barDropped) {
      // Resting on safety arms after failed attempt
      barbell.group.position.x = THREE.MathUtils.lerp(barbell.group.position.x, 0, 1 - Math.exp(-dt * 12));
      barbell.group.position.y = THREE.MathUtils.lerp(barbell.group.position.y, RACK_CONFIG.safetyY + 0.03, 1 - Math.exp(-dt * 14));
      barbell.group.position.z = THREE.MathUtils.lerp(barbell.group.position.z, RACK_CONFIG.standZ + 0.02, 1 - Math.exp(-dt * 12));
      barbell.group.rotation.z = THREE.MathUtils.lerp(barbell.group.rotation.z, 0.03, 1 - Math.exp(-dt * 8));
    } else if (pose.barDocked) {
      // Resting on rack J-hooks
      barbell.group.position.set(0, RACK_CONFIG.barDockY, RACK_CONFIG.barDockZ);
      barbell.group.rotation.z = 0;
    } else {
      // Track lifter's upper back anchor
      root.updateMatrixWorld(true);
      barAnchor.getWorldPosition(tmpBarPos);
      barbell.group.position.copy(tmpBarPos);
      barbell.group.rotation.z = shakeX * 2.5;
    }

    // Solve arms to grip the bar cleanly behind the shoulders
    const gripY = barbell.group.position.y;
    const gripZ = barbell.group.position.z;
    tmpLeftGrip.set(-0.34, gripY, gripZ);
    tmpRightGrip.set(0.34, gripY, gripZ);
    tmpLeftPole.set(-0.55, -0.78, -0.35);
    tmpRightPole.set(0.55, -0.78, -0.35);
    solveArmIK(leftArm, tmpLeftGrip, tmpLeftPole);
    solveArmIK(rightArm, tmpRightGrip, tmpRightPole);
  }

  function updateBench(dt, pose, elapsed) {
    const d = Math.max(0, Math.min(1.06, pose.depth));
    const shakeX = pose.tremor > 0 ? Math.sin(elapsed * 52) * pose.tremor * 0.012 : 0;
    const shakeY = pose.tremor > 0 ? Math.cos(elapsed * 47) * pose.tremor * 0.008 : 0;

    // Lifter lies supine on the bench: local +Y -> world -Z (head at rack), local +Z -> world +Y (chest up)
    const backOffset = 0.12;
    root.position.set(0, BENCH_CONFIG.padTopY + backOffset, BENCH_CONFIG.lifterHipZ);
    root.rotation.set(-Math.PI / 2, 0, 0);
    hips.position.set(shakeX * 0.35, 0, 0);

    // Subtle competition arch in upper torso
    const arch = 0.05 + (1 - d) * 0.025;
    torso.rotation.set(-arch, 0, 0);
    head.rotation.set(0.08, 0, 0);

    // Legs bent off the end of the bench with feet planted flat on the platform (y = 0)
    // root.rotation.x = -PI/2, so +PI/2 cancels root pitch so shoe soles sit flat on floor
    const hipFlex = 0.26;
    const kneeFlex = 1.0;
    leftLeg.hipJoint.rotation.set(hipFlex, 0, -0.22);
    rightLeg.hipJoint.rotation.set(hipFlex, 0, 0.22);
    leftLeg.kneeJoint.rotation.set(kneeFlex, 0, 0.22);
    rightLeg.kneeJoint.rotation.set(kneeFlex, 0, -0.22);
    leftLeg.footJoint.rotation.set(Math.PI / 2 - (hipFlex + kneeFlex), 0, 0);
    rightLeg.footJoint.rotation.set(Math.PI / 2 - (hipFlex + kneeFlex), 0, 0);

    // Barbell trajectory: J-hooks -> Lockout over shoulders -> Chest touch -> Lockout
    if (pose.barDropped) {
      barbell.group.position.x = THREE.MathUtils.lerp(barbell.group.position.x, 0, 1 - Math.exp(-dt * 12));
      barbell.group.position.y = THREE.MathUtils.lerp(barbell.group.position.y, BENCH_CONFIG.safetyY + 0.02, 1 - Math.exp(-dt * 14));
      barbell.group.position.z = THREE.MathUtils.lerp(barbell.group.position.z, -0.14, 1 - Math.exp(-dt * 12));
      barbell.group.rotation.z = THREE.MathUtils.lerp(barbell.group.rotation.z, 0.035, 1 - Math.exp(-dt * 8));
    } else if (pose.barDocked) {
      barbell.group.position.set(0, BENCH_CONFIG.barDockY, BENCH_CONFIG.barDockZ);
      barbell.group.rotation.z = 0;
    } else {
      const unrackT = THREE.MathUtils.clamp(pose.unrackOffset, 0, 1);
      const lockoutY = THREE.MathUtils.lerp(BENCH_CONFIG.barDockY, BENCH_CONFIG.barLockoutY, unrackT);
      const lockoutZ = THREE.MathUtils.lerp(BENCH_CONFIG.barDockZ, BENCH_CONFIG.barLockoutZ, unrackT);

      // J-curve path down to the lower chest and back up
      const barY = THREE.MathUtils.lerp(lockoutY, BENCH_CONFIG.barChestY, d) + shakeY;
      const barZ = THREE.MathUtils.lerp(lockoutZ, BENCH_CONFIG.barChestZ, d);
      barbell.group.position.set(shakeX, barY, barZ);
      barbell.group.rotation.z = shakeX * 2.4;
    }

    // Solve both arms with wide bench grip so hands lock onto the bar
    const gripX = 0.36;
    tmpLeftGrip.set(barbell.group.position.x - gripX, barbell.group.position.y, barbell.group.position.z);
    tmpRightGrip.set(barbell.group.position.x + gripX, barbell.group.position.y, barbell.group.position.z);
    // Elbows tuck slightly downward toward the hips and out to the sides
    tmpLeftPole.set(-0.72, -0.35, 0.6);
    tmpRightPole.set(0.72, -0.35, 0.6);
    solveArmIK(leftArm, tmpLeftGrip, tmpLeftPole);
    solveArmIK(rightArm, tmpRightGrip, tmpRightPole);
  }

  function updateDeadlift(dt, pose, elapsed) {
    // d = 0 -> upright hip lockout, d = 1 -> bent down grasping bar on the floor
    const d = Math.max(0, Math.min(1.06, pose.depth));
    const shakeX = pose.tremor > 0 ? Math.sin(elapsed * 54) * pose.tremor * 0.015 : 0;
    const shakeY = pose.tremor > 0 ? Math.cos(elapsed * 49) * pose.tremor * 0.008 : 0;

    // Slight step-up/back transition during setup/finish
    const standZ = THREE.MathUtils.lerp(DEADLIFT_CONFIG.standZ - 0.14, DEADLIFT_CONFIG.standZ, pose.unrackOffset);

    // Deadlift hip-hinge kinematics: knees forward gently, hips pushed back, straight back!
    const thighAngle = d * 1.24;
    const shinAngle = d * 0.34;
    const hipY = FOOT_H + SHIN_LEN * Math.cos(shinAngle) + THIGH_LEN * Math.cos(thighAngle);
    const kneeZ = SHIN_LEN * Math.sin(shinAngle);
    const hipZ = kneeZ - THIGH_LEN * Math.sin(thighAngle);

    root.position.set(0, 0, standZ);
    root.rotation.set(0, 0, 0);
    hips.position.set(shakeX * 0.6, hipY + shakeY, hipZ);

    leftLeg.hipJoint.rotation.set(-thighAngle, 0, -d * 0.08);
    rightLeg.hipJoint.rotation.set(-thighAngle, 0, d * 0.08);
    leftLeg.kneeJoint.rotation.set(thighAngle + shinAngle, 0, d * 0.08);
    rightLeg.kneeJoint.rotation.set(thighAngle + shinAngle, 0, -d * 0.08);
    leftLeg.footJoint.rotation.set(-shinAngle, 0, 0);
    rightLeg.footJoint.rotation.set(-shinAngle, 0, 0);

    // Straight flat back hinge (with subtle lean/strain if struggling)
    const leanExtra = pose.lean * 0.1;
    const torsoAngle = d * 1.26 + leanExtra;
    torso.rotation.set(torsoAngle, 0, shakeX * 1.8);
    // Neutral spine head alignment
    head.rotation.set(-torsoAngle * 0.72, 0, 0);

    // Barbell rests on platform floor or rises straight up close to shins/thighs
    if (pose.barDropped) {
      barbell.group.position.x = THREE.MathUtils.lerp(barbell.group.position.x, 0, 1 - Math.exp(-dt * 12));
      barbell.group.position.y = THREE.MathUtils.lerp(barbell.group.position.y, DEADLIFT_CONFIG.barFloorY, 1 - Math.exp(-dt * 16));
      barbell.group.position.z = THREE.MathUtils.lerp(barbell.group.position.z, DEADLIFT_CONFIG.barZ, 1 - Math.exp(-dt * 12));
      barbell.group.rotation.z = THREE.MathUtils.lerp(barbell.group.rotation.z, 0.015, 1 - Math.exp(-dt * 8));
    } else if (pose.barDocked) {
      barbell.group.position.set(0, DEADLIFT_CONFIG.barFloorY, DEADLIFT_CONFIG.barZ);
      barbell.group.rotation.z = 0;
    } else {
      const pullProgress = 1 - Math.min(1, d);
      const barY = THREE.MathUtils.lerp(DEADLIFT_CONFIG.barFloorY, DEADLIFT_CONFIG.barLockoutY, pullProgress) + shakeY;
      const barZ = THREE.MathUtils.lerp(DEADLIFT_CONFIG.barZ, DEADLIFT_CONFIG.barLockoutZ, pullProgress);
      barbell.group.position.set(shakeX, barY, barZ);
      barbell.group.rotation.z = shakeX * 2.2;
    }

    // Arms hang straight down to grip the barbell cleanly (outside the knees)
    const gripX = 0.27;
    if (pose.barDocked && pose.unrackOffset < 0.08) {
      // Relaxed standing arms when preparing in SETUP
      tmpLeftGrip.set(-0.30, hipY + 0.02, standZ + 0.03);
      tmpRightGrip.set(0.30, hipY + 0.02, standZ + 0.03);
    } else {
      tmpLeftGrip.set(barbell.group.position.x - gripX, barbell.group.position.y, barbell.group.position.z);
      tmpRightGrip.set(barbell.group.position.x + gripX, barbell.group.position.y, barbell.group.position.z);
    }
    tmpLeftPole.set(-0.5, 0.0, -0.86);
    tmpRightPole.set(0.5, 0.0, -0.86);
    solveArmIK(leftArm, tmpLeftGrip, tmpLeftPole);
    solveArmIK(rightArm, tmpRightGrip, tmpRightPole);
  }

  function update(dt, pose, elapsed, liftType = 'SQUAT') {
    if (liftType === 'BENCH') {
      updateBench(dt, pose, elapsed);
    } else if (liftType === 'DEADLIFT') {
      updateDeadlift(dt, pose, elapsed);
    } else {
      updateSquat(dt, pose, elapsed);
    }
  }

  return {
    root,
    barbell,
    setWeight,
    update,
  };
}

function createBarbell() {
  const group = new THREE.Group();
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#cfd6e2', roughness: 0.28, metalness: 0.88 });
  const knurlMat = new THREE.MeshStandardMaterial({ color: '#6b7280', roughness: 0.65, metalness: 0.7 });
  const collarMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.25, metalness: 0.9 });

  // Main shaft (2.2m IPF bar)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 1.32, 12), chromeMat);
  shaft.rotation.z = Math.PI / 2;
  shaft.castShadow = true;
  group.add(shaft);

  // Center knurling band
  const centerKnurl = new THREE.Mesh(new THREE.CylinderGeometry(0.0175, 0.0175, 0.16, 12), knurlMat);
  centerKnurl.rotation.z = Math.PI / 2;
  group.add(centerKnurl);

  // Sleeves (left & right)
  [-1, 1].forEach((side) => {
    const collarStop = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.028, 12), collarMat);
    collarStop.rotation.z = Math.PI / 2;
    collarStop.position.x = side * 0.67;
    collarStop.castShadow = true;
    group.add(collarStop);

    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 12), chromeMat);
    sleeve.rotation.z = Math.PI / 2;
    sleeve.position.x = side * 0.89;
    sleeve.castShadow = true;
    group.add(sleeve);
  });

  // Dynamic plates container
  const platesGroup = new THREE.Group();
  group.add(platesGroup);

  function setWeight(totalKg) {
    // Clear existing plates & collars
    while (platesGroup.children.length > 0) {
      const child = platesGroup.children[0];
      platesGroup.remove(child);
      if (child.geometry) child.geometry.dispose();
      if (child.material) child.material.dispose();
    }

    const perSide = calculatePlatesPerSide(totalKg);

    [-1, 1].forEach((side) => {
      let xCursor = 0.69;

      for (const spec of perSide) {
        const plateGeo = new THREE.CylinderGeometry(spec.radius, spec.radius, spec.thickness, 20);
        const plateMat = new THREE.MeshStandardMaterial({
          color: spec.color,
          roughness: 0.42,
          metalness: 0.18,
          flatShading: true,
        });
        const plate = new THREE.Mesh(plateGeo, plateMat);
        plate.rotation.z = Math.PI / 2;
        plate.position.x = side * (xCursor + spec.thickness / 2);
        plate.castShadow = true;
        plate.receiveShadow = true;
        platesGroup.add(plate);

        // Inner metallic hub ring for crisp stylized read
        const hubGeo = new THREE.CylinderGeometry(spec.radius * 0.34, spec.radius * 0.34, spec.thickness + 0.004, 12);
        const hubMat = new THREE.MeshStandardMaterial({ color: '#c8d0dc', roughness: 0.3, metalness: 0.8 });
        const hub = new THREE.Mesh(hubGeo, hubMat);
        hub.rotation.z = Math.PI / 2;
        hub.position.x = plate.position.x;
        platesGroup.add(hub);

        xCursor += spec.thickness + 0.003;
      }

      // Competition spring/lock collar
      const lockGeo = new THREE.CylinderGeometry(0.038, 0.038, 0.048, 10);
      const lockMat = new THREE.MeshStandardMaterial({ color: '#f5b942', roughness: 0.3, metalness: 0.72 });
      const lockCollar = new THREE.Mesh(lockGeo, lockMat);
      lockCollar.rotation.z = Math.PI / 2;
      lockCollar.position.x = side * (xCursor + 0.024);
      lockCollar.castShadow = true;
      platesGroup.add(lockCollar);
    });
  }

  return {
    group,
    setWeight,
  };
}
