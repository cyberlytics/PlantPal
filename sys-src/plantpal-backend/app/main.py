from typing import Annotated

from fastapi import FastAPI, HTTPException, Depends, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

import db_entities
import db_functions
from database import engine, DBSession

#Um CORS richtg zu konfigurieren
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse
import os
import json

from prometheus_client import Counter, generate_latest

db_success = Counter("db_success", "Successful DB accesses")
db_fail = Counter("db_fail", "Failed DB accesses")
http_requests_total = Counter("http_requests_total", "Total HTTP Requests", ["method", "endpoint", "status_code"])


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

CORSHosts = json.loads(os.environ['CORS_HOSTS'])
app = FastAPI()
db_entities.Base.metadata.create_all(bind=engine)

# Um CORS richtg zu konfigurieren 
# Muss fürs Deploy richtig konfiguriert werden. 
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORSHosts,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = DBSession()
    try:
        yield db
        db_success.inc()
    except:
        print("Fehler beim Laden der DB")
        db_fail.inc()
    finally:
        db.close()


db_dependency = Annotated[Session, Depends(get_db)]


# pip install cryptography fastapi sqlalchemy uvicorn pymysql
# cd .\sys-src\plantpal-backend\app\
# uvicorn main:app --reload
# browser -> http://localhost:8000/docs
# browser -> http://localhost:8000/plants
# browser -> http://localhost:8000/plant/1
# test

@app.post("/influence", response_model=InfluenceList)
async def get_influences(input: Neighbours, db: db_dependency):
    #TODO - for me: in Funtkion refaktorieren damits nicht so müllig aussieht
    #gleiche influence nicht doppelt checken
    neighbours = set(input.neighbours_lst)
    # Query all possible Plants:
    all_plants = db.query(db_entities.Plant).with_entities(db_entities.Plant.plant_ID,
                                                         db_entities.Plant.plant_name).all()
    # Loop through neighbours
    #it's quick now yay :3
    influences = []
    good = 0
    influences_lst = db.query(db_entities.MixedCulture).all()
    for plant in all_plants:
        for neighbour in neighbours:
            good = 0
            found_influence = 0
            for entry in influences_lst:
                if entry.influencer_plant_ID == plant.plant_ID and entry.influenced_plant_ID == neighbour:
                    found_influence = entry.influence
                    break
            if found_influence == -1:
                influence = Influences(
                    plant_id=plant.plant_ID,
                    plant_name=plant.plant_name,
                    good=0,
                    neutral=0,
                    bad=1
                )
                influences.append(influence)
                break
            elif found_influence == 1:
                good += 1
        if good > 0:
            influence = Influences(
                plant_id=plant.plant_ID,
                plant_name=plant.plant_name,
                good=1,
                neutral=0,
                bad=0
            )
            influences.append(influence)
        else:
            influence = Influences(
                plant_id=plant.plant_ID,
                plant_name=plant.plant_name,
                good=0,
                neutral=1,
                bad=0
            )
            influences.append(influence)
    http_requests_total.labels("GET", "/influence", "200").inc()
    return InfluenceList(
        influences_lst=influences,
    )



@app.get("/initialize", status_code=status.HTTP_200_OK)
async def get_initial_list(db: db_dependency):
    # Initiale Liste muss nicht nach passenden Nachbarn vergleichen
    all_plants = db.query(db_entities.Plant).with_entities(db_entities.Plant.plant_ID,
                                                         db_entities.Plant.plant_name).all()
    influences = []
    for plant in all_plants:
        influence = Influences(
            plant_id=plant.plant_ID,
            plant_name=plant.plant_name,
            good=1,
            neutral=0,
            bad=0
        )
        influences.append(influence)
    if len(influences)==0:
        raise HTTPException(status_code=404, detail='No Plants in Database')
        http_requests_total.labels("GET", "/initialize", "404").inc()
    else:
        http_requests_total.labels("GET", "/initialize", "200").inc()

    return influences

@app.get("/plant/{plant_id}", status_code=status.HTTP_200_OK)
async def read_plant(plant_id: int, db: db_dependency):
    plant = db.query(db_entities.Plant).filter(db_entities.Plant.plant_ID == plant_id).first()
    if plant is None:
        raise HTTPException(status_code=404, detail='Plant not found')
        http_requests_total.labels("GET", "/plant", "404").inc()
    else:
        http_requests_total.labels("GET", "/plant", "200").inc()
    return plant


@app.get("/plants", status_code=status.HTTP_200_OK)
async def read_plant(db: db_dependency):
    plants = db.query(db_entities.Plant).all()
    if plants is None:
        raise HTTPException(status_code=404, detail='No Plants in Database')
        http_requests_total.labels("GET", "/plants", "404").inc()
    else:
        http_requests_total.labels("GET", "/plants", "200").inc()
    return plants


@app.get("/idcard/{plant_id}", status_code=status.HTTP_200_OK)
async def read_plant_id_card(plant_id: int, db: db_dependency):
    plant = db.query(db_entities.Plant).filter(db_entities.Plant.plant_ID == plant_id).first()
    garden_type = db.query(db_entities.Garden).filter(db_entities.Garden.garden_ID == plant.garden_type).first()
    attributlst = db_functions.get_column_names(plant)
    if plant is None:
        raise HTTPException(status_code=404, detail='Plant not found')
        http_requests_total.labels("GET", "/idcard", "404").inc()
    else:
        http_requests_total.labels("GET", "/idcard", "200").inc()
    plant_dict = db_functions.to_dict_id(plant, attributlst, garden_type)
    return plant_dict


@app.get(path="/test", status_code=status.HTTP_200_OK)
async def send_ok():
    http_requests_total.labels("GET", "/test", "200").inc()
    return "OK"

@app.get("/metrics", status_code=status.HTTP_200_OK)
async def metrics():
    return PlainTextResponse(generate_latest().decode("utf-8"))