import os
from pathlib import Path

# Base paths
BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"

# Ensure data dir exists
os.makedirs(DATA_DIR, exist_ok=True)

# CKAN Configuration
CKAN_BASE_URL = "https://ckan0.cf.opendata.inter.prod-toronto.ca"
CKAN_GTFS_PACKAGE_ID = "ttc-gtfs-realtime-gtfs-rt"
CKAN_STATIC_GTFS_PACKAGE_ID = "ttc-routes-and-schedules"

# GTFS-Realtime Feeds
GTFS_RT_BASE_URL = "https://gtfsrt.ttc.ca"
GTFS_RT_TRIP_UPDATES = f"{GTFS_RT_BASE_URL}/trips/update?format=binary"
GTFS_RT_VEHICLE_POSITIONS = f"{GTFS_RT_BASE_URL}/vehicles/position?format=binary"
GTFS_RT_ALERTS = f"{GTFS_RT_BASE_URL}/alerts/all?format=binary"

# Real-time caching & polling
GTFS_RT_POLL_INTERVAL = 30  # seconds
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")

# Static GTFS Configuration
GTFS_STATIC_CACHE_DIR = DATA_DIR / "gtfs_static"
SQLITE_DB_PATH = DATA_DIR / "transit_mind.db"
