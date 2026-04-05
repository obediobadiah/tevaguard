from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from pydantic import BaseModel
from datetime import datetime

from db.database import get_db
from models.education.story import EducationStory
from services.auth import get_current_user
from models.user.user import User

router = APIRouter(prefix="/api/education", tags=["education"])


# ─── Pydantic Schemas ──────────────────────────────────────────────────────────

class StoryCreate(BaseModel):
    title: str
    summary: Optional[str] = None
    content: Optional[str] = None
    image_url: Optional[str] = None
    category: str
    read_time_minutes: Optional[int] = 5
    tags: Optional[list] = []
    is_published: Optional[bool] = True
    sort_order: Optional[int] = 0


class StoryUpdate(BaseModel):
    title: Optional[str] = None
    summary: Optional[str] = None
    content: Optional[str] = None
    image_url: Optional[str] = None
    category: Optional[str] = None
    read_time_minutes: Optional[int] = None
    tags: Optional[list] = None
    is_published: Optional[bool] = None
    sort_order: Optional[int] = None


# ─── Helpers ──────────────────────────────────────────────────────────────────

def require_admin(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user


# ─── Routes ───────────────────────────────────────────────────────────────────

@router.get("/stories")
def list_stories(
    category: Optional[str] = Query(None),
    published_only: bool = Query(True),
    skip: int = Query(0),
    limit: int = Query(100),
    db: Session = Depends(get_db),
):
    """List education stories. Public endpoint (no auth required)."""
    q = db.query(EducationStory)
    if published_only:
        q = q.filter(EducationStory.is_published == True)
    if category:
        q = q.filter(EducationStory.category == category)
    q = q.order_by(EducationStory.sort_order.asc(), EducationStory.created_at.desc())
    stories = q.offset(skip).limit(limit).all()
    return [s.to_dict() for s in stories]


@router.get("/stories/{story_id}")
def get_story(story_id: int, db: Session = Depends(get_db)):
    """Get a single story by ID. Public endpoint."""
    story = db.query(EducationStory).filter(EducationStory.id == story_id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")
    return story.to_dict()


@router.post("/stories")
def create_story(
    data: StoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """Create a new education story. Admin only."""
    story = EducationStory(
        title=data.title,
        summary=data.summary,
        content=data.content,
        image_url=data.image_url,
        category=data.category,
        read_time_minutes=data.read_time_minutes,
        tags=data.tags,
        is_published=data.is_published,
        sort_order=data.sort_order,
        created_by_id=current_user.id,
    )
    db.add(story)
    db.commit()
    db.refresh(story)
    return story.to_dict()


@router.put("/stories/{story_id}")
def update_story(
    story_id: int,
    data: StoryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """Update an existing story. Admin only."""
    story = db.query(EducationStory).filter(EducationStory.id == story_id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")

    update_fields = data.dict(exclude_unset=True)
    for key, value in update_fields.items():
        setattr(story, key, value)

    story.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(story)
    return story.to_dict()


@router.delete("/stories/{story_id}")
def delete_story(
    story_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """Delete a story permanently. Admin only."""
    story = db.query(EducationStory).filter(EducationStory.id == story_id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")
    db.delete(story)
    db.commit()
    return {"message": "Story deleted successfully"}
