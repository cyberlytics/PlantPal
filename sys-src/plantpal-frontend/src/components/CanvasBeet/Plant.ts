export class Plant{
    public col: number;
    public id:number;
    public y_start:number;
    public y_end:number;
    constructor( id: number, col: number, y_start:number, y_end:number){
        this.id = id;
        this.col = col;
        this.y_start = y_start;
        this.y_end = y_end;
    }


}