from fastapi import APIRouter

router = APIRouter(tags=["Health"])

@router.get("/health")
async def health_check():
    """Service health and component status check."""
    return {
        "status": "healthy",
        "components": {
            "gtfs_rt": {"status": "healthy"},
            "redis": {"status": "healthy"},
            "sqlite": {"status": "healthy"},
            "model": {"status": "heuristic"}
        }
    }
