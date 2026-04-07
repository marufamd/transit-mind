import httpx
import pandas as pd
import io
import logging
from ..config import CKAN_BASE_URL

logger = logging.getLogger(__name__)

DELAY_DATASETS = {
    "bus": "c3451ac9-c04a-4645-bd80-0e2a3b7d7199",
    "subway": "6088e14f-e46e-4f5c-9daa-dea1359ad396",
    "streetcar": "7d545629-745c-4fbf-a348-76692bb2772d",
    # Note: LRT delays datastore_active=True usually exists, handled if found
}

async def fetch_resource_dump(resource_id: str) -> pd.DataFrame:
    """Fetches full resource dump from CKAN datastore as CSV."""
    url = f"{CKAN_BASE_URL}/datastore/dump/{resource_id}"
    logger.info(f"Fetching CSV dump from {url}...")
    async with httpx.AsyncClient() as client:
        response = await client.get(url, timeout=60.0)
        response.raise_for_status()
        df = pd.read_csv(io.StringIO(response.text))
        return df

async def fetch_all_delay_data() -> pd.DataFrame:
    """Fetch all delay records from CKAN datastore."""
    frames = []
    for mode, resource_id in DELAY_DATASETS.items():
        try:
            df = await fetch_resource_dump(resource_id)
            if not df.empty:
                df["transit_mode"] = mode
                frames.append(df)
        except Exception as e:
            logger.error(f"Failed to fetch delay data for {mode}: {e}")
            
    if not frames:
        return pd.DataFrame()
        
    return pd.concat(frames, ignore_index=True)
