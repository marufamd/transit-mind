import os
import zipfile
import logging
import httpx
import sqlite3
import pandas as pd
from pathlib import Path
from datetime import datetime, timezone
import shutil

from ..config import CKAN_BASE_URL, CKAN_STATIC_GTFS_PACKAGE_ID, GTFS_STATIC_CACHE_DIR, SQLITE_DB_PATH
from ..database import init_db

logger = logging.getLogger(__name__)

async def discover_gtfs_zip_url() -> str:
    """Finds the download URL for the latest static GTFS zip from CKAN."""
    url = f"{CKAN_BASE_URL}/api/3/action/package_show"
    params = {"id": CKAN_STATIC_GTFS_PACKAGE_ID}
    async with httpx.AsyncClient() as client:
        response = await client.get(url, params=params, timeout=15.0)
        response.raise_for_status()
        data = response.json()
        for resource in data.get("result", {}).get("resources", []):
            if resource.get("format", "").upper() == "ZIP":
                return resource["url"]
    raise ValueError("Could not find static GTFS ZIP resource in CKAN")

async def download_and_extract(url: str, extract_to: Path):
    """Downloads the GTFS zip and extracts it."""
    zip_path = extract_to / "gtfs.zip"
    os.makedirs(extract_to, exist_ok=True)
    
    logger.info(f"Downloading static GTFS from {url}...")
    async with httpx.AsyncClient() as client:
        async with client.stream("GET", url) as response:
            response.raise_for_status()
            with open(zip_path, "wb") as f:
                async for chunk in response.aiter_bytes(chunk_size=8192):
                    f.write(chunk)
    
    logger.info("Extracting GTFS zip...")
    with zipfile.ZipFile(zip_path, "r") as zip_ref:
        zip_ref.extractall(extract_to)
    
    os.remove(zip_path) # cleanup
    logger.info("Extraction complete.")

def load_into_sqlite():
    """Bulk loads GTFS CSVs into SQLite using pandas."""
    logger.info("Loading GTFS into SQLite...")
    
    # We use a synchronous sqlite3 connection for pandas to_sql
    # as it's a one-off startup operation
    conn = sqlite3.connect(str(SQLITE_DB_PATH))
    
    # We load them in chunks if necessary, but most can be loaded directly
    files_to_tables = {
        "routes.txt": "routes",
        "stops.txt": "stops",
        "trips.txt": "trips",
        "shapes.txt": "shapes"
    }
    
    for filename, table_name in files_to_tables.items():
        file_path = GTFS_STATIC_CACHE_DIR / filename
        if file_path.exists():
            logger.info(f"Loading {filename} into {table_name}...")
            df = pd.read_csv(file_path)
            # drop existing records to replace, since we're using append we should actually clear the table 
            # but pandas replace drops the table and re-creates it losing our schema. 
            # We will use 'append' after clearing the table.
            conn.execute(f"DELETE FROM {table_name}")
            df.to_sql(table_name, conn, if_exists="append", index=False)
            
    # Handle stop_times with chunking due to large size (~1.8M rows)
    stop_times_file = GTFS_STATIC_CACHE_DIR / "stop_times.txt"
    if stop_times_file.exists():
        logger.info(f"Loading stop_times.txt into stop_times... (this may take a few seconds)")
        conn.execute("DELETE FROM stop_times")
        for chunk in pd.read_csv(stop_times_file, chunksize=50000):
            chunk.to_sql("stop_times", conn, if_exists="append", index=False)
            
    conn.commit()
    conn.close()
    logger.info("Successfully loaded static GTFS into SQLite database.")

def is_cache_fresh(max_age_hours: int = 24) -> bool:
    """Checks if the static GTFS cache is fresh enough."""
    marker_file = GTFS_STATIC_CACHE_DIR / "agency.txt"
    if not marker_file.exists():
        return False
    
    mtime = marker_file.stat().st_mtime
    age_hours = (datetime.now().timestamp() - mtime) / 3600
    return age_hours < max_age_hours

async def ensure_static_gtfs_loaded(force: bool = False):
    """Entry point to guarantee static GTFS is downloaded and loaded."""
    # Ensure schema exists
    await init_db()
    
    if force or not is_cache_fresh():
        logger.info("Static GTFS cache is missing or stale. Refreshing...")
        url = await discover_gtfs_zip_url()
        await download_and_extract(url, GTFS_STATIC_CACHE_DIR)
        load_into_sqlite()
    else:
        logger.info("Static GTFS cache is fresh, skipping download.")
