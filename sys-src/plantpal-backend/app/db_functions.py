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
    else:
        if plant_object.plant_time_end is not None:
            plant_timeline[plant_object.plant_time_end - 1] = True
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
    else:
        if plant_object.harvest_time_end is not None:
            harvest_timeline[plant_object.harvest_time_end - 1] = True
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


def to_dict_id (plant_object, attributelst, garden_type):
    """
    Turns the data from db into dict for easy transformation into JSON
    :param attributelst: list of all attributes of the entity
    :param plant_object: A plant_ORM object
    :return: dict representing the plant_ORM object
    """
    plant_dict = {}
    for attr in attributelst:
        if (attr == "plant_time_start" or attr == "plant_time_end" or attr == "harvest_time_start" or
                attr == "harvest_time_end" or attr == "garden_type"):
            continue
        elif getattr(plant_object, attr) is not None:
            plant_dict[attr] = getattr(plant_object, attr)
    plant_dict["Pflanzzeitraum"] = get_plant_time(plant_object)
    plant_dict["Erntezeitraum"] = get_harvest_time(plant_object)
    if garden_type is not None:
        plant_dict["Gartentyp"] = garden_type
    else:
        plant_dict["Gartentyp"] = "Kein Gartentyp festgelegt"
    return plant_dict

def get_column_names(dbtable):
    """
    :param dbtable: The table name
    :return: list of all attributes in the table
    """
    return [column.name for column in dbtable.__table__.columns]

def get_plant_id(all_plants):
    return [plant.plant_ID for plant in all_plants]




#IDEE:
#Einmal komplette MixCulture holen-> Influenced_ID in Liste -> dann Set (Dupes weg)
#Für jeden Eintrag in dieser Liste: alle Nachbarn als Influencer_plant query, ergebnis in Liste
#dann Liste loopen und wenn -1 dann append(bad), insgesammt ein oder mehrfach +1 dann append (good), ansonsten append(neutral)
#TODO: implementieren damit rückgabe wie vorne, Testen

'''   good = []
    bad = []
    neutral = []
    for influenced_plant_ID in all_plant_IDs:
        influences = []
        for neighbour in input.neighbours_lst:
            influence = db.query(
                db_entities.MixedCulture).filter(db_entities.MixedCulture.influenced_plant_ID == influenced_plant_ID,
                                                 db_entities.MixedCulture.influencer_plant_ID == neighbour).first()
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
            neutral.append(influenced_plant_ID)'''