// The studio the phone is lit in: a PMREM environment built from a simple scene of soft boxes, plus three neutral lights.
// Shared by the page (DuoPhone) and by the offline still renders of the parts.
import * as THREE from 'three';

const hdr = (v: number, tint = 0xffffff) => new THREE.Color(tint).multiplyScalar(v);

function studioScene(): THREE.Scene {
  const s = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(60, 40, 60), new THREE.MeshBasicMaterial({ color: 0x0b0e14, side: THREE.BackSide }));
  s.add(room);
  const box = (w: number, h: number, pos: [number, number, number], look: [number, number, number], v: number, tint = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: hdr(v, tint), side: THREE.DoubleSide }));
    m.position.set(...pos);
    m.lookAt(...look);
    s.add(m);
  };
  box(26, 10, [-8, 19, 6], [0, 0, 0], 9); // large overhead key
  box(4, 26, [-24, 2, 8], [0, 0, 0], 6); // tall strip left
  box(3, 24, [24, 0, -4], [0, 0, 0], 5, 0xdfe6f2); // tall strip right, faintly cool
  box(18, 5, [6, -17, 10], [0, 0, 0], 1.6); // low bounce
  box(14, 8, [0, 4, -28], [0, 0, 0], 2.2); // back light
  return s;
}

export type Stage = { scene: THREE.Scene; dispose: () => void };

export function buildStage(renderer: THREE.WebGLRenderer): Stage {
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = studioScene();
  const envRT = pmrem.fromScene(envScene, 0.03);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.9;
  const key = new THREE.DirectionalLight('#ffffff', 2.2);
  key.position.set(-160, 220, 260);
  const rim = new THREE.DirectionalLight('#c9d3e6', 1.6);
  rim.position.set(240, 80, -200);
  const fill = new THREE.DirectionalLight('#f3e6dc', 0.6);
  fill.position.set(200, -60, 240);
  scene.add(key, rim, fill, new THREE.AmbientLight('#8d97ad', 0.3));
  return {
    scene,
    dispose: () => {
      envRT.dispose();
      envScene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        (m.material as THREE.Material | undefined)?.dispose();
      });
      pmrem.dispose();
    },
  };
}
