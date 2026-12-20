"""Render/Gunicorn web-service binding.

Render provides PORT at runtime. Binding to 0.0.0.0 is required for its
port scanner and reverse proxy to reach the Flask application.
"""
import os

bind = "0.0.0.0:" + os.environ.get("PORT", "10000")
workers = 1
accesslog = "-"
errorlog = "-"
