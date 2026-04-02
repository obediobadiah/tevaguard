"""
Auto-Partition Manager for the `alerts` table.

Runs monthly (scheduled via APScheduler). Creates the next quarter's
partition if it doesn't already exist. This means the system works
forever — 2028, 2030, 2040, and beyond — without manual migrations.
"""
from datetime import datetime
from db.database import SessionLocal


def _quarter_range(year: int, quarter: int):
    """Return (start_date_str, end_date_str) for a given quarter."""
    q_start = {1: (1, 1), 2: (4, 1), 3: (7, 1), 4: (10, 1)}
    q_end   = {1: (4, 1), 2: (7, 1), 3: (10, 1), 4: (1, 1)}
    sy, sm = year, q_start[quarter][0]
    ey = year + 1 if quarter == 4 else year
    em = q_end[quarter][0]
    return f"{sy}-{sm:02d}-01", f"{ey}-{em:02d}-01"


def ensure_next_quarter_partition():
    """
    Called on the 1st of every month. Ensures the partition covering
    the NEXT full quarter already exists — so we always have headroom.
    """
    now = datetime.utcnow()
    # Determine the next quarter from now
    current_q = (now.month - 1) // 3 + 1
    next_q = current_q + 1 if current_q < 4 else 1
    next_year = now.year if current_q < 4 else now.year + 1

    table_name = f"alerts_{next_year}_q{next_q}"
    start, end = _quarter_range(next_year, next_q)

    db = SessionLocal()
    try:
        # Check if partition already exists
        exists = db.execute(
            f"SELECT to_regclass('{table_name}')"
        ).scalar()

        if exists is None:
            db.execute(f"""
                CREATE TABLE IF NOT EXISTS {table_name}
                PARTITION OF alerts
                FOR VALUES FROM ('{start}') TO ('{end}');
            """)
            db.execute(f"""
                CREATE INDEX IF NOT EXISTS idx_{table_name}_time
                ON {table_name} (timestamp DESC);
            """)
            db.commit()
            print(f"[AutoPartition] Created: {table_name} ({start} → {end})")
        else:
            print(f"[AutoPartition] Already exists: {table_name}")
    except Exception as e:
        db.rollback()
        print(f"[AutoPartition] ERROR: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    ensure_next_quarter_partition()
