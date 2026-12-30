"""python -m pytest (also needs pytest and httpx)"""
import json
import sqlite3

import pytest
from fastapi.testclient import TestClient


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("ML_DB_PATH", str(tmp_path / "test.db"))
    monkeypatch.setenv("ML_RETRAINED_MODEL_PATH", str(tmp_path / "retrained.joblib"))
    monkeypatch.delenv("ML_ADMIN_TOKEN", raising=False)
    import importlib
    import ml_api
    return TestClient(importlib.reload(ml_api).app)


def save(client, text, choice):
    body = {"user_id": "u", "text": text, "recommended_label": "focus", "user_choice": choice, "rating": 5}
    assert client.post("/session", json=body).status_code == 200


def predict(client, text, **more):
    return client.post("/predict", json={"text": text, **more}).json()


@pytest.mark.parametrize("text", ["I can't sleep at night", "Не могу уснуть", "No puedo dormir"])
def test_reads_the_text_in_every_language(client, text):
    answer = predict(client, text, stress_level=5, time_of_day="morning")
    assert (answer["recommendation"], answer["source"]) == ("sleep", "model")
    assert sum(answer["probabilities"].values()) == pytest.approx(1)


@pytest.mark.parametrize("text", ["", "stress level 8"])
def test_without_words_uses_the_rules(client, text):
    answer = predict(client, text, stress_level=8, time_of_day="afternoon")
    assert (answer["recommendation"], answer["source"]) == ("breathing", "rules")
    assert predict(client, text, stress_level=8, time_of_day="night")["recommendation"] == "sleep"


def test_retraining_needs_the_token(client, monkeypatch):
    assert client.post("/retrain").status_code == 403
    monkeypatch.setenv("ML_ADMIN_TOKEN", "secret")
    assert client.post("/retrain", headers={"X-ML-Token": "wrong"}).status_code == 403
    assert client.post("/retrain", headers={"X-ML-Token": "secret"}).status_code == 200


def test_too_little_data_changes_nothing(client, tmp_path):
    from train_incremental import retrain
    save(client, "cannot sleep", "sleep")
    save(client, "stress level 5", "focus")  # filled in by the app, not a phrase
    result = retrain(str(tmp_path / "test.db"), tmp_path / "retrained.joblib")
    assert (result["promoted"], result["user_samples"]) == (False, 1)


def test_wrong_answers_do_not_replace_the_model(client, tmp_path):
    from train_incremental import retrain
    from train_model import load
    for text in load("train")["text"]:
        save(client, text + " today", "focus")
    result = retrain(str(tmp_path / "test.db"), tmp_path / "retrained.joblib")
    assert result["f1_after"] < result["f1_before"]
    assert not result["promoted"] and not (tmp_path / "retrained.joblib").exists()


def test_good_data_goes_live_in_the_service(client, tmp_path, monkeypatch):
    import joblib
    from train_model import build_model, load
    train = load("train")
    weak = build_model().fit(train["text"], train["label"].sample(frac=1, random_state=1))  # shuffled labels
    joblib.dump(weak, tmp_path / "retrained.joblib")
    for text, label in train[["text", "label"]].itertuples(index=False):
        save(client, text, label)
    monkeypatch.setenv("ML_ADMIN_TOKEN", "secret")
    client.post("/retrain", headers={"X-ML-Token": "secret"})
    assert client.get("/health").json()["model_version"] != "v0.0"
    assert predict(client, "I can't sleep at night")["recommendation"] == "sleep"
    used = sqlite3.connect(tmp_path / "test.db").execute("SELECT MIN(used_for_training) FROM sessions").fetchone()
    assert used == (1,)


def test_reads_the_mongodb_export(tmp_path):
    from train_incremental import load_export
    file = tmp_path / "training_data.json"
    file.write_text(json.dumps({"data": [{"text": "не спится", "label": "sleep", "rating": 5}, {"text": "", "label": "focus"}]}), encoding="utf-8")
    assert load_export(str(file)).values.tolist() == [["не спится", "sleep"]]


def test_phrases_do_not_leak_into_the_test_set():
    from train_model import LABELS, load
    train, test = load("train"), load("test")
    assert not set(train["text"].str.lower()) & set(test["text"].str.lower())
    assert set(train["label"]) == set(test["label"]) == set(LABELS)
