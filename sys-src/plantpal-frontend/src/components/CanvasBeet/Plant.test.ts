import { describe, test, expect } from 'vitest';
import { Plant } from './Plant';

describe('Plant', () => {
  test('constructor and getters work correctly', () => {
    const plant = new Plant(5, 2, 0.1, 0.9);

    expect(plant.get_id()).toBe(5);
    expect(plant.get_col()).toBe(2);
    expect(plant.get_yStart()).toBeCloseTo(0.1);
    expect(plant.get_yEnd()).toBeCloseTo(0.9);
  });

  test('set_yEnd changes y_end', () => {
    const plant = new Plant(1, 0, 0.2, 0.8);
    plant.set_yEnd(0.7);
    expect(plant.get_yEnd()).toBeCloseTo(0.7);
  });

  test('set_yStart changes y_start', () => {
    const plant = new Plant(2, 1, 0.3, 0.6);
    plant.set_yStart(0.4);
    expect(plant.get_yStart()).toBeCloseTo(0.4);
  });
});