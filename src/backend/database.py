import aiosqlite
import logging
from .config import SQLITE_DB_PATH

logger = logging.getLogger(__name__)

async def get_db_connection():
    """Returns an active async SQLite connection."""
    conn = await aiosqlite.connect(str(SQLITE_DB_PATH))
    # Optimize reads/writes
    await conn.execute("PRAGMA journal_mode=WAL")
    await conn.execute("PRAGMA synchronous=NORMAL")
    conn.row_factory = aiosqlite.Row
    return conn

async def init_db():
    """Initializes the database schema for GTFS static data."""
    async with await get_db_connection() as conn:
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS routes (
                route_id TEXT PRIMARY KEY,
                route_short_name TEXT,
                route_long_name TEXT,
                route_type INTEGER,
                route_color TEXT,
                route_text_color TEXT
            )
        """)

        await conn.execute("""
            CREATE TABLE IF NOT EXISTS stops (
                stop_id TEXT PRIMARY KEY,
                stop_name TEXT,
                stop_lat REAL,
                stop_lon REAL,
                location_type INTEGER
            )
        """)

        await conn.execute("""
            CREATE TABLE IF NOT EXISTS trips (
                trip_id TEXT PRIMARY KEY,
                route_id TEXT REFERENCES routes(route_id),
                service_id TEXT,
                trip_headsign TEXT,
                direction_id INTEGER,
                block_id TEXT,
                shape_id TEXT
            )
        """)

        await conn.execute("""
            CREATE TABLE IF NOT EXISTS stop_times (
                trip_id TEXT REFERENCES trips(trip_id),
                arrival_time TEXT,
                departure_time TEXT,
                stop_id TEXT REFERENCES stops(stop_id),
                stop_sequence INTEGER,
                pickup_type INTEGER,
                drop_off_type INTEGER,
                shape_dist_traveled REAL,
                PRIMARY KEY (trip_id, stop_sequence)
            )
        """)
        
        await conn.execute("CREATE INDEX IF NOT EXISTS idx_stop_times_trip ON stop_times(trip_id)")
        await conn.execute("CREATE INDEX IF NOT EXISTS idx_stop_times_stop ON stop_times(stop_id)")

        await conn.execute("""
            CREATE TABLE IF NOT EXISTS shapes (
                shape_id TEXT,
                shape_pt_lat REAL,
                shape_pt_lon REAL,
                shape_pt_sequence INTEGER,
                shape_dist_traveled REAL,
                PRIMARY KEY (shape_id, shape_pt_sequence)
            )
        """)
        await conn.commit()
    logger.info("Database schema initialized.")
