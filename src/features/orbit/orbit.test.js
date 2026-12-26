import assert from "node:assert/strict";
import test from "node:test";
import {
  coordinates,
  groundTrack,
  orbitAt,
  orbitalPlane,
  satellite,
  OTTAWA_LATITUDE,
  TURN,
} from "./orbit.js";

test("the lower orbit is faster and completes the 15-orbit challenge", () => {
  const high = orbitAt(1400);
  const low = orbitAt(500);
  assert.equal((low.period / 60).toFixed(1), "94.5");
  assert.equal(low.velocity.toFixed(2), "7.62");
  assert.ok(high.orbitsPerDay < 15 && low.orbitsPerDay >= 15);
  assert.ok(low.velocity > high.velocity && low.period < high.period);
  assert.ok(Math.abs(low.motion * low.period - TURN) < 1e-10);
});

test("the orbit reaches its inclination north and south of the equator", () => {
  for (const angle of [0, 30, 45, 46, 62, 90]) {
    const plane = orbitalPlane(angle);
    const north = coordinates(satellite(0, plane), 0).latitude;
    const south = coordinates(satellite(Math.PI, plane), 0).latitude;
    assert.ok(Math.abs(north - angle) < 1e-5);
    assert.ok(Math.abs(south + angle) < 1e-5);
    assert.equal(north >= OTTAWA_LATITUDE, angle >= 46);
  }
});

test("Earth's rotation changes longitude without changing latitude", () => {
  const point = satellite(0, orbitalPlane(62));
  const start = coordinates(point, 0);
  const later = coordinates(point, TURN / 4);
  assert.equal(start.latitude, later.latitude);
  assert.ok(Math.abs(start.longitude - later.longitude - 90) < 1e-8);
});

test("the flat map splits the path at the date line", () => {
  const path = groundTrack({ phase: -1.05, spin: -0.16 }, orbitalPlane(30), orbitAt(500).motion);
  const points = [...path.matchAll(/([ML])([\d.]+) ([\d.]+)/g)];
  assert.equal(points.length, 361);
  assert.ok(points.filter(([, command]) => command === "M").length > 1);
  for (const [i, [, command, x, y]] of points.entries()) {
    assert.ok(x >= 0 && x <= 360 && y >= 0 && y <= 180);
    if (command === "L") assert.ok(Math.abs(x - points[i - 1][2]) < 180);
  }
});
