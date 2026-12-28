#!/bin/bash
set -eu
cd "$(dirname "$0")"
python3 -m venv .voice
.voice/bin/python -m pip install 'piper-tts==1.9.2'
cd .voice
for name in en_US-amy-medium.onnx en_US-amy-medium.onnx.json; do
 curl --retry 3 -fLsS "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/amy/medium/$name" -o "$name.part"
done
sha256sum -c <<'HASH'
cf9ccdec59f05adee47173f6fb4d89e8b0c5f30c178748d2572fe4efd1d2724c  en_US-amy-medium.onnx.part
27490c2197e3e7b566b051fc0b1dae21200e72b44c209731419effdbbe0789e5  en_US-amy-medium.onnx.json.part
HASH
for f in en_US-amy-medium.onnx en_US-amy-medium.onnx.json; do mv "$f.part" "$f"; done
echo 'Amy is ready.'
