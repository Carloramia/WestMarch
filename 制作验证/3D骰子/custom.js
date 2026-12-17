(() => {
  const key = 'westmarch-dice-custom-v1';
  let settings = {};
  try { settings = JSON.parse(localStorage.getItem(key) || '{}') ?? {}; } catch {}
  const palettes = {
    ruby: ['#5d292f','#a75e69','#ffecd9','#efafa3'],
    cobalt: ['#253c65','#647eae','#f6eddc','#c6daf4'],
    ivory: ['#ac9372','#f3dfba','#322117','#fff1cb'],
  };
  const get = type => settings[type] ?? {};
  const face = (type,id) => get(type).faces?.[id] ?? {};
  const label = (type,side) => face(type,side.id).number ?? side.label;
  const palette = type => palettes[get(type).palette];
  function update(type,patch) {
    settings[type] = {...get(type),...patch};
    try { localStorage.setItem(key,JSON.stringify(settings)); return true; }
    catch { return false; }
  }
  function combinations(batch) {
    const counts = new Map();
    for (const {type,face} of batch) {
      if (type==='coin') continue;
      const number = Number(label(type,face));
      counts.set(number,(counts.get(number) ?? 0)+1);
    }
    const repeats = [...counts].filter(([,count]) => count>=2).sort(([a],[b]) => a-b);
    const runs = [];
    let run = [];
    for (const number of [...counts.keys()].sort((a,b) => a-b)) {
      if (run.length && number!==run.at(-1)+1) {
        if (run.length>=3) runs.push(run);
        run = [];
      }
      run.push(number);
    }
    if (run.length>=3) runs.push(run);
    return {repeats,runs};
  }
  globalThis.DiceCustom = {get,face,label,palette,update,combinations};
})();
