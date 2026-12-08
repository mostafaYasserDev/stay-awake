#!/bin/sh
set -eu

# Experimental, untested. Requires root. Must run macos/stay-awake.sh separately.
# macOS clamshell mode may still require external power + external display for some Macs;
# `disablesleep` changes a system-wide pmset value temporarily and restores it on exit.

if [ "$(id -u)" -ne 0 ]; then
    echo 'This experimental lid-closed mode requires root. Re-run with sudo.' >&2
    exit 1
fi

command -v pmset >/dev/null 2>&1 || {
    echo 'pmset not found. This script requires macOS.' >&2
    exit 1
}

original=$(pmset -g 2>/dev/null | awk '$1 == "SleepDisabled" {print $2; exit}')
original=${original:-0}

restore() {
    pmset -a disablesleep "$original" 2>/dev/null || true
}

trap restore EXIT
trap 'exit 0' INT TERM

pmset -a disablesleep 1
echo 'Lid-closed sleep disabled temporarily. Press Ctrl+C to restore.'

# Wait without changing display. Run the screen-off/no-sleep script in another terminal.
while :; do
    sleep 86400
done
