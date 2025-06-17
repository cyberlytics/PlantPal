
import http.client
import unittest
import os
from unittest import TestCase, mock

from multiprocessing import Process
import uvicorn
import asyncio
import pytest
import time

def run_server():
    os.environ["DB_DATABASE"] = 'plantpaldb'
    os.environ["DB_HOST"] = '10.124.124.2'
    os.environ["DB_PORT"] = '3306'
    os.environ["PYTHONPATH"] = '/code/app'
    os.environ["CORS_HOSTS"] = '["*"]'
    os.environ["DB_USER"] = 'root'
    os.environ["DB_PASS"] = 'AKISszf1rAzf!'
    uvicorn.run("sys-src.plantpal-backend.app.main:app", reload=True, port=8000)


proc = Process(target=run_server, args=(), daemon=False)
proc.start()
time.sleep(4)

class TestLocalFastAPI(unittest.TestCase):


    host = "localhost"
    port = "8000"
    connection = http.client.HTTPConnection(host, port, timeout=1000)
    #proc = Process(target=run_server, args=(), daemon=True)


    #@mock.patch.dict(os.environ, {"DB_DATABASE": "plantpaldb", "DB_HOST": "10.124.124.2", "DB_PORT": "3306",
    #                             "PYTHONPATH": "/code/app",
    #                              "CORS_HOSTS": '["http://davidssynology.duckdns.org","http://localhost:8080","http://plant-pal.duckdns.org"]',
     #                             "DB_USER": "root", "DB_PASS": "AKISszf1rAzf!"})
    #def setUp(self):
        #uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
        #self.proc.start()
        #self.proc = Process(target=uvicorn.run,
        #                    kwargs={
        #                        "main": "app"},
        #                    daemon=True)
        #self.proc.start()
        #time.sleep(2)
        #await asyncio.sleep(0.1)  # time for the server to start

    #def tearDown(self):
        #self.proc.kill()

    @mock.patch.dict(os.environ, {"DB_DATABASE": "plantpaldb", "DB_HOST": "10.124.124.2", "DB_PORT": "3306",
                                  "PYTHONPATH": "/code/app",
                                  "CORS_HOSTS": '["*"]',
                                  "DB_USER": "root", "DB_PASS": "AKISszf1rAzf!"})
    def test_get_Status_Ok(self):
        self.connection.request("GET", "/test")
        self.assertEqual(self.connection.getresponse().status, 200)
        self.connection.close()
    @mock.patch.dict(os.environ, {"DB_DATABASE": "plantpaldb", "DB_HOST": "10.124.124.2", "DB_PORT": "3306",
                                  "PYTHONPATH": "/code/app",
                                  "CORS_HOSTS": '["*"]',
                                  "DB_USER": "root", "DB_PASS": "AKISszf1rAzf!"})

    def test_get_plants(self):
        self.connection.request("GET", "/plants")
        self.assertEqual(self.connection.getresponse().status, 200)
        self.connection.close()


    @mock.patch.dict(os.environ, {"DB_DATABASE": "plantpaldb", "DB_HOST": "10.124.124.2", "DB_PORT": "3306",
                                  "PYTHONPATH": "/code/app",
                                  "CORS_HOSTS": '["*"]',
                                  "DB_USER": "root", "DB_PASS": "AKISszf1rAzf!"})
    def test_count_plants_length(self):
        self.connection.request("GET", "/plants")
        response = self.connection.getresponse()
        self.assertEqual(response.status, 200)
        print(len(response.read()))
        self.connection.close()



if __name__ == '__main__':

    unittest.main()
#proc.kill()