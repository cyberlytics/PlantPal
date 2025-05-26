import { useState } from 'react'
import NavBox from "./components/NavBox/NavBox" // NavBox ist "NavBox.tsx" und "NavBox.css" zusammen.
import { Card } from './components/Card/Card'
import CanvasBeet from "./components/CanvasBeet/CanvasBeet.tsx";
import { PlantList } from './components/PlantList/PlantList'

import './App.css'

//Dummies
import ErbeereData from "./assets/dummyData/ErdbeereData.json"
import PlantListDate from "./assets/dummyData/PlantList.json"




function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <div id='layoutGrid'>
        <div id='topGrid'>
          <NavBox/>
          <div id='canvasBox'>
          <CanvasBeet />
          </div>
          <div id='cardBox'>
            <Card {...ErbeereData}/> 
            </div>
      </div>
      <div id='plantsBox'>
        <PlantList {...PlantListDate}/>
      </div>
    </div>
      
    </>
  )
}

export default App