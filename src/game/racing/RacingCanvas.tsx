import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import * as THREE from 'three';
import { 
  BikeModel, 
  RiderAvatar, 
  CheckpointData, 
  CheckpointRaceState, 
  RacingCanvasHandle, 
  RacingDiagnostics 
} from '../../types/racing';
import { buildMotorcycleAndRider, createCompetitorBike, BuiltBikeObject } from './bikeBuilder';
import { generateRacingTrack, TrackData } from './trackGenerator';
import { soundEngine } from './soundEngine';

export interface RacingCanvasProps {
  bike: BikeModel;
  rider: RiderAvatar;
  checkpoints: CheckpointData[];
  currentCheckpointIndex: number;
  initialRaceState?: CheckpointRaceState;
  isPaused: boolean;
  initialTrackProgress?: number;
  mobileInput: {
    accelerate: boolean;
    brake: boolean;
    steerLeft: boolean;
    steerRight: boolean;
  };
  onSpeedChange: (speedKmH: number) => void;
  onDistanceChange: (progressPercent: number) => void;
  onStateChange: (state: CheckpointRaceState) => void;
  onReachBarrier: (checkpointIndex: number) => void;
  onCheckpointCompleted: (checkpointIndex: number) => void;
  onCrossFinishLine: () => void;
  onDiagnosticsUpdate?: (diag: RacingDiagnostics) => void;
}

