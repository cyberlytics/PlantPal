from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.declarative import declarative_base


URL_BASE = 'mysql+pymysql://root:AKISszf1rAzf!@192.168.177.2:3306/plantpaldb'

engine = create_engine(URL_BASE)
DBSession = sessionmaker(autocommit = False, autoflush = False, bind= engine)
Base = declarative_base()