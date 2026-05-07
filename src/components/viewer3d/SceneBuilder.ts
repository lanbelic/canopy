import * as THREE from 'three';
import type { GardenElement } from '../../types/garden';
import { ELEMENT_DEF_MAP } from '../../constants/elements';

const MATERIAL_CACHE = new Map<string, THREE.MeshLambertMaterial>();

function getMaterial(color: string, transparent = false, opacity = 1): THREE.MeshLambertMaterial {
  const key = `${color}_${transparent}_${opacity}`;
  if (!MATERIAL_CACHE.has(key)) {
    MATERIAL_CACHE.set(key, new THREE.MeshLambertMaterial({ color, transparent, opacity }));
  }
  return MATERIAL_CACHE.get(key)!;
}

function setMeshShadow(obj: THREE.Object3D, cast = true, receive = true) {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

function buildTree(el: GardenElement, color: string): THREE.Group {
  const group = new THREE.Group();
  const h = el.height3d;
  const rx = el.width / 2;
  const rz = el.depth / 2;
  const r = Math.max(rx, rz); // use max for trunk sizing
  const trunkH = h * 0.35;
  const trunkR = Math.max(0.08, r * 0.12);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(trunkR * 0.7, trunkR, trunkH, 8),
    getMaterial('#8B5E3C')
  );
  trunk.position.y = trunkH / 2;

  // Ellipsoidal canopy — scale sphere by actual width/depth
  const canopyR = r * 0.85;
  const canopy = new THREE.Mesh(
    new THREE.SphereGeometry(canopyR, 16, 12),
    getMaterial(color)
  );
  canopy.scale.set(rx / r, 1, rz / r); // stretch to match footprint
  canopy.position.y = trunkH + r * 0.6;

  group.add(trunk, canopy);
  return group;
}

function buildConifer(el: GardenElement, color: string): THREE.Group {
  const group = new THREE.Group();
  const h = el.height3d;
  const rx = el.width / 2;
  const rz = el.depth / 2;
  const r = Math.max(rx, rz);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.12, h * 0.2, 6),
    getMaterial('#8B5E3C')
  );
  trunk.position.y = h * 0.1;

  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(r, h * 0.9, 8),
    getMaterial(color)
  );
  cone.scale.set(rx / r, 1, rz / r);
  cone.position.y = h * 0.2 + h * 0.45;

  group.add(trunk, cone);
  return group;
}

/** Very narrow columnar / fastigiate tree — cylinder topped with a tall thin cone */
function buildColumnarTree(el: GardenElement, color: string): THREE.Group {
  const group = new THREE.Group();
  const h = el.height3d;
  const rx = el.width / 2;
  const rz = el.depth / 2;
  const r = Math.max(0.1, Math.max(rx, rz));

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.3, r * 0.4, h * 0.15, 6),
    getMaterial('#8B5E3C')
  );
  trunk.position.y = h * 0.075;

  // Narrow elongated cone for columnar crown
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(r, h * 0.88, 8),
    getMaterial(color)
  );
  cone.scale.set(rx / r, 1, rz / r);
  cone.position.y = h * 0.15 + h * 0.44;

  group.add(trunk, cone);
  return group;
}

function buildPergola(el: GardenElement, color: string): THREE.Group {
  const group = new THREE.Group();
  const w = el.width;
  const d = el.depth;
  const h = el.height3d;
  const postR = 0.08;
  const beamH = 0.1;

  // 4 corner posts
  const posts = [
    [postR, 0, postR],
    [w - postR, 0, postR],
    [postR, 0, d - postR],
    [w - postR, 0, d - postR],
  ];
  posts.forEach(([px, , pz]) => {
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(postR * 2, h, postR * 2),
      getMaterial(color)
    );
    post.position.set(px, h / 2, pz);
    group.add(post);
  });

  // 2 beams along depth
  [postR, w - postR].forEach((bx) => {
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(postR * 2, beamH, d),
      getMaterial(color)
    );
    beam.position.set(bx, h - beamH / 2, d / 2);
    group.add(beam);
  });

  // Cross-slats
  const nSlats = Math.max(2, Math.round(w / 0.4));
  for (let i = 0; i <= nSlats; i++) {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(w, beamH * 0.6, postR),
      getMaterial(color)
    );
    slat.position.set(w / 2, h - beamH * 0.3, (d / nSlats) * i);
    group.add(slat);
  }

  return group;
}

