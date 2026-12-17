(() => {
  const types = Object.keys(DiceGeometry.dice);
  const maxDice = 24;
  const historyLimit = 200;
  const key = 'westmarch-dice-session-v1';
  const empty = () => Object.fromEntries(types.map(type => [type,0]));

  function parse(text) {
    const source = text.toLowerCase().replace(/\s+/g,'').replaceAll('−','-').replaceAll('硬币','c');
    if (!source || source.length>120) throw Error('请输入骰池，例如 2d6+d20+3、2d20kh1 或 3c。');
    const counts = empty();
    let offset = 0;
    let keep = null;
    const terms = source.match(/[+-]?[^+-]+/g) ?? [];
    if (terms.join('')!==source) throw Error('表达式中的加减号后需要一个骰项或整数。');
    for (const term of terms) {
      const die = /^\+?([1-9]\d*)?(d20|d12|d10|d8|d6|d4|c)(?:(kh|kl)([1-9]\d*))?$/.exec(term);
      if (die) {
        const type = die[2]==='c' ? 'coin' : die[2];
        const count = Number(die[1] ?? 1);
        counts[type] += count;
        if (die[3]) {
          const amount = Number(die[4]);
          if (keep || type==='coin' || amount>count) throw Error('保留项只能用于一个数字骰项，且数量不能超过该项骰数。');
          keep = {type,highest:die[3]==='kh',amount,count};
        }
      } else if (/^[+-]?\d{1,4}$/.test(term)) {
        offset += Number(term);
      } else {
        throw Error('无法识别 '+term+'。支持 D4、D6、D8、D10、D12、D20 和 C（硬币）。');
      }
    }
    const count = types.reduce((n,type) => n+counts[type],0);
    if (count<1 || count>maxDice) throw Error('每轮需有 1 到 '+maxDice+' 枚骰子。');
    if (Math.abs(offset)>999 || (count===counts.coin && offset!==0)) throw Error('修正值须在 -999 到 999 之间，纯硬币骰池不加修正值。');
    if (keep && counts[keep.type]!==keep.count) throw Error('带保留规则的骰种须合并写成一个骰项。');
    return {counts,offset,keep};
  }

  function format({counts,offset,keep}) {
    const terms = types.filter(type => counts[type]>0).map(type => {
      const suffix = type===keep?.type ? (keep.highest?'kh':'kl')+keep.amount : '';
      return counts[type]+(type==='coin'?'c':type)+suffix;
    });
    return terms.join('+')+(offset ? (offset>0?'+':'')+offset : '');
  }

  function settle(values,{keep,offset}) {
    const rows = values.map(result => ({...result,kept:true}));
    if (keep) {
      const direction = keep.highest ? -1 : 1;
      const candidates = rows.filter(result => result.type===keep.type);
      candidates.sort((a,b) => direction*(Number(a.label)-Number(b.label)));
      candidates.slice(keep.amount).forEach(result => { result.kept=false; });
    }
    const numeric = rows.filter(result => result.type!=='coin' && result.kept);
    const subtotal = numeric.length ? numeric.reduce((n,{label}) => n+Number(label),0) : null;
    return {rows,subtotal,total:subtotal===null ? null : subtotal+offset};
  }

  function restore() {
    const fallback = {notation:'1d20',presets:[],entries:[],muted:false};
    try {
      const raw = JSON.parse(localStorage.getItem(key));
      if (!raw || typeof raw!=='object') return fallback;
      let notation = fallback.notation;
      try { notation = format(parse(raw.notation)); } catch {}
      const presets = [];
      for (const preset of Array.isArray(raw.presets) ? raw.presets.slice(0,30) : []) {
        if (typeof preset?.name!=='string' || !preset.name.trim()) continue;
        try { presets.push({name:preset.name.trim().slice(0,32),notation:format(parse(preset.notation))}); } catch {}
      }
      const entries = Array.isArray(raw.entries) ? raw.entries.slice(0,historyLimit).filter(entry =>
        entry && Number.isFinite(entry.time) && Math.abs(entry.time)<8.64e15 &&
        typeof entry.notation==='string' && entry.notation.length<=120 &&
        Number.isInteger(entry.offset) && (entry.total===null || Number.isInteger(entry.total)) &&
        Array.isArray(entry.rows) && entry.rows.length<=maxDice && entry.rows.every(result =>
          types.includes(result?.type) && typeof result.label==='string' &&
          (result.type==='coin' ? ['正面','反面'].includes(result.label) : /^-?\d{1,3}$/.test(result.label)) &&
          typeof result.kept==='boolean')) : [];
      return {notation,presets,entries,muted:raw.muted===true};
    } catch { return fallback; }
  }

  function persist(state) {
    try { localStorage.setItem(key,JSON.stringify(state)); return true; }
    catch { return false; }
  }
  globalThis.DiceSession = {types,maxDice,historyLimit,parse,format,settle,restore,persist};
})();
