import * as THREE from 'three';
import { getSunLightPosition } from '../../utils/sunPosition';

export function createSunLight(): { directional: THREE.DirectionalLight; ambient: THREE.AmbientLight } {
  const ambient = new THREE.AmbientLight(0xffeedd, 0.4);

  const directional = new THREE.DirectionalLight(0xfff5e0, 1.5);
  directional.castShadow = true;
  directional.shadow.mapSize.set(2048, 2048);
  directional.shadow.camera.near = 0.5;
  directional.shadow.camera.far = 500;
  directional.shadow.camera.left = -30;
  directional.shadow.camera.right = 30;
  directional.shadow.camera.top = 30;
  directional.shadow.camera.bottom = -30;
  directional.shadow.bias = -0.001;
  directional.shadow.normalBias = 0.02;

  return { directional, ambient };
}

export function updateSunLight(
  directional: THREE.DirectionalLight,
  ambient: THREE.AmbientLight,
  lat: number,
  lng: number,
  date: string,
  time: string,
  northAngle: number
): { azimuthDeg: number; altitudeDeg: number } {
  const dateTime = new Date(`${date}T${time}`);
  const sun = getSunLightPosition(lat, lng, dateTime, 100);

  // Apply northAngle rotation: rotate sun position around Y axis
  const angle = northAngle * Math.PI / 180;
  const rx = sun.x * Math.cos(angle) - sun.z * Math.sin(angle);
  const rz = sun.x * Math.sin(angle) + sun.z * Math.cos(angle);

  directional.position.set(rx, sun.y, rz);

  const isDay = sun.altitude > 0;
  directional.intensity = isDay ? Math.max(0, Math.sin(sun.altitude)) * 1.5 : 0;
  ambient.intensity = isDay ? 0.4 : 0.05;

  directional.shadow.camera.updateProjectionMatrix();

  return { azimuthDeg: sun.azimuthDeg, altitudeDeg: sun.altitudeDeg };
}
