from sqlalchemy import Column, Integer, String, DateTime, Float, Boolean, Text, ForeignKey, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import UUID, JSONB
from geoalchemy2 import Geometry
import uuid

Base = declarative_base()


class User(Base):
    __tablename__ = "users"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, index=True, nullable=False)
    username = Column(String(50), unique=True, index=True, nullable=False)
    full_name = Column(String(100))
    hashed_password = Column(String(255))
    is_active = Column(Boolean, default=True)
    is_superuser = Column(Boolean, default=False)
    avatar_url = Column(String(500))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    annotations = relationship("Annotation", back_populates="creator")
    image_uploads = relationship("Image", back_populates="uploader")


class Mission(Base):
    __tablename__ = "missions"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), nullable=False)
    description = Column(Text)
    agency = Column(String(50), default="NASA")
    start_date = Column(DateTime)
    end_date = Column(DateTime)
    mission_type = Column(String(50))  # rover, satellite, telescope, etc.
    status = Column(String(20), default="active")
    metadata = Column(JSONB)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    images = relationship("Image", back_populates="mission")
    cameras = relationship("Camera", back_populates="mission")


class Camera(Base):
    __tablename__ = "cameras"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    mission_id = Column(UUID(as_uuid=True), ForeignKey("missions.id"))
    name = Column(String(50), nullable=False)
    full_name = Column(String(200))
    camera_type = Column(String(50))  # MASTCAM, NAVCAM, etc.
    specifications = Column(JSONB)
    
    # Relationships
    mission = relationship("Mission", back_populates="cameras")
    images = relationship("Image", back_populates="camera")


class Image(Base):
    __tablename__ = "images"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String(255), nullable=False)
    description = Column(Text)
    mission_id = Column(UUID(as_uuid=True), ForeignKey("missions.id"))
    camera_id = Column(UUID(as_uuid=True), ForeignKey("cameras.id"))
    uploader_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    
    # Image metadata
    nasa_id = Column(String(100), unique=True, index=True)
    sol_number = Column(Integer)  # Mars sol number
    earth_date = Column(DateTime)
    capture_date = Column(DateTime)
    
    # File information
    original_url = Column(String(500))
    file_size = Column(Integer)
    width = Column(Integer)
    height = Column(Integer)
    format = Column(String(10))
    
    # Tile configuration
    tile_base_url = Column(String(500))
    tile_size = Column(Integer, default=256)
    max_zoom_level = Column(Integer, default=18)
    min_zoom_level = Column(Integer, default=0)
    
    # Geographic information
    latitude = Column(Float)
    longitude = Column(Float)
    elevation = Column(Float)
    location = Column(Geometry('POINT', srid=4326))
    
    # Processing status
    processing_status = Column(String(20), default="pending")  # pending, processing, completed, failed
    processing_progress = Column(Float, default=0.0)
    processing_log = Column(Text)
    
    # Metadata and tags
    metadata = Column(JSONB)
    tags = Column(JSONB, default=list)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    mission = relationship("Mission", back_populates="images")
    camera = relationship("Camera", back_populates="images")
    uploader = relationship("User", back_populates="image_uploads")
    annotations = relationship("Annotation", back_populates="image")
    sequence_images = relationship("ImageSequenceItem", back_populates="image")


class ImageSequence(Base):
    __tablename__ = "image_sequences"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(200), nullable=False)
    description = Column(Text)
    sequence_type = Column(String(50))  # time_series, stereo, panorama
    temporal_resolution = Column(Integer)  # seconds between images
    spatial_bounds = Column(Geometry('POLYGON', srid=4326))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    sequence_items = relationship("ImageSequenceItem", back_populates="sequence", order_by="ImageSequenceItem.sequence_order")


class ImageSequenceItem(Base):
    __tablename__ = "image_sequence_items"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    sequence_id = Column(UUID(as_uuid=True), ForeignKey("image_sequences.id"))
    image_id = Column(UUID(as_uuid=True), ForeignKey("images.id"))
    sequence_order = Column(Integer, nullable=False)
    temporal_offset = Column(Float)  # Time offset in seconds
    metadata = Column(JSONB)
    
    # Relationships
    sequence = relationship("ImageSequence", back_populates="sequence_items")
    image = relationship("Image", back_populates="sequence_images")


class Annotation(Base):
    __tablename__ = "annotations"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    image_id = Column(UUID(as_uuid=True), ForeignKey("images.id"))
    creator_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    
    # Annotation data
    annotation_type = Column(String(50))  # point, rectangle, polygon, freehand
    coordinates = Column(JSONB, nullable=False)
    properties = Column(JSONB, default=dict)
    
    # Classification and verification
    category = Column(String(50))  # geological, atmospheric, biological, etc.
    subcategory = Column(String(100))
    confidence_score = Column(Float)
    verified = Column(Boolean, default=False)
    verified_by_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    verified_at = Column(DateTime)
    
    # AI/ML metadata
    ai_generated = Column(Boolean, default=False)
    ai_model_version = Column(String(50))
    ai_confidence = Column(Float)
    
    # Collaboration
    is_public = Column(Boolean, default=True)
    collaborative = Column(Boolean, default=True)
    
    # Content
    title = Column(String(200))
    description = Column(Text)
    notes = Column(Text)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    image = relationship("Image", back_populates="annotations")
    creator = relationship("User", back_populates="annotations")
    verified_by = relationship("User", foreign_keys=[verified_by_id])


class FeatureDetection(Base):
    __tablename__ = "feature_detections"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    image_id = Column(UUID(as_uuid=True), ForeignKey("images.id"))
    
    # Detection metadata
    model_name = Column(String(100))
    model_version = Column(String(50))
    detection_date = Column(DateTime(timezone=True), server_default=func.now())
    
    # Results
    features_detected = Column(JSONB)
    confidence_scores = Column(JSONB)
    processing_time = Column(Float)
    
    # Status
    status = Column(String(20), default="completed")
    
    # Relationships
    image = relationship("Image")


class UserSession(Base):
    __tablename__ = "user_sessions"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    session_token = Column(String(255), unique=True, index=True)
    ip_address = Column(String(45))
    user_agent = Column(String(500))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    expires_at = Column(DateTime(timezone=True))
    is_active = Column(Boolean, default=True)
    
    # Relationships
    user = relationship("User")


class APIKey(Base):
    __tablename__ = "api_keys"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    name = Column(String(100))
    key_hash = Column(String(255), unique=True)
    permissions = Column(JSONB, default=list)
    rate_limit = Column(Integer, default=1000)  # requests per hour
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    expires_at = Column(DateTime)
    last_used_at = Column(DateTime)
    
    # Relationships
    user = relationship("User")


class AuditLog(Base):
    __tablename__ = "audit_logs"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    action = Column(String(100), nullable=False)
    resource_type = Column(String(50))
    resource_id = Column(UUID(as_uuid=True))
    details = Column(JSONB)
    ip_address = Column(String(45))
    user_agent = Column(String(500))
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    user = relationship("User")