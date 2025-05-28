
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

if __name__ == '__main__':
    unittest.main()
