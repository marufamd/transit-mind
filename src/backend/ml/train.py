import logging
import pandas as pd
import joblib
import os
from pathlib import Path

# from lightgbm import LGBMRegressor
# from sklearn.model_selection import train_test_split
# from sklearn.metrics import mean_absolute_error, mean_squared_error

from .data_ingestion import fetch_all_delay_data
from .features import build_training_features

logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "ml" / "models" / "delay_predictor_v1.joblib"

async def train_model():
    """Fetches data, engineers features, trains the ML model and saves it."""
    logger.info("Starting model training pipeline...")
    
    raw_df = await fetch_all_delay_data()
    if raw_df.empty:
        logger.error("No historical data found. Aborting training.")
        return
        
    logger.info(f"Loaded {len(raw_df)} historical records.")
    
    df = build_training_features(raw_df)
    
    X = df.drop(columns=['min_delay'])
    y = df['min_delay']
    
    # NOTE: Training commented out so as not to crash if lightgbm isn't installed.
    # To run, ensure `pip install lightgbm scikit-learn`
    '''
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    logger.info("Training LightGBM model...")
    model = LGBMRegressor(n_estimators=100, learning_rate=0.1, random_state=42)
    model.fit(X_train, y_train)
    
    preds = model.predict(X_test)
    mae = mean_absolute_error(y_test, preds)
    logger.info(f"Model trained. MAE: {mae:.2f}")
    
    os.makedirs(MODEL_PATH.parent, exist_ok=True)
    joblib.dump(model, MODEL_PATH)
    logger.info(f"Model saved to {MODEL_PATH}")
    '''
    logger.info("Model training pipeline (mock) executed.")
    
if __name__ == "__main__":
    import asyncio
    asyncio.run(train_model())
