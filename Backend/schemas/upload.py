from typing import Any

from pydantic import BaseModel, Field


class DatasetCreate(BaseModel):
    file_name: str = Field(min_length=1, max_length=255)
    rows: list[list[Any]] = Field(min_length=2)
