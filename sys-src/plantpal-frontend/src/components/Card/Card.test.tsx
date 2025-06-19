import { describe, test, expect } from 'vitest';
import { render, screen } from "@testing-library/react";
import { Card } from "./Card";
import type { PlantData } from "./Card";
import '@testing-library/jest-dom';

// Dummy-Daten für die Tests
const dummyPlantData: PlantData = {
  plant_name: "Erdbeeren",
  Erntezeitraum: [
    true, true, false, false, false, true,
    true, false, false, false, false, true
  ],
  Pflanzzeitraum: [
    false, false, false, true, true, false,
    false, false, false, false, false, false
  ]
};

describe("Card Komponente", () => {
  test("zeigt Plant-Namen (plant_name) als Überschrift", () => {
    render(<Card plantData={dummyPlantData} />);
    expect(screen.getByRole("heading", { level: 2, name: /Erdbeeren/i })).toBeInTheDocument();
  });

  test("zeigt alle Monate aus MONTHS an", () => {
    render(<Card plantData={dummyPlantData} />);
    ["JAN", "FEB", "MRZ", "APR", "MAI", "JUN", "JUL", "AUG", "SEP", "OKT", "NOV", "DEZ"].forEach(month => {
      expect(screen.getByText(month)).toBeInTheDocument();
    });
  });

  test("zeigt für jeden Monat einen Marker für den Erntezeitraum", () => {
    const { container } = render(<Card plantData={dummyPlantData} />);
    // Es gibt 12 Ovale für die Monate
    const ovals = container.querySelectorAll(".timeline-oval");
    expect(ovals.length).toBe(12);
  });

  test("zeigt Loading... wenn plantData null ist", () => {
    render(<Card plantData={null} />);
    expect(screen.getByText(/Loading.../i)).toBeInTheDocument();
  });

  test("zeigt die richtige Farbe für den Erntezeitraum an", () => {
    const { container } = render(<Card plantData={dummyPlantData} />);
    const ovals = container.querySelectorAll(".timeline-oval");
    // Prüfe an Beispielen, ob das Styling stimmt (gelb für true, grau für false)
    expect(ovals[0]).toHaveStyle({ background: "#f5d266" }); // true
    expect(ovals[2]).toHaveStyle({ background: "#eee" });     // false
  });
});