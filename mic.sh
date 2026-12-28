#!/bin/bash
set -eu
old=$(pactl get-default-sink)
source_name=$(pactl get-default-source)
sink=$(pactl load-module module-null-sink sink_name=sb_voice sink_properties=device.description=SignBridge_Output)
cleanup(){
 if [[ -n ${mic:-} ]]; then pactl unload-module "$mic" || true; fi
 pactl unload-module "$sink" || true
}
trap cleanup EXIT
trap 'exit 0' INT TERM
mic=$(pactl load-module module-remap-source master=sb_voice.monitor source_name=sb_mic source_properties=device.description=SignBridge_Mic)
pactl set-default-sink "$old"
pactl set-default-source "$source_name"
echo 'Choose SignBridge_Mic in your meeting. Keep system playback on headphones. Press Enter here to remove the devices.'
read -r
