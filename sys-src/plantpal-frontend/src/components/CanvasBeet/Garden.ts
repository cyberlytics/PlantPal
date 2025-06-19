import {Plant} from "./Plant";

export class Garden{
    //Ein Beet auf dem Canvas
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;

    private content_matrix: Plant[][];
    //private patch_selected: number | null = null; //da aktuell nur ganze zeilen reicht die col nummer
    private clicked_patch: { col: number, row: number } | null = null;
    private onLoadPlantList?: (list: number[]) => void;
    /**
     * Aufbau Grid Idee
     *
     * 1. Dimension x:= Beetspalte (am einfachsten) Spalten werden von user FESTgesetzt
     *  A   B   C   D   E
     * 2. Dimension y:= Die Zeile mit den meisten Elementen(Pflanzen einträgen)
     * dann ist eine X x Y Matrix  die ungefähr so aussieht (1 representiert Eintrag; 0 kein Eintrag)
     *
     *  1   1   1   1   1   1
     *  1   1   0   1   1   1
     *  1   0   0   1   1   1
     *  0   0   0   1   0   1
     *  0   0   0   0   0   1
     *
     *
     * 3. speichern der Y positionen Y0 und Y1 (Anfang und Ende ) [0, 1] + ID_Plant = ( 0, [0, 1])
     *
     * (0, [0, 0.3])     [0, 0.6]    [0, 1] ...canvas_2/script.js
     * [0.3, 0.7]   [0.6, 1]    0
     * [0.7, 1]           0     0
     *
     */
    private columns: number;
    private col_size_x: number;
    private defaultWidth: number;
    private currentTool: string;

    constructor(canvas: HTMLCanvasElement, col: number) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d')!;
        this.currentTool = "default";
        this.columns = col;
        this.defaultWidth = canvas.width;
        //this.ScaleX = 1;
        this.col_size_x = this.defaultWidth / this.columns;
        this.content_matrix = Array.from({ length: this.columns }, (_, colIndex) => {
            return [new Plant(0, colIndex, 0, 1)];});
        this.canvas.addEventListener("click", this.handleCanvasClick.bind(this));

