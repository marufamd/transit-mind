import httpx
import logging
import asyncio
import time
from typing import List, Dict, Any
from google.transit import gtfs_realtime_pb2
import aiosqlite

from ..config import GTFS_RT_TRIP_UPDATES, GTFS_RT_VEHICLE_POSITIONS
from ..database import get_db_connection

logger = logging.getLogger(__name__)

async def fetch_protobuf(url: str) -> gtfs_realtime_pb2.FeedMessage:
    """Fetches a GTFS-RT protobuf feed from the given url."""
    async with httpx.AsyncClient() as client:
        response = await client.get(url, timeout=10.0)
        response.raise_for_status()
        
        feed = gtfs_realtime_pb2.FeedMessage()
        feed.ParseFromString(response.content)
        return feed

def parse_trip_updates(feed: gtfs_realtime_pb2.FeedMessage) -> List[Dict[str, Any]]:
    """Parses a GTFS-RT FeedMessage containing TripUpdates."""
    updates = []
    for entity in feed.entity:
        if entity.HasField('trip_update'):
            tu = entity.trip_update
            trip_id = tu.trip.trip_id
            route_id = tu.trip.route_id
            
            for stu in tu.stop_time_update:
                stop_id = stu.stop_id
                delay = None
                time_arr = None
                
                if stu.HasField('arrival'):
                    if stu.arrival.HasField('delay'):
                        delay = stu.arrival.delay
                    if stu.arrival.HasField('time'):
                        time_arr = stu.arrival.time
                        
                updates.append({
                    "trip_id": trip_id,
                    "route_id": route_id,
                    "stop_id": stop_id,
                    "delay": delay,
                    "time": time_arr,
                    "schedule_relationship": stu.schedule_relationship
                })
    return updates

def parse_vehicle_positions(feed: gtfs_realtime_pb2.FeedMessage) -> List[Dict[str, Any]]:
    """Parses a GTFS-RT FeedMessage containing VehiclePositions."""
    vehicles = []
    for entity in feed.entity:
        if entity.HasField('vehicle'):
            v = entity.vehicle
            vehicles.append({
                "vehicle_id": v.vehicle.id,
                "trip_id": v.trip.trip_id,
                "route_id": v.trip.route_id,
                "latitude": v.position.latitude,
                "longitude": v.position.longitude,
                "bearing": getattr(v.position, "bearing", None),
                "speed": getattr(v.position, "speed", None),
                "current_status": v.current_status,
                "timestamp": getattr(v, "timestamp", None),
                "occupancy_status": getattr(v, "occupancy_status", None),
                "current_stop_id": getattr(v, "stop_id", None)
            })
    return vehicles

async def process_gtfs_rt_data():
    """Main function to fetch, parse and process gtfs rt streams."""
    try:
        start_time = time.time()
        logger.info("Fetching GTFS-RT streams...")
        
        trip_feed, vehicle_feed = await asyncio.gather(
            fetch_protobuf(GTFS_RT_TRIP_UPDATES),
            fetch_protobuf(GTFS_RT_VEHICLE_POSITIONS)
        )
        
        trip_updates = parse_trip_updates(trip_feed)
        vehicle_positions = parse_vehicle_positions(vehicle_feed)
        
        # Here we will later combine vehicle positions and trip updates
        # to calculate exact delays and push to Redis.
        
        duration = time.time() - start_time
        logger.info(f"Processed {len(trip_updates)} stop time updates and {len(vehicle_positions)} vehicles in {duration:.2f}s.")
        
        # Return state for Redis publishing (next phase)
        return vehicle_positions, trip_updates
        
    except Exception as e:
        logger.error(f"Error processing GTFS-RT data: {e}")
        return [], []
