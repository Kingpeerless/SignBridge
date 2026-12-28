import os, signal, ctypes
def follow_parent():
    if ctypes.CDLL(None).prctl(1,signal.SIGTERM,0,0,0)!=0 or os.getppid()==1: os._exit(1)
follow_parent()
import sys, json, subprocess
from vosk import Model, KaldiRecognizer, SetLogLevel
SetLogLevel(-1)
r = KaldiRecognizer(Model('.captions/vosk-model-small-en-us-0.15'),16000)
def listen(stream):
    last = ''
    print('{"ready":true}',flush=True)
    while chunk := stream.read(3200):
        peak = max(map(abs,memoryview(chunk).cast("h")))
        print(json.dumps(dict(level=min(1, (peak/24000)**0.65))),flush=True)
        if r.AcceptWaveform(chunk):
            print(json.dumps(dict(final=json.loads(r.Result())['text'])),flush=True)
            last = ''
        else:
            text = json.loads(r.PartialResult())['partial']
            if text != last:
                print(json.dumps(dict(partial=text)),flush=True)
                last = text
    print(json.dumps(dict(final=json.loads(r.FinalResult())['text'])),flush=True)
if '--test' in sys.argv:
    listen(sys.stdin.buffer)
else:
    sink = subprocess.check_output(['pactl','get-default-sink'],text=True,timeout=4).strip()
    if not sink or sink=='sb_voice':
        sys.exit(2)
    with subprocess.Popen(['parec','--device='+sink+'.monitor','--raw','--channels=1','--format=s16le','--rate=16000','--latency-msec=100'],stdout=subprocess.PIPE,preexec_fn=follow_parent) as player:
        listen(player.stdout)
