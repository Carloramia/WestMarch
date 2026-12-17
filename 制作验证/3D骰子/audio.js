// ZzFX-inspired procedural synthesis: a short attack followed by a decaying tone/noise mix.
(() => {
  let context;
  let output;
  const toggle = document.querySelector('#sound');
  function prepare() {
    if (!toggle.checked) return;
    try {
      if (!context) {
        context = new AudioContext();
        const limiter = context.createDynamicsCompressor();
        output = context.createGain();
        output.gain.value = .45;
        output.connect(limiter).connect(context.destination);
      }
      context.resume().catch(() => {});
    } catch {}
  }
  toggle.addEventListener('change',() => {
    if (output) output.gain.value = toggle.checked ? .45 : 0;
  });
  function hit(type,index,count) {
    if (!toggle.checked || context?.state!=='running') return;
    const metallic = type==='coin';
    const duration = metallic ? .13 : .075;
    const pitch = metallic ? 1250 : 225;
    const buffer = context.createBuffer(1,Math.ceil(context.sampleRate*duration),context.sampleRate);
    const samples = buffer.getChannelData(0);
    const volume = .26/Math.sqrt(count);
    const frequency = pitch*(1+(index%5)*.038);
    for (let i=0;i<samples.length;i++) {
      const t = i/context.sampleRate;
      const envelope = Math.min(1,t/.002)*Math.exp(-t/(duration*.19))*(1-t/duration);
      const tone = Math.sin(2*Math.PI*frequency*t)
        + (metallic ? .5*Math.sin(2*Math.PI*frequency*2.71*t) : 0);
      const noise = (Math.random()*2-1)*(metallic?.15:.72);
      samples[i] = (tone+noise)*envelope*volume;
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(output);
    source.start();
  }
  globalThis.DiceAudio = {prepare,hit};
})();
