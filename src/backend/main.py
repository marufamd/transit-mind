import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.responses import ORJSONResponse
import uvicorn
import os

from services.gtfs_static import ensure_static_gtfs_loaded
from services.scheduler import start_scheduler, stop_scheduler
from dependencies import init_redis, close_redis

from routers import routes, health

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("transitmind")

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing TransitMind API...")
    
    # 0. Initialize Redis globally
    await init_redis()
    
    # 1. Ensure static GTFS data is loaded
    await ensure_static_gtfs_loaded()
    
    # 2. Start the GTFS-RT poller scheduler
    start_scheduler(app)
    
    yield
    
    # Shutdown actions
    stop_scheduler()
    await close_redis()
    logger.info("TransitMind API shutting down.")

app = FastAPI(
    title="TransitMind API", 
    version="1.0.0", 
    lifespan=lifespan,
    default_response_class=ORJSONResponse
)

# Register sub-routers
app.include_router(routes.router)
app.include_router(health.router)

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
