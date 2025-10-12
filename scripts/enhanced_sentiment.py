"""
Enhanced sentiment analysis using NLTK with context-aware analysis.
Supports both single text and batch file processing with percentage charts.
"""

import nltk
import pandas as pd
import numpy as np
from typing import Dict, List, Tuple, Union
import re
from collections import Counter
import json

# Download required NLTK data
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')

try:
    nltk.data.find('corpora/vader_lexicon')
except LookupError:
    nltk.download('vader_lexicon')

try:
    nltk.data.find('taggers/averaged_perceptron_tagger')
except LookupError:
    nltk.download('averaged_perceptron_tagger')

try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')

from nltk.sentiment import SentimentIntensityAnalyzer
from nltk.tokenize import sent_tokenize, word_tokenize
from nltk.corpus import stopwords
from nltk.tag import pos_tag

class EnhancedSentimentAnalyzer:
    def __init__(self):
        self.sia = SentimentIntensityAnalyzer()
        self.stop_words = set(stopwords.words('english'))
        
    def analyze_single_text(self, text: str) -> Dict:
        """Analyze sentiment of a single text with context awareness."""
        if not text or not text.strip():
            return {
                "label": "Neutral",
                "confidence": 0.0,
                "scores": {"positive": 0.0, "neutral": 1.0, "negative": 0.0, "compound": 0.0},
                "sentence_breakdown": [],
                "key_phrases": {"positive": [], "negative": []}
            }
        
        # Sentence-level analysis for better context
        sentences = sent_tokenize(text)
        sentence_scores = []
        
        for sentence in sentences:
            scores = self.sia.polarity_scores(sentence)
            sentence_scores.append({
                "sentence": sentence,
                "scores": scores,
                "label": self._get_label_from_compound(scores['compound'])
            })
        
        # Overall text analysis
        overall_scores = self.sia.polarity_scores(text)
        overall_label = self._get_label_from_compound(overall_scores['compound'])
        
        # Extract key phrases
        key_phrases = self._extract_key_phrases(text)
        
        return {
            "label": overall_label,
            "confidence": abs(overall_scores['compound']),
            "scores": {
                "positive": overall_scores['pos'],
                "neutral": overall_scores['neu'],
                "negative": overall_scores['neg'],
                "compound": overall_scores['compound']
            },
            "sentence_breakdown": sentence_scores,
            "key_phrases": key_phrases
        }
    
    def analyze_batch(self, texts: List[str]) -> Dict:
        """Analyze multiple texts and return aggregated results with percentages."""
        if not texts:
            return {
                "total_count": 0,
                "percentages": {"positive": 0, "neutral": 0, "negative": 0},
                "overall_sentiment": "Neutral",
                "individual_results": []
            }
        
        results = []
        sentiment_counts = {"Positive": 0, "Neutral": 0, "Negative": 0}
        
        for text in texts:
            if text and text.strip():
                result = self.analyze_single_text(text)
                results.append(result)
                sentiment_counts[result["label"]] += 1
        
        total = len(results)
        if total == 0:
            return {
                "total_count": 0,
                "percentages": {"positive": 0, "neutral": 0, "negative": 0},
                "overall_sentiment": "Neutral",
                "individual_results": []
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
    
    def _get_label_from_compound(self, compound: float) -> str:
        """Convert compound score to sentiment label."""
        if compound >= 0.05:
            return "Positive"
        elif compound <= -0.05:
            return "Negative"
        else:
            return "Neutral"
    
    def _extract_key_phrases(self, text: str) -> Dict[str, List[str]]:
        """Extract key positive and negative phrases."""
        words = word_tokenize(text.lower())
        tagged_words = pos_tag(words)
        
        # Filter for meaningful words (adjectives, adverbs, verbs)
        meaningful_words = [
            word for word, pos in tagged_words 
            if pos.startswith(('JJ', 'RB', 'VB')) and word not in self.stop_words
        ]
        
        positive_phrases = []
        negative_phrases = []
        
        for word in meaningful_words:
            scores = self.sia.polarity_scores(word)
            if scores['compound'] > 0.1:
                positive_phrases.append(word)
            elif scores['compound'] < -0.1:
                negative_phrases.append(word)
        
        return {
            "positive": positive_phrases[:10],  # Top 10
            "negative": negative_phrases[:10]   # Top 10
        }

# Global analyzer instance
analyzer = EnhancedSentimentAnalyzer()

def analyze_text(text: str) -> str:
    """Analyze single text and return JSON string."""
    result = analyzer.analyze_single_text(text)
    return json.dumps(result)

def analyze_file_content(content: str, file_type: str = "txt") -> str:
    """Analyze file content and return JSON string with percentages."""
    texts = []
    
    if file_type.lower() == "csv":
        try:
            # Try to parse as CSV
            import io
            df = pd.read_csv(io.StringIO(content))
            # Use the first text column found
            for col in df.columns:
                if df[col].dtype == 'object':
                    texts = df[col].dropna().astype(str).tolist()
                    break
        except Exception:
            # If CSV parsing fails, treat as plain text
            texts = [line.strip() for line in content.split('\n') if line.strip()]
    else:
        # Plain text file - split by lines
        texts = [line.strip() for line in content.split('\n') if line.strip()]
    
    result = analyzer.analyze_batch(texts)
    return json.dumps(result)

if __name__ == "__main__":
    # Test the analyzer
    test_text = "I love this product! It's amazing and works perfectly. However, the price is a bit high."
    result = analyze_text(test_text)
    print("Single text analysis:")
    print(result)
    
    # Test batch analysis
    test_texts = [
        "This is great!",
        "I hate this product.",
        "It's okay, nothing special.",
        "Amazing quality and fast delivery!",
        "Terrible customer service."
    ]
    batch_result = analyzer.analyze_batch(test_texts)
    print("\nBatch analysis:")
    print(json.dumps(batch_result, indent=2))
