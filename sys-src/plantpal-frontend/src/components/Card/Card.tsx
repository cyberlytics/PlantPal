import React from "react";
import "./Card.css";


export type PlantData = {
  plant_name: string;
  Erntezeitraum: boolean[]; // true = gelb, false = grau
  Pflanzzeitraum: boolean[]; 
};

export type CardProps = {
  plantData: PlantData | null;

}
const MONTHS = ["JAN", "FEB", "MRZ", "APR", "MAI", "JUN", "JUL", "AUG", "SEP", "OKT", "NOV", "DEZ"];

export const Card: React.FC<CardProps> = ({plantData}) => {
  if (!plantData) return (
    <div>Loading...</div>
  );

  return (
    <div id="cardBox" className="basicPadding">
      <div className="card-container">
        <div className="card-content">
          <h2 className="card-title">{plantData.plant_name}</h2>

          <h3>Erntezeitraum</h3>
          <div className="card-timeline">
            {MONTHS.map((month, i) => (
              <div key={i} className="card-timeline-col">
                <div
                  className="timeline-oval"
                  style={{
                    background: plantData.Erntezeitraum[i] ? "#f5d266" : "#eee",
                  }}
                ></div>
                <span className="timeline-month">{month}</span>
              </div>
            ))}
          </div>

         
          
          
          <div className="card-actions">
            <button className="plant-btn">Plant</button>
          </div>
        </div>
      </div>
    </div>
  );
};