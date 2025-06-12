from typing import Annotated

from fastapi import FastAPI, HTTPException, Depends, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

import db_entities
import db_functions
from database import engine, DBSession

#Um CORS richtg zu konfigurieren
from fastapi.middleware.cors import CORSMiddleware



# Von Frontend: JSON in dieser Form
class Neighbours(BaseModel):
    neighbours_lst: list


class Influences(BaseModel):
    plant_id: int
    plant_name: str
    good: int  # oder besser bool?
    neutral: int
    bad: int


class InfluenceList(BaseModel):
    influences_lst: list


app = FastAPI()
db_entities.Base.metadata.create_all(bind=engine)

# Um CORS richtg zu konfigurieren 
# Muss fürs Deploy richtig konfiguriert werden. 
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://10.124.124.4:8080"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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


# pip install cryptography fastapi sqlalchemy uvicorn pymysql
# cd .\sys-src\plantpal-backend\app\
# uvicorn main:app --reload
# browser -> http://localhost:8000/docs
# browser -> http://localhost:8000/plants
# browser -> http://localhost:8000/plant/1


@app.post("/influence", response_model=InfluenceList)
async def get_influences(input: Neighbours, db: db_dependency):
    all_plants = db.query(db_entities.Plant).with_entities(db_entities.Plant.plant_ID,
                                                           db_entities.Plant.plant_name).first()
    # Query all possible Plants:
    all_plant_IDs = db_functions.get_plant_id(all_plants)
    # Loop through neighbours TODO


    # return {"influences_lst" : {"plant_id" : id, "plant_name" : name, "good" : 0, "neutral": 0, "bad" : 1}, {...}}

    influences = []
    influence = Influences(
        plant_id=all_plants.plant_ID,
        plant_name=all_plants.plant_name,
        good=0,
        neutral=0,
        bad=1
    )
    influences.append(influence)
    return InfluenceList(
        influences_lst=influences,
    )


@app.get("/plant/{plant_id}", status_code=status.HTTP_200_OK)
async def read_plant(plant_id: int, db: db_dependency):
    plant = db.query(db_entities.Plant).filter(db_entities.Plant.plant_ID == plant_id).first()
    if plant is None:
        raise HTTPException(status_code=404, detail='Plant not found')
    return plant


@app.get("/plants", status_code=status.HTTP_200_OK)
async def read_plant(db: db_dependency):
    plants = db.query(db_entities.Plant).all()
    if plants is None:
        raise HTTPException(status_code=404, detail='No Plants in Database')
    return plants


@app.get("/idcard/{plant_id}", status_code=status.HTTP_200_OK)
async def read_plant_id_card(plant_id: int, db: db_dependency):
    plant = db.query(db_entities.Plant).filter(db_entities.Plant.plant_ID == plant_id).first()
    garden_type = db.query(db_entities.Garden).filter(db_entities.Garden.garden_ID == plant.garden_type).first()
    attributlst = db_functions.get_column_names(plant)
    if plant is None:
        raise HTTPException(status_code=404, detail='Plant not found')
    plant_dict = db_functions.to_dict_id(plant, attributlst, garden_type)
    return plant_dict


@app.get(path="/test", status_code=status.HTTP_200_OK)
async def send_ok():
    return ""
