(() => {
  const {dice,meshes,add,mul,dot,cross,unit} = DiceGeometry;
  const canvas = document.querySelector('canvas');
  let ctx = canvas.getContext('2d');
  const nav = document.querySelector('#dice');
  const table = document.querySelector('.table');
  const skip = document.querySelector('#skip');
  const reveal = document.querySelector('#reveal');
  const range = document.querySelector('#range');
  const oddsForm = document.querySelector('#odds-form');
  const oddsTarget = document.querySelector('#odds-target');
  const oddsResult = document.querySelector('#odds-result');
  let oddsRequest = 0;
  let oddsTotals;
  let finishCurrent;
  const combos = document.querySelector('#combos');
  const rollButton = document.querySelector('#roll');
  const dieName = document.querySelector('#die-name');
  const value = document.querySelector('#value');
  const skin = DiceSkins.standard;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const images = new Map();
  const up = [0,1,0];
  const front = [0,0,1];
  const size = 256;
  let pieces = [];
  let rolling = false;

  const axisAngle = (axis, angle) => [...mul(axis,Math.sin(angle/2)),Math.cos(angle/2)];
  function multiply(a,b) {
    const av = a.slice(0,3), bv = b.slice(0,3);
    return [...add(add(mul(bv,a[3]),mul(av,b[3])),cross(av,bv)),a[3]*b[3]-dot(av,bv)];
  }
  function rotate([qx,qy,qz,qw],[x,y,z]) {
    const tx = 2*(qy*z-qz*y);
    const ty = 2*(qz*x-qx*z);
    const tz = 2*(qx*y-qy*x);
    return [x+qw*tx+qy*tz-qz*ty,y+qw*ty+qz*tx-qx*tz,z+qw*tz+qx*ty-qy*tx];
  }
  function pose(face) {
    const n = face.normal;
    const align = n[2]<-.999999 ? axisAngle(up,Math.PI) : unit([...cross(n,front),1+n[2]]);
    const right = rotate(align,face.right);
    const upright = multiply(axisAngle(front,-Math.atan2(right[1],right[0])),align);
    return multiply(axisAngle(unit([1,-.5,0]),.22),upright);
  }
  function mixRotation(a,b,t) {
    let cosine = dot(a,b);
    if (cosine<0) { b = mul(b,-1); cosine = -cosine; }
    if (cosine>.9995) return unit(add(mul(a,1-t),mul(b,t)));
    const angle = Math.acos(cosine);
    return mul(add(mul(a,Math.sin((1-t)*angle)),mul(b,Math.sin(t*angle))),1/Math.sin(angle));
  }
  function texture(url) {
    if (!url) return null;
    if (!images.has(url)) {
      const image = new Image();
      images.set(url,image);
      image.onload = () => { draw(); globalThis.DiceEditor?.preview(); };
      image.src = url;
    }
    const image = images.get(url);
    return image.complete && image.naturalWidth ? image : null;
  }

  function draw() {
    const {width,height} = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const dpr = window.devicePixelRatio || 1;
    const pixelWidth = Math.round(width*dpr), pixelHeight = Math.round(height*dpr);
    if (canvas.width!==pixelWidth || canvas.height!==pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    ctx.setTransform(pixelWidth/width,0,0,pixelHeight/height,0,0);
    ctx.clearRect(0,0,width,height);
    if (!pieces.length) return;
    const usableHeight = Math.max(1,height-156);
    const columns = Math.min(pieces.length,Math.max(1,Math.ceil(Math.sqrt(pieces.length*width/usableHeight))));
    const rows = Math.ceil(pieces.length/columns);
    const cellWidth = width/columns, cellHeight = usableHeight/rows;
    const radius = Math.min(cellWidth*.39,cellHeight*.40);
    pieces.forEach((piece,index) => {
      const row = Math.floor(index/columns);
      const inRow = Math.min(columns,pieces.length-row*columns);
      const cx = width/2+(index%columns-(inRow-1)/2)*cellWidth;
      const cy = 74+(row+.5)*cellHeight;
      drawDie(piece,cx,cy,radius);
    });
  }

  function drawOutline(points,color,width) {
    // The silhouette of a projected convex die is the hull of its projected vertices.
    const sorted = points.sort(([ax,ay],[bx,by]) => ax-bx || ay-by);
    function half(vertices) {
      const boundary = [];
      for (const point of vertices) {
        while (boundary.length>=2) {
          const [ax,ay] = boundary.at(-2), [bx,by] = boundary.at(-1);
          const [cx,cy] = point;
          if ((bx-ax)*(cy-ay)-(by-ay)*(cx-ax)>1e-8) break;
          boundary.pop();
        }
        boundary.push(point);
      }
      return boundary.slice(0,-1);
    }
    const boundary = [...half(sorted),...half(sorted.reverse())];
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    boundary.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  function drawHollowDie(orientation,project,scale) {
    const direction = rotate([-orientation[0],-orientation[1],-orientation[2],orientation[3]],front);
    const key = unit([-.5,.65,1]);
    const half = unit(add(key,front));
    const projectedVertices = new Map();
    const colorsByKind = new Map();
    function projectOnce(vertex) {
      if (!projectedVertices.has(vertex)) projectedVertices.set(vertex,project(rotate(orientation,vertex)));
      return projectedVertices.get(vertex);
    }
    function colorOnce(kind,normal) {
      const colors = colorsByKind.get(kind) ?? new Map();
      if (!colorsByKind.has(kind)) colorsByKind.set(kind,colors);
      if (!colors.has(normal)) {
        const rotatedNormal = rotate(orientation,normal);
        const diffuse = Math.max(0,dot(rotatedNormal,key));
        const specular = Math.max(0,dot(rotatedNormal,half))**10;
        const luster = kind==='inside' ? 23+28*diffuse :
          kind==='wall' ? 29+32*diffuse+20*specular : 35+40*diffuse+23*specular;
        colors.set(normal,'hsl('+(kind==='inside' ? 29 : 38)+' 18% '+Math.min(96,luster)+'%)');
      }
      return colors.get(normal);
    }
    HollowD20.visit(direction,({vertices,normal,kind,face}) => {
      const projected = vertices.map(projectOnce);
      ctx.beginPath();
      projected.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      ctx.closePath();
      ctx.fillStyle = colorOnce(kind,normal);
      ctx.fill();
      if (!face) return;

      // Paint each plate fragment in the original face frame, clipped to actual metal.
      ctx.save();
      ctx.clip();
      const [x,y] = project(rotate(orientation,face.center));
      const [rx,ry] = rotate(orientation,face.right);
      const [ux,uy] = rotate(orientation,face.up);
      const k = scale*face.extent/size;
      ctx.transform(rx*k,-ry*k,-ux*k,uy*k,x,y);
      const override = DiceCustom.face('d20',face.id);
      const images = skin.faces.d20 ?? {};
      const image = texture(override.image ?? images[face.id] ?? images.all);
      if (image) {
        ctx.drawImage(image,-size/2,-size/2,size,size);
      } else {
        const reflection = ctx.createLinearGradient(-80,-60,80,60);
        reflection.addColorStop(0,'#17100755');
        reflection.addColorStop(.47,'#fff6dd55');
        reflection.addColorStop(1,'#2c211461');
        ctx.fillStyle = reflection;
        ctx.fillRect(-size/2,-size/2,size,size);
      }
      const label = DiceCustom.label('d20',face);
      ctx.fillStyle = '#fff4d7';
      ctx.strokeStyle = '#251a13';
      ctx.lineWidth = 5;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 '+(label.length>2 ? 48 : 63)+'px system-ui, sans-serif';
      ctx.strokeText(label,0,0,95);
      ctx.fillText(label,0,0,95);
      if (label==='6' || label==='9') {
        ctx.fillStyle = '#251a13';
        ctx.fillRect(-12,32,24,5);
      }
      ctx.restore();
    });
  }

  function outlineDie(type,orientation,project,scale,special,focused) {
    if (!special && !focused) return;
    const colors = {both:'#efb578',repeat:'#f198a2',run:'#82d4bd'};
    const vertices = [...new Set(meshes[type].flatMap(face => face.vertices))];
    const points = vertices.map(vertex => project(rotate(orientation,vertex)));
    drawOutline(points,focused ? '#fff0cc' : colors[special],Math.max(focused ? 2.5 : 2,scale*.032));
  }

  function drawDie({type,orientation,spin=0,special,focused},cx,cy,radius) {
    const scale = radius*(type==='coin'?.77:1);
    const shadowY = cy+scale*1.08;
    const shadow = ctx.createRadialGradient(0,0,0,0,0,1);
    shadow.addColorStop(0,'#0009');
    shadow.addColorStop(1,'#0000');
    ctx.save();
    ctx.translate(cx,shadowY);
    ctx.scale(scale*.95,scale*.19);
    ctx.fillStyle = shadow;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();

    if (spin>0) {
      ctx.save();
      ctx.translate(cx,cy);
      ctx.rotate(spin*15);
      ctx.lineWidth = Math.max(1,scale*.025);
      ctx.strokeStyle = '#efd2a1';
      for (let i=0;i<3;i++) {
        ctx.globalAlpha = spin*(.22-i*.05);
        ctx.beginPath();
        ctx.arc(0,0,scale*(1.01+i*.075),i*.38,i*.38+1.35);
        ctx.stroke();
      }
      ctx.restore();
    }
    const project = ([x,y]) => [cx+x*scale,cy-y*scale];
    const light = unit([-.45,.75,1]);
    const [base,highlight,ink,border] = DiceCustom.palette(type) ?? (type==='coin' ? skin.coinColors : skin.colors);
    const faces = skin.faces[type] ?? {};
    const material = DiceCustom.get(type).material;
    if (type==='d20' && material==='hollow') {
      drawHollowDie(orientation,project,scale);
      outlineDie(type,orientation,project,scale,special,focused);
      return;
    }
    const halfLight = unit(add(light,front));
    for (const face of meshes[type]) {
      const normal = rotate(orientation,face.normal);
      if (normal[2]<=0) continue;
      const polygon = face.vertices.map(p => project(rotate(orientation,p)));
      ctx.beginPath();
      polygon.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      ctx.closePath();
      ctx.save();
      ctx.clip();
      const shade = Math.max(0,dot(normal,light));
      ctx.fillStyle = base;
      ctx.fill();
      const sheen = Math.max(0,dot(normal,halfLight));
      if (face.bevel) {
        ctx.fillStyle = highlight;
        ctx.globalAlpha = .12+.45*shade+(material==='metal'?.37*sheen**9:.1*sheen**9);
        ctx.fill();
        ctx.restore();
        continue;
      }
      const [x,y] = project(rotate(orientation,face.center));
      const [rx,ry] = rotate(orientation,face.right);
      const [ux,uy] = rotate(orientation,face.up);
      const k = scale*face.extent*2/size;
      ctx.save();
      ctx.transform(rx*k,-ry*k,-ux*k,uy*k,x,y);
      const override = DiceCustom.face(type,face.id);
      const label = DiceCustom.label(type,face);
      const image = texture(override.image ?? faces[face.id] ?? faces.all);
      if (image) {
        ctx.drawImage(image,-size/2,-size/2,size,size);
      } else {
        const gradient = ctx.createLinearGradient(-128,-128,128,128);
        gradient.addColorStop(0,highlight);
        gradient.addColorStop(1,base);
        ctx.fillStyle = gradient;
        ctx.fillRect(-128,-128,size,size);
      }
      if (material==='metal' || material==='gloss') {
        const metal = material==='metal';
        const reflection = ctx.createLinearGradient(-128,-110,128,110);
        const band = Math.max(.24,Math.min(.76,.5+normal[0]*.36-normal[1]*.16));
        const peak = metal ? .25+.6*sheen**7 : .12+.58*sheen**22;
        reflection.addColorStop(0,'#0005');
        reflection.addColorStop(band-(metal?.20:.12),'#fff0');
        reflection.addColorStop(band,'rgba(255,247,225,'+peak+')');
        reflection.addColorStop(band+(metal?.20:.12),'#fff0');
        reflection.addColorStop(1,metal ? '#0008' : '#0002');
        ctx.fillStyle = reflection;
        ctx.fillRect(-128,-128,size,size);
      }
      if (label!==null && (!image || override.image || override.number!==undefined)) {
        ctx.fillStyle = ink;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '700 '+(label.length>2 ? 43 : 58)+'px system-ui, sans-serif';
        if (image) {
          ctx.strokeStyle = base;
          ctx.lineWidth = 6;
          ctx.strokeText(label,0,0,100);
        }
        ctx.fillText(label,0,0,100);
        if (label==='6' || label==='9') ctx.fillRect(-11,36,22,3);
      }
      ctx.restore();
      ctx.fillStyle = 'rgba(0,0,0,'+(.47*(1-shade))+')';
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = border;
      ctx.globalAlpha = .11+.15*shade;
      ctx.lineWidth = .7;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    outlineDie(type,orientation,project,scale,special,focused);
  }


  const facesText = document.querySelector('#faces');
  const reset = document.querySelector('#reset');
  const summary = document.querySelector('#summary');
  const distributions = document.querySelector('#distributions');
  const history = document.querySelector('#history');
  const {types,maxDice} = DiceSession;
  const session = DiceSession.restore();
  let pool = DiceSession.parse(session.notation);
  const counts = {...pool.counts};
  const form = document.querySelector('#notation-form');
  const notation = document.querySelector('#notation');
  const status = document.querySelector('#pool-status');
  const presetName = document.querySelector('#preset-name');
  const presetList = document.querySelector('#preset-list');
  const presetSave = document.querySelector('#preset-save');
  const presetLoad = document.querySelector('#preset-load');
  const presetRemove = document.querySelector('#preset-remove');
  const exportButton = document.querySelector('#export-history');
  const sound = document.querySelector('#sound');
  const outcomes = Object.fromEntries(types.map(type => [type,dice[type].filter(face => face.label!==null)]));
  const controls = new Map(), panels = new Map();
  const name = type => type==='coin' ? '硬币' : type.toUpperCase();
  function element(tag,text='') {
    const item = document.createElement(tag);
    item.textContent = text;
    return item;
  }
  function updateControls() {
    rollButton.disabled = !pieces.length;
    skip.hidden = !rolling;
    rollButton.setAttribute('aria-disabled',String(rolling));
    reset.disabled = rolling || !session.entries.length;
    exportButton.disabled = !session.entries.length;
    form.querySelector('button').disabled = rolling;
    notation.disabled = rolling;
    presetSave.disabled = presetName.disabled = rolling;
    presetList.disabled = presetLoad.disabled = presetRemove.disabled = rolling || !session.presets.length;
    for (const [type,{minus,plus,count}] of controls) {
      minus.disabled = counts[type]===0;
      plus.disabled = pieces.length>=maxDice;
      minus.setAttribute('aria-disabled',String(rolling || minus.disabled));
      plus.setAttribute('aria-disabled',String(rolling || plus.disabled));
      count.textContent = counts[type];
    }
  }
  function preview() {
    table.classList.remove('settled');
    combos.replaceChildren();
    reveal.replaceChildren();
    pieces = types.flatMap(type => Array.from({length:counts[type]},
      () => ({type,orientation:pose(outcomes[type][0])})));
    updateRange();
    dieName.textContent = pieces.length ? pieces.length+' 枚待投' : '请选择骰子';
    value.textContent = '—';
    facesText.textContent = '';
    updateControls();
    draw();
  }
  function updateRange() {
    oddsRequest++;
    oddsTotals = undefined;
    oddsResult.textContent = '按当前生效的骰池和面值计算。';
    let low = 0, high = 0;
    let numeric = 0;
    for (const type of types) {
      if (type==='coin' || !counts[type]) continue;
      const labels = outcomes[type].map(face => Number(DiceCustom.label(type,face)));
      const used = pool.keep?.type===type ? pool.keep.amount : counts[type];
      low += Math.min(...labels)*used;
      high += Math.max(...labels)*used;
      numeric += counts[type];
    }
    range.textContent = numeric ? '数字骰合计范围 '+(low+pool.offset)+' 至 '+(high+pool.offset) :
      counts.coin ? '硬币共有 '+counts.coin+' 枚' : '';
  }
  function buildReveal(batch) {
    reveal.replaceChildren();
    for (const die of batch) {
      const button = element('button',name(die.type)+' · —');
      button.type = 'button';
      button.disabled = true;
      button.setAttribute('aria-pressed','false');
      button.addEventListener('click',() => {
        const active = !die.piece.focused;
        for (const item of batch) {
          item.piece.focused = active && item===die;
          item.button.setAttribute('aria-pressed',String(Boolean(item.piece.focused)));
        }
        draw();
      });
      die.button = button;
      reveal.append(button);
    }
  }
  function revealDie(die) {
    if (!die.button.disabled) return;
    die.button.textContent = name(die.type)+' · '+DiceCustom.label(die.type,die.face);
    die.button.disabled = false;
  }
  function showCombos(batch) {
    const {runs,repeats} = DiceCustom.combinations(batch.filter(die => die.kept));
    const runValues = new Set(runs.flat());
    const repeatedValues = new Set(repeats.map(([number]) => number));
    for (const die of batch) {
      if (die.type==='coin' || !die.kept) continue;
      const number = Number(DiceCustom.label(die.type,die.face));
      const run = runValues.has(number), repeat = repeatedValues.has(number);
      die.piece.special = run && repeat ? 'both' : run ? 'run' : repeat ? 'repeat' : '';
    }
    for (const run of runs) combos.append(combo('run','连号 · '+run.join('–')));
    for (const [number,count] of repeats) combos.append(combo('repeat','同点 · '+number+' × '+count));
    table.classList.add('settled');
  }
  function combo(kind,text) {
    const badge = element('span',text);
    badge.className = 'combo '+kind;
    return badge;
  }
  function record(batch) {
    const result = DiceSession.settle(batch.map(({type,face}) => ({type,label:DiceCustom.label(type,face)})),pool);
    result.rows.forEach((row,index) => {
      batch[index].kept = row.kept;
      if (!row.kept) {
        batch[index].button.classList.add('discarded');
        batch[index].button.textContent += ' · 舍弃';
      }
    });
    const entry = {...result,time:Date.now(),notation:DiceSession.format(pool),offset:pool.offset};
    session.entries.unshift(entry);
    session.entries.length = Math.min(session.entries.length,DiceSession.historyLimit);
    dieName.textContent = batch.length+' 枚已投';
    value.textContent = headline(entry);
    facesText.textContent = describe(entry);
    saveSession();
    renderHistory();
  }
  function headline(entry) {
    return entry.total===null && entry.rows.length===1 ? entry.rows[0].label :
      entry.total===null ? '硬币结果' : '合计 '+entry.total;
  }
  function describe(entry) {
    const groups = new Map();
    for (const {type,label,kept} of entry.rows) {
      if (!groups.has(type)) groups.set(type,[]);
      groups.get(type).push(label+(kept?'':'（舍弃）'));
    }
    const detail = [...groups].map(([type,labels]) => name(type)+' '+labels.join('、')).join(' ｜ ');
    return detail+(entry.offset ? ' ｜ 修正 '+(entry.offset>0?'+':'')+entry.offset : '');
  }
  function renderHistory() {
    history.replaceChildren();
    const frequencies = new Map();
    let rolled = 0;
    for (const entry of session.entries) {
      rolled += entry.rows.length;
      for (const {type,label} of entry.rows) {
        if (!frequencies.has(type)) frequencies.set(type,new Map());
        const hits = frequencies.get(type);
        hits.set(label,(hits.get(label) ?? 0)+1);
      }
    }
    for (const entry of session.entries.slice(0,15)) {
      const row = element('li');
      const line = element('strong',headline(entry)+' · '+entry.notation);
      const date = element('time',new Date(entry.time).toLocaleString('zh-CN',{hour12:false}));
      date.dateTime = new Date(entry.time).toISOString();
      row.append(line,date,element('div',describe(entry)));
      history.append(row);
    }
    summary.textContent = session.entries.length ? session.entries.length+' 轮投掷 · '+rolled+' 枚结果' : '尚无投掷记录';
    for (const [type,hits] of frequencies) {
      if (!panels.has(type)) {
        const panel = element('details');
        const heading = element('summary'), content = element('p');
        panel.append(heading,content);
        distributions.append(panel);
        panels.set(type,{heading,content});
      }
      const {heading,content} = panels.get(type);
      const count = [...hits.values()].reduce((sum,n) => sum+n,0);
      heading.textContent = name(type)+' · '+count+' 次';
      const currentLabels = outcomes[type].map(side => DiceCustom.label(type,side));
      const displayed = [...new Set([...currentLabels,...hits.keys()])];
      if (type!=='coin') displayed.sort((a,b) => Number(a)-Number(b));
      content.textContent = displayed.map(label => label+' × '+(hits.get(label) ?? 0)).join('　');
    }
  }
  function saveSession() {
    if (!DiceSession.persist(session)) status.textContent = '浏览器存储不可用，本次更改保留在当前页面。';
  }
  function applyPool(next) {
    pool = next;
    Object.assign(counts,next.counts);
    session.notation = DiceSession.format(pool) || '1d20';
    notation.value = DiceSession.format(pool);
    saveSession();
    preview();
  }
  function renderPresets(active='') {
    presetList.replaceChildren();
    for (const item of session.presets) {
      const option = element('option',item.name+' · '+item.notation);
      option.value = item.name;
      presetList.append(option);
    }
    if (session.presets.some(item => item.name===active)) presetList.value = active;
    updateControls();
  }
  function randomIndex(count) {
    const word = new Uint32Array(1);
    const limit = 2**32 - 2**32%count;
    do { crypto.getRandomValues(word); } while (word[0]>=limit);
    return word[0]%count;
  }
  function roll() {
    if (rolling || !pieces.length) return;
    DiceAudio.prepare();
    table.classList.remove('settled');
    combos.replaceChildren();
    for (const piece of pieces) {
      piece.special = '';
      piece.focused = false;
      piece.spin = 0;
    }
    const batch = pieces.map((piece,index) => {
      const faces = outcomes[piece.type];
      const face = faces[randomIndex(faces.length)];
      return {piece,type:piece.type,face,index,start:piece.orientation,target:pose(face),
        axis:unit([1,(randomIndex(17)-8)/10,.12]),delay:Math.min(index*23,185)};
    });
    buildReveal(batch);
    const finish = () => {
      finishCurrent = undefined;
      for (const die of batch) {
        die.piece.orientation = die.target;
        revealDie(die);
        die.piece.spin = 0;
      }
      rolling = false;
      record(batch);
      showCombos(batch);
      DiceEditor.lock(false);
      updateControls();
      draw();
    };
    if (reducedMotion.matches) {
      for (const die of batch) DiceAudio.hit(die.type,die.index,batch.length);
      finish();
      return;
    }
    rolling = true;
    finishCurrent = finish;
    DiceEditor.lock(true);
    facesText.textContent = '';
    value.textContent = '投掷中';
    updateControls();
    const started = performance.now();
    function frame(now) {
      if (finishCurrent!==finish) return;
      let finished = true;
      for (const die of batch) {
        const {spinProgress,rock,contact,finished:settled} = DiceMotion.sample(now-started-die.delay,die.type==='coin');
        if (contact && !die.playedSound) {
          die.playedSound = true;
          DiceAudio.hit(die.type,die.index,batch.length);
        }
        die.piece.spin = Math.sin(Math.PI*spinProgress);
        if (!settled) finished = false;
        else revealDie(die);
        const spin = axisAngle(die.axis,Math.PI*6*spinProgress);
        const rollingPose = multiply(spin,mixRotation(die.start,die.target,spinProgress));
        const recoil = axisAngle(unit(cross(die.axis,front)),rock*spinProgress);
        die.piece.orientation = multiply(recoil,rollingPose);
      }
      if (finished) { finish(); return; }
      draw();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  for (const type of types) {
    const wrapper = element('div'), stepper = element('div');
    wrapper.className = 'die-count';
    stepper.className = 'stepper';
    const minus = element('button','−'), plus = element('button','+'), count = element('span');
    minus.setAttribute('aria-label','减少 '+name(type));
    plus.setAttribute('aria-label','增加 '+name(type));
    for (const [button,delta] of [[minus,-1],[plus,1]]) {
      button.type = 'button';
      button.addEventListener('click',() => {
        if (rolling || button.disabled) return;
        const next = {...pool,counts:{...counts,[type]:counts[type]+delta}};
        if (next.keep?.type===type) {
          const count = next.counts[type];
          next.keep = count>0 ? {...next.keep,count,amount:Math.min(count,next.keep.amount)} : null;
        }
        if (types.every(id => id==='coin' || !next.counts[id])) next.offset = 0;
        status.textContent = '';
        applyPool(next);
      });
    }
    stepper.append(minus,count,plus);
    wrapper.append(element('strong',name(type)),stepper);
    nav.append(wrapper);
    controls.set(type,{minus,plus,count});
  }
  reset.addEventListener('click',() => {
    if (rolling || !session.entries.length || !confirm('清空全部投掷历史与统计？')) return;
    session.entries = [];
    panels.clear();
    distributions.replaceChildren();
    saveSession();
    renderHistory();
    updateControls();
  });
  exportButton.addEventListener('click',() => {
    if (!session.entries.length) return;
    const content = {version:1,entries:session.entries};
    const url = URL.createObjectURL(new Blob([JSON.stringify(content,null,2)],{type:'application/json'}));
    const link = element('a');
    link.href = url;
    link.download = 'westmarch-dice-history.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url),1000);
  });
  form.addEventListener('submit',event => {
    event.preventDefault();
    if (rolling) return;
    status.textContent = '';
    try {
      applyPool(DiceSession.parse(notation.value));
      roll();
    } catch (error) { status.textContent = error.message; }
  });
  presetSave.addEventListener('click',() => {
    if (rolling) return;
    status.textContent = '';
    const name = presetName.value.trim();
    if (!name) { status.textContent = '先填写预设名称。'; return; }
    try {
      const spec = DiceSession.format(DiceSession.parse(notation.value));
      const previous = session.presets.find(item => item.name===name);
      if (previous) previous.notation = spec;
      else {
        if (session.presets.length>=30) throw Error('最多可保存 30 个预设。');
        session.presets.push({name,notation:spec});
      }
      status.textContent = '已保存 '+name+'。';
      saveSession();
      renderPresets(name);
    } catch (error) { status.textContent = error.message; }
  });
  presetLoad.addEventListener('click',() => {
    if (rolling) return;
    const item = session.presets.find(preset => preset.name===presetList.value);
    if (item) {
      status.textContent = '已载入 '+item.name+'。';
      applyPool(DiceSession.parse(item.notation));
    }
  });
  presetRemove.addEventListener('click',() => {
    if (rolling) return;
    const name = presetList.value;
    session.presets = session.presets.filter(item => item.name!==name);
    status.textContent = '已删除 '+name+'。';
    saveSession();
    renderPresets();
  });
  sound.checked = !session.muted;
  sound.addEventListener('change',() => {
    session.muted = !sound.checked;
    saveSession();
  });
  const percent = new Intl.NumberFormat('zh-CN',{style:'percent',maximumSignificantDigits:4});
  oddsForm.addEventListener('submit',async event => {
    event.preventDefault();
    const target = Number(oddsTarget.value);
    if (!oddsTarget.value || !oddsTarget.checkValidity() || !Number.isInteger(target)) return;
    const request = ++oddsRequest;
    const faces = Object.fromEntries(types.filter(type => type!=='coin').map(type =>
      [type,outcomes[type].map(face => Number(DiceCustom.label(type,face)))]));
    oddsResult.textContent = '正在计算…';
    if (oddsTotals===undefined) {
      const calculation = DiceOdds.distribution(pool,faces);
      let step = calculation.next();
      while (!step.done) {
        await new Promise(resolve => setTimeout(resolve,0));
        if (request!==oddsRequest) return;
        step = calculation.next();
      }
      oddsTotals = step.value;
    }
    if (!oddsTotals) {
      oddsResult.textContent = '当前骰池只有硬币或为空，不产生数字总点数。';
      return;
    }
    const {atLeast,equal} = DiceOdds.chances(oddsTotals,target);
    oddsResult.textContent = '至少 '+target+'：'+percent.format(atLeast)+' ｜ 恰好 '+target+'：'+percent.format(equal);
  });
  rollButton.addEventListener('click',roll);
  skip.addEventListener('click',() => { if (finishCurrent) { finishCurrent(); rollButton.focus(); } });
  document.addEventListener('keydown',event => {
    if (event.code!=='Space' || event.defaultPrevented ||
        event.target.closest('button,input,textarea,select,summary,[contenteditable]')) return;
    event.preventDefault();
    if (!event.repeat) roll();
  });
  preview();
  new ResizeObserver(draw).observe(canvas);
  notation.value = session.notation;
  renderHistory();
  renderPresets();
  function previewFace(target,type,face) {
    if (!target.clientWidth || !target.clientHeight) return;
    const dpr = window.devicePixelRatio || 1;
    const w = target.clientWidth, h = target.clientHeight;
    target.width = Math.round(w*dpr);
    target.height = Math.round(h*dpr);
    const previous = ctx;
    ctx = target.getContext('2d');
    try {
      ctx.scale(dpr,dpr);
      drawDie({type,orientation:pose(face)},w/2,h*.47,Math.min(w*.32,h*.33));
    } finally { ctx = previous; }
  }
  globalThis.DiceRoller = {refreshSkin() { updateRange(); draw(); },previewFace};
})();




