import sys
import os
sys.path.append(os.path.abspath('backend'))

from app.models.base import Base
import app.models  # This should trigger __init__.py and register all models

for table_name, table in Base.metadata.tables.items():
    print(f"## Table: `{table_name}`")
    print("| Column Name | Data Type | Primary Key | Foreign Key | Nullable |")
    print("|-------------|-----------|-------------|-------------|----------|")
    for column in table.columns:
        pk = "Yes" if column.primary_key else ""
        fk = list(column.foreign_keys)[0].target_fullname if column.foreign_keys else ""
        nullable = "Yes" if column.nullable else "No"
        print(f"| `{column.name}` | `{column.type}` | {pk} | {fk} | {nullable} |")
    print("\n")
