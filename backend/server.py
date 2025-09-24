from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone
from bson import ObjectId


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Helper function to convert ObjectId to string
def serialize_doc(doc):
    if doc is None:
        return None
    if "_id" in doc:
        doc["_id"] = str(doc["_id"])
    return doc

# Baby Tracking Models
class FeedingRecord(BaseModel):
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()))
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    type: Literal["breast_left", "breast_right", "bottle"]
    duration: int  # in minutes
    amount: Optional[int] = None  # in ml for bottles
    notes: Optional[str] = None
    baby_id: str = "default"

class FeedingCreate(BaseModel):
    type: Literal["breast_left", "breast_right", "bottle"]
    duration: int
    amount: Optional[int] = None
    notes: Optional[str] = None
    timestamp: Optional[datetime] = None

class DiaperRecord(BaseModel):
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()))
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    type: Literal["wet", "dirty", "both"]
    notes: Optional[str] = None
    baby_id: str = "default"

class DiaperCreate(BaseModel):
    type: Literal["wet", "dirty", "both"]
    notes: Optional[str] = None
    timestamp: Optional[datetime] = None

class SleepRecord(BaseModel):
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()))
    start_time: datetime
    end_time: Optional[datetime] = None
    duration: Optional[int] = None  # in minutes
    quality: Optional[Literal["poor", "fair", "good", "excellent"]] = None
    notes: Optional[str] = None
    baby_id: str = "default"

class SleepCreate(BaseModel):
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    quality: Optional[Literal["poor", "fair", "good", "excellent"]] = None
    notes: Optional[str] = None

class HealthRecord(BaseModel):
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()))
    type: Literal["vaccine", "medication", "vitamin", "appointment"]
    title: str
    scheduled_date: datetime
    completed_date: Optional[datetime] = None
    dosage: Optional[str] = None
    notes: Optional[str] = None
    is_completed: bool = False
    baby_id: str = "default"

class HealthCreate(BaseModel):
    type: Literal["vaccine", "medication", "vitamin", "appointment"]
    title: str
    scheduled_date: datetime
    dosage: Optional[str] = None
    notes: Optional[str] = None

# Legacy models for backward compatibility
class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    _ = await db.status_checks.insert_one(status_obj.dict())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
