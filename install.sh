#!/bin/bash
set -eu
cd "$(dirname "$0")"
node -e 'if(parseInt(process.versions.node)<22)throw Error("Use Node 22 or newer")'
for cmd in ffmpeg python3 unzip curl pactl paplay parec; do command -v "$cmd" >/dev/null || { echo "Missing $cmd. See README."; exit 1; }; done
if [[ ! -f .kokoro/voices.bin ]]; then bash setup-kokoro.sh; fi
if [[ ! -f .captions/vosk-model-small-en-us-0.15/am/final.mdl ]]; then bash setup-captions.sh; fi
mkdir -p "$HOME/.local/share/applications"
python3 - <<'PY'
from pathlib import Path
import shlex
here=Path.cwd()
file=Path.home()/'.local/share/applications/signbridge.desktop'
wrapper=here/'open-signbridge'
wrapper.write_text('#!/bin/bash\nexport PATH='+shlex.quote(str(Path(__import__('shutil').which('node')).parent))+':"$PATH"\nexec bash '+shlex.quote(str(here/'launch.sh'))+'\n')
wrapper.chmod(0o700)
import urllib.parse
# Desktop entries expand percent codes even inside quoted paths.
path=str(wrapper).replace('%','%%')
if any(x in path for x in ['"',chr(92),'$','`','\n']): raise SystemExit('Move to a simple folder name and retry.')
file.write_text('[Desktop Entry]\nName=SignBridge\nType=Application\nTerminal=true\nIcon=audio-input-microphone\nCategories=Utility;Accessibility;\nExec="'+path+'"\n')
PY
echo 'Ready. Search for SignBridge in the Mint menu. Load the extension folder once in Chrome.'
