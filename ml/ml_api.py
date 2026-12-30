# ml_api.py
# Запускается командой: uvicorn ml_api:app --reload --port 8000

from fastapi import FastAPI, Header, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List
from pathlib import Path
import hmac
import joblib
import re
import sqlite3
import os
import threading

app = FastAPI(title="Meditation Recommender ML API")

# CORS для фронтенда
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------
# Конфигурация
# -------------------------
HERE = Path(__file__).parent
MODEL_PATH = Path(os.environ.get("ML_RETRAINED_MODEL_PATH", HERE / "meditation_model_retrained.joblib"))
FALLBACK_MODEL_PATH = HERE / "meditation_model.joblib"
DB_PATH = os.environ.get("ML_DB_PATH", str(HERE / "user_sessions.db"))

# -------------------------
# Загрузка модели
# -------------------------
model = None
model_lock = threading.Lock()

def load_model():
    """Загружает модель с fallback."""
    global model
    with model_lock:
        if os.path.exists(MODEL_PATH):
            model = joblib.load(MODEL_PATH)
            print(f"Loaded retrained model from {MODEL_PATH}")
        elif os.path.exists(FALLBACK_MODEL_PATH):
            model = joblib.load(FALLBACK_MODEL_PATH)
            print(f"Loaded fallback model from {FALLBACK_MODEL_PATH}")
        else:
            raise RuntimeError("No model found!")
    return model

# Загружаем при старте
load_model()

# -------------------------
# Инициализация БД
# -------------------------
def init_db():
    """Создаёт таблицы если их нет."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            text TEXT NOT NULL,
            stress_level REAL,
            time_of_day TEXT,
            recommended_label TEXT,
            user_choice TEXT,
            duration INTEGER,
            rating INTEGER,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            used_for_training BOOLEAN DEFAULT FALSE,
            model_version TEXT
        )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS feedback (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id INTEGER,
            user_id TEXT NOT NULL,
            recommended_label TEXT,
            user_choice TEXT,
            was_helpful BOOLEAN,
            feedback_text TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS model_metadata (
            id INTEGER PRIMARY KEY,
            last_train_time DATETIME,
            model_version TEXT,
            samples_count INTEGER,
            accuracy REAL
        )
    """)
    
    # Индексы
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_sessions_timestamp ON sessions(timestamp)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_sessions_training ON sessions(used_for_training)")
    
    # Начальная запись
    cursor.execute("""
        INSERT OR IGNORE INTO model_metadata (id, last_train_time, model_version, samples_count, accuracy)
        VALUES (1, '1970-01-01', 'v0.0', 0, 0.0)
    """)
    
    conn.commit()
    conn.close()

init_db()

# -------------------------
# Pydantic модели
# -------------------------
class PredictRequest(BaseModel):
    text: str
    stress_level: Optional[float] = Field(None, ge=1, le=10)
    time_of_day: Optional[str] = None  # morning/afternoon/evening/night

class PredictResponse(BaseModel):
    input: dict
    recommendation: str
    probabilities: dict
    source: str  # "model" или "rules"

class SessionRequest(BaseModel):
    user_id: str
    text: str
    stress_level: Optional[float] = Field(None, ge=1, le=10)
    time_of_day: Optional[str] = None
    recommended_label: str
    user_choice: str
    duration: Optional[int] = None  # seconds
    rating: Optional[int] = Field(None, ge=1, le=5)

class FeedbackRequest(BaseModel):
    session_id: Optional[int] = None
    user_id: str
    recommended_label: str
    user_choice: str
    was_helpful: bool
    feedback_text: Optional[str] = None

class StatsResponse(BaseModel):
    total_sessions: int
    total_feedback: int
    class_distribution: dict
    avg_rating: float
    model_version: str
    last_train_time: Optional[str]

# -------------------------
# Рекомендация без текста
# -------------------------
def has_words(text: str) -> bool:
    """False, если человек ничего не написал. Сайт тогда присылает "stress level 5"."""
    return bool(text.strip()) and not re.fullmatch(r"\s*stress level \d+\s*", text, re.IGNORECASE)

def rule_probabilities(stress_level: float, time_of_day: str) -> dict:
    """Стресс и время суток не входят в модель: размеченных данных с ними пока нет."""
    if time_of_day == "night":
        pick = "sleep"
    elif stress_level >= 7:
        pick = "breathing"
    else:
        pick = {"morning": "focus", "afternoon": "breathing"}.get(time_of_day, "relaxation")
    return {label: 0.55 if label == pick else 0.15 for label in ("breathing", "focus", "relaxation", "sleep")}

