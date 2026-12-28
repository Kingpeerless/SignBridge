#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
python3 -m venv .kokoro
.kokoro/bin/python -m pip install kokoro-onnx==0.7.0
cd .kokoro
download(){
 if [[ -f $1 ]] && echo "$2  $1" | sha256sum -c --quiet; then return; fi
 curl -fL --retry 3 "$3/$1" -o "$1.part"
 echo "$2  $1.part" | sha256sum -c
 mv "$1.part" "$1"
}
download kokoro-v1.0.onnx 7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5 https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
download af_heart.bin d583ccff3cdca2f7fae535cb998ac07e9fcb90f09737b9a41fa2734ec44a8f0b https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/voices
download am_michael.bin 1d1f21dd8da39c30705cd4c75d039d265e9bc4a2a93ed09bc9e1b1225eb95ba1 https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/voices
download bf_emma.bin 669fe0647f9dd04fcab92f1439a40eeb4c8b4ab1f82e4996fe3d918ce4a63b73 https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/voices
bin/python - <<'PY'
import numpy as np
with open('voices.bin','wb') as out:
 np.savez(out,**{v:np.fromfile(v+'.bin',dtype='<f4').reshape(-1,1,256) for v in ['am_michael','af_heart','bf_emma']})
PY
echo 'Michael, Heart and Emma are ready.'
