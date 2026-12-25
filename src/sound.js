let ctx,out,noise,music,last=0,live=false
function note(hz,len,level,type='sine'){
 if(!live||document.hidden)return
 const t=ctx.currentTime,g=ctx.createGain(),o=ctx.createOscillator()
 o.type=type;o.frequency.value=hz;o.connect(g);g.connect(out)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.026);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.start();o.stop(t+len)
}
function rustle(freq,len,level){
 if(!live||document.hidden)return
 const s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter(),t=ctx.currentTime
 s.buffer=noise;f.type='bandpass';f.frequency.value=freq
 s.connect(f);f.connect(g);g.connect(out);g.gain.setValueAtTime(level,t);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 s.start(t,Math.random()*.4,len)
}
export const sound={
 toggle(){
 if(!ctx){
 ctx=new AudioContext();out=ctx.createGain();out.gain.value=.5;out.connect(ctx.destination)
 noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
 const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=2*Math.random()-1
 const r=ctx.createConvolver(),b=ctx.createBuffer(2,ctx.sampleRate*2,ctx.sampleRate)
 for(let n=0;n<2;n++){const v=b.getChannelData(n);for(let i=0;i<v.length;i++)v[i]=(2*Math.random()-1)*(1-i/v.length)**4}
 r.buffer=b;out.connect(r);r.connect(ctx.destination)
 }
 live=!live
 if(live){
 ctx.resume()
 if(!music){
   music=new Audio('/audio/viaggio.mp3')
   music.loop=true;music.volume=.24
 }
 music.play().catch(()=>{})
 }else{music?.pause();ctx.suspend()}
 return live
 },
 paper(){rustle(3800,.4,.18)},
 walk(now,moving,near){
 if(!live)return
 if(moving&&now-last>440){last=now;note(84,.22,.11);rustle(480,.23,.22)}
 if(near&&Math.random()<.028)rustle(2300,.045,.11)
 }
}
