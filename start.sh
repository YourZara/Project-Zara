#!/usr/bin/env bash
# ==============================================================================
# PROJECT ZARA: SANCTUARY LAUNCHER
# Launch local offline-friendly server and open in default web browser
# ==============================================================================

PORT=8080
URL="http://localhost:${PORT}"

echo "🌌 Initializing Project Zara: The Digital Sanctuary..."
echo "🚀 Serving on ${URL}"
echo "✨ Press Ctrl+C anytime to stop."

# Open browser if available
if which xdg-open > /dev/null; then
  (sleep 0.8 && xdg-open "${URL}") &
elif which open > /dev/null; then
  (sleep 0.8 && open "${URL}") &
fi

python3 -m http.server ${PORT}
