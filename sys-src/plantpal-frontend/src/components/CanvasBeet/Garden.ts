import {Plant} from "./Plant";

export class Garden{
    //Ein Beet auf dem Canvas
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;

    private content_matrix: Plant[][];
    private patch_selected: number | null = null; //da aktuell nur ganze zeilen reicht die col nummer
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

    constructor(canvas: HTMLCanvasElement, col: number) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d')!;
        this.columns = col;
        this.defaultWidth = canvas.width;
        //this.ScaleX = 1;
        this.col_size_x = this.defaultWidth / this.columns;
        this.content_matrix = Array.from({ length: this.columns }, () => []);
        this.canvas.addEventListener("click", this.handleCanvasClick.bind(this));

        this.drawGarden()



    }

    /**
     * Eventlistener Maus
     * 0:= linke Maustaste
     * 1:= mausrad
     * 2:= rechte Maustaste
     */
    private handleCanvasClick(event: MouseEvent) {
        if (event.button === 0) {
            const rect = this.canvas.getBoundingClientRect();
            const x = event.clientX - rect.left;
            this.patch_selected = Math.floor(x / this.col_size_x);
            this.drawGarden();
        }
        else return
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
            for (let i = 0; i < this.content_matrix.length; i++) {
                const plant = this.content_matrix[i][0];
                if (!plant) continue;
                const symbol = this.get_plantsymbol(plant.id);
                const x = plant.col *this.col_size_x + this.col_size_x/2
                const y = this.canvas.height/2

                this.ctx.fillStyle = "#000000";
                this.ctx.font = "32px sans-serif";
                this.ctx.textAlign = "center";
                this.ctx.textBaseline = "middle";
                this.ctx.fillText(symbol, x, y)
                }
        }
    }


    //Vorerst hier später db??
    get_plantsymbol(id: number): string {
        if (id === 1) return "🍅";
        if (id === 2) return "🍓";
        if (id === 3) return "🥕";

        return "❓";
    }

    //matrix_update Methoden
    public plantInSelectedPatch(id: number): void {
        if (this.patch_selected === null) return;
        const col = this.patch_selected;
        this.content_matrix[col][0] = new Plant(id, col, 0, 1);
        this.drawGarden();
    }

    private highlight_selected() {
        if (this.patch_selected === null) return;

        this.ctx.fillStyle = "rgba(0, 128, 0, 0.2)";
        this.ctx.fillRect(
            this.patch_selected * this.col_size_x,
            0,
            this.col_size_x,
            this.canvas.height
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
                this.content_matrix.push([]);
            }
        }
        else if (this.content_matrix.length > this.columns) {
            this.content_matrix.length = this.columns;
        }
        this.drawGarden();
    }

    //Set Methoden

    set_columns(columns: number) {
        this.columns = columns;
    }

    //Export Import JSON
    public exportToJSON(): string {
        const gridData = this.content_matrix.map(col =>
            col.map(plant => plant  ? {
                id: plant.id,
                col: plant.col,
                yStart: plant.y_start,
                yEnd: plant.y_end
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



}