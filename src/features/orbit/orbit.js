import * as THREE from "three";

export const RADIUS = 6371; // km
const MU = 398600; // km³ / s²
export const TURN = Math.PI * 2;
const DEG = Math.PI / 180;
export const ROTATION = TURN / 86164; // radians per second, one turn per sidereal day
// City centre, rounded to a tenth of a degree. See Natural Resources Canada:
// https://natural-resources.canada.ca/maps-tools-publications/satellite-elevation-air-photos/geolocation-service
export const OTTAWA_LATITUDE = 45.4;

// A circular orbit around a spherical Earth. Use the same values for the
// animation, readouts, and lesson answers.
export function orbitAt(altitude) {
  const radius = RADIUS + altitude;
  const velocity = Math.sqrt(MU / radius);
  const motion = velocity / radius;
  const period = TURN / motion;
  return { radius, motion, velocity, period, orbitsPerDay: 86400 / period };
}

export function orbitalPlane(inclination) {
  return new THREE.Euler((90 - inclination) * DEG, 0.85, 0, "YXZ");
}

export function satellite(phase, plane) {
  return new THREE.Vector3(Math.sin(phase), Math.cos(phase), 0).applyEuler(plane);
}

export function coordinates(position, spin) {
  // Three's default sphere has Greenwich at +X, east at -Z, north at +Y.
  const degreesEast = (Math.atan2(-position.z, position.x) - spin) / DEG;
  return {
    latitude: Math.asin(THREE.MathUtils.clamp(position.y, -1, 1)) / DEG,
    longitude: THREE.MathUtils.euclideanModulo(degreesEast + 180, 360) - 180,
  };
}

// For the flat-map fallback, project the next revolution onto the rotating Earth.
export function groundTrack(time, plane, motion) {
  let path = "";
  let previous;
  for (let i = 0; i <= 360; i++) {
    const delta = i * DEG;
    const point = satellite(time.phase + delta, plane);
    const { longitude, latitude } = coordinates(point, time.spin + (ROTATION * delta) / motion);
    const continuous = i > 0 && Math.abs(longitude - previous) < 180;
    path += (continuous ? "L" : "M") + (180 + longitude).toFixed(2) + " " + (90 - latitude).toFixed(2);
    previous = longitude;
  }
  return path;
}
