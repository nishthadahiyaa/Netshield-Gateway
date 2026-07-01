from fastapi import APIRouter, Depends
from anomaly_engine import engine
import auth_utils, models

router = APIRouter(prefix="/api/anomaly", tags=["anomaly"])

@router.get("/analyze")
def run_analysis(current_user: models.User = Depends(auth_utils.get_current_user)):
    """
    Trigger a real-time behavioral audit of the traffic pipeline.
    """
    anomalies = engine.analyze_traffic()
    return {
        "status": "success",
        "anomalies_detected": len(anomalies),
        "data": anomalies
    }
