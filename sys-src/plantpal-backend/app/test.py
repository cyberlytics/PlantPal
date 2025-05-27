
import http.client
import main

connection = http.client.HTTPConnection("localhost", "8000")
connection.request("GET", "/plants")
response = connection.getresponse()
print(response.read().decode())

connection.request("GET", "/plant/1")
response = connection.getresponse()
print(response.read().decode())