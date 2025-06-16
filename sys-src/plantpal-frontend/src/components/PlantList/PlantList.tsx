import React from "react";
import "./PlantList.css";

type Plant = {
  plant_id: string;
  plant_name: string;
  good: string;
  neutral: string;
  bad: string;

};


export type PlantsList = Plant[];

export type PlantsListProbs = {
  plantList: Plant[];
  setSelectedPlantId: (id: string) => void;  // Funktion als Prop
};



export const PlantList: React.FC<PlantsListProbs> = ({plantList,setSelectedPlantId }) => {
  function getSupportColor(plant: Plant): string {
      if (plant.good == "1") return "green";
      if (plant.neutral == "1") return "gray";
      if (plant.bad == "1") return "red";
      return "gray";
  }
  return (
    <>
    <div id="plantsListBox" className="basicPadding">
      <div id= "PlantListWrapper">
          {plantList.map((Plant, idx) => (
              <div className={`btn bg-${getSupportColor(Plant)}`} key={idx} onClick={() => setSelectedPlantId(Plant.plant_id)}>
                  <b>{Plant.plant_name}</b>
              </div>
          ))}
      </div>
    </div>
    
    
    </>
  );
};