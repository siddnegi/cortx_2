#!/bin/bash
# Streamlit Dashboard Launcher for PM2
# This script ensures proper environment activation

cd /root/cortx
source venv/bin/activate
exec streamlit run dashboard.py --server.port=9000 --server.address=0.0.0.0 --server.headless=true
