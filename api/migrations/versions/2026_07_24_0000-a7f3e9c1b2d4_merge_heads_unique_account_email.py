"""merge heads and add unique constraint on account.email

Revision ID: a7f3e9c1b2d4
Revises: 2a3aebbbf4bb, b69ca54b9208, b95962a3885c
Create Date: 2026-07-24 00:00:00.000000

"""
import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision = 'a7f3e9c1b2d4'
down_revision = ('2a3aebbbf4bb', 'b69ca54b9208', 'b95962a3885c')
branch_labels = None
depends_on = None


def upgrade():
    # Merge the existing (parallel) heads into a single chain and enforce
    # account identifier uniqueness at the database level so that no two
    # accounts can ever share the same identifier, even under concurrency.
    op.create_unique_constraint(
        'account_email_key',
        'account',
        ['email'],
    )


def downgrade():
    op.drop_constraint('account_email_key', 'account', type_='unique')
