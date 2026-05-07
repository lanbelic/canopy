import SunCalc from 'suncalc';

export interface SunVector {
  x: number;
  y: number;
  z: number;
  altitude: number;  // radians
  azimuthDeg: number;
  altitudeDeg: number;
}

export function getSunLightPosition(
  lat: number,
  lng: number,
  dateTime: Date,
  sceneRadius = 100
): SunVector {
  const pos = SunCalc.getPosition(dateTime, lat, lng);
  const { altitude, azimuth } = pos;

  // SunCalc: azimuth=0 → South, +π/2 → West, -π/2 → East (clockwise from South)
  // Three.js axes: +x=East, +z=South, +y=Up
  const cosAlt = Math.cos(altitude);
  const x = -Math.sin(azimuth) * cosAlt * sceneRadius;
  const z =  Math.cos(azimuth) * cosAlt * sceneRadius;
  const y =  Math.sin(altitude) * sceneRadius;

  return {
    x, y, z, altitude,
    azimuthDeg: ((azimuth * 180 / Math.PI) + 180) % 360, // convert to 0-360 from North
    altitudeDeg: altitude * 180 / Math.PI,
  };
}
