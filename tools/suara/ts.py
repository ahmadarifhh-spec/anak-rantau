import sherpa_onnx as S, numpy as np, time
B='model/'
def tts(n=4):
    D=B+'sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'
    return S.OfflineTts(S.OfflineTtsConfig(model=S.OfflineTtsModelConfig(supertonic=S.OfflineTtsSupertonicModelConfig(duration_predictor=D+'duration_predictor.int8.onnx',text_encoder=D+'text_encoder.int8.onnx',vector_estimator=D+'vector_estimator.int8.onnx',vocoder=D+'vocoder.int8.onnx',tts_json=D+'tts.json',unicode_indexer=D+'unicode_indexer.bin',voice_style=D+'voice.bin'),num_threads=n,provider='cpu')))
def buat(t,teks,sid,speed=1.,steps=8,lang='id'):
    g=S.GenerationConfig();g.sid=sid;g.num_steps=steps;g.speed=speed;g.extra['lang']=lang
    a=t.generate(teks,g);return np.array(a.samples,dtype=np.float32),a.sample_rate
def asr(n=4):
    D=B+'sherpa-onnx-whisper-small/small-'
    return S.OfflineRecognizer.from_whisper(encoder=D+'encoder.int8.onnx',decoder=D+'decoder.int8.onnx',tokens=D+'tokens.txt',language='id',task='transcribe',num_threads=n)
def dengar(r,x,sr):
    if sr!=16000:
        n=int(len(x)*16000/sr);k=np.ones(3)/3;x=np.interp(np.arange(n)*sr/16000,np.arange(len(x)),np.convolve(x,k,'same')).astype(np.float32)
    s=r.create_stream();s.accept_waveform(16000,np.concatenate([np.zeros(3200,np.float32),x,np.zeros(4800,np.float32)]));r.decode_stream(s);return s.result.text.strip()
def nada(x,sr):
    # F0 dengan autokorelasi: median dan sebaran (semiton)
    w=int(.04*sr);h=int(.01*sr);F=[]
    q=int(sr/11025);y=x[::q];sr2=sr/q;w=int(.045*sr2);h=int(.012*sr2);lo,hi=int(sr2/420),int(sr2/70)
    pk=np.sqrt((y**2).mean())
    for i in range(0,len(y)-w-hi,h):
        a=y[i:i+w]
        if np.sqrt((a**2).mean())<pk*.5: continue
        a=a-a.mean();c=np.correlate(y[i:i+w+hi]-y[i:i+w+hi].mean(),a,'valid')[:hi+1];c=c/(c[0]+1e-9)
        k=lo+int(np.argmax(c[lo:hi]))
        if c[k]>.6:F.append(sr2/k)
    if len(F)<5:return 0,0
    F=np.array(F);m=np.median(F);s=12*np.log2(F/m);s=s[abs(s)<9];return round(float(m)),round(float(s.std()),2)
