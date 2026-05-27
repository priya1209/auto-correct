from pydantic import BaseModel, Field


class CorrectRequest(BaseModel):
    text: str = Field(..., description="Text to correct")


class CorrectResponse(BaseModel):
    corrected: str
