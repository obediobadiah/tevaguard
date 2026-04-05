from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean, Text
from sqlalchemy.orm import relationship
from datetime import datetime

from sqlalchemy.dialects.postgresql import JSONB
from db.database import Base


class EducationStory(Base):
    """
    Represents an educational article / story in the TevaGuard platform.
    All text content is stored as JSONB {\"en\": \"...\", \"fr\": \"...\"} for full bilingual support.
    """
    __tablename__ = "education_stories"

    id = Column(Integer, primary_key=True, index=True)

    # Content (multilang JSONB)
    title = Column(JSONB, nullable=False)            # {"en": "...", "fr": "..."}
    summary = Column(JSONB, nullable=True)           # {"en": "...", "fr": "..."}
    content = Column(JSONB, nullable=True)           # {"en": "...", "fr": "..."} - full article body
    image_url = Column(String, nullable=True)        # Cover image URL (Unsplash or uploaded)

    # Classification
    category = Column(String, index=True, nullable=False)  # biodiversity | ecosystems | threats | conservation | getInvolved
    read_time_minutes = Column(Integer, default=5)
    tags = Column(JSONB, nullable=True)             # ["tag1", "tag2"]

    # Ordering / visibility
    is_published = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)

    # Authorship
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationship
    created_by = relationship("User", foreign_keys=[created_by_id])

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "summary": self.summary,
            "content": self.content,
            "image_url": self.image_url,
            "category": self.category,
            "read_time_minutes": self.read_time_minutes,
            "tags": self.tags or [],
            "is_published": self.is_published,
            "sort_order": self.sort_order,
            "created_by_id": self.created_by_id,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
            "created_by": {
                "id": self.created_by.id,
                "username": self.created_by.username,
                "full_name": self.created_by.full_name,
            } if getattr(self, "created_by", None) else None,
        }


# Auto-translate hooks (same pattern as Report model)
from sqlalchemy import event
from services.translation import translation_service


def auto_translate_story_jsonb(mapper, connection, target):
    """Automatically converts string inputs on JSONB fields to multilang dicts."""
    for field in ["title", "summary", "content"]:
        val = getattr(target, field, None)
        if val is not None and val != "" and val != "{}":
            setattr(target, field, translation_service.create_multilang_field(val))
        elif val == "":
            setattr(target, field, None)


event.listen(EducationStory, "before_insert", auto_translate_story_jsonb)
event.listen(EducationStory, "before_update", auto_translate_story_jsonb)
