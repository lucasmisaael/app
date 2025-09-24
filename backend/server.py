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

# Legacy routes for backward compatibility
@api_router.get("/")
async def root():
    return {"message": "BabyTrack API v1.0"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    _ = await db.status_checks.insert_one(status_obj.dict())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**serialize_doc(status_check)) for status_check in status_checks]

# FEEDING ROUTES
@api_router.post("/feeding", response_model=FeedingRecord)
async def create_feeding(feeding: FeedingCreate):
    feeding_dict = feeding.dict()
    if feeding_dict.get("timestamp") is None:
        feeding_dict["timestamp"] = datetime.now(timezone.utc)
    
    feeding_record = FeedingRecord(**feeding_dict)
    result = await db.feedings.insert_one(feeding_record.dict())
    feeding_record.id = str(result.inserted_id)
    return feeding_record

@api_router.get("/feeding", response_model=List[FeedingRecord])
async def get_feedings(baby_id: str = "default", limit: int = 50):
    feedings = await db.feedings.find({"baby_id": baby_id}).sort("timestamp", -1).to_list(limit)
    return [FeedingRecord(**serialize_doc(feeding)) for feeding in feedings]

@api_router.get("/feeding/{feeding_id}", response_model=FeedingRecord)
async def get_feeding(feeding_id: str):
    feeding = await db.feedings.find_one({"_id": ObjectId(feeding_id)})
    if not feeding:
        raise HTTPException(status_code=404, detail="Feeding record not found")
    return FeedingRecord(**serialize_doc(feeding))

