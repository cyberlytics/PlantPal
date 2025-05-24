import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import NavBox from "./components/NavBox/NavBox" // NavBox ist "NavBox.tsx" und "NavBox.css" zusammen.
import CanvasBeet from "./components/CanvasBeet/CanvasBeet.tsx";
import { Card } from './Card'

import './App.css'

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
            <Card
              title="Erdbeeren"
              timelineMonths={[
                "JAN", "FEB", "MRZ", "APR", "MAI", "JUN",
                "JUL", "AUG", "SEP", "OKT", "NOV", "DEZ"
              ]}
              timelineActive={[
                true, true, true, true, true, true,
                false, false, false, false, false, false
              ]}
              sections={[
                { label: "Aussaat:", content: "Frühjahr oder Spätsommer, Volle Sonne (mind. 6–8 Stunden/Tag)" },
                { label: "Boden:", content: "locker, humusreich" },
                { label: "Abstand:", content: "25–30 cm zwischen Pflanzen, 50 cm zwischen Reihen." },
                { label: "Ernte:", content: "erste Früchte oft im 1. oder 2. Jahr." },
                { label: "Mehrjährig:", content: "Winterharte Staude, Rückschnitt alter Blätter nach Ernte empfohlen." },
              ]}
              benefits={[
                { label: "Lavendel", color: "red" },
                { label: "Dill", color: "green" },
                { label: "Ringelblume", color: "blue" },
              ]}
            />
          </div>
        </div>
        <div id='plantsBox'></div>
      </div>
    </>
  )
}

export default App