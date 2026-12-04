#!/bin/bash
# Double-click to start the local preview of theme/ on http://localhost:8080
cd "$(dirname "$0")/.." || exit 1
node tools/serve.mjs 8080
