"""Add admin panel tables and role field

Revision ID: b977e59e365b
Revises:
Create Date: 2026-01-20 18:22:21.519781

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b977e59e365b'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Step 1: Add column as nullable first
    op.add_column('users', sa.Column('role', sa.String(), nullable=True))

    # Step 2: Update existing users to have 'user' role
    op.execute("UPDATE users SET role = 'user' WHERE role IS NULL")

    # Step 3: Make column non-nullable
    op.alter_column('users', 'role', nullable=False)


def downgrade() -> None:
    op.drop_column('users', 'role')
