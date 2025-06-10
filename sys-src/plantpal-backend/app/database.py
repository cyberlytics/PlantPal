from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.declarative import declarative_base
import os

dbUsername = os.environ['DB_USER']
dbPassword = os.environ['DB_PASS']
database = os.environ['DB_DATABASE']
dbHost = os.environ['DB_HOST']
dbPort = os.environ['DB_PORT']

URL_BASE = "mysql+pymysql://{}:{}@{}:{}/{}".format(dbUsername, dbPassword, dbHost, dbPort, database)

engine = create_engine(URL_BASE)
DBSession = sessionmaker(autocommit = False, autoflush = False, bind= engine)
Base = declarative_base()