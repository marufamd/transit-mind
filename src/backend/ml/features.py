import pandas as pd
import numpy as np
import logging

logger = logging.getLogger(__name__)

def encode_cyclical(df: pd.DataFrame, col: str, max_val: float) -> pd.DataFrame:
    df[f'{col}_sin'] = np.sin(2 * np.pi * df[col] / max_val)
    df[f'{col}_cos'] = np.cos(2 * np.pi * df[col] / max_val)
    return df

def build_training_features(df: pd.DataFrame) -> pd.DataFrame:
    """Pipelines the raw dataset from CKAN into training features for ML."""
    logger.info("Building features from raw dataframe...")
    # 1. Parsing dates and times
    df['Date'] = pd.to_datetime(df['Date'], errors='coerce')
    df['Time'] = pd.to_datetime(df['Time'], format='%H:%M', errors='coerce').dt.time
    
    # Drop where date or time couldn't be parsed
    df.dropna(subset=['Date', 'Time'], inplace=True)
    
    # Extract temporal
    df['hour'] = df['Time'].apply(lambda x: x.hour)
    df['month'] = df['Date'].dt.month
    
    # Cyclical encoding
    df = encode_cyclical(df, 'hour', 24)
    df = encode_cyclical(df, 'month', 12)
    
    # Categoricals
    df['day_of_week'] = df['Date'].dt.dayofweek
    df['is_weekend'] = df['day_of_week'].apply(lambda x: 1 if x >= 5 else 0)
    df['is_rush_hour'] = df['hour'].apply(lambda h: 1 if h in [7, 8, 9, 16, 17, 18] else 0)
    
    # Mode encoding map
    mode_map = {"bus": 0, "streetcar": 1, "subway": 2, "lrt": 3}
    df['transit_mode_enc'] = df['transit_mode'].map(mode_map).fillna(-1)
    
    # Target cleanup
    df['min_delay'] = pd.to_numeric(df['Min Delay'], errors='coerce')
    df.dropna(subset=['min_delay'], inplace=True)
    
    # Select cols
    cols = [
        'hour_sin', 'hour_cos', 'month_sin', 'month_cos', 
        'day_of_week', 'is_weekend', 'is_rush_hour', 
        'transit_mode_enc', 'min_delay'
    ]
    return df[cols]

def build_inference_features(
    route_id: str,
    transit_mode: str,
    hour: int,
    month: int,
    day_of_week: int
) -> pd.DataFrame:
    """Builds the 1-row dataframe for live model inference."""
    # Similar engineering as above but tuned for 1 row dict
    h_sin = np.sin(2 * np.pi * hour / 24)
    h_cos = np.cos(2 * np.pi * hour / 24)
    m_sin = np.sin(2 * np.pi * month / 12)
    m_cos = np.cos(2 * np.pi * month / 12)
    
    is_weekend = 1 if day_of_week >= 5 else 0
    is_rush_hour = 1 if hour in [7, 8, 9, 16, 17, 18] else 0
    
    mode_map = {"bus": 0, "streetcar": 1, "subway": 2, "lrt": 3}
    mode_enc = mode_map.get(transit_mode, -1)
    
    data = {
        'hour_sin': [h_sin],
        'hour_cos': [h_cos],
        'month_sin': [m_sin],
        'month_cos': [m_cos],
        'day_of_week': [day_of_week],
        'is_weekend': [is_weekend],
        'is_rush_hour': [is_rush_hour],
        'transit_mode_enc': [mode_enc]
    }
    
    return pd.DataFrame(data)
