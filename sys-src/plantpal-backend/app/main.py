from fastapi import FastAPI, HTTPException, Depends, status
from pydantic import BaseModel
from typing import Annotated
import db_entities
from database import engine, DBSession
from sqlalchemy.orm import Session

app = FastAPI()
db_entities.Base.metadata.create_all(bind=engine)

def get_db():
    db = DBSession()
    try:
        yield db
    except:
        # TODO: Logging
        print("Fehler beim Laden der DB")
    finally:
        db.close()

db_dependency = Annotated[Session, Depends(get_db)]