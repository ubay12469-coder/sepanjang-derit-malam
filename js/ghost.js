import * as THREE from 'three';

export function createGhostSystem(world, player) {
  let hantu1Active = false;
  let hantu1Timer = 0;
  let hantu1Cooldown = 0;

  let genderuwoBanishProgress = 0;
  let genderuwoDefeated = false;

  function update(dt, phase) {
    if (phase !== 'fog_chase') {
      world.ghost1Group.visible = false;
      world.genderuwoGroup.visible = false;
      return { warningText: null, caughtByGhost: false };
    }

    const z = player.state.position.z;
    let warningText = null;

    if (hantu1Cooldown > 0) {
      hantu1Cooldown -= dt;
    }

    if (!hantu1Active && hantu1Cooldown <= 0 && z < -6 && z > -28) {
      hantu1Active = true;
      hantu1Timer = 4.2;
    }

    if (hantu1Active) {
      hantu1Timer -= dt;
      warningText = 'Ada suara di belakang... JANGAN MENOLEH KE BELAKANG!';

      const turnAngle = player.getTurnAwayFromRoadDegrees();
      if (turnAngle > 115) {
        world.ghost1Group.position.set(
          player.state.position.x,
          0,
          player.state.position.z + 2.2
        );
        world.ghost1Group.lookAt(
          player.state.position.x,
          1.2,
          player.state.position.z
        );
        world.ghost1Group.visible = true;
        return { warningText, caughtByGhost: 'Hantu 1 menangkapmu karena menoleh ke belakang!' };
      }

      if (hantu1Timer <= 0) {
        hantu1Active = false;
        hantu1Cooldown = 8.0;
        world.ghost1Group.visible = false;
      }
    }

    if (!genderuwoDefeated && z < -28) {
      world.genderuwoGroup.visible = true;
      world.genderuwoGroup.lookAt(
        player.state.position.x,
        0,
        player.state.position.z
      );

      const toGhost = new THREE.Vector3()
        .subVectors(world.genderuwoGroup.position, player.state.position)
        .setY(0)
        .normalize();
      const lookDir = new THREE.Vector3(
        -Math.sin(player.state.yaw),
        0,
        -Math.cos(player.state.yaw)
      ).normalize();
      const alignment = lookDir.dot(toGhost);

      const isFlashingGhost = player.state.flashOn && alignment > 0.65;

      if (isFlashingGhost) {
        genderuwoBanishProgress += dt * 42;
        warningText = `Sorotkan Flash HP ke Genderuwo! (${Math.min(100, Math.round(genderuwoBanishProgress))}%)`;
        if (genderuwoBanishProgress >= 100) {
          genderuwoDefeated = true;
          world.genderuwoGroup.visible = false;
          warningText = 'Genderuwo menghilang sementara! Terus maju ke jalan keluar.';
        }
      } else {
        genderuwoBanishProgress = Math.max(0, genderuwoBanishProgress - dt * 15);
        warningText = 'Genderuwo menghadang! Nyalakan Flash HP dan arahkan ke tubuhnya.';

        const dist = player.state.position.distanceTo(world.genderuwoGroup.position);
        if (dist < 3.0) {
          return { warningText, caughtByGhost: 'Genderuwo berhasil menjangkau kamu di tengah kabut!' };
        }
      }
    } else {
      world.genderuwoGroup.visible = false;
    }

    return { warningText, caughtByGhost: false };
  }

  function reset() {
    hantu1Active = false;
    hantu1Timer = 0;
    hantu1Cooldown = 0;
    genderuwoBanishProgress = 0;
    genderuwoDefeated = false;
    world.ghost1Group.visible = false;
    world.genderuwoGroup.visible = false;
  }

  return { update, reset };
}