// Procedural realistic sky dome texture (overcast racing clouds matching Image 1 & 2)
function createSkyDomeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#526071');
  grad.addColorStop(0.4, '#7a8ba0');
  grad.addColorStop(0.7, '#a2b3c7');
  grad.addColorStop(1.0, '#cdd9e5');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  for (let i = 0; i < 45; i++) {
    const cx = Math.random() * 1024;
    const cy = 60 + Math.random() * 260;
    const rx = 80 + Math.random() * 180;
    const ry = 30 + Math.random() * 70;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(50, 60, 75, 0.18)';
  for (let i = 0; i < 30; i++) {
    const cx = Math.random() * 1024;
    const cy = 40 + Math.random() * 200;
    const rx = 100 + Math.random() * 190;
    const ry = 25 + Math.random() * 55;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  return new THREE.CanvasTexture(canvas);
}

export const RacingCanvas = forwardRef<RacingCanvasHandle, RacingCanvasProps>(({
  bike,
  rider,
  checkpoints,
  currentCheckpointIndex,
  initialRaceState = 'RACING',
  isPaused,
  initialTrackProgress,
  mobileInput,
  onSpeedChange,
  onDistanceChange,
  onStateChange,
  onReachBarrier,
  onCheckpointCompleted,
  onCrossFinishLine,
  onDiagnosticsUpdate,
}, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Authoritative simulation state controller: shared by WebGL animation loop & imperative ref
  const controllerRef = useRef({
    internalState: initialRaceState as CheckpointRaceState,
    activeCheckpointIdx: currentCheckpointIndex,
    isMovementLocked: initialRaceState === 'STOPPED_AT_CHECKPOINT' || initialRaceState === 'QUIZ_ACTIVE',
    barrierOpeningTimer: 0,
    stoppedTimer: 0,
    trackProgress: initialTrackProgress ?? 0.005,
    currentSpeed: 0.0,
    targetSpeed: 0.0,
    stopLine: 0.0,
    stopWorldPos: new THREE.Vector3(),
    stopTangent: new THREE.Vector3(),
    lateralOffsetAtStop: 0.0,
    stoppedWheelRotFront: 0.0,
    stoppedWheelRotRear: 0.0,
    resetRequested: false,
  });

  // Latest callback references to invoke without restarting the 3D WebGL context
  const callbacksRef = useRef({
    isPaused,
    mobileInput,
    checkpoints,
    onSpeedChange,
    onDistanceChange,
    onStateChange,
    onReachBarrier,
    onCheckpointCompleted,
    onCrossFinishLine,
    onDiagnosticsUpdate,
  });

  useEffect(() => {
    callbacksRef.current = {
      isPaused,
      mobileInput,
      checkpoints,
      onSpeedChange,
      onDistanceChange,
      onStateChange,
      onReachBarrier,
      onCheckpointCompleted,
      onCrossFinishLine,
      onDiagnosticsUpdate,
    };
  }, [
    isPaused,
    mobileInput,
    checkpoints,
    onSpeedChange,
    onDistanceChange,
    onStateChange,
    onReachBarrier,
    onCheckpointCompleted,
    onCrossFinishLine,
    onDiagnosticsUpdate,
  ]);

  // Expose imperative handle for synchronous, zero-lag command dispatching
  useImperativeHandle(ref, () => ({
    submitAnswerResult: (isCorrect: boolean) => {
      const ctrl = controllerRef.current;
      if (isCorrect) {
        ctrl.internalState = 'CORRECT_ANSWER';
        callbacksRef.current.onStateChange('CORRECT_ANSWER');
      } else {
        ctrl.internalState = 'WRONG_ANSWER_EXPLANATION';
        ctrl.isMovementLocked = true;
        ctrl.currentSpeed = 0;
        ctrl.targetSpeed = 0;
        callbacksRef.current.onStateChange('WRONG_ANSWER_EXPLANATION');
      }
    },
    retryQuestion: () => {
      const ctrl = controllerRef.current;
      ctrl.internalState = 'QUIZ_ACTIVE';
      ctrl.isMovementLocked = true;
      ctrl.currentSpeed = 0;
      ctrl.targetSpeed = 0;
      callbacksRef.current.onStateChange('QUIZ_ACTIVE');
    },
    startBarrierOpening: () => {
      const ctrl = controllerRef.current;
      ctrl.internalState = 'BARRIER_OPENING';
      ctrl.barrierOpeningTimer = 0;
      ctrl.isMovementLocked = true;
      ctrl.currentSpeed = 0;
      ctrl.targetSpeed = 0;
      callbacksRef.current.onStateChange('BARRIER_OPENING');
    },
    resetRace: () => {
      const ctrl = controllerRef.current;
      ctrl.resetRequested = true;
    },
    getAuthoritativeState: () => ({
      state: controllerRef.current.internalState,
      currentCheckpointIndex: controllerRef.current.activeCheckpointIdx,
      trackProgress: controllerRef.current.trackProgress,
      currentSpeed: controllerRef.current.currentSpeed,
      isMovementLocked: controllerRef.current.isMovementLocked,
    }),
  }));

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. THREE.JS SCENE, CAMERA, RENDERER
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xa2b3c7);
    scene.fog = new THREE.FogExp2(0xa2b3c7, 0.0016);

    const skyGeo = new THREE.SphereGeometry(1800, 32, 16);
    const skyMat = new THREE.MeshBasicMaterial({
      map: createSkyDomeTexture(),
      side: THREE.BackSide,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);

    const camera = new THREE.PerspectiveCamera(
      62,
      container.clientWidth / container.clientHeight,
      0.1,
      2800
    );

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // 2. LIGHTING
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfff8ed, 1.5);
    sunLight.position.set(300, 500, 200);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 1200;
    sunLight.shadow.camera.left = -200;
    sunLight.shadow.camera.right = 200;
    sunLight.shadow.camera.top = 200;
    sunLight.shadow.camera.bottom = -200;
    scene.add(sunLight);

    const hemiLight = new THREE.HemisphereLight(0xe2e8f0, 0x2e5a27, 0.6);
    scene.add(hemiLight);

    // 3. TRACK & ENVIRONMENT
    const trackData: TrackData = generateRacingTrack();
    scene.add(trackData.roadMesh);
    scene.add(trackData.curbsGroup);
    scene.add(trackData.barriersGroup);
    scene.add(trackData.environmentGroup);

    // Synchronize initial completion status of 3D gates
    callbacksRef.current.checkpoints.forEach((chk, idx) => {
      if (chk.status === 'completed' && trackData.checkpointMeshes[idx]) {
        trackData.checkpointMeshes[idx].open();
      }
    });

    // 4. PLAYER MOTORCYCLE & RIDER
    const playerBike: BuiltBikeObject = buildMotorcycleAndRider(bike, rider);
    scene.add(playerBike.root);

    // 5. AI COMPETITOR BIKES
    const aiBike1 = createCompetitorBike('#ef4444', '#dc2626');
    const aiBike2 = createCompetitorBike('#2563eb', '#1d4ed8');
    scene.add(aiBike1, aiBike2);

    let ai1Progress = 0.025;
    let ai2Progress = 0.045;

    // 6. GAMEPLAY CONTROLLER REFERENCE BINDING
    const ctrl = controllerRef.current;
    let lateralOffset = 0.0;
    let leanAngle = 0.0;
    let steerAngle = 0.0;
    let isWarningPlayedForCheckpoint = -1;

    // Initial position on track spline
    const startPos = trackData.curve.getPointAt(ctrl.trackProgress);
    playerBike.root.position.copy(startPos);

    // 7. KEYBOARD INPUT CONTROLLER
    const keys: Record<string, boolean> = {};

    const handleKeyDown = (e: KeyboardEvent) => {
      const isMovementKey = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'w', 's', 'a', 'd'].includes(e.key.toLowerCase());
      if (isMovementKey) {
        if (ctrl.isMovementLocked) {
          e.preventDefault();
          return;
        }
      }
      keys[e.key.toLowerCase()] = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Resize handler
    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    soundEngine.startEngine();

    // 8. AUTHORITATIVE GAMEPLAY ANIMATION LOOP
    const clock = new THREE.Clock();
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.1);
      const callbacks = callbacksRef.current;

      // Handle Replay / Reset Request
      if (ctrl.resetRequested) {
        ctrl.resetRequested = false;
        ctrl.trackProgress = 0.005;
        ctrl.activeCheckpointIdx = 0;
        ctrl.currentSpeed = 0;
        ctrl.targetSpeed = 0;
        ctrl.isMovementLocked = false;
        ctrl.stoppedTimer = 0;
        ctrl.barrierOpeningTimer = 0;
        ctrl.internalState = 'RACING';
        isWarningPlayedForCheckpoint = -1;
        trackData.checkpointMeshes.forEach(m => m.close());
        callbacks.onStateChange('RACING');
      }

      // Checkpoint progression & forward spline distance
      const activeIdx = ctrl.activeCheckpointIdx;
      const totalCheckpoints = callbacks.checkpoints.length;
      const isNextChkValid = activeIdx < totalCheckpoints;
      const activeChk = isNextChkValid ? callbacks.checkpoints[activeIdx] : null;
      const chkProgress = activeChk ? activeChk.trackProgress : 1.0;
      
      // Stop line placed precisely 11.55m (0.0035 spline units) before the physical gate
      const stopLine = chkProgress - 0.0035;
      ctrl.stopLine = stopLine;

      let distToChk = 999;
      let distToStopLine = 999;
      if (activeChk) {
        distToChk = chkProgress - ctrl.trackProgress;
        if (distToChk < -0.5) distToChk += 1.0;
        distToStopLine = stopLine - ctrl.trackProgress;
        if (distToStopLine < -0.5) distToStopLine += 1.0;
      }

      // ==========================================
      // AUTHORITATIVE STATE MACHINE TRANSITIONS
      // ==========================================
      if (isNextChkValid) {
        // 1. RACING -> APPROACHING_CHECKPOINT (Within 72m of locked gate)
        if (ctrl.internalState === 'RACING') {
          ctrl.isMovementLocked = false;
          if (distToChk <= 0.022 && distToChk > 0) {
            ctrl.internalState = 'APPROACHING_CHECKPOINT';
            callbacks.onStateChange('APPROACHING_CHECKPOINT');
            if (isWarningPlayedForCheckpoint !== activeIdx) {
              isWarningPlayedForCheckpoint = activeIdx;
              soundEngine.playBarrierWarning();
            }
          }
        }

        // 2. APPROACHING_CHECKPOINT -> BRAKING_FOR_CHECKPOINT (Within 42m of locked gate)
        if (ctrl.internalState === 'APPROACHING_CHECKPOINT') {
          ctrl.isMovementLocked = false;
          if (distToChk <= 0.013 && distToChk > 0) {
            ctrl.internalState = 'BRAKING_FOR_CHECKPOINT';
            callbacks.onStateChange('BRAKING_FOR_CHECKPOINT');
          }
        }

        // 3. BRAKING_FOR_CHECKPOINT -> STOPPED_AT_CHECKPOINT
        if (ctrl.internalState === 'BRAKING_FOR_CHECKPOINT') {
          // Check if vehicle has reached the safe stop line
          if (distToStopLine <= 0.0001 || (ctrl.currentSpeed < 1.8 && distToStopLine < 0.001)) {
            ctrl.trackProgress = stopLine;
            ctrl.currentSpeed = 0;
            ctrl.targetSpeed = 0;
            ctrl.stoppedWheelRotFront = playerBike.frontWheel.rotation.x;
            ctrl.stoppedWheelRotRear = playerBike.rearWheel.rotation.x;
            ctrl.lateralOffsetAtStop = lateralOffset;

            // Pin exact 3D world transform at stop line
            const stopPoint = trackData.curve.getPointAt(stopLine);
            const stopTan = trackData.curve.getTangentAt(stopLine).normalize();
            const upVec = new THREE.Vector3(0, 1, 0);
            const stopRight = new THREE.Vector3().crossVectors(stopTan, upVec).normalize();
            ctrl.stopWorldPos.copy(stopPoint.clone().add(stopRight.clone().multiplyScalar(ctrl.lateralOffsetAtStop)));
            ctrl.stopTangent.copy(stopTan);

            // HARD-LOCK MOVEMENT
            ctrl.isMovementLocked = true;
            ctrl.stoppedTimer = 0;
            ctrl.internalState = 'STOPPED_AT_CHECKPOINT';
            callbacks.onStateChange('STOPPED_AT_CHECKPOINT');
          }
        }

        // 4. STOPPED_AT_CHECKPOINT -> QUIZ_ACTIVE (After 0.35s settling delay)
        if (ctrl.internalState === 'STOPPED_AT_CHECKPOINT') {
          ctrl.isMovementLocked = true;
          ctrl.trackProgress = stopLine;
          ctrl.currentSpeed = 0;
          ctrl.targetSpeed = 0;
          ctrl.stoppedTimer += delta;

          if (ctrl.stoppedTimer >= 0.35) {
            ctrl.internalState = 'QUIZ_ACTIVE';
            callbacks.onStateChange('QUIZ_ACTIVE');
            callbacks.onReachBarrier(activeIdx);
          }
        }

        // 5. QUIZ_ACTIVE, WRONG_ANSWER_EXPLANATION, CORRECT_ANSWER
        if (
          ctrl.internalState === 'QUIZ_ACTIVE' ||
          ctrl.internalState === 'WRONG_ANSWER_EXPLANATION' ||
          ctrl.internalState === 'CORRECT_ANSWER'
        ) {
          ctrl.isMovementLocked = true;
          ctrl.trackProgress = stopLine;
          ctrl.currentSpeed = 0;
          ctrl.targetSpeed = 0;
        }

        // 6. BARRIER_OPENING (Lifting gate beam from Y = 1.4m to 7.0m, green lights)
        if (ctrl.internalState === 'BARRIER_OPENING') {
          ctrl.isMovementLocked = true;
          ctrl.trackProgress = stopLine;
          ctrl.currentSpeed = 0;
          ctrl.targetSpeed = 0;
          ctrl.barrierOpeningTimer += delta;

          const openRatio = Math.min(1, ctrl.barrierOpeningTimer / 0.6);
          const meshObj = trackData.checkpointMeshes[activeIdx];
          if (meshObj) {
            meshObj.gateBeam.position.y = THREE.MathUtils.lerp(1.4, 7.0, openRatio);
            (meshObj.gateBeam.material as THREE.MeshStandardMaterial).color.setHex(0x10b981);
            (meshObj.gateBeam.material as THREE.MeshStandardMaterial).emissive.setHex(0x10b981);
            meshObj.lightBulbs.forEach(b => {
              b.color.setHex(0x10b981);
              b.emissive.setHex(0x10b981);
            });
          }

          if (ctrl.barrierOpeningTimer >= 0.6) {
            // Barrier completely open: release hard lock and resume racing forward
            ctrl.internalState = 'RESUMING_RACE';
            ctrl.isMovementLocked = false;
            callbacks.onStateChange('RESUMING_RACE');
          }
        }

        // 7. RESUMING_RACE -> Accelerate through gate into next track sector
        if (ctrl.internalState === 'RESUMING_RACE') {
          ctrl.isMovementLocked = false;
          // Advance active checkpoint index ONLY after crossing the physical gate
          if (activeChk && ctrl.trackProgress > chkProgress + 0.002) {
            const completedIdx = ctrl.activeCheckpointIdx;
            ctrl.activeCheckpointIdx = completedIdx + 1;
            callbacks.onCheckpointCompleted(completedIdx);

            if (ctrl.activeCheckpointIdx < totalCheckpoints) {
              ctrl.internalState = 'RACING';
              callbacks.onStateChange('RACING');
            } else {
              ctrl.internalState = 'RACING';
              callbacks.onStateChange('RACING');
            }
          }
        }
      } else {
        // All checkpoints cleared: evaluate Finish Line
        if (ctrl.trackProgress > 0.985 && ctrl.internalState !== 'RACE_COMPLETED') {
          ctrl.internalState = 'RACE_COMPLETED';
          callbacks.onStateChange('RACE_COMPLETED');
          soundEngine.playFinishLineFanfare();
          callbacks.onCrossFinishLine();
        }
      }

      // ==========================================
      // INPUT CONTROLS PERMISSION
      // ==========================================
      const areControlsEnabled =
        !callbacks.isPaused &&
        !ctrl.isMovementLocked &&
        (ctrl.internalState === 'RACING' ||
         ctrl.internalState === 'APPROACHING_CHECKPOINT' ||
         ctrl.internalState === 'RESUMING_RACE');

      const keyAcc = keys['w'] || keys['arrowup'];
      const keyBrake = keys['s'] || keys['arrowdown'] || keys[' '];
      const keyLeft = keys['a'] || keys['arrowleft'];
      const keyRight = keys['d'] || keys['arrowright'];

      const isAccel = areControlsEnabled && (keyAcc || callbacks.mobileInput.accelerate);
      const isBraking = areControlsEnabled && (keyBrake || callbacks.mobileInput.brake);
      const isSteeringLeft = areControlsEnabled && (keyLeft || callbacks.mobileInput.steerLeft);
      const isSteeringRight = areControlsEnabled && (keyRight || callbacks.mobileInput.steerRight);

      // ==========================================
      // SPEED & ACCELERATION PHYSICS
      // ==========================================
      const maxSpeed = bike.specs.topSpeed || 175;

      if (ctrl.isMovementLocked) {
        ctrl.currentSpeed = 0;
        ctrl.targetSpeed = 0;
      } else if (ctrl.internalState === 'BRAKING_FOR_CHECKPOINT') {
        const brakeRatio = Math.max(0, Math.min(1, distToStopLine / 0.0095));
        ctrl.targetSpeed = Math.pow(brakeRatio, 0.8) * 55;
        ctrl.currentSpeed = THREE.MathUtils.lerp(ctrl.currentSpeed, ctrl.targetSpeed, delta * 7.0);
        if (distToStopLine <= 0.0001 || (ctrl.currentSpeed < 1.8 && distToStopLine < 0.001)) {
          ctrl.currentSpeed = 0;
          ctrl.targetSpeed = 0;
        }
      } else if (isBraking) {
        ctrl.targetSpeed = 0;
        ctrl.currentSpeed = THREE.MathUtils.lerp(ctrl.currentSpeed, ctrl.targetSpeed, delta * 5.0);
      } else if (isAccel) {
        ctrl.targetSpeed = maxSpeed;
        const accelRate = 0.9 + (bike.specs.acceleration / 10) * 1.5;
        ctrl.currentSpeed = THREE.MathUtils.lerp(ctrl.currentSpeed, ctrl.targetSpeed, delta * accelRate);
      } else {
        ctrl.targetSpeed = Math.max(0, ctrl.currentSpeed - delta * 24);
        ctrl.currentSpeed = THREE.MathUtils.lerp(ctrl.currentSpeed, ctrl.targetSpeed, delta * 2.2);
      }

      callbacks.onSpeedChange(Math.round(ctrl.currentSpeed));
      soundEngine.updateEngineSpeed(ctrl.currentSpeed);

      // ==========================================
      // REAL TYRE ROTATION CALCULATION
      // ==========================================
      if (ctrl.isMovementLocked || ctrl.currentSpeed <= 0.05) {
        // Both wheels stationary when stopped
      } else {
        const speedMs = ctrl.currentSpeed / 3.6;
        const wheelRadius = 0.45;
        const wheelSpin = (speedMs * delta) / wheelRadius;
        playerBike.frontWheel.rotation.x -= wheelSpin;
        playerBike.rearWheel.rotation.x -= wheelSpin;
      }

      // ==========================================
      // TRACK ADVANCEMENT & HARD-LOCK PINNING
      // ==========================================
      if (ctrl.isMovementLocked) {
        // Enforce exact immutable transform at stop line
        ctrl.trackProgress = stopLine;
        playerBike.root.position.copy(ctrl.stopWorldPos);
        playerBike.root.lookAt(ctrl.stopWorldPos.clone().add(ctrl.stopTangent));
        playerBike.leanGroup.rotation.z = 0;
        playerBike.steeringGroup.rotation.y = 0;
        playerBike.leftKnee.rotation.z = 0;
        playerBike.rightKnee.rotation.z = 0;
      } else {
        // Steering & lean angles
        let targetLean = 0.0;
        let targetSteer = 0.0;

        if (areControlsEnabled) {
          const handlingFactor = 0.8 + (bike.specs.handling / 10) * 0.7;
          if (isSteeringLeft) {
            lateralOffset -= delta * 13.5 * handlingFactor;
            targetLean = -0.48;
            targetSteer = 0.22;
          } else if (isSteeringRight) {
            lateralOffset += delta * 13.5 * handlingFactor;
            targetLean = 0.48;
            targetSteer = -0.22;
          } else {
            targetLean = 0.0;
            targetSteer = 0.0;
            lateralOffset = THREE.MathUtils.lerp(lateralOffset, 0, delta * 3.5);
          }
        } else {
          targetLean = 0.0;
          targetSteer = 0.0;
        }

        lateralOffset = THREE.MathUtils.clamp(lateralOffset, -6.8, 6.8);
        leanAngle = THREE.MathUtils.lerp(leanAngle, targetLean, delta * 8.5);
        steerAngle = THREE.MathUtils.lerp(steerAngle, targetSteer, delta * 10.0);
        playerBike.leanGroup.rotation.z = leanAngle;
        playerBike.steeringGroup.rotation.y = steerAngle;

        if (leanAngle < -0.1) {
          playerBike.leftKnee.rotation.z = -Math.abs(leanAngle) * 0.9;
          playerBike.rightKnee.rotation.z = 0;
        } else if (leanAngle > 0.1) {
          playerBike.rightKnee.rotation.z = Math.abs(leanAngle) * 0.9;
          playerBike.leftKnee.rotation.z = 0;
        } else {
          playerBike.leftKnee.rotation.z = THREE.MathUtils.lerp(playerBike.leftKnee.rotation.z, 0, delta * 8.0);
          playerBike.rightKnee.rotation.z = THREE.MathUtils.lerp(playerBike.rightKnee.rotation.z, 0, delta * 8.0);
        }

        // Advance track spline progress
        const speedMs = ctrl.currentSpeed / 3.6;
        const progressDelta = (speedMs * delta) / trackData.trackLength;
        let nextProgress = ctrl.trackProgress + progressDelta;

        // Swept-check clamp: cannot overshoot stop line while approaching or braking
        if (activeChk && (ctrl.internalState === 'BRAKING_FOR_CHECKPOINT' || ctrl.internalState === 'RACING' || ctrl.internalState === 'APPROACHING_CHECKPOINT')) {
          if (nextProgress >= stopLine && ctrl.trackProgress <= stopLine) {
            nextProgress = stopLine;
            ctrl.currentSpeed = 0;
            ctrl.targetSpeed = 0;
          }
        }
        ctrl.trackProgress = nextProgress % 1.0;

        // Calculate 3D position and orientation
        const currentPoint = trackData.curve.getPointAt(ctrl.trackProgress);
        const tangent = trackData.curve.getTangentAt(ctrl.trackProgress).normalize();
        const upVec = new THREE.Vector3(0, 1, 0);
        const trackRight = new THREE.Vector3().crossVectors(tangent, upVec).normalize();
        const bikeWorldPos = currentPoint.clone().add(trackRight.clone().multiplyScalar(lateralOffset));
        playerBike.root.position.copy(bikeWorldPos);
        playerBike.root.lookAt(bikeWorldPos.clone().add(tangent));
      }

      // Synchronize 3D barrier meshes dynamically
      callbacks.checkpoints.forEach((chk, idx) => {
        const meshObj = trackData.checkpointMeshes[idx];
        if (meshObj) {
          if (chk.status === 'completed') {
            meshObj.open();
          } else if (idx === activeIdx && ctrl.internalState === 'BARRIER_OPENING') {
            // Handled dynamically by barrierOpeningTimer
          } else {
            meshObj.close();
          }
        }
      });

      // AI COMPETITOR BIKES (Pause when player is stopped/locked)
      if (areControlsEnabled) {
        ai1Progress = (ai1Progress + ((132 / 3.6) * delta) / trackData.trackLength) % 1.0;
        ai2Progress = (ai2Progress + ((146 / 3.6) * delta) / trackData.trackLength) % 1.0;

        const ai1Pt = trackData.curve.getPointAt(ai1Progress);
        const ai1Tan = trackData.curve.getTangentAt(ai1Progress).normalize();
        const ai1Right = new THREE.Vector3().crossVectors(ai1Tan, new THREE.Vector3(0, 1, 0)).normalize();
        aiBike1.position.copy(ai1Pt.clone().add(ai1Right.multiplyScalar(2.8)));
        aiBike1.lookAt(aiBike1.position.clone().add(ai1Tan));

        const ai2Pt = trackData.curve.getPointAt(ai2Progress);
        const ai2Tan = trackData.curve.getTangentAt(ai2Progress).normalize();
        const ai2Right = new THREE.Vector3().crossVectors(ai2Tan, new THREE.Vector3(0, 1, 0)).normalize();
        aiBike2.position.copy(ai2Pt.clone().add(ai2Right.multiplyScalar(-3.0)));
        aiBike2.lookAt(aiBike2.position.clone().add(ai2Tan));
      }

      // CHASE CAMERA
      const camBackDistance = 4.3;
      const camHeight = 1.95;
      const curTan = trackData.curve.getTangentAt(ctrl.trackProgress).normalize();
      const bWorldPos = playerBike.root.position;
      const targetCamPos = bWorldPos.clone()
        .sub(curTan.clone().multiplyScalar(camBackDistance))
        .add(new THREE.Vector3(0, camHeight, 0));

      camera.position.lerp(targetCamPos, delta * 9.5);

      const lookAheadDistance = 16.0;
      const camLookTarget = bWorldPos.clone()
        .add(curTan.clone().multiplyScalar(lookAheadDistance))
        .add(new THREE.Vector3(0, 0.75, 0));

      camera.lookAt(camLookTarget);

      const speedNormalized = ctrl.currentSpeed / maxSpeed;
      camera.fov = THREE.MathUtils.lerp(camera.fov, 62 + speedNormalized * 9, delta * 3.0);
      camera.updateProjectionMatrix();

      callbacks.onDistanceChange(ctrl.trackProgress);

      // LIVE DIAGNOSTICS UPDATE
      if (callbacks.onDiagnosticsUpdate) {
        const meshObj = trackData.checkpointMeshes[activeIdx];
        callbacks.onDiagnosticsUpdate({
          raceState: ctrl.internalState,
          checkpointId: activeChk ? activeChk.id : 'none',
          checkpointSequence: activeIdx + 1,
          totalCheckpoints,
          trackProgress: parseFloat(ctrl.trackProgress.toFixed(5)),
          stopLineProgress: parseFloat(stopLine.toFixed(5)),
          distanceToStopMeters: parseFloat(Math.max(0, distToStopLine * trackData.trackLength).toFixed(1)),
          speedKmH: Math.round(ctrl.currentSpeed),
          worldPosition: {
            x: parseFloat(playerBike.root.position.x.toFixed(2)),
            y: parseFloat(playerBike.root.position.y.toFixed(2)),
            z: parseFloat(playerBike.root.position.z.toFixed(2)),
          },
          isMovementLocked: ctrl.isMovementLocked,
          isQuizActive: ctrl.internalState === 'QUIZ_ACTIVE' || ctrl.internalState === 'WRONG_ANSWER_EXPLANATION',
          barrierHeight: meshObj ? parseFloat(meshObj.gateBeam.position.y.toFixed(2)) : 1.4,
          barrierColor: meshObj && meshObj.gateBeam.position.y > 5.0 ? 'EMERALD_GREEN' : 'RED_LOCKED',
        });
      }

      renderer.render(scene, camera);
    };

    animate();

    // CLEANUP
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', handleResize);
      soundEngine.stopEngine();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [bike, rider]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full absolute inset-0 bg-slate-900 cursor-default"
      style={{ touchAction: 'none' }}
    />
  );
});

RacingCanvas.displayName = 'RacingCanvas';
