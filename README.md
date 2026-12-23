# CiteRAG — Hybrid RAG Doc Analyzer & Eval Studio

A recruiter-ready Retrieval-Augmented Generation (RAG) workspace and evaluation benchmark studio built for zero-friction Vercel deployment.

## Architecture
1. **Document Ingestion & Sliding-Window Chunker**: Splits uploaded `.pdf` (via browser-side PDF.js page-by-page extraction), `.txt`/`.md` files or pasted multi-page documents into configurable word chunks with overlap.
2. **Hybrid Retriever (BM25 + TF-IDF Cosine Vector)**: Scores every chunk using tunable hybrid weighting (`α * Vector + (1 - α) * BM25`) with real-time query latency telemetry.
3. **Grounded Synthesis (`/api/rag-answer`)**: Sends Top-K chunks to a Vercel serverless Gemini endpoint (`GEMINI_API_KEY`) for concise cited answers (`[1]`, `[2]`), with seamless local extractive fallback when running offline or without a key.
4. **Eval & Benchmark Studio**: Runs a golden test suite to measure **Hit Rate @ K**, **MRR (Mean Reciprocal Rank)**, and **Avg Latency (ms)** across hyperparameter configurations, complete with Chart.js run comparisons and JSON report export.

## Deploy to Vercel in 2 Minutes
1. Push this folder to a new GitHub repository (e.g., `citerag-studio`).
2. Import the repository in Vercel (Framework Preset: **Other**).
3. *(Optional)* Add `GEMINI_API_KEY` in **Vercel Project Settings → Environment Variables** to enable live LLM synthesis (works out of the box even without a key via the local hybrid engine).
