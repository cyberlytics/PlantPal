
import http.client
import main
import unittest

class TestLocalFastAPI(unittest.TestCase):

    host = "localhost"
    port = "8000"
    connection = http.client.HTTPConnection(host, port)
    def test_get_Status_Ok(self):
        self.connection.request("GET", "/test")
        self.assertEqual(self.connection.getresponse().status, 200)
        self.connection.close()
    def test_get_plants(self):
        self.connection.request("GET", "/plants")
        self.assertEqual(self.connection.getresponse().status, 200)
        self.connection.close()
    def test_count_plants_length(self):
        self.connection.request("GET", "/plants")
        response = self.connection.getresponse()
        self.assertEqual(response.status, 200)
        print(len(response.read()))
        self.connection.close()

if __name__ == '__main__':
    unittest.main()
