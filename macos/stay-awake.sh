#!/bin/sh
set -eu

# Keep idle system sleep away. On AC power, -s also prevents system sleep.
# Display sleep is requested explicitly; display idle inhibition is intentionally not used.
CAFFEINATE_PID=

cleanup() {
    if [ -n "$CAFFEINATE_PID" ]; then
        kill "$CAFFEINATE_PID" 2>/dev/null || true
        wait "$CAFFEINATE_PID" 2>/dev/null || true
    fi
}

trap cleanup EXIT
trap 'exit 0' INT TERM

command -v caffeinate >/dev/null 2>&1 || {
    echo 'caffeinate not found. This script requires macOS.' >&2
    exit 1
}
command -v pmset >/dev/null 2>&1 || {
    echo 'pmset not found. This script requires macOS.' >&2
    exit 1
}

caffeinate -i -s &
CAFFEINATE_PID=$!

pmset displaysleepnow
echo 'ابق مستيقظاً / Stay awake. Screen off; idle sleep inhibited. Press Ctrl+C to cancel.'

while kill -0 "$CAFFEINATE_PID" 2>/dev/null; do
    sleep 5
    if kill -0 "$CAFFEINATE_PID" 2>/dev/null; then
        pmset displaysleepnow
    fi
done
