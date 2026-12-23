#!/bin/bash

# 1. MediaFlow Proxy (Port 8888) පසුබිමේ ආරම්භ කිරීම
API_PASSWORD=${API_PASSWORD:-zinemax123} uvicorn mediaflow_proxy.main:app --host 0.0.0.0 --port 8888 --workers 1 &

# 2. TMDB-Embed-API (Render මගින් ලබා දෙන PORT එක හෝ 10000 මත) ආරම්භ කිරීම
cd /app/TMDB-Embed-API
API_PORT=${PORT:-10000} ENABLE_PROXY=true node apiServer.js
