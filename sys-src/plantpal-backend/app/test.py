
import http.client
import unittest
import os

from multiprocessing import Process
import uvicorn

import traceback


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