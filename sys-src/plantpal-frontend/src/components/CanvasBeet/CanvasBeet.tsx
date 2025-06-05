import React, { useRef, useEffect, useState } from "react";
import {Garden} from "./Garden.ts";
import "./CanvasBeet.css";

const CanvasBeet: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [garden, setGarden] = useState<Garden | null>(null);
    const [jsonInput, setJsonInput] = useState<string>("");

    //default Anzahl Spalten
    const default_columns: number = 5

    useEffect(() => {
        if (canvasRef.current) {
            const g = new Garden(canvasRef.current, default_columns);
            setGarden(g);
        }
    }, []);

    const importJSON = () => {
        if (garden) {
            try {
                garden.importFromJSON(jsonInput)
            } catch (error) {
                alert(error + " Import Fehler");
            }
        }
        /**neues Element(State) garten Erstelen wenn wir des wollen.
        else {


        }
            */
    };
    const exportJSON = () => {
        if (garden) {
            const export1 = garden.exportToJSON();
            setJsonInput(export1);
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
        <div id="canvasBox" className="basicPadding">
            <div id="settings"></div>
            <h3>Settings</h3>
            <textarea
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder="JSON hier einfügen oder exportieren"
            ></textarea>

            <div>
                <button onClick={importJSON}>Importieren</button>
                <button onClick={exportJSON}>Exportieren</button>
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

            <button id="apply" onClick={resize}>Übernehmen</button>

            <canvas ref={canvasRef} id="mainCanvas" width="500" height="500"></canvas>
            <button onClick={() => {
                if (garden) {
                    garden.plantInSelectedPatch(2); //1^= id_pflanze
                }
            }}>Pflanzen
            </button>
        </div>
    );
};

export default CanvasBeet;
