#!/bin/bash
API_PASSWORD=${API_PASSWORD:-zinemax123} uvicorn mediaflow_proxy.main:app --host 0.0.0.0 --port 8888 --workers 1 &
cd /app/TMDB-Embed-API
API_PORT=${PORT:-7860} node apiServer.js
