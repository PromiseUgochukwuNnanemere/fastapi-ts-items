from typing import Optional
from pydantic import BaseModel, ConfigDict


class ItemBase(BaseModel):
    name: str
    description: Optional[str] = None


class ItemCreate(ItemBase):
    pass


class ItemUpdate(ItemBase):
    pass


class ItemOut(ItemBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

class ItemPatch(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None