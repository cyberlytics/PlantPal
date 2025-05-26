import React from "react";
import "./PlantList.css";

type Plant = {
  plantID: string;
  plantName: string;
  supportColor: string;
};

type PlantListProbs = {
  plantList: Plant[];
};

export const PlantList: React.FC<PlantListProbs> = ({plantList,}) => {
  return (
    <>
    <div id= "PlantListWrapper" className="basicPadding">
        {plantList.map((Plant, idx) => (
            <div className={`btn bg-${Plant.supportColor}`} key={idx}>
                <b>{Plant.plantName}</b>
            </div>
        ))}
    </div>
    
    </>
  );
};