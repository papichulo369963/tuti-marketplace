"""Base de todo lo que la app envía al servidor."""

import re
from typing import Any

from pydantic import BaseModel, ConfigDict, field_validator

# Characters no keyboard writes and no database keeps (line breaks and tabs are fine).
UNWRITABLE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\ud800-\udfff]")


class Request(BaseModel):
    """Texts arrive without control characters; numbers must be real numbers (no NaN)."""

    model_config = ConfigDict(allow_inf_nan=False)

    @field_validator("*", mode="before")
    @classmethod
    def _writable(cls, value: Any) -> Any:
        return UNWRITABLE.sub("", value) if isinstance(value, str) else value
