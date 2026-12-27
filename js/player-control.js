import * as THREE from 'three';

export function createPlayerController(camera) {
  const state = {
    position: new THREE.Vector3(0, 1.65, 12),
    yaw: 0,
    flashOn: false,
    flashBattery: 100,
    input: {
      forward: false,
      backward: false,
      left: false,
      right: false,
      lookLeft: false,
      lookRight: false,
    },
  };

  const flashLight = new THREE.SpotLight(0xfef9c3, 0, 22, Math.PI / 6, 0.45, 1.2);
  camera.add(flashLight);
  const flashTarget = new THREE.Object3D();
  flashTarget.position.set(0, 0, -10);
  camera.add(flashTarget);
  flashLight.target = flashTarget;

  function setMoveInput(dir, pressed) {
    if (dir in state.input) {
      state.input[dir] = pressed;
    }
  }

  function setLookInput(dir, pressed) {
    if (dir === 'left') state.input.lookLeft = pressed;
    if (dir === 'right') state.input.lookRight = pressed;
  }

  function toggleFlash() {
    if (!state.flashOn && state.flashBattery <= 2) return false;
    state.flashOn = !state.flashOn;
    flashLight.intensity = state.flashOn ? 6.5 : 0;
    return state.flashOn;
  }

  function setFlashState(active) {
    if (active && state.flashBattery <= 2) {
      state.flashOn = false;
      flashLight.intensity = 0;
      return;
    }
    state.flashOn = active;
    flashLight.intensity = state.flashOn ? 6.5 : 0;
  }

  function update(dt) {
    const turnSpeed = 1.9;
    const moveSpeed = 4.6;

    if (state.input.lookLeft) state.yaw += turnSpeed * dt;
    if (state.input.lookRight) state.yaw -= turnSpeed * dt;

    const forwardVec = new THREE.Vector3(-Math.sin(state.yaw), 0, -Math.cos(state.yaw));
    const rightVec = new THREE.Vector3(Math.cos(state.yaw), 0, -Math.sin(state.yaw));

    const moveDelta = new THREE.Vector3();
    if (state.input.forward) moveDelta.add(forwardVec);
    if (state.input.backward) moveDelta.sub(forwardVec);
    if (state.input.right) moveDelta.add(rightVec);
    if (state.input.left) moveDelta.sub(rightVec);

    if (moveDelta.lengthSq() > 0) {
      moveDelta.normalize().multiplyScalar(moveSpeed * dt);
      state.position.add(moveDelta);
    }

    state.position.x = THREE.MathUtils.clamp(state.position.x, -4.5, 9.5);
    state.position.z = THREE.MathUtils.clamp(state.position.z, -65, 22);

    camera.position.copy(state.position);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = state.yaw;

    if (state.flashOn) {
      state.flashBattery = Math.max(0, state.flashBattery - 22 * dt);
      if (state.flashBattery <= 0) {
        setFlashState(false);
      }
    } else {
      state.flashBattery = Math.min(100, state.flashBattery + 8 * dt);
    }
  }

  function getTurnAwayFromRoadDegrees() {
    const deg = THREE.MathUtils.radToDeg(state.yaw) % 360;
    const normalized = ((deg + 540) % 360) - 180;
    return Math.abs(normalized);
  }

  function reset() {
    state.position.set(0, 1.65, 12);
    state.yaw = 0;
    state.flashBattery = 100;
    setFlashState(false);
  }

  return {
    state,
    setMoveInput,
    setLookInput,
    toggleFlash,
    setFlashState,
    update,
    getTurnAwayFromRoadDegrees,
    reset,
  };
}
