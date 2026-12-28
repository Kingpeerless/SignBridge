#!/bin/bash
set -e
cd "$(dirname "$0")"
if ! command -v node >/dev/null && [[ -s $HOME/.nvm/nvm.sh ]]; then source "$HOME/.nvm/nvm.sh"; fi
if [[ ${1:-} != --demo ]]; then
 read -rs -p 'Sign-Speak secret key (Enter for practice): ' SIGN_SPEAK_API_KEY
 echo
fi
args=(--demo)
if [[ -n ${SIGN_SPEAK_API_KEY:-} && ${1:-} != --demo ]]; then args=(); fi
if command -v pactl >/dev/null && ! pactl list short sources | grep -qw sb_mic; then
 if old=$(pactl get-default-sink) && source_name=$(pactl get-default-source) && sink=$(pactl load-module module-null-sink sink_name=sb_voice sink_properties=device.description=SignBridge_Output); then
  cleanup(){
   if [[ -n ${mic:-} ]]; then pactl unload-module "$mic" || true; fi
   pactl unload-module "$sink" || true
  }
  trap cleanup EXIT
  trap 'exit 0' INT TERM HUP
  mic=$(pactl load-module module-remap-source master=sb_voice.monitor source_name=sb_mic source_properties=device.description=SignBridge_Mic) || echo 'Meeting mic unavailable.'
  pactl set-default-sink "$old"
  pactl set-default-source "$source_name"
 fi
fi
echo 'Open SignBridge in Chrome with Alt+Shift+S. Keep this window open. Ctrl+C stops the server.'
SIGN_SPEAK_API_KEY="${SIGN_SPEAK_API_KEY:-}" node server.mjs "${args[@]}" || read -rp 'Startup failed. Check Node 22, key and port 8796. Press Enter to close.'
