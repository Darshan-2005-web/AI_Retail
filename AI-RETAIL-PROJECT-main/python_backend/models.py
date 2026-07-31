from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Boolean
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String, default="retailer") # admin or retailer

class Product(Base):
    __tablename__ = "products"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    category = Column(String, index=True)
    current_stock = Column(Integer, default=0)
    reorder_level = Column(Integer, default=10)
    unit_price = Column(Float)
    
    sales = relationship("Sale", back_populates="product")
    predictions = relationship("Prediction", back_populates="product")

class Sale(Base):
    __tablename__ = "sales"
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    quantity = Column(Integer)
    sale_date = Column(DateTime, default=datetime.utcnow)
    
    product = relationship("Product", back_populates="sales")

class Prediction(Base):
    __tablename__ = "predictions"
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    predicted_demand = Column(Float)
    prediction_date = Column(DateTime, default=datetime.utcnow)
    target_date = Column(DateTime)
    recommendation = Column(String) # e.g., "Restock 50 units", "Overstocked"
    
    product = relationship("Product", back_populates="predictions")