@api_router.put("/feeding/{feeding_id}", response_model=FeedingRecord)
async def update_feeding(feeding_id: str, feeding_update: FeedingCreate):
    update_dict = {k: v for k, v in feeding_update.dict().items() if v is not None}
    
    result = await db.feedings.update_one(
        {"_id": ObjectId(feeding_id)}, 
        {"$set": update_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Feeding record not found")
    
    updated_feeding = await db.feedings.find_one({"_id": ObjectId(feeding_id)})
    return FeedingRecord(**serialize_doc(updated_feeding))

@api_router.delete("/feeding/{feeding_id}")
async def delete_feeding(feeding_id: str):
    result = await db.feedings.delete_one({"_id": ObjectId(feeding_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Feeding record not found")
    return {"message": "Feeding record deleted successfully"}

# DIAPER ROUTES
@api_router.post("/diaper", response_model=DiaperRecord)
async def create_diaper(diaper: DiaperCreate):
    diaper_dict = diaper.dict()
    if diaper_dict.get("timestamp") is None:
        diaper_dict["timestamp"] = datetime.now(timezone.utc)
    
    diaper_record = DiaperRecord(**diaper_dict)
    result = await db.diapers.insert_one(diaper_record.dict())
    diaper_record.id = str(result.inserted_id)
    return diaper_record

@api_router.get("/diaper", response_model=List[DiaperRecord])
async def get_diapers(baby_id: str = "default", limit: int = 50):
    diapers = await db.diapers.find({"baby_id": baby_id}).sort("timestamp", -1).to_list(limit)
    return [DiaperRecord(**serialize_doc(diaper)) for diaper in diapers]

@api_router.get("/diaper/{diaper_id}", response_model=DiaperRecord)
async def get_diaper(diaper_id: str):
    diaper = await db.diapers.find_one({"_id": ObjectId(diaper_id)})
    if not diaper:
        raise HTTPException(status_code=404, detail="Diaper record not found")
    return DiaperRecord(**serialize_doc(diaper))

@api_router.put("/diaper/{diaper_id}", response_model=DiaperRecord)
async def update_diaper(diaper_id: str, diaper_update: DiaperCreate):
    update_dict = {k: v for k, v in diaper_update.dict().items() if v is not None}
    
    result = await db.diapers.update_one(
        {"_id": ObjectId(diaper_id)}, 
        {"$set": update_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Diaper record not found")
    
    updated_diaper = await db.diapers.find_one({"_id": ObjectId(diaper_id)})
    return DiaperRecord(**serialize_doc(updated_diaper))

@api_router.delete("/diaper/{diaper_id}")
async def delete_diaper(diaper_id: str):
    result = await db.diapers.delete_one({"_id": ObjectId(diaper_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Diaper record not found")
    return {"message": "Diaper record deleted successfully"}

# SLEEP ROUTES
@api_router.post("/sleep", response_model=SleepRecord)
async def create_sleep(sleep: SleepCreate):
    sleep_dict = sleep.dict()
    if sleep_dict.get("start_time") is None:
        sleep_dict["start_time"] = datetime.now(timezone.utc)
    
    # Calculate duration if both start and end times are provided
    if sleep_dict.get("end_time") and sleep_dict.get("start_time"):
        duration = (sleep_dict["end_time"] - sleep_dict["start_time"]).total_seconds() / 60
        sleep_dict["duration"] = int(duration)
    
    sleep_record = SleepRecord(**sleep_dict)
    result = await db.sleep.insert_one(sleep_record.dict())
    sleep_record.id = str(result.inserted_id)
    return sleep_record

@api_router.get("/sleep", response_model=List[SleepRecord])
async def get_sleep_records(baby_id: str = "default", limit: int = 50):
    sleep_records = await db.sleep.find({"baby_id": baby_id}).sort("start_time", -1).to_list(limit)
    return [SleepRecord(**serialize_doc(sleep)) for sleep in sleep_records]

@api_router.get("/sleep/{sleep_id}", response_model=SleepRecord)
async def get_sleep_record(sleep_id: str):
    sleep = await db.sleep.find_one({"_id": ObjectId(sleep_id)})
    if not sleep:
        raise HTTPException(status_code=404, detail="Sleep record not found")
    return SleepRecord(**serialize_doc(sleep))

@api_router.put("/sleep/{sleep_id}", response_model=SleepRecord)
async def update_sleep_record(sleep_id: str, sleep_update: SleepCreate):
    update_dict = {k: v for k, v in sleep_update.dict().items() if v is not None}
    
    # Recalculate duration if end_time is being updated
    existing_sleep = await db.sleep.find_one({"_id": ObjectId(sleep_id)})
    if existing_sleep and update_dict.get("end_time"):
        start_time = existing_sleep.get("start_time") or update_dict.get("start_time")
        if start_time:
            duration = (update_dict["end_time"] - start_time).total_seconds() / 60
            update_dict["duration"] = int(duration)
    
    result = await db.sleep.update_one(
        {"_id": ObjectId(sleep_id)}, 
        {"$set": update_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Sleep record not found")
    
    updated_sleep = await db.sleep.find_one({"_id": ObjectId(sleep_id)})
    return SleepRecord(**serialize_doc(updated_sleep))

@api_router.delete("/sleep/{sleep_id}")
async def delete_sleep_record(sleep_id: str):
    result = await db.sleep.delete_one({"_id": ObjectId(sleep_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Sleep record not found")
    return {"message": "Sleep record deleted successfully"}

# HEALTH ROUTES (Vaccines, Medications, Appointments)
@api_router.post("/health", response_model=HealthRecord)
async def create_health_record(health: HealthCreate):
    health_dict = health.dict()
    health_record = HealthRecord(**health_dict)
    result = await db.health.insert_one(health_record.dict())
    health_record.id = str(result.inserted_id)
    return health_record

@api_router.get("/health", response_model=List[HealthRecord])
async def get_health_records(baby_id: str = "default", limit: int = 50, completed: Optional[bool] = None):
    query = {"baby_id": baby_id}
    if completed is not None:
        query["is_completed"] = completed
    
    health_records = await db.health.find(query).sort("scheduled_date", 1).to_list(limit)
    return [HealthRecord(**serialize_doc(health)) for health in health_records]

@api_router.get("/health/{health_id}", response_model=HealthRecord)
async def get_health_record(health_id: str):
    health = await db.health.find_one({"_id": ObjectId(health_id)})
    if not health:
        raise HTTPException(status_code=404, detail="Health record not found")
    return HealthRecord(**serialize_doc(health))

@api_router.put("/health/{health_id}", response_model=HealthRecord)
async def update_health_record(health_id: str, health_update: HealthCreate):
    update_dict = {k: v for k, v in health_update.dict().items() if v is not None}
    
    result = await db.health.update_one(
        {"_id": ObjectId(health_id)}, 
        {"$set": update_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Health record not found")
    
    updated_health = await db.health.find_one({"_id": ObjectId(health_id)})
    return HealthRecord(**serialize_doc(updated_health))

@api_router.put("/health/{health_id}/complete")
async def mark_health_completed(health_id: str):
    result = await db.health.update_one(
        {"_id": ObjectId(health_id)}, 
        {
            "$set": {
                "is_completed": True,
                "completed_date": datetime.now(timezone.utc)
            }
        }
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Health record not found")
    
    updated_health = await db.health.find_one({"_id": ObjectId(health_id)})
    return HealthRecord(**serialize_doc(updated_health))

@api_router.delete("/health/{health_id}")
async def delete_health_record(health_id: str):
    result = await db.health.delete_one({"_id": ObjectId(health_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Health record not found")
    return {"message": "Health record deleted successfully"}

# ANALYTICS & SUMMARY ROUTES
@api_router.get("/analytics/daily")
async def get_daily_analytics(baby_id: str = "default", date: Optional[str] = None):
    from datetime import date as date_class, timedelta
    
    if date:
        target_date = datetime.fromisoformat(date).date()
    else:
        target_date = datetime.now().date()
    
    start_datetime = datetime.combine(target_date, datetime.min.time()).replace(tzinfo=timezone.utc)
    end_datetime = start_datetime + timedelta(days=1)
    
    # Count feedings
    feeding_count = await db.feedings.count_documents({
        "baby_id": baby_id,
        "timestamp": {"$gte": start_datetime, "$lt": end_datetime}
    })
    
    # Count diapers
    diaper_count = await db.diapers.count_documents({
        "baby_id": baby_id,
        "timestamp": {"$gte": start_datetime, "$lt": end_datetime}
    })
    
    # Calculate total sleep
    sleep_records = await db.sleep.find({
        "baby_id": baby_id,
        "start_time": {"$gte": start_datetime, "$lt": end_datetime},
        "duration": {"$exists": True, "$ne": None}
    }).to_list(100)
    
    total_sleep_minutes = sum(record.get("duration", 0) for record in sleep_records)
    
    # Get last feeding
    last_feeding = await db.feedings.find_one(
        {"baby_id": baby_id},
        sort=[("timestamp", -1)]
    )
    
    return {
        "date": target_date.isoformat(),
        "feedings": feeding_count,
        "diapers": diaper_count,
        "total_sleep_minutes": total_sleep_minutes,
        "sleep_sessions": len(sleep_records),
        "last_feeding": serialize_doc(last_feeding) if last_feeding else None,
    }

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
