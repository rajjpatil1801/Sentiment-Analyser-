"""
Sentimetry — Enhanced Streamlit sentiment analyzer using NLTK and VADER.
Now supports file uploads and batch analysis with percentage charts.

Run locally:
  streamlit run scripts/sentiment_app.py
"""

import streamlit as st
import pandas as pd
import numpy as np
from typing import List, Dict
from sentiment_core import analyze_text, analyze_batch
import io

# Page config
st.set_page_config(
    page_title="Sentimetry — Enhanced Sentiment Analyzer",
    page_icon="🛈",
    layout="wide",  # Changed to wide layout for better file analysis display
    initial_sidebar_state="collapsed",
)

# Inline styles (Color system: 5 total)
PRIMARY = "#06b6d4"  # cyan (brand)
NEUTRAL_BG = "#f8fafc"  # zinc-50
NEUTRAL_FG = "#0f172a"  # slate-900
POSITIVE = "#10b981"  # emerald-500
NEGATIVE = "#ef4444"  # rose-500

st.markdown(
    f"""
<style>
/* global */
html, body, [data-testid="stAppViewContainer"] {{
  color: {NEUTRAL_FG};
  background: white;
  font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Inter, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji";
  line-height: 1.5;
}}
/* header */
.header {{
  display: flex; align-items: center; gap: 12px; margin: 8px 0 16px;
}}
.brand-box {{
  width: 36px; height: 36px; display: grid; place-items: center;
  background: {PRIMARY}; color: white; border-radius: 8px; font-weight: 700; letter-spacing: 0.5px;
}}
.title {{
  margin: 0; font-size: 28px; font-weight: 700;
}}
.subtitle {{
  margin: 2px 0 0; color: #475569; font-size: 14px;
}}
/* card */
.card {{
  background: {NEUTRAL_BG}; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px;
}}
.card-section {{ margin-top: 12px; }}
.label-pill {{
  display: inline-flex; align-items: center; gap: 8px; padding: 8px 12px; border-radius: 999px; font-weight: 600; font-size: 14px;
}}
.label-positive {{ background: rgba(16,185,129,0.12); color: {POSITIVE}; }}
.label-negative {{ background: rgba(239,68,68,0.12); color: {NEGATIVE}; }}
.label-neutral {{ background: rgba(2,6,23,0.08); color: #0f172a; }}
.confidence-bar {{
  height: 10px; width: 100%; background: #e5e7eb; border-radius: 999px; overflow: hidden;
}}
.confidence-fill {{ height: 100%; background: {PRIMARY}; }}
.kchips {{ display: flex; flex-wrap: wrap; gap: 8px; }}
.kchip {{
  padding: 4px 10px; border-radius: 999px; font-size: 12px; border: 1px solid #e5e7eb; background: white;
}}
.footer-note {{ color: #64748b; font-size: 12px; }}
.counter {{ font-size: 12px; color: #64748b; margin-top: 6px; }}
</style>
    """,
    unsafe_allow_html=True,
)

# Header (no nav tabs, brand mark with capital "S")
st.markdown(
    """
<div class="header">
  <div class="brand-box">S</div>
  <div>
    <h1 class="title">Sentimetry</h1>
    <p class="subtitle">Analyze text sentiment instantly — Positive, Negative, or Neutral.</p>
  </div>
</div>
""",
    unsafe_allow_html=True,
)

# Stateful history
if "history" not in st.session_state:
    st.session_state.history: List[Dict] = []

# Tabs for text vs file analysis
tab1, tab2 = st.tabs(["Text Analysis", "File Analysis"])

with tab1:
    # Input card
    with st.container():
        st.markdown('<div class="card">', unsafe_allow_html=True)
        text = st.text_area(
            "Your text",
            placeholder="Type or paste a sentence, paragraph, tweet, or review...",
            height=140,
        )
        char_count = len(text or "")
        st.markdown(f'<div class="counter">{char_count} characters (no limit)</div>', unsafe_allow_html=True)

        cols = st.columns([1, 1, 2])
        analyze_clicked = cols[0].button("Analyze", type="primary", key="text_analyze")
        clear_clicked = cols[1].button("Clear", key="text_clear")

        if clear_clicked:
            text = ""
            st.rerun()

        result = None
        if analyze_clicked and text.strip():
            result = analyze_text(text)
            # Append to history (cap at 10)
            st.session_state.history.insert(0, {"text": text, "result": result})
            st.session_state.history = st.session_state.history[:10]

        # Results section
        if (not analyze_clicked and st.session_state.history) and "result" not in locals():
            # Show latest result if exists
            result = st.session_state.history[0]["result"]

        if result:
            label = result["label"]
            conf = result["confidence"]
            scores = result["scores"]
            top_pos = result["top_positive"]
            top_neg = result["top_negative"]

            pill_class = {
                "Positive": "label-positive",
                "Negative": "label-negative",
                "Neutral": "label-neutral",
            }.get(label, "label-neutral")

            st.markdown('<div class="card-section">', unsafe_allow_html=True)
            st.markdown(f'<div class="label-pill {pill_class}">{label} <span class="footer-note">confidence {conf:.2f}</span></div>', unsafe_allow_html=True)

            # Confidence bar
            fill_pct = max(0, min(100, int(conf * 100)))
            st.markdown(
                f'''
<div class="confidence-bar" aria-label="confidence">
  <div class="confidence-fill" style="width: {fill_pct}%"></div>
</div>
                ''',
                unsafe_allow_html=True,
            )

            # Per-class scores
            c1, c2, c3 = st.columns(3)
            c1.metric("Positive", f"{scores['positive']:.2f}")
            c2.metric("Neutral", f"{scores['neutral']:.2f}")
            c3.metric("Negative", f"{scores['negative']:.2f}")

            # Chart
            df = pd.DataFrame(
                {
                    "score": [scores["positive"], scores["neutral"], scores["negative"]],
                },
                index=["Positive", "Neutral", "Negative"],
            )
            st.bar_chart(df, height=180, use_container_width=True)

            # Keyword chips
            st.markdown("Top signals", help="From VADER lexicon; strongest words by valence.")
            st.markdown('<div class="kchips">', unsafe_allow_html=True)
            def chip_html(word: str, val: float) -> str:
                color = POSITIVE if val > 0 else NEGATIVE
                return f'<span class="kchip" style="border-color:{color}; color:{color}">{word} {val:+.2f}</span>'

            pos_html = " ".join([chip_html(w, v) for w, v in top_pos[:5]])
            neg_html = " ".join([chip_html(w, v) for w, v in top_neg[:5]])
            st.markdown(pos_html + " " + neg_html, unsafe_allow_html=True)
            st.markdown("</div>", unsafe_allow_html=True)  # kchips
            st.markdown("</div>", unsafe_allow_html=True)  # card-section

        st.markdown("</div>", unsafe_allow_html=True)  # card

