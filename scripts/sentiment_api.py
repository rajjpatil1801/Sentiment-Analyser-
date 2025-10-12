"""
FastAPI service for sentiment analysis using NLTK and VADER.
Run with: python scripts/sentiment_api.py
"""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Dict
import uvicorn
from sentiment_core import analyze_text, analyze_batch

app = FastAPI(title="Sentiment Analysis API", version="1.0.0")

class TextRequest(BaseModel):
    text: str

class BatchRequest(BaseModel):
    texts: List[str]

class SentimentResponse(BaseModel):
    sentiment: str
    confidence: float
    positive_words: List[str]
    negative_words: List[str]
    scores: Dict[str, float]

@app.post("/analyze", response_model=SentimentResponse)
async def analyze_sentiment(request: TextRequest):
    """Analyze sentiment of a single text."""
    try:
        result = analyze_text(request.text)
        
        return SentimentResponse(
            sentiment=result["label"],
            confidence=result["confidence"],
            positive_words=[word for word, _ in result["top_positive"]],
            negative_words=[word for word, _ in result["top_negative"]],
            scores=result["scores"]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/analyze-batch")
async def analyze_batch_sentiment(request: BatchRequest):
    """Analyze sentiment of multiple texts."""
    try:
        result = analyze_batch(request.texts)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}

if __name__ == "__main__":
    print("Starting Sentiment Analysis API on http://localhost:8000")
    print("Visit http://localhost:8000/docs for API documentation")
    uvicorn.run(app, host="0.0.0.0", port=8000)
