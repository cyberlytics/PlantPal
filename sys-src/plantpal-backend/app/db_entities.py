from sqlalchemy import Boolean, Column, Integer, String
from .database import Base

class Plant(Base):
    __tablename__ = 'plant'
    plant_ID = Column(Integer, primary_key = True, index = True)
    plant_name = Column(String(100), unique = True, nullable=False)
    plant_time_start = (Column(Integer))
    plant_time_end = (Column(Integer))
    harvest_time_start = (Column(Integer))
    harvest_time_end = (Column(Integer))
    watering_frequency_day = (Column(Integer))
    ferilizer_type = Column(String(100))
    ferilizer_frequency_week = (Column(Integer))
    neophyt = (Column(Boolean))
    garden_type = Column(Integer, ForeignKey('garden.id'))
    garden = relationship('garden')

class garden(Base):
    __tablename__ = 'garden'
    garden_ID = Column(Integer, primary_key = True, index = True)
    garden_type = plant_name = Column(String(100), unique = True, nullable=False)

#falls wir tabelle so benutzen wollen
class mixed_culture (Base):
    __tablename__ = 'mixed_culture'
    __table_args__ = (
        CheckConstraint('influence IN (-1, 0, 1)'),
    )
    mixed_culture_ID = Column(Integer, primary_key = True, index = True)
    influence = Column(SmallInteger, nullable=False)
    influencer_plant_ID = Column(Integer, ForeignKey('plant.plant_ID'))
    influenced_plant_ID = Column(Integer, ForeignKey('plant.plant_ID'))
    plant = relationship('plant')