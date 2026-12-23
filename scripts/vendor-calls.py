"""The vendors' cries, spoken plainly; ballpark-sound.py then turns them into shouts.

  python3 -I scripts/vendor-calls.py <model folder> <tokenizer.json> <out folder>       (numpy, scipy, onnxruntime)

The voice is Kokoro-82M, an open speech model (Apache 2.0; hexgrad): the folder holds kokoro-quantized.onnx and voices/*.bin, taken from
the npm package expo-kokoro 1.1.9 (MIT), of which only those files are used. Nobody's real voice is imitated. The words are given as
sounds (IPA), because the model reads those."""
import sys, json, numpy as np, onnxruntime as ort
from scipy.io import wavfile
K, tok, out = sys.argv[1:4]; V = json.load(open(tok)); vocab = V['model']['vocab'] if 'model' in V else V
s = ort.InferenceSession(K + '/kokoro-quantized.onnx', providers=['CPUExecutionProvider']); print([(i.name, i.shape, i.type) for i in s.get_inputs()], [(o.name, o.shape) for o in s.get_outputs()])
CALLS = {
 'peanuts1': "pˈinˌʌts! ɡˈɛt jʊɹ pˈinˌʌts hˈɪɹ!", 'peanuts2': "pˈinˌʌts! hˈɑt ɹˈOstᵻd pˈinˌʌts!", 'peanuts3': "ɡˈɛt jʊɹ pˈinˌʌts!",
 'hotdogs1': "hˈɑt dˌɔɡz! ɡˈɛt jʊɹ hˈɑt dˌɔɡz hˈɪɹ!", 'hotdogs2': "hˈɑt dˌɔɡz! ɹˈɛd hˈɑt!",
 'beer1': "bˈɪɹ hˈɪɹ! ˈIs kˈOld bˈɪɹ!", 'beer2': "kˈOld bˈɪɹ! ɡˈɛt jʊɹ kˈOld bˈɪɹ hˈɪɹ!",
 'pop1': "ˈIs kˈOld pˈɑp hˈɪɹ! lˌɛmənˈAd!", 'score1': "skˈɔɹkˌɑɹdz! ɡˈɛt jʊɹ skˈɔɹkˌɑɹdz hˈɪɹ!", 'program1': "pɹˈOɡɹˌæmz! ɡˈɛt jʊɹ pɹˈOɡɹˌæmz!",
}
WHO = {'peanuts1': 'am_fenrir', 'peanuts2': 'am_puck', 'peanuts3': 'am_eric', 'hotdogs1': 'am_puck', 'hotdogs2': 'am_michael', 'beer1': 'am_fenrir', 'beer2': 'am_liam', 'pop1': 'am_eric', 'score1': 'am_michael', 'program1': 'am_adam'}
for n, p in CALLS.items():
    miss = [c for c in p if c not in vocab]; 
    if miss: print('not in vocabulary', n, miss)
    ids = [vocab[c] for c in p if c in vocab]; st = np.fromfile(f'{K}/voices/{WHO[n]}.bin', np.float32).reshape(-1, 256)[len(ids)][None]
    y = s.run(None, {'input_ids': np.array([[0, *ids, 0]], np.int64), 'style': st, 'speed': np.array([0.82], np.float32)})[0].ravel()
    wavfile.write(f'{out}/{n}.wav', 24000, (np.clip(y, -1, 1) * 32767).astype(np.int16)); print(n, WHO[n], round(len(y) / 24000, 2), 's peak', round(float(np.abs(y).max()), 2))
