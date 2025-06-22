from pydantic import BaseModel


class Influences(BaseModel):
    plant_id: int
    plant_name: str
    good: int
    neutral: int
    bad: int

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
    return garden_type if garden_type is not None else "Kein Gartentyp festgelegt"


def to_dict_id (plant_object, attributelst, garden_type):
    """
    Turns the data from db into dict for easy transformation into JSON
    :param attributelst: list of all attributes of the entity
    :param plant_object: A plant_ORM object
    :return: dict representing the plant_ORM object
    """
    excluded_attrs = {"plant_time_start", "plant_time_end", "harvest_time_start", "harvest_time_end", "garden_type"}

    plant_dict = {attr: getattr(plant_object, attr)
        for attr in attributelst
        if attr not in excluded_attrs and getattr(plant_object, attr) is not None}

    plant_dict["Pflanzzeitraum"] = get_plant_time(plant_object)
    plant_dict["Erntezeitraum"] = get_harvest_time(plant_object)
    plant_dict["Gartentyp"] = garden_type if garden_type is not None else "Kein Gartentyp festgelegt"

    return plant_dict

def get_column_names(dbtable):
    """
    :param dbtable: The table name
    :return: list of all attributes in the table
    """
    return [column.name for column in dbtable.__table__.columns]

def get_plant_id(all_plants):
    return [plant.plant_ID for plant in all_plants]


def get_influence_map(raw_influences):
    """
    Creates a lookup table for the influences
    :param raw_influences: The queried MixCultures
    :return: the lookup table in form of a dictonary like {(id, id): influence}
    """
    return {(entry.influencer_plant_ID, entry.influenced_plant_ID): entry.influence for entry in raw_influences}

def get_neighbour_influence(plant_id, plant_name, neighbours_set, influence_map):
    """
    :param ID of the current plant
    :param plant_name: Name of the current plant
    :param neighbours_set: Set containing all neighbouring plants
    :param influence_map: the lookup table for influences
    :return:
    """
    good_influnce_count = 0

    for neighbour_id in neighbours_set:
        influence = influence_map.get((plant_id, neighbour_id))
        if influence == -1:
            return Influences(plant_id=plant_id, plant_name=plant_name, good=0, neutral=0, bad=1)
        elif influence == 1:
            good_influnce_count += 1

    if good_influnce_count > 0:
        return Influences(plant_id=plant_id, plant_name=plant_name, good=1, neutral=0, bad=0)
    else:
        return Influences(plant_id=plant_id, plant_name=plant_name, good=0, neutral=1, bad=0)

def create_initial_influence(plant_id, plant_name, good=0, neutral=0, bad=0):
    """
    :param plant_id: ID of the current plant
    :param plant_name: Name of the current plant
    :param good, neutral, bad: Influence on the current plant
    :return: An inital list of plants with the chosen influence
    """
    return Influences(
        plant_id=plant_id,
        plant_name=plant_name,
        good=good,
        neutral=neutral,
        bad=bad
    )