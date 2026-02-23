const test = require('node:test');
const assert = require('node:assert/strict');
const { getDistanceFromLatLonInKm } = require('../utils/distance');

test('distance is zero for same coordinates', () => {
  const dist = getDistanceFromLatLonInKm(12.9716, 77.5946, 12.9716, 77.5946);
  assert.equal(dist, 0);
});

test('distance is approximately 31m for nearby seed coordinates', () => {
  const dist = getDistanceFromLatLonInKm(12.9716, 77.5946, 12.9718, 77.5948);
  assert.ok(dist > 30 && dist < 32, `distance ${dist} was outside expected range`);
});