# -------------------------
# Эндпоинты
# -------------------------

@app.post("/predict", response_model=PredictResponse)
def predict(req: PredictRequest):
    """Рекомендация по тексту, а без текста по правилам."""
    # Проверяем время суток
    valid_times = ["morning", "afternoon", "evening", "night"]
    time_of_day = req.time_of_day if req.time_of_day in valid_times else "evening"
    stress_level = req.stress_level if req.stress_level is not None else 5.0

    if has_words(req.text):
        with model_lock:
            proba = model.predict_proba([req.text])[0]
            probs = {str(c): float(p) for c, p in zip(model.classes_, proba)}
        source = "model"
    else:
        probs = rule_probabilities(stress_level, time_of_day)
        source = "rules"

    return {
        "input": {"text": req.text, "stress_level": stress_level, "time_of_day": time_of_day},
        "recommendation": max(probs, key=probs.get),
        "probabilities": probs,
        "source": source,
    }

@app.post("/session")
def save_session(req: SessionRequest):
    """Сохраняет завершённую сессию в БД."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Получаем версию модели
    cursor.execute("SELECT model_version FROM model_metadata WHERE id = 1")
    model_version = cursor.fetchone()[0]
    
    cursor.execute("""
        INSERT INTO sessions 
        (user_id, text, stress_level, time_of_day, recommended_label, user_choice, 
         duration, rating, model_version)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        req.user_id, req.text, req.stress_level, req.time_of_day,
        req.recommended_label, req.user_choice, req.duration, req.rating,
        model_version
    ))
    
    session_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    return {"status": "saved", "session_id": session_id}

@app.post("/feedback")
def save_feedback(req: FeedbackRequest):
    """Сохраняет feedback пользователя."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute("""
        INSERT INTO feedback 
        (session_id, user_id, recommended_label, user_choice, was_helpful, feedback_text)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (
        req.session_id, req.user_id, req.recommended_label,
        req.user_choice, req.was_helpful, req.feedback_text
    ))
    
    feedback_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    return {"status": "saved", "feedback_id": feedback_id}

@app.get("/stats", response_model=StatsResponse)
def get_stats():
    """Возвращает статистику по данным."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Всего сессий
    cursor.execute("SELECT COUNT(*) FROM sessions")
    total_sessions = cursor.fetchone()[0]
    
    # Всего feedback
    cursor.execute("SELECT COUNT(*) FROM feedback")
    total_feedback = cursor.fetchone()[0]
    
    # Распределение по классам
    cursor.execute("""
        SELECT user_choice, COUNT(*) FROM sessions 
        WHERE user_choice IS NOT NULL 
        GROUP BY user_choice
    """)
    class_distribution = dict(cursor.fetchall())
    
    # Средний рейтинг
    cursor.execute("SELECT AVG(rating) FROM sessions WHERE rating IS NOT NULL")
    avg_rating = cursor.fetchone()[0] or 0.0
    
    # Метаданные модели
    cursor.execute("SELECT model_version, last_train_time FROM model_metadata WHERE id = 1")
    result = cursor.fetchone()
    model_version = result[0] if result else "unknown"
    last_train_time = result[1] if result else None
    
    conn.close()
    
    return {
        "total_sessions": total_sessions,
        "total_feedback": total_feedback,
        "class_distribution": class_distribution,
        "avg_rating": round(avg_rating, 2),
        "model_version": model_version,
        "last_train_time": last_train_time
    }

@app.post("/retrain")
def trigger_retrain(background_tasks: BackgroundTasks, x_ml_token: str = Header("")):
    """Запускает переобучение в фоне. Без ML_ADMIN_TOKEN на сервере выключено."""
    token = os.environ.get("ML_ADMIN_TOKEN", "")
    if not token or not hmac.compare_digest(x_ml_token.encode(), token.encode()):
        raise HTTPException(status_code=403, detail="Forbidden")
    background_tasks.add_task(run_retrain_task)
    return {"status": "started", "message": "Retraining started in background"}

def run_retrain_task():
    """Фоновая задача переобучения."""
    from train_incremental import retrain
    try:
        result = retrain(DB_PATH, MODEL_PATH)
        print("Retrain:", result)
        if result["promoted"]:
            load_model()
    except Exception as e:
        print(f"Retrain failed: {e}")

@app.get("/health")
def health():
    """Health check с информацией о модели."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT model_version FROM model_metadata WHERE id = 1")
    result = cursor.fetchone()
    conn.close()
    
    return {
        "status": "ok",
        "model_loaded": model is not None,
        "model_version": result[0] if result else "unknown"
    }