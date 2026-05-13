from fastapi import FastAPI, Depends, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select
from uuid import uuid4
import boto3
import os

from database import engine, get_session
from models import User, Category, Video, Comment

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BUCKET_NAME = os.getenv("S3_BUCKET")
AWS_REGION = os.getenv("AWS_REGION")

s3 = boto3.client("s3", region_name=AWS_REGION)

@app.on_event("startup")
def on_startup():
    from sqlmodel import SQLModel
    SQLModel.metadata.create_all(engine)

@app.get("/")
def home():
    return {
        "message": "Streaming API funcionando"
    }

# =========================
# USERS
# =========================

@app.post("/register")
def register(user: User, session: Session = Depends(get_session)):

    session.add(user)
    session.commit()
    session.refresh(user)

    return user

@app.post("/login")
def login(data: dict, session: Session = Depends(get_session)):

    statement = select(User).where(User.email == data["email"])

    user = session.exec(statement).first()

    if not user:
        return {"error": "Usuario no encontrado"}
    }