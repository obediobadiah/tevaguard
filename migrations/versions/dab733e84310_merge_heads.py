"""Merge heads

Revision ID: dab733e84310
Revises: 19323ef46123, 913b6356c7ae
Create Date: 2026-03-19 00:04:17.630449

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'dab733e84310'
down_revision: Union[str, Sequence[str]] = ('19323ef46123', '913b6356c7ae')
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
