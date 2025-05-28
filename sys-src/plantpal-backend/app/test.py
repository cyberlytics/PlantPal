
import http.client
import main
import unittest

class TestLocalFastAPI(unittest.TestCase):

    host = "localhost"
    port = "8000"
    def test_get_Status_Ok(self):
        connection = http.client.HTTPConnection(self.host, self.port)
        connection.request("GET", "/test")
        self.assertEqual(connection.getresponse().status, 200)
        connection.close()
    def test_get_plant(self):
        connection = http.client.HTTPConnection(self.host, self.port)
        connection.request("GET", "/plant/1")
        self.assertEqual(connection.getresponse().status, 200)
        connection.close()

if __name__ == '__main__':
    unittest.main()




#connection.request("GET", "/plant/1")
#response = connection.getresponse()
#print(response.read().decode())