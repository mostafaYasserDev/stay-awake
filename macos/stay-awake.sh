#!/bin/sh
set -eu

# ابق مستيقظاً / Stay awake
# Keep system awake; choose screen-off, screen-on, unchanged; always or timed.
# Display sleep is requested explicitly; display idle inhibition is used only for screen-on.
# Cancel with Ctrl+C; restores sleep inhibitor. No shutdown inhibit is claimed.

SCREEN_MODE=screen-auto
DURATION_MODE=always
DURATION_MINUTES=30
LANGUAGE=system
# Font / icon choice is available in GNOME preferences and native menu apps, not this shell CLI.

while [ "$#" -gt 0 ]; do
    case "$1" in
        --screen-mode|-s)
            SCREEN_MODE=${2:-screen-auto}
            shift 2
            ;;
        --mode|-m)
            DURATION_MODE=${2:-always}
            shift 2
            ;;
        --duration-minutes|-d)
            DURATION_MINUTES=${2:-30}
            shift 2
            ;;
        --language|-l)
            LANGUAGE=${2:-system}
            shift 2
            ;;
        --help|-h)
            echo 'Usage: stay-awake.sh [--screen-mode screen-auto|screen-off|screen-on|unchanged] [--mode always|timed] [--duration-minutes N] [--language system|ar|en]'
            exit 0
            ;;
        *)
            echo "Unknown argument: $1" >&2
            exit 1
            ;;
    esac
done

case "$SCREEN_MODE" in
    screen-auto|screen-off|screen-on|unchanged) ;;
    *) echo "Invalid screen mode: $SCREEN_MODE" >&2; exit 1 ;;
esac

case "$DURATION_MODE" in
    always|timed) ;;
    disable) DURATION_MODE=always ;;
    *) echo "Invalid duration mode: $DURATION_MODE" >&2; exit 1 ;;
esac

case "$DURATION_MINUTES" in
    ''|*[!0-9]*) echo "Duration must be a positive integer." >&2; exit 1 ;;
esac
if [ "$DURATION_MINUTES" -lt 1 ]; then DURATION_MINUTES=1; fi
if [ "$DURATION_MINUTES" -gt 10080 ]; then DURATION_MINUTES=10080; fi

case "$LANGUAGE" in
    system|ar|en) ;;
    *) echo "Invalid language: $LANGUAGE" >&2; exit 1 ;;
esac

CAFFEINATE_PID=
END_TIME=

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

CAFFEINATE_FLAGS='-i -s'
if [ "$SCREEN_MODE" = "screen-on" ]; then
    CAFFEINATE_FLAGS='-i -s -d'
fi

# `caffeinate` has no reliable shutdown inhibit; no shutdown claim is made.
# Word splitting here is intentional for CAFFEINATE_FLAGS (all values are internal).
# shellcheck disable=SC2086
caffeinate $CAFFEINATE_FLAGS &
CAFFEINATE_PID=$!

if [ "$DURATION_MODE" = "timed" ]; then
    END_TIME=$(( $(date +%s) + DURATION_MINUTES * 60 ))
fi

if [ "$SCREEN_MODE" = "screen-off" ]; then
    pmset displaysleepnow
fi

if [ "$LANGUAGE" = "ar" ]; then
    echo 'ابق مستيقظاً / Stay awake. لا نوم؛ اختيار الشاشة شغال. اضغط Ctrl+C للإلغاء.'
elif [ "$LANGUAGE" = "en" ]; then
    echo 'Stay awake. No sleep; screen policy active. Press Ctrl+C to cancel.'
else
    echo 'ابق مستيقظاً / Stay awake. No sleep; screen policy active. Press Ctrl+C to cancel.'
fi

while kill -0 "$CAFFEINATE_PID" 2>/dev/null; do
    if [ "$DURATION_MODE" = "timed" ]; then
        NOW=$(date +%s)
        if [ "$NOW" -ge "$END_TIME" ]; then
            break
        fi
    fi

    sleep 5

    if kill -0 "$CAFFEINATE_PID" 2>/dev/null; then
        if [ "$SCREEN_MODE" = "screen-off" ]; then
            if [ "$DURATION_MODE" = "timed" ] && [ "$(date +%s)" -ge "$END_TIME" ]; then
                break
            fi

            pmset displaysleepnow
        fi
    fi
done
