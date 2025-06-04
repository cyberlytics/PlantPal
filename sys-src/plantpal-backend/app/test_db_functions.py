import unittest

from db_entities import *
from db_functions import *


class DbFunctionTest(unittest.TestCase):
    # set up mockdb -> https://docs.python.org/3/library/unittest.mock.html (später für test von neighbours function)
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


if __name__ == '__main__':
    unittest.main()