        this.drawGarden()



    }


    public setOnLoadPlantListCallback(callback: (list: number[]) => void) {
        this.onLoadPlantList = (list: number[]) => {
            callback(list);
        };
    }

    /**
     * Eventlistener Maus
     * 0:= linke Maustaste
     * 1:= mausrad
     * 2:= rechte Maustaste
     */
    private handleCanvasClick(event: MouseEvent) {
        const rect = this.canvas.getBoundingClientRect();
        const x_clicked = event.clientX - rect.left;
        const y_clicked = event.clientY - rect.top;
        //rescaling mittels rect um css verschiebung zu korrigieren
        const mul_x = this.canvas.width / rect.width;
        const mul_y = this.canvas.height / rect.height;

        const x = x_clicked * mul_x;
        const y = y_clicked * mul_y;
        const y_normed_clicked = this.roundToTwo(y / this.canvas.height);

        const clicked_col = Math.floor(x / this.col_size_x);
        if (clicked_col >= 0 && clicked_col < this.content_matrix.length && this.content_matrix[clicked_col].length > 0) {

          for (let i = 0; i < this.content_matrix[clicked_col].length; i++) {
              if (this.content_matrix[clicked_col][i].get_yStart() < y_normed_clicked
                  && this.content_matrix[clicked_col][i].get_yEnd() > y_normed_clicked) {

                  this.clicked_patch = { col: clicked_col, row: i }
                  break;
              }
          }
        }
        else
        {
            this.clicked_patch = { col: clicked_col, row: 0 }
        }
        if (this.currentTool == "default") {
            this.handleDefaultClick();
        }
        else if (this.currentTool == "delete") {
            this.handleDeleteClick();
        }
        else if (this.currentTool == "add") {
            this.handleAddClick(y_normed_clicked);
        }
    }

    private handleDefaultClick() {
        if (!this.clicked_patch) return;

        const { col, row } = this.clicked_patch;
        const list = this.get_neighbors(col, row)
        if (this.onLoadPlantList) {
            //console.log("Nachbarn (IDs):", list);
            this.onLoadPlantList(list);
        }




        /*
        Methodenaufruf loadPlantList aber diese passiert in App.tsx
        loadplantlist(list)
         */
        this.drawGarden();
        }


    private handleDeleteClick() {

        if (!this.clicked_patch) return;

        const { col, row } = this.clicked_patch;
        const columnPlants = this.content_matrix[col];
        if (!columnPlants || row >= columnPlants.length)
        {
            //keine Änderung wird durchgeführt da entweder eine nicht existente Zelle oder die letzte Zelle gelöscht werden soll was nicht passiert.
            this.drawGarden()
            return;
        }
        if (columnPlants.length <= 1) {
            columnPlants[0] = new Plant(0, col, 0, 1);
            this.drawGarden();
            return;
        }
        const deletedPlant = columnPlants[row];
        // Entferne Pflanze
        columnPlants.splice(row, 1);
        // Falls es einen Vorgänger gibt wird dieser erweitert mit dem gelöschten feld
        if (row > 0 && deletedPlant) {
            const previousPlant = columnPlants[row -1];
            if (previousPlant) {
                previousPlant.set_yStart(deletedPlant.get_yStart());
            }

        }// === gleichheit // falls es nur einen nachfolger gibt wird dieser vorgezogen
        else if (row === 0 && columnPlants.length > 0 && deletedPlant) {
            const nextPlant = columnPlants[0];
            nextPlant.set_yEnd(deletedPlant.get_yEnd());

        }
        this.clicked_patch = null;
        this.drawGarden();
    }

    private handleAddClick(y_normed_click: number) {
        if (!this.clicked_patch) return;

        const { col, row } = this.clicked_patch;
        let y_end = this.content_matrix[col][row].get_yEnd();
        this.content_matrix[col][row].set_yEnd(y_normed_click);
        const new_plant = new Plant(0, col, y_normed_click, y_end)
        if (row === 0) {
            this.content_matrix[col].unshift(new_plant); // vorne einfügen
        } else {
            this.content_matrix[col].splice(row, 0, new_plant);
        }
        this.drawGarden();
    }
    /**
     * gesamte zeichenlogik
     *      |
     *      |
     *      V
     */
    drawGarden()
    {
        /**
         * Vorgehen
         * 1. clear Canvas
         * 2. Spalten zeichnen
         * 3. ...
         */
        this.clearGarden();
        this.draw_col();
        this.highlight_selected();
        this.draw_plants();

    }
    clearGarden()
    {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    draw_col()
    {
        for (let i = 1; i < this.columns; i++)
        {
            let x = i * this.col_size_x;
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.strokeStyle = "#444";
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        }
    }
    draw_plants()
    {
        if(this.content_matrix) {
            for (let col = 0; col < this.content_matrix.length; col++) {
                for (let row = 0; row < this.content_matrix[col].length; row++) {
                    const plant = this.content_matrix[col][row];
                    if (!plant) continue;
                    const symbol = this.get_plantsymbol(plant.get_id());
                    const x = plant.get_col() * this.col_size_x + this.col_size_x / 2
                    const yStartNorm = plant.get_yStart();
                    const yEndNorm = plant.get_yEnd();
                    const y = this.canvas.height * (yStartNorm + yEndNorm) / 2;

                    this.ctx.fillStyle = "#000000";
                    this.ctx.font = "32px sans-serif";
                    this.ctx.textAlign = "center";
                    this.ctx.textBaseline = "middle";
                    this.ctx.fillText(symbol, x, y)

                    this.ctx.beginPath();
                    this.ctx.strokeStyle = "#black";
                    this.ctx.lineWidth = 2;
                    this.ctx.moveTo(x + this.col_size_x/2, yEndNorm * this.canvas.height);
                    this.ctx.lineTo(x - this.col_size_x/2, yEndNorm * this.canvas.height);
                    this.ctx.stroke();
                }
            }
        }
    }


    //Vorerst hier später db??
    //Die Emojies hat ChatGPT ausgewählt
    plantEmojiMap: Record<number, string> = {
        0:  "➕",
        1:  "🍆",   // Auberginen
        2:  "🥦",   // Artischocke (Brokkoli-Emoji als Ersatz)
        3:  "🌱",   // Buschbohnen
        5:  "🥬",   // Endivien
        6:  "🟢",   // Erbsen
        7:  "🍓",   // Erdbeeren
        8:  "🌿",   // Fenchel
        9:  "🥒",   // Gurken
        10: "🥕",   // Karotten
        11: "🥔",   // Kartoffel
        12: "🧄",   // Knoblauch
        13: "🥬",   // Chinakohl
        14: "🥦",   // Kohlrabi
        15: "🥬",   // Kopfsalat
        16: "🌿",   // Mangold
        17: "🧅",   // Lauch
        18: "🥗",   // Feldsalat
        19: "🌶️",  // Paprika
        20: "🌿",   // Petersilie
        21: "🌶️",  // Radieschen
        22: "🍠",   // Randen (Rote Bete)
        23: "🥬",   // Schnittsalat
        24: "🌿",   // Sellerie
        25: "🌱",   // Spargeln
        26: "🍃",   // Spinat
        27: "🌱",   // Stangenbohnen
        28: "🍅",   // Tomaten
        29: "🥒",   // Zucchini
        30: "🧅",   // Riesenzwiebeln
      };
      
    get_plantsymbol(id: number): string {
        return this.plantEmojiMap[id] ?? "❓";
      }
      
    //matrix_update Methoden
    public plantInSelectedPatch(id: number): void {
        if (this.clicked_patch === null) return;
        const {col, row} = this.clicked_patch;
        const prev_plant = this.content_matrix[col][row];

        this.content_matrix[col][row] = new Plant(id, col, prev_plant.get_yStart(), prev_plant.get_yEnd());
        this.drawGarden();
    }

    private highlight_selected() {
        if (!this.clicked_patch) return;
        const {col, row} = this.clicked_patch;
        const plant = this.content_matrix[col][row];


        if(!plant) return;

        this.ctx.fillStyle = "rgba(0, 128, 0, 0.2)";
        this.ctx.fillRect(
            plant.get_col() * this.col_size_x,
            plant.get_yStart() * this.canvas.height,
            this.col_size_x,
            (plant.get_yEnd() -plant.get_yStart()) * this.canvas.height,

        );
    }


    //resizing
    update(columns: number, scale_x:number) {
        this.canvas.width = Math.round(this.defaultWidth * scale_x);

        this.columns = columns;
        this.col_size_x = this.canvas.width / this.columns;

        //resizing vom Array
        if (this.content_matrix.length < this.columns) {
            for (let i = this.content_matrix.length; i < this.columns; i++) {
                this.content_matrix.push([new Plant(0, i, 0, 1)]);
            }
        }
        else if (this.content_matrix.length > this.columns) {
            this.content_matrix.length = this.columns;
            if (this.clicked_patch && this.clicked_patch.col >= columns) {
                this.clicked_patch = null;
            }
        }
        this.drawGarden();
    }


    //Export Import JSON
    public exportToJSON(): string {
        const gridData = this.content_matrix.map(col =>
            col.map(plant => plant  ? {
                id: plant.get_id(),
                col: plant.get_col(),
                yStart: plant.get_yStart(),
                yEnd: plant.get_yEnd()
            }
            : null
            ));
        return JSON.stringify({columns: this.columns, data:gridData});
    }
    public importFromJSON(jsonString: string): void {
        try {
            const obj = JSON.parse(jsonString);
            if (!obj.columns || !obj.data) {
                new Error("Ungültiges Format");
            }
            //Übernehmen der Werte
            this.columns = obj.columns;
            this.col_size_x = this.canvas.width / this.columns;
            this.content_matrix = obj.data.map((col: any[]) =>
                col.map(plantData => {
                    if (!plantData) return null;
                    return new Plant(
                        plantData.id,
                        plantData.col,
                        plantData.yStart,
                        plantData.yEnd
                    );
                })
            );

            this.drawGarden();
        } catch (error) {
            console.error("Import Fehler:", error);
            throw error;
        }
    }


    public setCurrentTool(tool: string){
        this.currentTool = tool;


}
//runden der werte für pflanzenposition zwischen 0-1 form 0.XX
    public roundToTwo(num: number): number {
        return Math.round(num * 100) / 100;
    }

    public get_neighbors(col: number, row: number): number[] {
        const list: number[] = [];
        const currentPlant = this.content_matrix[col][row];
        const yStart = currentPlant.get_yStart();
        const yEnd = currentPlant.get_yEnd();

        // Oben
        if (row > 0) {
            list.push(this.content_matrix[col][row - 1].get_id());
        }

        // Unten
        if (row + 1 < this.content_matrix[col].length) {
            list.push(this.content_matrix[col][row + 1].get_id());
        }

        // Rechts
        if (col + 1 < this.content_matrix.length) {
            for (const neighbor of this.content_matrix[col + 1]) {
                if (this.overlaps(yStart, yEnd, neighbor.get_yStart(), neighbor.get_yEnd())) {
                    list.push(neighbor.get_id());
                }
            }
        }

        // Links
        if (col > 0) {
            for (const neighbor of this.content_matrix[col - 1]) {
                if (this.overlaps(yStart, yEnd, neighbor.get_yStart(), neighbor.get_yEnd())) {
                    list.push(neighbor.get_id());
                }
            }
        }

        return list;
    }

// wird in get_neighbors verwendet
    private overlaps(start1: number, end1: number, start2: number, end2: number): boolean {
        return start1 < end2 && start2 < end1;
    }



}