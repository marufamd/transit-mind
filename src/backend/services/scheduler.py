import logging
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger
from fastapi import FastAPI
from .gtfs_realtime import process_gtfs_rt_data

logger = logging.getLogger(__name__)

scheduler = AsyncIOScheduler()

async def polling_task():
    """Wrapper task for APScheduler to run the gtfs-rt poller."""
    logger.info("=== Running scheduled GTFS-RT poll ===")
    await process_gtfs_rt_data()

def start_scheduler(app: FastAPI):
    """Starts the background scheduler for polling GTFS-RT."""
    # Run every 30 seconds
    scheduler.add_job(
        polling_task, 
        trigger=IntervalTrigger(seconds=30),
        id="gtfs_rt_poller",
        name="GTFS-RT periodic poller",
        replace_existing=True
    )
    scheduler.start()
    logger.info("GTFS-RT scheduler started.")

def stop_scheduler():
    """Stops the scheduler gracefully."""
    scheduler.shutdown()
    logger.info("GTFS-RT scheduler stopped.")
