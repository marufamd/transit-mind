from fastapi import APIRouter, Depends, Request
from typing import List, Dict, Any
from ..dependencies import get_db, get_redis
import aiosqlite
import redis.asyncio as redis
from ..middleware.cache import cached

router = APIRouter(prefix="/routes", tags=["Routes"])

@router.get("")
@cached(ttl=3600, key_prefix="transit")
async def get_routes(request: Request, db: aiosqlite.Connection = Depends(get_db)):
    """Returns list of active routes."""
    cursor = await db.execute("SELECT route_id, route_short_name, route_long_name, route_type FROM routes ORDER BY route_id ASC LIMIT 500")
    rows = await cursor.fetchall()
    routes = [
        {
            "id": row["route_id"],
            "short_name": row["route_short_name"],
            "long_name": row["route_long_name"],
            "type": row["route_type"],
            "active_vehicles": 0,  # Mocked for now
            "avg_delay_seconds": 0, # Mocked for now
        }
        for row in rows
    ]
    return {"routes": routes, "last_updated": "now"}

@router.get("/{id}/live")
@cached(ttl=30, key_prefix="transit")
async def get_live_status(request: Request, id: str, r: redis.Redis = Depends(get_redis)):
    """Returns current vehicle positions and real-time status."""
    # Data is pushed to redis by the background worker GTFS-RT poller.
    import orjson
    data = await r.get(f"transit:vehicles:{id}")
    if data:
        vehicles = orjson.loads(data)
    else:
        vehicles = []
        
    return {
        "route_id": id,
        "vehicles": vehicles,
        "data_age_seconds": 0,
        "is_stale": False
    }

from ..ml.predict import compute_heuristic_prediction

@router.get("/{id}/predict")
@cached(ttl=60, key_prefix="transit")
async def get_prediction(request: Request, id: str):
    """Returns the ML prediction and confidence interval for the route."""
    # We pretend current delay is random for mock purposes
    # In reality it would be fetched from Redis (transit:delays:{id})
    current_delay = 120.0
    is_rush = False 

    result = compute_heuristic_prediction(current_delay, is_rush)

    return {
        "route_id": id, 
        "prediction": {
            "status": "delayed" if result.predicted_delay_minutes > 2 else "on-time",
            "predicted_delay_minutes": result.predicted_delay_minutes,
            "confidence": result.confidence,
            "confidence_interval": result.confidence_interval
        },
        "model_version": "heuristic",
    }
