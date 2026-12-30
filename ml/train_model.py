"""Trains the technique classifier: a short text (EN / RU / ES) -> breathing, sleep, focus or relaxation.

    python train_model.py            train, evaluate on the test set, save the model and metrics.json
    python train_model.py --compare  only compare candidate models by cross-validation

Candidates are compared on data/train.csv alone. data/test.csv is used once, for the final numbers.
"""
import json
import sys
from pathlib import Path

import joblib
import pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score
from sklearn.model_selection import RepeatedStratifiedKFold, cross_val_score
from sklearn.naive_bayes import ComplementNB
from sklearn.pipeline import make_pipeline, make_union

HERE = Path(__file__).parent
MODEL_PATH = HERE / "meditation_model.joblib"
METRICS_PATH = HERE / "metrics.json"
LABELS = ["breathing", "focus", "relaxation", "sleep"]


def load(name: str) -> pd.DataFrame:
    return pd.read_csv(HERE / "data" / f"{name}.csv")


def words():
    return TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True)


def chars():
    # Pieces of words cope with Russian and Spanish endings, and with typos
    return TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 5), sublinear_tf=True)


def logreg():
    return LogisticRegression(C=10, max_iter=2000)


def candidates() -> dict:
    return {
        "always the same answer": DummyClassifier(),
        "words + naive Bayes": make_pipeline(words(), ComplementNB()),
        "words + logistic regression": make_pipeline(words(), logreg()),
        "characters + logistic regression": build_model(),
        "words and characters + logistic regression": make_pipeline(make_union(words(), chars()), logreg()),
    }


def build_model():
    """The candidate with the best cross-validated score."""
    return make_pipeline(chars(), logreg())


def compare(train: pd.DataFrame) -> dict:
    folds = RepeatedStratifiedKFold(n_splits=5, n_repeats=4, random_state=42)
    result = {}
    for name, model in candidates().items():
        scores = cross_val_score(model, train["text"], train["label"], cv=folds, scoring="f1_macro")
        result[name] = round(float(scores.mean()), 3)
        print(f"{result[name]:.3f} ± {scores.std():.3f}  {name}")
    return result


def evaluate(model, test: pd.DataFrame) -> dict:
    predicted = model.predict(test["text"])
    right = predicted == test["label"]
    return {
        "accuracy": round(float(accuracy_score(test["label"], predicted)), 3),
        "f1_macro": round(float(f1_score(test["label"], predicted, average="macro")), 3),
        "accuracy_by_language": {k: round(float(v), 3) for k, v in right.groupby(test["lang"]).mean().items()},
    }


def main():
    train, test = load("train"), load("test")
    print("Cross-validated macro F1 on the training set")
    cv = compare(train)
    if "--compare" in sys.argv:
        return

    model = build_model().fit(train["text"], train["label"])
    metrics = {"train_size": len(train), "test_size": len(test), "cv_f1_macro": cv, "test": evaluate(model, test)}

    predicted = model.predict(test["text"])
    print("\nTest set\n" + classification_report(test["label"], predicted, digits=3))
    print("Rows: true label, columns: prediction,", LABELS)
    print(confusion_matrix(test["label"], predicted, labels=LABELS))

    joblib.dump(model, MODEL_PATH)
    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n", encoding="utf-8")
    print(f"\nSaved {MODEL_PATH.name} and {METRICS_PATH.name}")


if __name__ == "__main__":
    main()
