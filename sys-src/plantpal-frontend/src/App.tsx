import { useState } from 'react'
import NavBox from "./components/NavBox/NavBox" // NavBox ist "NavBox.tsx" und "NavBox.css" zusammen.
import { Card } from './components/Card/Card'
import CanvasBeet from "./components/CanvasBeet/CanvasBeet.tsx";
import { PlantList } from './components/PlantList/PlantList'

import './App.css'

//Dummies
import PlantsListImport from "./assets/dummyData/PlantsList.json"
import PlantsDataImport from "./assets/dummyData/PlantsData.json" 

//Types 
import type { PlantDataDict } from './components/Card/Card.tsx';
import type { PlantsList } from './components/PlantList/PlantList';



function App() {
  /** https://react.dev/reference/react/useState
   *  Hier müssen wir eienn Hook benutzen. 
   *  Dann können wir später in der PlantList "selectedPlantId" ändern.
   **/
  const [selectedPlantId, setSelectedPlantId] = useState("1"); 
 
  const PlantsData: PlantDataDict = PlantsDataImport
  const PlantsList: PlantsList = PlantsListImport
  
  return (
    <>
      <div id='layoutGrid'>
        <div id='topGrid'>
          <NavBox/>
          <div id='canvasBox'>
          <CanvasBeet />
          </div>
          <div id='cardBox'>
            <Card {...PlantsData[selectedPlantId]}/> 
            </div>
      </div>
      <div id='plantsBox'>
        <PlantList plantList={PlantsList} setSelectedPlantId={setSelectedPlantId}/>
      </div>
    </div>
      
    </>
  )
}

export default App