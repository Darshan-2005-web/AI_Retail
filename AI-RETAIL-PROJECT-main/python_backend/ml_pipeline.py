import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split, GridSearchCV
from sqlalchemy.orm import Session
from models import Sale, Product, Prediction
from datetime import datetime, timedelta

class InventoryPredictor:
    def __init__(self):
        # We will use GridSearchCV to find the best parameters during training
        self.best_model = None
        
    def fetch_data(self, db: Session, product_id: int):
        sales = db.query(Sale).filter(Sale.product_id == product_id).all()
        if not sales:
            return None
            
        df = pd.DataFrame([{
            'date': s.sale_date,
            'quantity': s.quantity
        } for s in sales])
        
        df['date'] = pd.to_datetime(df['date']).dt.date
        df = df.groupby('date')['quantity'].sum().reset_index()
        df['date'] = pd.to_datetime(df['date'])
        
        # Advanced Feature Engineering
        df['day_of_week'] = df['date'].dt.dayofweek
        df['month'] = df['date'].dt.month
        df['is_weekend'] = df['day_of_week'].isin([5, 6]).astype(int)
        
        # Lag features
        df['lag_1'] = df['quantity'].shift(1)
        df['lag_3'] = df['quantity'].shift(3)
        df['lag_7'] = df['quantity'].shift(7)
        
        # Rolling means
        df['rolling_mean_3'] = df['quantity'].shift(1).rolling(window=3).mean()
        df['rolling_mean_7'] = df['quantity'].shift(1).rolling(window=7).mean()
        
        df = df.dropna()
        return df

    def train_and_predict(self, db: Session, product_id: int, days_ahead: int = 7):
        df = self.fetch_data(db, product_id)
        if df is None or len(df) < 14:
            return None
            
        features = ['day_of_week', 'month', 'is_weekend', 'lag_1', 'lag_3', 'lag_7', 'rolling_mean_3', 'rolling_mean_7']
        X = df[features]
        y = df['quantity']
        
        # Hyperparameter tuning for highest accuracy
        param_grid = {
            'n_estimators': [100, 200, 300],
            'max_depth': [None, 10, 20, 30],
            'min_samples_split': [2, 5, 10],
            'min_samples_leaf': [1, 2, 4]
        }
        
        rf = RandomForestRegressor(random_state=42)
        grid_search = GridSearchCV(estimator=rf, param_grid=param_grid, cv=3, n_jobs=-1, scoring='neg_mean_squared_error')
        grid_search.fit(X, y)
        
        self.best_model = grid_search.best_estimator_
        
        last_date = df['date'].max()
        future_dates = [last_date + timedelta(days=i) for i in range(1, days_ahead + 1)]
        
        predictions = []
        
        # Iterative prediction
        current_data = df.iloc[-1].copy()
        history = list(df['quantity'].values)
        
        for date in future_dates:
            lag_1 = history[-1]
            lag_3 = history[-3] if len(history) >= 3 else lag_1
            lag_7 = history[-7] if len(history) >= 7 else lag_1
            rolling_3 = np.mean(history[-3:]) if len(history) >= 3 else lag_1
            rolling_7 = np.mean(history[-7:]) if len(history) >= 7 else lag_1
            
            pred_features = pd.DataFrame([{
                'day_of_week': date.dayofweek,
                'month': date.month,
                'is_weekend': int(date.dayofweek in [5, 6]),
                'lag_1': lag_1,
                'lag_3': lag_3,
                'lag_7': lag_7,
                'rolling_mean_3': rolling_3,
                'rolling_mean_7': rolling_7
            }])
            
            pred = self.best_model.predict(pred_features)[0]
            predictions.append({
                'target_date': date,
                'predicted_demand': max(0, pred) # Ensure no negative demand
            })
            
            history.append(pred)
            
        return predictions

    def generate_recommendation(self, current_stock: int, predicted_demand: float, reorder_level: int):
        if current_stock < predicted_demand + reorder_level:
            restock_amount = int((predicted_demand + reorder_level) - current_stock)
            return f"Restock {restock_amount} units"
        elif current_stock > predicted_demand * 3:
            return "Overstocked - Consider discount"
        else:
            return "Stock level optimal"
