import json
import sys, wave
from pathlib import Path
from kokoro_onnx import Kokoro
import onnxruntime as rt

options = rt.SessionOptions()
options.intra_op_num_threads = 4
model = Kokoro.from_session(rt.InferenceSession('.kokoro/kokoro-v1.0.onnx', options), '.kokoro/voices.bin')
def render(folder,voice,rate):
    speed = {'am_michael':1.09, 'af_heart':1.08, 'bf_emma':1.06}[voice]
    text = Path(folder,'draft').read_text(encoding='utf8')
    samples, hz = model.create(text, voice=voice, speed=speed*float(rate),
                               lang='en-gb' if voice=='bf_emma' else 'en-us')
    with wave.open(str(Path(folder,'voice.wav')), 'wb') as out:
        out.setparams((1,2,hz,0,'NONE',''))
        out.writeframes((samples.clip(-1,1)*32000).astype('<i2').tobytes())
for request in sys.stdin:
    render(*json.loads(request))
    print("ok",flush=True)
