import redis.asyncio as redis
from typing import AsyncGenerator
import logging

from .config import REDIS_URL
from .database import get_db_connection

logger = logging.getLogger(__name__)

# Global redis pool
redis_pool = None

async def init_redis() -> redis.Redis:
    """Initializes the global redis pool."""
    global redis_pool
    if redis_pool is None:
        logger.info(f"Connecting to Redis at {REDIS_URL}...")
        redis_pool = redis.ConnectionPool.from_url(
            REDIS_URL, 
            decode_responses=True,
            max_connections=10
        )
    return redis.Redis.from_pool(redis_pool)

async def close_redis():
    """Closes redis connections."""
    global redis_pool
    if redis_pool is not None:
        await redis_pool.disconnect()
        logger.info("Redis disconnected.")

async def get_redis() -> AsyncGenerator[redis.Redis, None]:
    """Dependency injector for Redis connection."""
    client = redis.Redis.from_pool(redis_pool)
    try:
        yield client
    finally:
        await client.close()

async def get_db():
    """Dependency injector for SQLite databse connection."""
    async with await get_db_connection() as conn:
        yield conn
