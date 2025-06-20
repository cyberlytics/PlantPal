import React, { useRef, useEffect, useState } from "react";
import {Garden} from "./Garden.ts";
import "./CanvasBeet.css";

type CanvasBeetProps = {
    loadPlantList: (neighbours_lst: number[]) => void;
    selectedPlantId: string;
  };

const CanvasBeet: React.FC<CanvasBeetProps> = ({ loadPlantList, selectedPlantId }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [garden, setGarden] = useState<Garden | null>(null);
    const [tool, setTool] = useState<"default" |"delete" |"add">("default")
    //const [jsonInput, setJsonInput] = useState<string>("");

    //default Anzahl Spalten
    const default_columns: number = 5

    useEffect(() => {
        if (canvasRef.current) {
            const g = new Garden(canvasRef.current, default_columns);
            g.setOnLoadPlantListCallback(loadPlantList);
            setGarden(g);

        }
    }, []);

    useEffect(() => {
        if (garden) {
            garden.setCurrentTool(tool);
        }
    }, [garden, tool]);

    const importJSON = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = e.target?.result;
                if (typeof data === "string") {
                    if (garden) {
                        garden.importFromJSON(data);
                    }
                } else {
                    alert("Fehler: Datei konnte nicht als Text gelesen werden.");
                }
            } catch (error) {
                alert("Import Fehler: " + error);
            }
        };
        reader.readAsText(file);
    };

    const exportJSON = () => {
        if (garden) {
            const export1 = garden.exportToJSON();
            /*
            wir erstellen einen blob den wir später downlaoden können mittels link
            wie es funktioniert ist hier gut erklärt:
            https://www.youtube.com/watch?v=WqBs_msUOXY

            und der code basiert ebenfalls darauf.
             */
            const blob = new Blob([export1], { type: "application/json" });
            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = url;
            link.download = "garden.json";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        }
    };


    const resize = () => {
        //ansonsten fehlermeldung garden possibly null
        if(garden)
        {
        const colInput = document.getElementById("input_col") as HTMLInputElement;
        const scaleX = document.getElementById("scale_X") as HTMLInputElement;
        const scaleY = document.getElementById("scale_Y") as HTMLInputElement;

        const col = parseInt(colInput.value);
        const x = parseInt(scaleX.value);
        const y = parseInt(scaleY.value);

        let ratio_multiplicator_x = x / y;
        /**
         * Hier evtl noch was besseres Implementieren das wir dann den default wert von Höhe kleiner machen.
         */
        if (ratio_multiplicator_x > 3)
        {
            ratio_multiplicator_x = 3;
        }
        if (ratio_multiplicator_x < 0.6)
        {
            ratio_multiplicator_x = 0.6;
        }

            garden.update(col, ratio_multiplicator_x);
        }
    };
    return (
        
        <div id="canvasBox">
            <div id="menu" className="bg-blue basicPadding">
                <h2>Settings</h2>

                <div className="menu_feld">
                    <h3>Garten-Speichern</h3>
                        <input  type="file" accept=".json" onChange={importJSON}/>
                        <button className="btn black" onClick={exportJSON}>Exportieren</button>
                </div>

                <div className="menu_feld">
                    <h3>Beet bearbeiten</h3>
                    <div className="basicGap">
                        <button className="btn black"
                            onClick={() => setTool("default")}
                            style={{fontWeight: tool === "default" ? "bold" : "normal"}}
                        >
                            Default
                        </button>
                        <button className="btn black"
                            onClick={() => setTool("add")}
                            style={{fontWeight: tool === "add" ? "bold" : "normal"}}
                        >
                            Add
                        </button>
                        <button className="btn black"
                            onClick={() => setTool("delete")}
                            style={{fontWeight: tool === "delete" ? "bold" : "normal"}}
                        >
                            Delete
                        </button>
                    </div>

                    <label>
                    Columns:
                    <input type="number" id="input_col" min="1" max="32" defaultValue={5}/>
                    </label>

                    <fieldset>
                        <legend>Ratio</legend>

                        <label>
                            Scale X
                            <input type="number" id="scale_X" min="1" max="32" defaultValue={1}/>
                        </label>

                        <label>
                            Scale Y
                            <input type="number" id="scale_Y" min="1" max="32" defaultValue={1}/>
                        </label>
                    </fieldset>

                    <button className="btn black" id="apply" onClick={resize}>Übernehmen</button>
                    
                </div>
                
                
                <div className="menu_feld">
                    <h2>Ansähen</h2>
                    <button id="plant-btn" className="btn bg-yellow black" onClick={() => {
                        if (garden) {
                            garden.plantInSelectedPatch(Number(selectedPlantId)); //1^= id_pflanze
                        }
                    }}>Pflanzen
                    </button>
                </div>
                
            </div>
            
            

           
            
            
            <div id="Beet" className="basicPadding">
                <canvas ref={canvasRef} id="mainCanvas" width="500" height="500"></canvas>
            </div>
            
            
        </div>
    );
};

export default CanvasBeet;
