from sqlmodel import SQLModel, Field
from typing import Optional

class User(SQLModel, table=True):

    id: Optional[int] = Field(default=None, primary_key=True)

    username: str
    email: str
    password: str

class Category(SQLModel, table=True):

    id: Optional[int] = Field(default=None, primary_key=True)

    name: str

class Video(SQLModel, table=True):

    id: Optional[int] = Field(default=None, primary_key=True)

    title: str
    description: str
    video_url: str
    thumbnail_url: str

    user_id: int
    category_id: int

class Comment(SQLModel, table=True):

    id: Optional[int] = Field(default=None, primary_key=True)

    content: str

    user_id: int
    video_id: int