from motor.motor_asyncio import AsyncIOMotorClient
from core.config import settings
import logging

logger = logging.getLogger(__name__)

class DatabaseWorker:
    client: AsyncIOMotorClient = None

db_worker = DatabaseWorker()

def get_database():
    return db_worker.client[settings.DATABASE_NAME]

async def connect_to_mongo():
    logger.info("Connecting to MongoDB...")
    db_worker.client = AsyncIOMotorClient(settings.MONGODB_URL)
    logger.info("Connected to MongoDB.")

async def close_mongo_connection():
    logger.info("Closing MongoDB connection...")
    db_worker.client.close()
    logger.info("MongoDB connection closed.")