with tab2:
    st.markdown("### File Analysis")
    st.markdown("Upload a .txt or .csv file to analyze multiple reviews at once.")
    
    uploaded_file = st.file_uploader(
        "Choose a file",
        type=['txt', 'csv'],
        help="TXT files: Each line will be analyzed as a separate review. CSV files: First text column will be used."
    )
    
    if uploaded_file is not None:
        try:
            # Read file content
            if uploaded_file.type == "text/plain":
                content = str(uploaded_file.read(), "utf-8")
                texts = [line.strip() for line in content.split('\n') if line.strip()]
            else:  # CSV
                df = pd.read_csv(uploaded_file)
                # Use the first text column found
                text_column = None
                for col in df.columns:
                    if df[col].dtype == 'object':
                        text_column = col
                        break
                
                if text_column:
                    texts = df[text_column].dropna().astype(str).tolist()
                else:
                    st.error("No text column found in CSV file")
                    texts = []
            
            if texts:
                st.success(f"Loaded {len(texts)} reviews from {uploaded_file.name}")
                
                if st.button("Analyze File", type="primary"):
                    with st.spinner("Analyzing reviews..."):
                        batch_result = analyze_batch(texts)
                    
                    # Display results
                    col1, col2 = st.columns([1, 1])
                    
                    with col1:
                        st.markdown("### Overall Results")
                        st.metric("Total Reviews", batch_result["total_count"])
                        st.metric("Overall Sentiment", batch_result["overall_sentiment"])
                        
                        # Percentage breakdown
                        st.markdown("### Sentiment Distribution")
                        perc = batch_result["percentages"]
                        st.metric("Positive", f"{perc['positive']}%")
                        st.metric("Neutral", f"{perc['neutral']}%")
                        st.metric("Negative", f"{perc['negative']}%")
                    
                    with col2:
                        st.markdown("### Percentage Chart")
                        chart_data = pd.DataFrame({
                            'Sentiment': ['Positive', 'Neutral', 'Negative'],
                            'Percentage': [perc['positive'], perc['neutral'], perc['negative']]
                        })
                        st.bar_chart(chart_data.set_index('Sentiment'), height=300)
                    
                    # Individual results (first 10)
                    st.markdown("### Sample Results (First 10)")
                    for i, result in enumerate(batch_result["individual_results"][:10]):
                        with st.expander(f"Review {i+1}: {result['label']} ({result['confidence']:.2f})"):
                            if i < len(texts):
                                st.write(f"**Text:** {texts[i][:200]}{'...' if len(texts[i]) > 200 else ''}")
                            st.write(f"**Sentiment:** {result['label']}")
                            st.write(f"**Confidence:** {result['confidence']:.3f}")
                            if result['top_positive']:
                                st.write(f"**Positive keywords:** {', '.join([w for w, _ in result['top_positive'][:5]])}")
                            if result['top_negative']:
                                st.write(f"**Negative keywords:** {', '.join([w for w, _ in result['top_negative'][:5]])}")
        
        except Exception as e:
            st.error(f"Error processing file: {str(e)}")

# History
if st.session_state.history:
    st.write("Recent analyses")
    for item in st.session_state.history[:5]:
        txt = item["text"]
        res = item["result"]
        label = res["label"]
        compound = res["scores"]["compound"]
        st.caption(f"• {label} ({compound:+.2f}) — {txt[:100].strip() + ('…' if len(txt) > 100 else '')}")

# Footer note
st.markdown(
    """
<hr />
<p class="footer-note">
This demo uses the VADER lexicon-based sentiment analyzer for fast, lightweight results.
</p>
""",
    unsafe_allow_html=True,
)
