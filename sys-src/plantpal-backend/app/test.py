
import http.client
import json
import unittest
import os
import random

from multiprocessing import Process
import uvicorn

import traceback
import unittest

from db_entities import *
from db_functions import *

#
#
# !!!Attenzione!!!
#
# Skript muss über die Konsole im app Verzeichnis ausgeführt werden.
# Aus Pycharm lässt sich das Skript (ohne run Configuration) nicht korrekt ausführen,
# hier wird (zumindest auf Windows) der uvicorn Prozess nicht gestartet
#
#

def run_server():
    try:
        print("[Server] Starting FastAPI app…")
        os.environ["DB_DATABASE"] = 'plantpaldb'
        os.environ["DB_HOST"] = '10.124.124.2'
        os.environ["DB_PORT"] = '3306'
        os.environ["PYTHONPATH"] = '/code/app'
        os.environ["CORS_HOSTS"] = '["*"]'
        os.environ["DB_USER"] = 'root'
        os.environ["DB_PASS"] = 'AKISszf1rAzf!'
        from main import app
        uvicorn.run(app, port=8000, host='127.0.0.1')
    except Exception:
        traceback.print_exc()


class TestLocalFastAPI(unittest.TestCase):
    host = "localhost"
    port = "8000"

    def setUp(self):
        # create fake_plants and a fake_garden
        self.fake_plant_start_before_end = Plant(plant_ID=1,
                                                 plant_name="Test Plant 1",
                                                 plant_time_start=3,
                                                 plant_time_end=6,
                                                 harvest_time_start=7,
                                                 harvest_time_end=9,
                                                 watering_frequency_day=None,
                                                 ferilizer_type=None,
                                                 ferilizer_frequency_week=None,
                                                 neophyt=None,
                                                 garden_type=1)
        self.fake_plant_end_before_start = Plant(plant_ID=2,
                                                 plant_name="Test Plant 2",
                                                 plant_time_start=6,
                                                 plant_time_end=2,
                                                 harvest_time_start=7,
                                                 harvest_time_end=1,
                                                 watering_frequency_day=None,
                                                 ferilizer_type=None,
                                                 ferilizer_frequency_week=None,
                                                 neophyt=None,
                                                 garden_type=1)
        self.fake_plant_no_end = Plant(plant_ID=3,
                                       plant_name="Test Plant 3",
                                       plant_time_start=6,
                                       plant_time_end=None,
                                       harvest_time_start=4,
                                       harvest_time_end=None,
                                       watering_frequency_day=None,
                                       ferilizer_type=None,
                                       ferilizer_frequency_week=None,
                                       neophyt=None,
                                       garden_type=1)
        self.fake_plant_no_start = Plant(plant_ID=4,
                                         plant_name="Test Plant 4",
                                         plant_time_start=None,
                                         plant_time_end=5,
                                         harvest_time_start=None,
                                         harvest_time_end=8,
                                         watering_frequency_day=None,
                                         ferilizer_type=None,
                                         ferilizer_frequency_week=None,
                                         neophyt=None,
                                         garden_type=1)
        self.fake_plant_no_time = Plant(plant_ID=5,
                                        plant_name="Test Plant 3",
                                        plant_time_start=None,
                                        plant_time_end=None,
                                        harvest_time_start=None,
                                        harvest_time_end=None,
                                        watering_frequency_day=None,
                                        ferilizer_type=None,
                                        ferilizer_frequency_week=None,
                                        neophyt=None,
                                        garden_type=None)
        self.fake_garden = Garden(garden_ID=1,
                                  garden_type="Freies Beet")
        random.seed(42)
        # Ergebnis (1, 2): 0, (1, 3): 0, (1, 4): 0, (1, 5): 0, (2, 1): 0, (2, 3): -1, (2, 4): 0, (2, 5): 0,
        # (3, 1): 0, (3, 2): 0, (3, 4): 0, (3, 5): 0, (4, 1): 0, (4, 2): 1, (4, 3): 0, (4, 5): -1, (5, 1): 0, (
        # 5, 2): 0, (5, 3): 1, (5, 4): -1
        self.fake_raw_influence = [
            MixedCulture(
                influencer_plant_ID=i,
                influenced_plant_ID=j,
                influence=random.choice(random.choices([-1, 0, 1], weights=[0.1, 0.8, 0.1], k=1))
            )
            for i in range(1, 6)
            for j in range(1, 6)
            if i != j  # Skip self-influence
        ]


    def test_get_plant_time(self):
        # Startzeit vor Endzeit
        plant_timeline_start_before_end = get_plant_time(self.fake_plant_start_before_end)
        # Endzeit vor Startzeit
        plant_timeline_end_before_start = get_plant_time(self.fake_plant_end_before_start)
        # Kein Endzeitpunkt
        plant_timeline_no_end = get_plant_time(self.fake_plant_no_end)
        # Kein Startzeitpunk
        plant_timeline_no_start = get_plant_time(self.fake_plant_no_start)
        # Kein Zeit
        plant_timeline_no_time = get_plant_time(self.fake_plant_no_time)

        # Assertion

        self.assertEqual([False, False, True, True, True, True, False, False, False, False, False, False],
                         plant_timeline_start_before_end)
        self.assertEqual([True, True, False, False, False, True, True, True, True, True, True, True],
                         plant_timeline_end_before_start)
        self.assertEqual([False, False, False, False, False, True, False, False, False, False, False, False],
                         plant_timeline_no_end)
        self.assertEqual([False, False, False, False, True, False, False, False, False, False, False, False],
                         plant_timeline_no_start)
        self.assertEqual([False, False, False, False, False, False, False, False, False, False, False, False],
                         plant_timeline_no_time)

    def test_get_harvest_time(self):
        # Startzeit vor Endzeit
        harvest_timeline_start_before_end = get_harvest_time(self.fake_plant_start_before_end)
        # Endzeit vor Startzeit
        harvest_timeline_end_before_start = get_harvest_time(self.fake_plant_end_before_start)
        # Kein Endzeitpunkt
        harvest_timeline_no_end = get_harvest_time(self.fake_plant_no_end)
        # Kein Startzeitpunk
        harvest_timeline_no_start = get_harvest_time(self.fake_plant_no_start)
        # Kein Zeit
        harvest_timeline_no_time = get_harvest_time(self.fake_plant_no_time)

        # Assertion
        self.assertEqual([False, False, False, False, False, False, True, True, True, False, False, False],
                         harvest_timeline_start_before_end)
        self.assertEqual([True, False, False, False, False, False, True, True, True, True, True, True],
                         harvest_timeline_end_before_start)
        self.assertEqual([False, False, False, True, False, False, False, False, False, False, False, False],
                         harvest_timeline_no_end)
        self.assertEqual([False, False, False, False, False, False, False, True, False, False, False, False],
                         harvest_timeline_no_start)
        self.assertEqual([False, False, False, False, False, False, False, False, False, False, False, False],
                         harvest_timeline_no_time)

    def test_get_column_names(self):
        test_colums = get_column_names(Plant)
        self.assertEqual(
            ['plant_ID', 'plant_name', 'plant_time_start', 'plant_time_end', 'harvest_time_start', 'harvest_time_end',
             'watering_frequency_day', 'ferilizer_type', 'ferilizer_frequency_week', 'neophyt', 'garden_type'],
            test_colums)

    def test_get_plant_id(self):
        plant_list = []
        plant_list.append(self.fake_plant_no_time)
        plant_list.append(self.fake_plant_no_end)
        plant_list.append(self.fake_plant_start_before_end)
        result = get_plant_id(plant_list)
        self.assertEqual(result, [5, 3, 1])

    def test_to_dict_id(self):
        attributes = get_column_names(Plant)
        garden_type = self.fake_garden.garden_type
        result = to_dict_id(self.fake_plant_start_before_end, attributes, garden_type)
        self.assertEqual(result, {'plant_ID': 1,
                                  'plant_name': 'Test Plant 1',
                                  'Pflanzzeitraum': [False, False, True, True, True, True, False, False, False, False,
                                                     False, False],
                                  'Erntezeitraum': [False, False, False, False, False, False, True, True, True, False,
                                                    False, False],
                                  'Gartentyp': 'Freies Beet'})

    def test_get_neighbour_influence(self):
        neighbours = (1,2,3)
        plants = [self.fake_plant_no_time,self.fake_plant_no_end,self.fake_plant_start_before_end,self.fake_plant_no_start,self.fake_plant_end_before_start]
        all_plants=[(plant.plant_ID, plant.plant_name) for plant in plants]
        influence_map = get_influence_map(self.fake_raw_influence)
        influences_result = [get_neighbour_influence(plant_id, plant_name, neighbours, influence_map)
                             for plant_id, plant_name in all_plants]

        self.assertEqual(influence_map,{(1, 2): 0, (1, 3): 0, (1, 4): 0, (1, 5): 0, (2, 1): 0, (2, 3): -1, (2, 4): 0, (2, 5): 0, (3, 1): 0, (3, 2): 0, (3, 4): 0, (3, 5): 0, (4, 1): 0, (4, 2): 1, (4, 3): 0, (4, 5): -1, (5, 1): 0, (5, 2): 0, (5, 3): 1, (5, 4): -1})
        self.assertEqual(len(influences_result), 5)
        self.assertEqual(influences_result[0].bad, 0)
        self.assertEqual(influences_result[0].good, 1)
        self.assertEqual(influences_result[0].neutral, 0)
        self.assertEqual(influences_result[1].bad, 0)
        self.assertEqual(influences_result[1].good, 0)
        self.assertEqual(influences_result[1].neutral, 1)
        self.assertEqual(influences_result[4].bad, 1)
        self.assertEqual(influences_result[4].good, 0)
        self.assertEqual(influences_result[4].neutral, 0)


    def test_get_initial_influence(self):
        neighbours = (1, 2, 3)
        plants = [self.fake_plant_no_time, self.fake_plant_no_end, self.fake_plant_start_before_end,
                  self.fake_plant_no_start, self.fake_plant_end_before_start]
        all_plants = [(plant.plant_ID, plant.plant_name) for plant in plants]
        influences = [create_initial_influence(plant_id=plant[0], plant_name=plant[1], good=1)
            for plant in all_plants]
        self.assertEqual(len(influences), 5)
        self.assertEqual(influences[0].bad, 0)
        self.assertEqual(influences[0].good, 1)
        self.assertEqual(influences[0].neutral, 0)
        self.assertEqual(influences[1].bad, 0)
        self.assertEqual(influences[1].good, 1)
        self.assertEqual(influences[1].neutral, 0)


    def test_len_influences_lst(self):
        connection = http.client.HTTPConnection(self.host,self.port)
        body = '{"neighbours_lst" : [1,2,3,4,5,6,7]}'
        connection.request("POST", "/influence", body=body)
        try:
            response = connection.getresponse()
            response_body = response.read()
            parsed_response = json.loads(response_body)
            self.assertEqual(len(parsed_response["influences_lst"]), 30)
        finally:
            connection.close()

    def test_get_Status_Ok(self):
        connection = http.client.HTTPConnection(self.host, self.port)
        connection.request("GET", "/test")
        try:
            response = connection.getresponse()
        finally:
            self.assertEqual(response.status, 200)
            connection.close()

    def test_get_plant(self):
        connection = http.client.HTTPConnection(self.host, self.port)
        connection.request("GET", "/plant/1")
        try:
            response = connection.getresponse()
        finally:
            self.assertEqual(response.status, 200)
            connection.close()
    def test_get_idcard(self):
        connection = http.client.HTTPConnection(self.host, self.port)
        connection.request("GET", "/idcard/1")
        try:
            response = connection.getresponse()
        finally:
            self.assertEqual(response.status, 200)
            connection.close()

    def test_count_plants_length(self):
        connection = http.client.HTTPConnection(self.host, self.port)
        connection.request("GET", "/plants")
        try:
            response = connection.getresponse()
        finally:
            self.assertEqual(response.status, 200)
            print(len(response.read()))
            connection.close()

    def test_influence_list(self):
        connection = http.client.HTTPConnection(self.host, self.port)
        body = '{"neighbours_lst" : [1,2,3,4,5,6,7]}'
        connection.request("POST", "/influence", body=body)
        try:
            response = connection.getresponse()
        finally:
            self.assertEqual(response.status, 200)
            connection.close()
    def test_count_plants_length(self):
        connection = http.client.HTTPConnection(self.host, self.port)
        connection.request("GET", "/initialize")
        try:
            response = connection.getresponse()
        finally:
            self.assertEqual(response.status, 200)
            print(len(response.read()))
            connection.close()

if __name__ == '__main__':
    import multiprocessing
    multiprocessing.freeze_support()
    proc = Process(target=run_server)
    proc.start()
    try:
        unittest.main(exit=False)
    finally:
        connection = http.client.HTTPConnection("localhost","8000")
        connection.request("GET", "/metrics")
        response = connection.getresponse()
        print(response.read().decode())
        proc.terminate()
        proc.join()