export class Garden{
    //Ein Beet auf dem Canvas
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;

    //private Grid:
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

    //Resizing des Canvas je nach Seitenverhältnis des Canvas
    //vorerst nur formatierung in x Richtung Y ist Konstant
    private defaultWidth: number;
    //private defaultHeight: number;
    //private ScaleX: number;
    //private ScaleY: number;


    constructor(canvas: HTMLCanvasElement, col: number) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d')!;
        this.columns = col;
        this.defaultWidth = canvas.width;
        //this.ScaleX = 1;
        this.col_size_x = this.defaultWidth / this.columns;



        this.drawGarden()



    }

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
    update(columns: number, scale_x:number) {
        this.canvas.width = Math.round(this.defaultWidth * scale_x);

        this.columns = columns;
        this.col_size_x = this.canvas.width / this.columns;
        this.drawGarden();
    }

    //Set Methoden

    set_columns(columns: number) {
        this.columns = columns;
    }






}