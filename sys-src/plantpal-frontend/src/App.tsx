import axios from 'axios';
const backendHost = import.meta.env.VITE_API_BASE_URL;


import { useState, useEffect } from 'react'
//import NavBox from "./components/NavBox/NavBox" // NavBox ist "NavBox.tsx" und "NavBox.css" zusammen.
import { Card } from './components/Card/Card'
import CanvasBeet from "./components/CanvasBeet/CanvasBeet.tsx";
import { PlantList } from './components/PlantList/PlantList'

import './App.css'

//Dummies
//import PlantsDataImport from "./assets/dummyData/PlantsData.json"

//Types 
import type { PlantData } from './components/Card/Card.tsx';
import type { PlantsList } from './components/PlantList/PlantList';
/* wird aktuell nicht verwendet
type PlantDataDict = {
  [plantId: string]: PlantData;
};
*/


function App() {

  
  /** https://react.dev/reference/react/useState
   *  Hier müssen wir eienn Hook benutzen. 
   *  Dann können wir später in der PlantList "selectedPlantId" mit "" ändern.
   *  - selectedPlantId: ID der aktuell ausgewählten Pflanze
   *  - plantsList: Liste aller Pflanzen, und Bewertung der Nachbarschaft.
   *  - selectedPlantData: Detaildaten zur ausgewählten Pflanze.
   **/
  const [selectedPlantId, setSelectedPlantId] = useState("1"); 
  const [PlantsList, setPlantsList] = useState<PlantsList>([]);
  const [selectedPlantData, setSelectedPlantData] = useState<PlantData | null>(null); // Bevor der User eine Pflanze auswählt haben wir hier null.


  //https://medium.com/@glasshost/how-to-make-http-requests-in-typescript-b82c8b6b3429
  function loadPlantById(plantId: string){

    axios.get(`http://` + backendHost + `/idcard/${plantId}`)
    .then(response => {
      setSelectedPlantData(response.data);
      console.log("PlantData:", response.data);
    })
    .catch(error => console.log(error));
  }
  
  function loadPlantList(neighbours_lst: number[]) {
    //console.trace("loadPlantList aufgerufen mit:", neighbours_lst);
    axios.post("http://" + backendHost + "/influence", { neighbours_lst })
      .then(response => {
        setPlantsList(response.data.influences_lst);
        console.log("PlantsList:", response.data.influences_lst);
      })
      .catch(error => console.log(error));
  }


// Wird nur am Anfang beim rendern von App.tsx Aufgerufen. 
  useEffect(() => {
    loadPlantList([0,0]);
  }, []);

// Wird immer aufgerufen wenn sich selectedPlandId ändert.
  useEffect(() => {
    loadPlantById(selectedPlantId);
  }, [selectedPlantId]);

  return (
    <>
      <div id='layoutGrid'>
        <div id='topGrid'>
          <CanvasBeet loadPlantList={loadPlantList} selectedPlantId={selectedPlantId}/>
          <Card plantData={selectedPlantData}/> 
        </div>
        <PlantList plantList={PlantsList} setSelectedPlantId={setSelectedPlantId}/>
      </div>
      
    </>
  )
}

export default App