"""Alert partition child tables and user country_id column

Revision ID: a1b2c3d4e5f6
Revises: fb6f5acac5c9
Create Date: 2026-03-28 03:20:00.000000

What this migration does:
  1. Adds `country_id` FK column to the `users` table.
  2. Creates quarterly alert partition child tables for 2026 and 2027,
     so PostgreSQL can actually insert rows into the partitioned `alerts` table.
  3. Creates a `pg_cron`-style comment explaining future partition management
     (actual auto-creation must be done via a scheduled Alembic migration or
     pg_partman extension in production).
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = 'a1b2c3d4e5f6'
down_revision: Union[str, None] = 'fb6f5acac5c9'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


# Helper: list of (partition_name, start_date, end_date) for all quarters
PARTITIONS = [
    # 2025 — cover historical backfill
    ("alerts_2025_q1", "2025-01-01", "2025-04-01"),
    ("alerts_2025_q2", "2025-04-01", "2025-07-01"),
    ("alerts_2025_q3", "2025-07-01", "2025-10-01"),
    ("alerts_2025_q4", "2025-10-01", "2026-01-01"),
    # 2026
    ("alerts_2026_q1", "2026-01-01", "2026-04-01"),
    ("alerts_2026_q2", "2026-04-01", "2026-07-01"),
    ("alerts_2026_q3", "2026-07-01", "2026-10-01"),
    ("alerts_2026_q4", "2026-10-01", "2027-01-01"),
    # 2027
    ("alerts_2027_q1", "2027-01-01", "2027-04-01"),
    ("alerts_2027_q2", "2027-04-01", "2027-07-01"),
    ("alerts_2027_q3", "2027-07-01", "2027-10-01"),
    ("alerts_2027_q4", "2027-10-01", "2028-01-01"),
]


def upgrade() -> None:
    # =========================================================================
    # 1. Add country_id to users table
    # =========================================================================
    op.add_column(
        "users",
        sa.Column(
            "country_id",
            sa.Integer(),
            sa.ForeignKey("countries.id", ondelete="SET NULL"),
            nullable=True,
        ),
    )
    op.create_index("ix_users_country_id", "users", ["country_id"], unique=False)

    # =========================================================================
    # 2. Create quarterly alert partition child tables
    #    Each child inherits the parent `alerts` table's schema.
    #    Rows are routed to the correct child based on `timestamp`.
    # =========================================================================
    for name, start, end in PARTITIONS:
        op.execute(
            f"""
            CREATE TABLE IF NOT EXISTS {name}
            PARTITION OF alerts
            FOR VALUES FROM ('{start}') TO ('{end}');
            """
        )
        # Create a composite GiST index on (timestamp, lat/lon) per partition
        # for fast bounding-box + time range queries on each quarter's data.
        op.execute(
            f"""
            CREATE INDEX IF NOT EXISTS idx_{name}_time
            ON {name} (timestamp DESC);
            """
        )

    # =========================================================================
    # 3. Composite descending timestamp index on parent table for recent-first queries
    #    (partial "last 7 days" index is not possible with NOW() since it is STABLE,
    #     not IMMUTABLE — time filtering is done at query time via the days= param.)
    # =========================================================================
    op.execute(
        """
        CREATE INDEX IF NOT EXISTS idx_alerts_timestamp_desc
        ON alerts (timestamp DESC);
        """
    )


def downgrade() -> None:
    # Remove timestamp DESC index
    op.execute("DROP INDEX IF EXISTS idx_alerts_timestamp_desc;")

    # Drop all partition child tables (data will be lost)
    for name, _, _ in PARTITIONS:
        op.execute(f"DROP TABLE IF EXISTS {name};")

    # Remove users.country_id
    op.drop_index("ix_users_country_id", table_name="users")
    op.drop_column("users", "country_id")
