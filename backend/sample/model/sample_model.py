from pydantic import BaseModel


class SampleStatus(BaseModel):
    name: str
    status: str
