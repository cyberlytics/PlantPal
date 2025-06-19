import '@testing-library/jest-dom';
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, fireEvent, screen } from '@testing-library/react';
import CanvasBeet from './CanvasBeet';
import * as GardenModule from './Garden';

// Canvas/DOM mocks für jsdom
beforeEach(() => {
  HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({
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
  });
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('CanvasBeet', () => {
  let loadPlantListMock: ReturnType<typeof vi.fn>;
  let selectedPlantId: string;

  beforeEach(() => {
    loadPlantListMock = vi.fn();
    selectedPlantId = "7";
  });

  test('renders all settings and canvas', () => {
    render(<CanvasBeet loadPlantList={loadPlantListMock} selectedPlantId={selectedPlantId} />);
    expect(screen.getByText(/Settings/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Exportieren/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Pflanzen/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Default/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Add/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Delete/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Columns:/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Scale X/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Scale Y/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Übernehmen/i })).toBeInTheDocument();
    expect(document.querySelector('canvas#mainCanvas')).toBeTruthy();
  });

  test('changing tool highlights correct button', () => {
    render(<CanvasBeet loadPlantList={loadPlantListMock} selectedPlantId={selectedPlantId} />);
    const addBtn = screen.getByRole('button', { name: /Add/i });
    fireEvent.click(addBtn);
    expect(addBtn).toHaveStyle({ fontWeight: 'bold' });
  });

  test('importJSON calls garden.importFromJSON', async () => {
    const importFromJSONMock = vi.fn();
    vi.spyOn(GardenModule, 'Garden').mockImplementation(function(this: any) {
      this.setOnLoadPlantListCallback = vi.fn();
      this.setCurrentTool = vi.fn();
      this.importFromJSON = importFromJSONMock;
      this.exportToJSON = vi.fn(() => '{}');
      this.update = vi.fn();
      this.plantInSelectedPatch = vi.fn();
      this.drawGarden = vi.fn();
    } as any);

    render(<CanvasBeet loadPlantList={loadPlantListMock} selectedPlantId={selectedPlantId} />);
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;

    const file = new File([JSON.stringify({columns: 1, data: [[{id: 1, col: 0, yStart: 0, yEnd: 1}]]})], 'test.json', { type: 'application/json' });
    fireEvent.change(fileInput, { target: { files: [file] } });

    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(importFromJSONMock).toHaveBeenCalled();
  });

  test('exportJSON calls garden.exportToJSON', () => {
  const exportToJSONMock = vi.fn(() => '{"test":true}');
  vi.spyOn(GardenModule, 'Garden').mockImplementation(function(this: any) {
    this.setOnLoadPlantListCallback = vi.fn();
    this.setCurrentTool = vi.fn();
    this.importFromJSON = vi.fn();
    this.exportToJSON = exportToJSONMock;
    this.update = vi.fn();
    this.plantInSelectedPatch = vi.fn();
    this.drawGarden = vi.fn();
  } as any);

  const urlMock = 'blob:http://localhost/fake-url';
  global.URL.createObjectURL = vi.fn(() => urlMock);
  global.URL.revokeObjectURL = vi.fn();

  const origCreateElement = document.createElement.bind(document);
  let linkElement: HTMLAnchorElement | null = null;
  vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
    const element = origCreateElement(tagName);
    if (tagName === 'a') {
      element.click = vi.fn();
      linkElement = element as HTMLAnchorElement;
    }
    return element;
  });

  render(<CanvasBeet loadPlantList={loadPlantListMock} selectedPlantId={selectedPlantId} />);
  const exportBtn = screen.getByRole('button', { name: /Exportieren/i });
  fireEvent.click(exportBtn);

  expect(exportToJSONMock).toHaveBeenCalled();
  expect(global.URL.createObjectURL).toHaveBeenCalled();
  expect(linkElement).not.toBeNull();
  expect((linkElement as any).click).toHaveBeenCalled();
  expect(global.URL.revokeObjectURL).toHaveBeenCalledWith(urlMock);
});

  test('resize calls garden.update', () => {
    const updateMock = vi.fn();
    vi.spyOn(GardenModule, 'Garden').mockImplementation(function(this: any) {
      this.setOnLoadPlantListCallback = vi.fn();
      this.setCurrentTool = vi.fn();
      this.importFromJSON = vi.fn();
      this.exportToJSON = vi.fn(() => '{}');
      this.update = updateMock;
      this.plantInSelectedPatch = vi.fn();
      this.drawGarden = vi.fn();
    } as any);

    render(<CanvasBeet loadPlantList={loadPlantListMock} selectedPlantId={selectedPlantId} />);
    const colInput = screen.getByLabelText(/Columns:/i);
    const scaleXInput = screen.getByLabelText(/Scale X/i);
    const scaleYInput = screen.getByLabelText(/Scale Y/i);
    fireEvent.change(colInput, { target: { value: '7' } });
    fireEvent.change(scaleXInput, { target: { value: '3' } });
    fireEvent.change(scaleYInput, { target: { value: '1' } });

    const applyBtn = screen.getByRole('button', { name: /Übernehmen/i });
    fireEvent.click(applyBtn);

    expect(updateMock).toHaveBeenCalled();
    expect(updateMock.mock.calls[0][0]).toBe(7);
    expect(updateMock.mock.calls[0][1]).toBeCloseTo(3);
  });

  test('Pflanzen button uses plantInSelectedPatch', () => {
    const plantInSelectedPatchMock = vi.fn();
    vi.spyOn(GardenModule, 'Garden').mockImplementation(function(this: any) {
      this.setOnLoadPlantListCallback = vi.fn();
      this.setCurrentTool = vi.fn();
      this.importFromJSON = vi.fn();
      this.exportToJSON = vi.fn(() => '{}');
      this.update = vi.fn();
      this.plantInSelectedPatch = plantInSelectedPatchMock;
      this.drawGarden = vi.fn();
    } as any);

    render(<CanvasBeet loadPlantList={loadPlantListMock} selectedPlantId={selectedPlantId} />);
    const btn = screen.getByRole('button', { name: /Pflanzen/i });
    fireEvent.click(btn);
    expect(plantInSelectedPatchMock).toHaveBeenCalledWith(Number(selectedPlantId));
  });
});