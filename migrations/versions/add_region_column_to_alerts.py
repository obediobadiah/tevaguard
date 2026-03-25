"""Add region column to alerts table

Revision ID: add_region_column
Revises: dab733e84310
Create Date: 2026-03-25

"""
from alembic import op
import sqlalchemy as sa
from typing import Sequence, Union


# revision identifiers, used by Alembic.
revision = 'add_region_column'
down_revision: Union[str, None] = 'dab733e84310'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add region column to alerts table
    op.add_column('alerts', sa.Column('region', sa.String(), nullable=True))
    op.create_index(op.f('ix_alerts_region'), 'alerts', ['region'], unique=False)


def downgrade() -> None:
    # Remove region column from alerts table
    op.drop_index(op.f('ix_alerts_region'), table_name='alerts')
    op.drop_column('alerts', 'region')
