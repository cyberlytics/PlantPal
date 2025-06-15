import { describe, test, expect, vi } from 'vitest';
import { render, screen, fireEvent } from "@testing-library/react";
import { Card } from "./Card";
import type { PlantData } from "./Card";
import '@testing-library/jest-dom';

// Dummy-Daten für Standard-Tests
const dummyPlantData: PlantData = {
  title: "Erdbeeren",
  timelineMonths: [
    "JAN", "FEB", "MRZ", "APR", "MAI", "JUN",
    "JUL", "AUG", "SEP", "OKT", "NOV", "DEZ"
  ],
  timelineActive: [
    true, true, true, true, true, true,
    false, false, false, false, false, false
  ],
  sections: [
    { label: "Aussaat:", content: "Frühjahr oder Spätsommer, Volle Sonne (mind. 6–8 Stunden/Tag)" },
    { label: "Boden:", content: "locker, humusreich" }
  ],
  benefits: [
    { plantID: "1", label: "Basilikum" },
    { plantID: "2", label: "Knoblauch" }
  ]
};

describe("Card Komponente", () => {
  test("rendert Titel, Timeline, Sections und Benefits korrekt", () => {
    render(<Card plantData={dummyPlantData} setSelectedPlantId={() => {}} />);
    // Titel
    expect(screen.getByRole("heading", { level: 2, name: /Erdbeeren/i })).toBeInTheDocument();
    // Min ein Monat
    expect(screen.getByText("JAN")).toBeInTheDocument();
    // Section-Label und Inhalt
    expect(screen.getByText(/Aussaat:/i)).toBeInTheDocument();
    expect(screen.getByText(/Frühjahr oder Spätsommer/i)).toBeInTheDocument();
    // Benefit-Labels
    expect(screen.getByText("Basilikum")).toBeInTheDocument();
    expect(screen.getByText("Knoblauch")).toBeInTheDocument();
    // Plant-Button vorhanden
    expect(screen.getByRole("button", { name: /plant/i })).toBeInTheDocument();
  });

  test("ruft setSelectedPlantId mit plantID auf, wenn auf Benefit geklickt wird", () => {
    const setSelectedPlantId = vi.fn();
    render(<Card plantData={dummyPlantData} setSelectedPlantId={setSelectedPlantId} />);
    fireEvent.click(screen.getByText("Knoblauch"));
    expect(setSelectedPlantId).toHaveBeenCalledWith("2");
  });

  test("zeigt alle Monate aus timelineMonths an", () => {
    render(<Card plantData={dummyPlantData} setSelectedPlantId={() => {}} />);
    dummyPlantData.timelineMonths.forEach(month => {
      expect(screen.getByText(month)).toBeInTheDocument();
    });
  });

  test("zeigt alle Sections korrekt an", () => {
    render(<Card plantData={dummyPlantData} setSelectedPlantId={() => {}} />);
    dummyPlantData.sections.forEach(section => {
      expect(screen.getByText(section.label)).toBeInTheDocument();
      expect(screen.getByText(section.content)).toBeInTheDocument();
    });
  });

  test("rendert und reagiert korrekt, wenn benefits leer sind (Negativfall Interaktion)", () => {
    const emptyBenefitsData: PlantData = { ...dummyPlantData, benefits: [] };
    const setSelectedPlantId = vi.fn();
    render(<Card plantData={emptyBenefitsData} setSelectedPlantId={setSelectedPlantId} />);
    expect(screen.queryByText("Basilikum")).not.toBeInTheDocument();
    expect(screen.queryByText("Knoblauch")).not.toBeInTheDocument();
  });

  test("rendert auch mit leerer Sections-Liste ohne Fehler", () => {
    const noSectionsData: PlantData = { ...dummyPlantData, sections: [] };
    render(<Card plantData={noSectionsData} setSelectedPlantId={() => {}} />);
    expect(screen.getByRole("heading", { name: /Erdbeeren/i })).toBeInTheDocument();
  });

  test("stellt sicher, dass Plant-Button eine Rolle 'button' und den richtigen Namen hat (Accessibility)", () => {
    render(<Card plantData={dummyPlantData} setSelectedPlantId={() => {}} />);
    const plantButton = screen.getByRole("button", { name: /plant/i });
    expect(plantButton).toBeInTheDocument();
  });

  test("Benefit-Labels haben keine Rolle 'button' sondern sind Spans (Accessibility)", () => {
    render(<Card plantData={dummyPlantData} setSelectedPlantId={() => {}} />);
    expect(screen.queryByRole("button", { name: "Basilikum" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Knoblauch" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /plant/i })).toBeInTheDocument();
  });

  test("Grenzfall: timelineMonths und timelineActive unterschiedlich lang (mehr Monate als Active)", () => {
    const brokenData: PlantData = {
      ...dummyPlantData,
      timelineMonths: ["JAN", "FEB", "MRZ"],
      timelineActive: [true]
    };
    render(<Card plantData={brokenData} setSelectedPlantId={() => {}} />);
    // Es werden alle Monate angezeigt, ggf. wird das Active-Array beim letzten Index undefined sein
    expect(screen.getByText("JAN")).toBeInTheDocument();
    expect(screen.getByText("FEB")).toBeInTheDocument();
    expect(screen.getByText("MRZ")).toBeInTheDocument();
    //der Test besteht wenn alles gerendert wird
  });

  test("Grenzfall: timelineMonths und timelineActive unterschiedlich lang (mehr Active als Monate)", () => {
    const brokenData: PlantData = {
      ...dummyPlantData,
      timelineMonths: ["JAN"],
      timelineActive: [true, false, true]
    };
    render(<Card plantData={brokenData} setSelectedPlantId={() => {}} />);
    // Nur der Monat JAN wird angezeigt
    expect(screen.getByText("JAN")).toBeInTheDocument();
  });
});