from pydantic import BaseModel


class CctvStatus(BaseModel):
    name: str
    status: str
