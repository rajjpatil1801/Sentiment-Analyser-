# Usage:
#   python scripts/train_token_weights.py --url https://.../product_reviews500.csv --out app/data/sentiment-token-weights.json
# Notes:
#   - Requires scikit-learn (added to scripts/requirements.txt)
#   - Exports top n-gram weights per class as signed coefficients

import argparse
import json
import math
import os
from datetime import datetime

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report

def main():
  parser = argparse.ArgumentParser()
  parser.add_argument("--url", type=str, required=True, help="CSV URL with columns: id,text,label")
  parser.add_argument("--out", type=str, default="app/data/sentiment-token-weights.json", help="Output JSON path")
  parser.add_argument("--max_tokens", type=int, default=600, help="Tokens to export per class")
  args = parser.parse_args()

  print("[v0] Loading data from:", args.url)
  df = pd.read_csv(args.url)
  assert "text" in df.columns, "CSV must include 'text' column"
  assert "label" in df.columns, "CSV must include 'label' column"

  # Normalize labels to canonical set
  df["label"] = df["label"].str.strip().str.lower().map({
    "positive": "positive",
    "pos": "positive",
    "negative": "negative",
    "neg": "negative",
    "neutral": "neutral",
    "neu": "neutral",
  })
  df = df.dropna(subset=["text", "label"])
  print("[v0] Samples:", len(df))

  # Vectorize (unigrams + bigrams)
  vectorizer = TfidfVectorizer(ngram_range=(1, 2), min_df=2, max_features=30000, stop_words="english")
  X = vectorizer.fit_transform(df["text"].astype(str).values)
  y = df["label"].values

  # Train
  clf = LogisticRegression(max_iter=200, n_jobs=None, class_weight="balanced", multi_class="ovr", solver="liblinear")
  X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
  clf.fit(X_train, y_train)
  y_pred = clf.predict(X_test)
  print("[v0] Eval report:\n", classification_report(y_test, y_pred, digits=3))

  # Extract coefficients per class
  feature_names = vectorizer.get_feature_names_out()
  class_labels = clf.classes_.tolist()
  coef_by_class = {}
  for i, c in enumerate(class_labels):
    coef_by_class[c] = clf.coef_[i]

  def top_weights_for(label: str, k: int):
    if label not in coef_by_class:
      return []
    coefs = coef_by_class[label]
    # Sort by coefficient magnitude descending; preserve sign
    idx_sorted = coefs.argsort()[::-1]
    pairs = []
    for idx in idx_sorted[:k]:
      tok = feature_names[idx]
      w = float(coefs[idx])
      # Skip near-zero weights
      if abs(w) < 1e-6:
        continue
      pairs.append([tok, round(w, 6)])
    return pairs

  # Choose how many tokens to export per class
  k = args.max_tokens
  positive_pairs = top_weights_for("positive", k)
  negative_pairs = top_weights_for("negative", k)
  neutral_pairs  = top_weights_for("neutral",  k)

  out_obj = {
    "metadata": {
      "source": args.url,
      "createdAt": datetime.utcnow().isoformat() + "Z",
      "vectorizer": {
        "ngram_range": [1, 2],
        "min_df": 2,
        "stop_words": "english"
      },
      "model": "LogisticRegression(ovr, balanced)",
      "notes": "Signed coefficients per class; app adds weights into rule-based scorer."
    },
    "positive": positive_pairs,
    "negative": negative_pairs,
    "neutral": neutral_pairs
  }

  os.makedirs(os.path.dirname(args.out), exist_ok=True)
  with open(args.out, "w", encoding="utf-8") as f:
    json.dump(out_obj, f, ensure_ascii=False, indent=2)
  print("[v0] Exported token weights ->", args.out)

if __name__ == "__main__":
  main()
