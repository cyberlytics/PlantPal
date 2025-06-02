import React from "react";
import "./Card.css";

type Benefit = {
  plantID: string;
  label: string;
};

export type PlantData = {
  title: string;
  timelineMonths: string[];
  timelineActive: boolean[]; // true = gelb, false = grau
  sections: { label: string; content: string }[];
  benefits: Benefit[];
};

export type CardProps = {
  plantData: PlantData;
  setSelectedPlantId: (id: string) => void;  // Funktion als Prop

}

export const Card: React.FC<CardProps> = ({plantData, setSelectedPlantId}) => {
  return (
    <div id="cardBox" className="basicPadding">
      <div className="card-container">
        <div className="card-content">
          <h2 className="card-title">{plantData.title}</h2>
        
          <div className="card-progress-dots">
            <span className="dot active"></span>
            <span className="dot"></span>
            <span className="dot"></span>
          </div>
          <div className="card-timeline">
            {plantData.timelineMonths.map((month, i) => (
              <div key={i} className="card-timeline-col">
                <div
                  className="timeline-oval"
                  style={{
                    background: plantData.timelineActive[i] ? "#f5d266" : "#eee",
                  }}
                ></div>
                <span className="timeline-month">{month}</span>
              </div>
            ))}
          </div>
          {plantData.sections.map((section, idx) => (
            <div className="card-section" key={idx}>
              <b>{section.label}</b> {section.content}
            </div>
          ))}
          <div className="card-section">
            <b>Profitiert von:</b>
            <div className="card-benefits">
              {plantData.benefits.map((b, idx) => (
                <span
                  key={idx}
                  className={`btn benefit-green`}
                  onClick={() => setSelectedPlantId(b.plantID)}
                >
                  {b.label}
                </span>
              ))}
            </div>
          </div>
          <div className="card-actions">
            <button className="plant-btn">Plant</button>
          </div>
        </div>
      </div>
    </div>
  );
};