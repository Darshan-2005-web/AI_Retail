from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from database import engine, Base, get_db
import models
from ml_pipeline import InventoryPredictor
from pydantic import BaseModel
from typing import List
from datetime import datetime

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Retail Inventory API")
predictor = InventoryPredictor()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# Pydantic Schemas
class ProductCreate(BaseModel):
    name: str
    category: str
    current_stock: int
    reorder_level: int
    unit_price: float

class SaleCreate(BaseModel):
    product_id: int
    quantity: int

@app.post("/token")
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    # Mock authentication for demonstration
    if form_data.username == "admin" and form_data.password == "password":
        return {"access_token": "mock_jwt_token", "token_type": "bearer"}
    raise HTTPException(status_code=400, detail="Incorrect username or password")

@app.get("/")
def read_root():
    return {"message": "Welcome to AI Retail Inventory API"}

@app.post("/products/", response_model=dict)
def create_product(product: ProductCreate, db: Session = Depends(get_db)):
    db_product = models.Product(**product.dict())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return {"id": db_product.id, "name": db_product.name}

@app.get("/products/")
def get_products(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    products = db.query(models.Product).offset(skip).limit(limit).all()
    return products

@app.post("/sales/")
def record_sale(sale: SaleCreate, db: Session = Depends(get_db)):
    db_sale = models.Sale(**sale.dict())
    db.add(db_sale)
    
    # Update stock
    product = db.query(models.Product).filter(models.Product.id == sale.product_id).first()
    if product:
        product.current_stock -= sale.quantity
        
    db.commit()
    return {"message": "Sale recorded successfully"}

@app.post("/predict/{product_id}")
def run_prediction(product_id: int, db: Session = Depends(get_db)):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    predictions = predictor.train_and_predict(db, product_id)
    if not predictions:
        raise HTTPException(status_code=400, detail="Not enough data to predict")
        
    # Save predictions
    total_predicted_demand = sum(p['predicted_demand'] for p in predictions)
    recommendation = predictor.generate_recommendation(
        product.current_stock, 
        total_predicted_demand, 
        product.reorder_level
    )
    
    db_pred = models.Prediction(
        product_id=product_id,
        predicted_demand=total_predicted_demand,
        target_date=predictions[-1]['target_date'],
        recommendation=recommendation
    )
    db.add(db_pred)
    db.commit()
    
    return {
        "product_id": product_id,
        "total_predicted_demand_7_days": total_predicted_demand,
        "recommendation": recommendation,
        "daily_predictions": predictions
    }

@app.get("/dashboard/alerts")
def get_alerts(db: Session = Depends(get_db)):
    products = db.query(models.Product).all()
    alerts = []
    for p in products:
        if p.current_stock <= p.reorder_level:
            alerts.append({"product": p.name, "type": "Low Stock", "current": p.current_stock})
    return alerts
