#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
python3 -m venv .captions
.captions/bin/python -m pip install vosk==0.3.45
cd .captions
model=vosk-model-small-en-us-0.15
curl -fL --retry 3 "https://alphacephei.com/vosk/models/$model.zip" -o "$model.zip"
echo "30f26242c4eb449f948e42cb302dd7a686cb29a3423a8367f99ff41780942498  $model.zip" | sha256sum -c
unzip -qo "$model.zip"
rm "$model.zip"
echo "English captions ready."
