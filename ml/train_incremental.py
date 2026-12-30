"""Retrains the classifier on the starter phrases plus what people wrote and chose in the app.

    python train_incremental.py                       data from the service's SQLite database
    python train_incremental.py training_data.json    data from api/scripts/exportForML.js (MongoDB)

The new model replaces the current one only if it does at least as well on data/test.csv.
"""
import json
import os
import sqlite3
import sys
from datetime import datetime
from pathlib import Path

import joblib
import pandas as pd

from train_model import HERE, LABELS, MODEL_PATH as STARTER_MODEL_PATH, build_model, evaluate, load

DB_PATH = str(HERE / "user_sessions.db")
RETRAINED_MODEL_PATH = HERE / "meditation_model_retrained.joblib"
MIN_SAMPLES = 50  # Fewer user examples than this say little


def clean(df: pd.DataFrame) -> pd.DataFrame:
    """Keeps real phrases with a valid choice; drops texts the app filled in by itself."""
    df = df.dropna(subset=["text", "label"])
    text = df["text"].astype(str).str.strip()
    automatic = text.eq("") | text.str.fullmatch(r"(?i)stress level \d+")
    return df.assign(text=text)[~automatic & df["label"].isin(LABELS)][["text", "label"]].drop_duplicates()


def load_data_from_db(db_path: str = DB_PATH) -> pd.DataFrame:
    conn = sqlite3.connect(db_path)
    try:
        return clean(pd.read_sql_query("SELECT text, user_choice AS label FROM sessions", conn))
    finally:
        conn.close()


def load_export(path: str) -> pd.DataFrame:
    rows = json.loads(Path(path).read_text(encoding="utf-8"))["data"]
    return clean(pd.DataFrame(rows, columns=["text", "label"]))


def fit_and_compare(user_data: pd.DataFrame, model_path=RETRAINED_MODEL_PATH) -> dict:
    model_path = Path(model_path)
    result = {"promoted": False, "user_samples": len(user_data)}
    if len(user_data) < MIN_SAMPLES:
        return {**result, "reason": f"need {MIN_SAMPLES} user examples"}

    test = load("test")
    data = pd.concat([load("train")[["text", "label"]], user_data], ignore_index=True).drop_duplicates()
    data = data[~data["text"].isin(test["text"])]  # never train on the test set
    model = build_model().fit(data["text"], data["label"])

    current = joblib.load(model_path if model_path.exists() else STARTER_MODEL_PATH)
    result["f1_before"] = evaluate(current, test)["f1_macro"]
    result["f1_after"] = evaluate(model, test)["f1_macro"]
    if result["f1_after"] < result["f1_before"]:
        return {**result, "reason": "the new model is worse, kept the current one"}

    temporary = model_path.with_suffix(".tmp")
    joblib.dump(model, temporary)
    os.replace(temporary, model_path)  # the service never sees a half-written file
    return {**result, "promoted": True, "version": f"v{datetime.now():%Y%m%d_%H%M%S}"}


def retrain(db_path: str = DB_PATH, model_path=RETRAINED_MODEL_PATH) -> dict:
    result = fit_and_compare(load_data_from_db(db_path), model_path)
    if result["promoted"]:
        conn = sqlite3.connect(db_path)
        with conn:
            conn.execute("UPDATE sessions SET used_for_training = TRUE WHERE user_choice IS NOT NULL")
            conn.execute(
                "UPDATE model_metadata SET last_train_time = ?, model_version = ?, samples_count = ?, accuracy = ? WHERE id = 1",
                (datetime.now().isoformat(), result["version"], result["user_samples"], result["f1_after"]),
            )
        conn.close()
    return result


if __name__ == "__main__":
    print(fit_and_compare(load_export(sys.argv[1])) if len(sys.argv) > 1 else retrain())
