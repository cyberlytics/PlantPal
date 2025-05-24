import React from "react";
import "./CanvasBeet.css";

const CanvasBeet: React.FC = () => {
    return (
        <div id="canvaBox">
            <div id="settings"></div>
            <h3>Settings</h3>

            <label>
                Columns:
                <input type="number" id="input_col" min="1" max="32" defaultValue={5} />
            </label>

            <fieldset>
                <legend>Ratio</legend>

                <label>
                    Scale X
                    <input type="number" id="scale_X" min="1" max="32" defaultValue={1} />
                </label>

                <label>
                    Scale Y
                    <input type="number" id="scale_Y" min="1" max="32" defaultValue={1} />
                </label>
            </fieldset>

            <button id="apply">Übernehmen</button>

            <canvas id="mainCanvas" width="500" height="500"></canvas>
        </div>
    );
};

export default CanvasBeet;
