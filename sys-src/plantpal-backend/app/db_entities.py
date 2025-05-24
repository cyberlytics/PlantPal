from sqlalchemy import Boolean, Column, Integer, String
from .database import Base
class Plant(Base):
    __tablename__ = 'plant'
    id = Column(Integer, primary_key = True, index = True)
    plant_name = Column(String(100), unique = True, nullable=False)
    plant_time_start = (Column(Integer))
    plant_time_end = (Column(Integer))
    harvest_time_start = (Column(Integer))
    harvest_time_end = (Column(Integer))
    watering_frequency_day = (Column(Integer))
    ferilizer_type = Column(String(100))
    ferilizer_frequency_week = (Column(Integer))
    neophyt = (Column(Boolean))