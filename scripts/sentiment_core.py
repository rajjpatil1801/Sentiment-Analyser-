"""
Enhanced sentiment analysis core using NLTK and VADER.
Provides context-aware analysis with sentence-level breakdown.
"""

from __future__ import annotations
from typing import Dict, List, Tuple
import re
import nltk
from nltk.sentiment import SentimentIntensityAnalyzer
from nltk.tokenize import sent_tokenize, word_tokenize
from nltk.corpus import stopwords
from nltk.tag import pos_tag

# Download required NLTK data
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt', quiet=True)

try:
    nltk.data.find('corpora/vader_lexicon')
except LookupError:
    nltk.download('vader_lexicon', quiet=True)

try:
    nltk.data.find('taggers/averaged_perceptron_tagger')
except LookupError:
    nltk.download('averaged_perceptron_tagger', quiet=True)

try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords', quiet=True)

_analyzer: SentimentIntensityAnalyzer | None = None
_word_re = re.compile(r"\b[\w']+\b", re.UNICODE)

def _get_analyzer() -> SentimentIntensityAnalyzer:
    global _analyzer
    if _analyzer is None:
        _analyzer = SentimentIntensityAnalyzer()
    return _analyzer

def tokenize(text: str) -> List[str]:
    return [t.lower() for t in _word_re.findall(text or "")]

def top_keyword_signals(tokens: List[str], max_items: int = 8) -> Tuple[List[Tuple[str, float]], List[Tuple[str, float]]]:
    """
    Returns (positives, negatives) sorted by absolute valence using the VADER lexicon.
    """
    analyzer = _get_analyzer()
    lex = analyzer.lexicon
    scored: List[Tuple[str, float]] = []
    for t in tokens:
        if t in lex:
            scored.append((t, float(lex[t])))
    # Deduplicate by taking the max magnitude per token
    best: Dict[str, float] = {}
    for w, v in scored:
        if w not in best or abs(v) > abs(best[w]):
            best[w] = v
    pos = sorted([(w, v) for w, v in best.items() if v > 0], key=lambda x: -x[1])[:max_items]
    neg = sorted([(w, v) for w, v in best.items() if v < 0], key=lambda x: x[1])[:max_items]
    return pos, neg

def analyze_text(text: str) -> Dict:
    """Enhanced sentiment analysis with sentence-level breakdown and context awareness."""
    analyzer = _get_analyzer()
    
    if not text or not text.strip():
        return {
            "label": "Neutral",
            "confidence": 0.0,
            "scores": {"positive": 0.0, "neutral": 1.0, "negative": 0.0, "compound": 0.0},
            "top_positive": [],
            "top_negative": [],
            "tokens": [],
            "sentence_breakdown": []
        }
    
    try:
        sentences = sent_tokenize(text)
        sentence_scores = []
        
        for sentence in sentences:
            scores = analyzer.polarity_scores(sentence)
            sentence_scores.append({
                "sentence": sentence,
                "scores": scores,
                "label": _get_label_from_compound(scores['compound'])
            })
    except:
        # Fallback if sentence tokenization fails
        sentences = [text]
        sentence_scores = []
    
    # Overall analysis
    scores = analyzer.polarity_scores(text)
    compound = float(scores["compound"])
    
    if compound >= 0.05:
        label = "Positive"
        confidence = compound
    elif compound <= -0.05:
        label = "Negative"
        confidence = -compound
    else:
        label = "Neutral"
        confidence = 1.0 - abs(compound)
    
    tokens = tokenize(text)
    top_pos, top_neg = top_keyword_signals(tokens)

    return {
        "label": label,
        "confidence": round(confidence, 3),
        "scores": {
            "positive": float(scores["pos"]),
            "neutral": float(scores["neu"]),
            "negative": float(scores["neg"]),
            "compound": compound,
        },
        "top_positive": top_pos,
        "top_negative": top_neg,
        "tokens": tokens,
        "sentence_breakdown": sentence_scores
    }

def _get_label_from_compound(compound: float) -> str:
    """Convert compound score to sentiment label."""
    if compound >= 0.05:
        return "Positive"
    elif compound <= -0.05:
        return "Negative"
    else:
        return "Neutral"

def analyze_batch(texts: List[str]) -> Dict:
    """Analyze multiple texts and return aggregated results with percentages."""
    if not texts:
        return {
            "total_count": 0,
            "percentages": {"positive": 0, "neutral": 0, "negative": 0},
            "overall_sentiment": "Neutral",
            "individual_results": [],
            "sentiment_distribution": {"Positive": 0, "Neutral": 0, "Negative": 0}
        }
    
    results = []
    sentiment_counts = {"Positive": 0, "Neutral": 0, "Negative": 0}
    
    for text in texts:
        if text and text.strip():
            result = analyze_text(text)
            results.append(result)
            sentiment_counts[result["label"]] += 1
    
    total = len(results)
    if total == 0:
        return {
            "total_count": 0,
            "percentages": {"positive": 0, "neutral": 0, "negative": 0},
            "overall_sentiment": "Neutral",
            "individual_results": [],
            "sentiment_distribution": {"Positive": 0, "Neutral": 0, "Negative": 0}
        }
    
    # Calculate percentages
    percentages = {
        "positive": round((sentiment_counts["Positive"] / total) * 100, 1),
        "neutral": round((sentiment_counts["Neutral"] / total) * 100, 1),
        "negative": round((sentiment_counts["Negative"] / total) * 100, 1)
    }
    
    # Determine overall sentiment
    max_sentiment = max(sentiment_counts, key=sentiment_counts.get)
    
    return {
        "total_count": total,
        "percentages": percentages,
        "overall_sentiment": max_sentiment,
        "individual_results": results,
        "sentiment_distribution": sentiment_counts
    }
