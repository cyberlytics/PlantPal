import axios from 'axios';
const backendHost = import.meta.env.VITE_API_BASE_URL;


import { useState, useEffect } from 'react'
import NavBox from "./components/NavBox/NavBox" // NavBox ist "NavBox.tsx" und "NavBox.css" zusammen.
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
  /**
   * Ich probiere die Pflanzendaten vom Backend zu holen.
   * https://medium.com/@glasshost/how-to-make-http-requests-in-typescript-b82c8b6b3429
   * Damit hier was geht muss natürlich erstmal das Backend wie in Davids main.py beschrieben gestartet werden.
  axios.get("http://10.124.124.3/plants")
    .then(response => {console.log(response.data);})
    .catch(error => {console.log(error);});
    */
  
  /** https://react.dev/reference/react/useState
   *  Hier müssen wir eienn Hook benutzen. 
   *  Dann können wir später in der PlantList "selectedPlantId" ändern.
   **/
  const [selectedPlantId, setSelectedPlantId] = useState("1"); 
  const [PlantsList, setPlantsList] = useState<PlantsList>([]);
  const [selectedPlantData, setSelectedPlantData] = useState<PlantData | null>(null); // Bevor der Server antwortet haben wir hier null.


  function loadPlantById(plantId: string){

    axios.get(`http://` + backendHost + `/idcard/${plantId}`)
    .then(response => {
      setSelectedPlantData(response.data);
      console.log("PlantData:", response.data);
    })
    .catch(error => console.log(error));
  }
  
  function loadPlantList(neighbours_lst: number[]) {
    console.trace("loadPlantList aufgerufen mit:", neighbours_lst);
    axios.post("http://" + backendHost + "/influence", { neighbours_lst })
      .then(response => {
        setPlantsList(response.data.influences_lst);
        console.log("PlantsList:", response.data.influences_lst);
      })
      .catch(error => console.log(error));
  }



  useEffect(() => {
    loadPlantList([0,0]);
  }, []);

  useEffect(() => {
    loadPlantById(selectedPlantId);
  }, [selectedPlantId]);

  return (
    <>
      <div id='layoutGrid'>
        <div id='topGrid'>
          <NavBox/>
          <CanvasBeet loadPlantList={loadPlantList} selectedPlantId={selectedPlantId}/>
          <Card plantData={selectedPlantData}/> 
        </div>
        <PlantList plantList={PlantsList} setSelectedPlantId={setSelectedPlantId}/>
      </div>
      
    </>
  )
}

export default App