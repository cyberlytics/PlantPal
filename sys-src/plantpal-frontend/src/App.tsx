import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import NavBox from "./components/NavBox/NavBox" // NavBox ist "NavBox.tsx" und "NavBox.css" zusammen.
import CanvasBeet from "./components/CanvasBeet/CanvasBeet.tsx";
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
          <div id='cardBox'></div>
      </div>
      <div id='plantsBox'></div>
    </div>
      
    </>
  )
}

export default App
