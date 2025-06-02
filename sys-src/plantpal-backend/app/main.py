from fastapi import FastAPI, HTTPException, Depends, status
from pydantic import BaseModel
from typing import Annotated
import db_entities
from database import engine, DBSession
from sqlalchemy.orm import Session
import cryptography

app = FastAPI()
db_entities.Base.metadata.create_all(bind=engine)

def get_db():
    db = DBSession()
    try:
        yield db
    except:
        # TODO: Logging
        print("Fehler beim Laden der DB")
    finally:
        db.close()

db_dependency = Annotated[Session, Depends(get_db)]
# pip install cryptography, fastapi, sqlalchemy, uvicorn, pymysql
# cd .\sys-src\plantpal-backend\app\
# uvicorn main:app --reload
# browser -> http://localhost:8000/docs
# browser -> http://localhost:8000/plants
# browser -> http://localhost:8000/plant/1

@app.get("/plant/{plant_id}", status_code=status.HTTP_200_OK)
async def read_plant(plant_id: int, db: db_dependency):
    plant = db.query(db_entities.Plant).filter(db_entities.Plant.plant_ID==plant_id).first()
    if plant is None:
        raise HTTPException(status_code=404, detail='Plant not found')
    return plant

@app.get("/plants", status_code=status.HTTP_200_OK)
async def read_plant(db: db_dependency):
    plants = db.query(db_entities.Plant).all()
    if plants is None:
        raise HTTPException(status_code=404, detail='No Plants in Database')
    return plants

@app.get(path= "/test", status_code=status.HTTP_200_OK)
async def send_ok():
    return ""