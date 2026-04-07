from pydantic import BaseModel
from typing import Dict, Optional, List

class PredictionResult(BaseModel):
    predicted_delay_minutes: float
    confidence_interval: Dict[str, float]
    confidence: float

def compute_heuristic_prediction(
    current_delay_seconds: float,
    is_rush_hour: bool
) -> PredictionResult:
    """
    Fallback rule-based prediction when the ML model is not yet trained.
    - If current delay > 5 min (300s) and rush hour, predict worsening.
    - Otherwise, predict recovery.
    """
    delay_min = current_delay_seconds / 60.0
    
    if delay_min > 5.0 and is_rush_hour:
        predicted_min = delay_min * 1.3
    else:
        predicted_min = delay_min * 0.8
        
    # Baseline heuristics bounds
    lower = max(0.0, predicted_min * 0.8)
    upper = predicted_min * 1.5
    
    return PredictionResult(
        predicted_delay_minutes=round(predicted_min, 1),
        confidence_interval={"lower": round(lower, 1), "upper": round(upper, 1)},
        confidence=0.75
    )
