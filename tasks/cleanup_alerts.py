from datetime import datetime, timedelta
from sqlalchemy import delete
from db.database import SessionLocal
from models.alert.alert import Alert

def archive_and_cleanup_alerts():
    """
    Data Retention Strategy:
    1. Alerts are kept for at least 7 days for quick access.
    2. Alerts older than 6 months are automatically deleted/archived.
    """
    db = SessionLocal()
    try:
        # Retention Policy
        retention_period = timedelta(days=180) # 6 months
        cutoff_date = datetime.utcnow() - retention_period
        
        # In a real system, you would copy to an archive table first
        # For now, let's implement the deletion of old alerts as requested.
        
        stmt = delete(Alert).where(Alert.timestamp < cutoff_date)
        result = db.execute(stmt)
        db.commit()
        
        print(f"Cleanup completed. Deleted {result.rowcount} alerts older than 6 months.")
        
    except Exception as e:
        db.rollback()
        print(f"Error during alert cleanup: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    archive_and_cleanup_alerts()
