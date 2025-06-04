import json
from db_entities import *
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy import select, join, text
from sqlalchemy.orm import joinedload

#Tests durchgeführt auf lokaler db, da connection probleme.
#TODO:Interaction mit FastAPI noch testen (nächste Woche)

#Create Session
#NUR FÜR LOCALE TESTDB
engine = create_engine("mysql+pymysql://root:PLANTs!@localhost:3306/moretestsdb")
Session = sessionmaker(bind=engine)

def get_plant_time(plant_object):
    '''
    Gets Planttime for JSON object that is passed to Frontend
    :param plant_object: A plant_ORM object
    :return: A boolean list representing the months,
    TRUE is in the planting time scope, FALSE is out of the planting time scope
    '''
    plant_timeline = [False] * 12
    if plant_object.plant_time_start is not None:
        if plant_object.plant_time_end is None:
            plant_timeline[plant_object.plant_time_start - 1] = True
        elif plant_object.plant_time_end < plant_object.plant_time_start:
            plant_timeline[0:plant_object.plant_time_end] = [True] * plant_object.plant_time_end
            plant_timeline[plant_object.plant_time_start - 1:12] = [True] * (13 - plant_object.plant_time_start)
        else:
            plant_timeline[plant_object.plant_time_start - 1:plant_object.plant_time_end] = [True] * (plant_object.plant_time_end - plant_object.plant_time_start + 1)
    return plant_timeline


def get_harvest_time(plant_object):
    '''
      Gets Harvesttime for JSON object that is passed to Frontend
      :param plant_object: A plant_ORM object
      :return: A boolean list representing the months,
      TRUE is in the harvesting time scope, FALSE is out of the harvesting time scope
      '''
    harvest_timeline = [False] * 12
    if plant_object.harvest_time_start is not None:
        if plant_object.harvest_time_end is None:
            harvest_timeline[plant_object.harvest_time_start - 1] = True
        elif plant_object.harvest_time_end < plant_object.harvest_time_start:
            harvest_timeline[0:plant_object.harvest_time_end] = [True] * plant_object.harvest_time_end
            harvest_timeline[plant_object.harvest_time_start - 1:12] = [True] * (13 - plant_object.harvest_time_start)
        else:
            harvest_timeline[(plant_object.harvest_time_start - 1):plant_object.harvest_time_end] = [True] * (plant_object.harvest_time_end - plant_object.harvest_time_start + 1)
    return harvest_timeline

def get_garden_type(plant_object):
    """
    Gets Gardentype for JSON object that is passed to Frontend
    :param plant_object: A plant_ORM object
    :return: "Kein Gartentyp festgelegt" if garden_type is None, the garden_type if not
    """
    garden_type= plant_object.garden_type
    if garden_type is None:
        return "Kein Gartentyp festgelegt"
    else:
        return garden_type


def to_dict (plant_object):
    """
    Turns the data from db into dict for easy transformation into JSON
    :param plant_object: A plant_ORM object
    :return: dict representing the plant_ORM object
    """
    plant_dict = {}
    #gibt Read-Only Collection mit allen attributnamen zurück
    for attr in Plant.__table__.columns:
        if (attr.name == "plant_time_start" or attr.name == "plant_time_end" or attr.name == "harvest_time_start" or
                attr.name == "harvest_time_end" or attr.name == "garden_type"):
            continue
        elif getattr(plant_object, attr.name) is not None:
            plant_dict[attr.name] = getattr(plant_object, attr.name)
    plant_dict["Pflanzzeitraum"] = get_plant_time(plant_object)
    plant_dict["Erntezeitraum"] = get_harvest_time(plant_object)
    plant_dict["Gartentyp"] = get_garden_type(plant_object)
    return plant_dict

#Testqueries
#Funktionieren leider gar nicht so wie ich das wollte ;D
with Session() as session:
    #https://stackoverflow.com/questions/62771777/how-to-left-outer-join-use-sqlalchemy-association-object -> join übelst verkappter bs
    plant_id = 1
    plants = session.query(Plant.plant_ID, Plant.plant_name, Plant.plant_time_start, Plant.plant_time_end, Plant.harvest_time_start,
                           Plant.harvest_time_end, Plant.watering_frequency_day, Plant.ferilizer_type, Plant.ferilizer_frequency_week,
                           Plant.neophyt, Plant.garden_type, Garden.garden_ID, Garden.garden_type).outerjoin(Garden, Plant.garden_type == Garden.garden_ID).filter(Plant.plant_ID == plant_id).all()

#ALternative: native
with engine.connect() as connection:
    result = connection.execute(text('SELECT * FROM plant LEFT OUTER JOIN garden ON plant.garden_type = garden.garden_ID WHERE plant.plant_ID = 1'))
    for row in result:
        print(to_dict(row))


#IDEE:
#Einmal komplette MixCulture holen-> Influenced_ID in Liste -> dann Set (Dupes weg)
#Für jeden Eintrag in dieser Liste: alle Nachbarn als Influencer_plant query, ergebnis in Liste
#dann Liste loopen und wenn -1 dann append(bad), insgesammt ein oder mehrfach +1 dann append (good), ansonsten append(neutral)
#TODO  --> TESTEN
def get_influences (neighbours):
    '''
    Determines which plants are good, bad or not at all influenced by the given neighbours
    :param neighbours: A list of IDs of the currrent neighbours @Frontend
    :return: A list with IDs of plants that are influenced positive by neighbours,
    a list with IDs of plants that are not influenced by neighbours,
    a list with IDs of plants that are influenced negative by neighbours
    '''
    neutral = []
    good = []
    bad = []
    with (Session() as session):
        if len(neighbours) == 1:
            mixed_culture = session.query(MixedCulture).filter(MixedCulture.influencer_plant_ID == neighbours[0]).all()
            for mixed_culture in mixed_culture:
                if mixed_culture.influence == -1:
                    bad.append(mixed_culture)
                elif mixed_culture.influence == 0:
                    neutral.append(mixed_culture)
                elif mixed_culture.influence == 1:
                    good.append(mixed_culture)
        else:
            influenced_plant_IDs=[]
            influenced_plants =session.query(MixedCulture).with_entities(MixedCulture.influenced_plant_ID).all()
            for influenced_plants in influenced_plants:
                influenced_plant_IDs.append(influenced_plants.influenced_plant_ID)
            influenced_plant_IDs = set(influenced_plant_IDs)
            for influenced_plant_ID in influenced_plant_IDs:
                influences = []
                for neighbour in neighbours:
                    influence = session.query(MixedCulture).filter(MixedCulture.influenced_plant_ID == influenced_plant_ID,MixedCulture.influencer_plant_ID == neighbour).first()
                    influences.append(influence.influence)
                goods = 0
                for i in influences:
                    if i == -1:
                        bad.append(influenced_plant_ID)
                        break
                    else:
                        if i == 1:
                            goods += 1
                if goods > 0:
                    good.append(influenced_plant_ID)
                else:
                    neutral.append(influenced_plant_ID)

        return good, neutral, bad

