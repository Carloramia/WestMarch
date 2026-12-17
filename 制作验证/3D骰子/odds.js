(() => {
  const add = (map,key,weight) => map.set(key,(map.get(key) ?? 0)+weight);
  const choose = Array.from({length:25},(_,n) => {
    const row = [1];
    for (let k=1;k<=n;k++) row[k] = Math.round(row[k-1]*(n-k+1)/k);
    return row;
  });

  function grouped(values) {
    const items = new Map();
    for (const value of values) add(items,value,1);
    return items;
  }

  // Count rolls by descending/ascending face value, so the first k assigned dice are kept.
  function* keptTotals(values,count,keep) {
    const faces = [...grouped(values)].sort(([a],[b]) => (keep.highest ? b-a : a-b));
    const completed = new Map();
    let current = Array.from({length:keep.amount},() => new Map());
    current[0].set(0,1);
    let remainingFaces = values.length;
    let operations = 0;
    for (const [value,multiplicity] of faces) {
      remainingFaces -= multiplicity;
      const next = Array.from({length:keep.amount},() => new Map());
      for (let assigned=0;assigned<current.length;assigned++) {
        const need = keep.amount-assigned;
        const remaining = count-assigned;
        for (const [total,weight] of current[assigned]) {
          for (let hits=0;hits<=remaining;hits++) {
            const ways = weight*choose[remaining][hits]*multiplicity**hits;
            if (hits<need && remainingFaces) {
              add(next[assigned+hits],total+hits*value,ways);
            } else if (hits>=need && (remainingFaces || hits===remaining)) {
              add(completed,total+need*value,ways*remainingFaces**(remaining-hits));
            }
            if (++operations%16384===0) yield;
          }
        }
      }
      current = next;
    }
    const totalWays = values.length**count;
    return new Map([...completed].map(([total,weight]) => [total,weight/totalWays]));
  }

  function* combine(left,right) {
    const result = new Map();
    let operations = 0;
    for (const [a,first] of left) {
      for (const [b,second] of right) {
        add(result,a+b,first*second);
        if (++operations%16384===0) yield;
      }
    }
    return result;
  }
  function* distribution(pool,faces) {
    let totals = new Map([[pool.offset,1]]);
    let numeric = false;
    for (const [type,count] of Object.entries(pool.counts)) {
      if (type==='coin' || !count) continue;
      numeric = true;
      const values = faces[type];
      if (pool.keep?.type===type && pool.keep.amount<count) {
        const kept = yield* keptTotals(values,count,pool.keep);
        totals = yield* combine(totals,kept);
      } else {
        const weights = new Map([...grouped(values)].map(([face,n]) => [face,n/values.length]));
        for (let i=0;i<count;i++) totals = yield* combine(totals,weights);
      }
    }
    return numeric ? totals : null;
  }
  function chances(totals,target) {
    let atLeast=0, equal=0;
    for (const [sum,probability] of totals) {
      if (sum>=target) atLeast += probability;
      if (sum===target) equal += probability;
    }
    return {atLeast:Math.min(1,atLeast),equal:Math.min(1,equal)};
  }
  globalThis.DiceOdds = {distribution,chances};
})();