function buildParasol(el: GardenElement, color: string): THREE.Group {
  const group = new THREE.Group();
  const h = el.height3d;
  const r = Math.max(el.width, el.depth) / 2;

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, h, 6),
    getMaterial('#888')
  );
  pole.position.y = h / 2;

  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(r, h * 0.3, 16, 1, true),
    getMaterial(color)
  );
  canopy.position.y = h - h * 0.15;

  group.add(pole, canopy);
  return group;
}

function buildCylinder(el: GardenElement, color: string): THREE.Mesh {
  const r = Math.max(el.width, el.depth) / 2;
  return new THREE.Mesh(
    new THREE.CylinderGeometry(r, r, Math.max(0.01, el.height3d), 32),
    getMaterial(color)
  );
}

function buildPolygon(el: GardenElement, color: string): THREE.Mesh | null {
  if (!el.points || el.points.length < 4) return null;
  const shape = new THREE.Shape();
  shape.moveTo(el.points[0], el.points[1]);
  for (let i = 2; i < el.points.length; i += 2) {
    shape.lineTo(el.points[i], el.points[i + 1]);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: el.height3d, bevelEnabled: false });
  // ExtrudeGeometry extrudes along Z; rotate so Y is up
  geo.rotateX(-Math.PI / 2);
  return new THREE.Mesh(geo, getMaterial(color));
}

export function buildElementMesh(el: GardenElement): THREE.Object3D | null {
  const def = ELEMENT_DEF_MAP.get(el.type);
  if (!def) return null;
  const color = el.colorOverride ?? def.color;

  const obj: THREE.Object3D | null = (() => {
    switch (el.type) {
    case 'tree_large':
    case 'tree_medium':
    case 'tree_small':
      return buildTree(el, color);
    case 'conifer':
      return buildConifer(el, color);
    case 'tree_columnar':
    case 'tree_fastigiate':
      return buildColumnarTree(el, color);
    case 'bamboo': {
      const group = new THREE.Group();
      const cols = Math.max(1, Math.round(el.width / 0.25));
      for (let i = 0; i < cols; i++) {
        const stalk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.04, 0.05, el.height3d, 5),
          getMaterial(color)
        );
        stalk.position.set((i / cols) * el.width + 0.1, el.height3d / 2, el.depth / 2);
        group.add(stalk);
      }
      return group;
    }
    case 'pergola':
      return buildPergola(el, color);
    case 'parasol':
      return buildParasol(el, color);
    case 'rain_barrel':
    case 'hot_tub':
    case 'trampoline':
    case 'fire_pit':
    case 'light_post':
    case 'clothesline':
    case 'pond':
    case 'circle': {
      const mesh = buildCylinder(el, color);
      if (el.type === 'pond') {
        (mesh.material as THREE.MeshLambertMaterial).transparent = true;
        (mesh.material as THREE.MeshLambertMaterial).opacity = 0.75;
      }
      return mesh;
    }
    case 'polygon':
      return buildPolygon(el, color);
    default: {
      // Default: box
      const geo = new THREE.BoxGeometry(el.width, Math.max(0.01, el.height3d), el.depth);
      return new THREE.Mesh(geo, getMaterial(color));
    }
    }
  })();

  if (!obj) return null;

  // Position: center of element on ground
  const isGroup = obj instanceof THREE.Group;
  const isExtruded = el.type === 'polygon';

  if (!isGroup && !isExtruded) {
    obj.position.y = el.height3d / 2;
  }

  obj.position.x = el.x + el.width / 2;
  obj.position.z = el.y + el.depth / 2;
  obj.rotation.y = -el.rotation * Math.PI / 180;

  obj.userData.elementId = el.id;
  obj.userData.isGardenElement = true;

  setMeshShadow(obj);
  return obj;
}

export function rebuildScene(scene: THREE.Scene, elements: GardenElement[]) {
  // Remove all garden element objects
  const toRemove: THREE.Object3D[] = [];
  scene.traverse((obj) => {
    if (obj.userData.isGardenElement) toRemove.push(obj);
  });
  toRemove.forEach((obj) => scene.remove(obj));

  // Add new ones
  elements.forEach((el) => {
    const mesh = buildElementMesh(el);
    if (mesh) scene.add(mesh);
  });
}
