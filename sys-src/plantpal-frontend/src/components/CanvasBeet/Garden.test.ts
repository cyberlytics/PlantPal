import { describe, test, expect, vi, beforeEach } from 'vitest';
import { Garden } from './Garden';
import { Plant } from './Plant';

function createMockCanvas() {
  const ctx = {
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    fillRect: vi.fn(),
    fillText: vi.fn(),
    fillStyle: "",
    font: "",
    textAlign: "",
    textBaseline: "",
    strokeStyle: "",
    lineWidth: 0,
  } as any;

  const canvas = {
    width: 500,
    height: 500,
    getContext: vi.fn(() => ctx),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    getBoundingClientRect: vi.fn(() => ({
      left: 0,
      top: 0,
      width: 500,
      height: 500,
    })),
  } as any as HTMLCanvasElement;

  return { canvas, ctx };
}

describe('Garden', () => {
  let canvas: HTMLCanvasElement;
  let ctx: any;

  beforeEach(() => {
    const mock = createMockCanvas();
    canvas = mock.canvas;
    ctx = mock.ctx;
  });

  test('constructor initializes columns and content_matrix', () => {
    const garden = new Garden(canvas, 3);
    // 3 columns, each with one Plant, id 0
    expect((garden as any).columns).toBe(3);
    expect((garden as any).content_matrix.length).toBe(3);
    for (const col of (garden as any).content_matrix) {
      expect(col.length).toBe(1);
      expect(col[0].get_id()).toBe(0);
    }
  });

  test('setCurrentTool changes tool', () => {
    const garden = new Garden(canvas, 2);
    garden.setCurrentTool('add');
    expect((garden as any).currentTool).toBe('add');
  });

  test('exportToJSON and importFromJSON work', () => {
    const garden = new Garden(canvas, 2);
    // Change plant in col 1
    (garden as any).content_matrix[1][0] = new Plant(3, 1, 0.2, 0.8);

    const json = garden.exportToJSON();
    expect(typeof json).toBe('string');

    // New garden, import json
    const garden2 = new Garden(canvas, 2);
    garden2.importFromJSON(json);

    expect((garden2 as any).columns).toBe(2);
    expect((garden2 as any).content_matrix[1][0].get_id()).toBe(3);
    expect((garden2 as any).content_matrix[1][0].get_yStart()).toBeCloseTo(0.2);
    expect((garden2 as any).content_matrix[1][0].get_yEnd()).toBeCloseTo(0.8);
  });

  test('get_neighbors returns correct neighbor ids', () => {
    const garden = new Garden(canvas, 2);
    // Add a plant in col 0, row 1
    (garden as any).content_matrix[0].push(new Plant(8, 0, 0.5, 1));
    // Add a plant in col 1, row 1
    (garden as any).content_matrix[1].push(new Plant(10, 1, 0.5, 1));

    // neighbors for col 0, row 0 (should find col 0 row 1 and col 1 row 0/1 if they overlap)
    const neighbors = garden.get_neighbors(0, 0);
    // Row 1 in same col, row 0 in col 1, row 1 in col 1 overlap
    expect(neighbors).toContain(8);
    expect(neighbors).toContain(0); // default plant in col 1, row 0
    expect(neighbors).toContain(10);
  });

  test('roundToTwo rounds correctly', () => {
    const garden = new Garden(canvas, 2);
    expect(garden.roundToTwo(0.1234)).toBe(0.12);
    expect(garden.roundToTwo(0.1299)).toBe(0.13);
  });

  test('update adjusts columns and content_matrix', () => {
    const garden = new Garden(canvas, 2);
    garden.update(4, 1.5); // increase columns
    expect((garden as any).columns).toBe(4);
    expect((garden as any).content_matrix.length).toBe(4);

    garden.update(2, 1.0); // decrease columns
    expect((garden as any).columns).toBe(2);
    expect((garden as any).content_matrix.length).toBe(2);
  });

  test('get_plantsymbol returns correct emoji', () => {
    const garden = new Garden(canvas, 2);
    expect(garden.get_plantsymbol(7)).toBe("🍓");
    expect(garden.get_plantsymbol(99)).toBe("❓");
  });

});