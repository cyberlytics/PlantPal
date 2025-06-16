export class Plant{
    private col: number;
    private id:number;
    private y_start:number;
    private y_end:number;
    constructor( id: number, col: number, y_start:number, y_end:number){
        this.id = id;
        this.col = col;
        this.y_start = y_start;
        this.y_end = y_end;
    }

    public get_yStart()
    {
        return this.y_start;
    }
    public get_yEnd()
    {
        return this.y_end;
    }
    public get_col()
    {
        return this.col;
    }
    public get_id()
    {
        return this.id;
    }

    public set_yEnd(y_new_end:number)
    {
        this.y_end = y_new_end;
    }
    public set_yStart(y_new_Start:number)
    {
        this.y_start = y_new_Start;
    }
}