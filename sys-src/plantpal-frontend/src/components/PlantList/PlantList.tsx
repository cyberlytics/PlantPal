import React from "react";
import "./PlantList.css";

type Plant = {
  plantID: string;
  plantName: string;
  supportColor: string;
};


export type PlantsList = Plant[];

export type PlantsListProbs = {
  plantList: Plant[];
  setSelectedPlantId: (id: string) => void;  // Funktion als Prop
};



export const PlantList: React.FC<PlantsListProbs> = ({plantList,setSelectedPlantId }) => {
  function clickPlant(id:string){
    setSelectedPlantId(id);
  }
  return (
    <>
    <div id="plantsListBox">
      <div id= "PlantListWrapper" className="basicPadding">
          {plantList.map((Plant, idx) => (
              <div className={`btn bg-${Plant.supportColor}`} key={idx} onClick={() => clickPlant(Plant.plantID)}>
                  <b>{Plant.plantName}</b>
              </div>
          ))}
      </div>
    </div>
    
    
    </>
  );
};