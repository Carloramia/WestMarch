const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = file => fs.readFileSync(path.join(__dirname,file),'utf8');
const page = read('index.html');
const scripts = [...page.matchAll(/<script defer src="([^"]+)"/g)].map(match => match[1]);
const ids = [...page.matchAll(/\bid="([^"]+)"/g)].map(match => '#'+match[1]);

class Control {
  children = [];
  callbacks = new Map();
  attrs = new Map();
  classList = new Set();
  value = '';
  files = [];
  textContent = '';
  checked = true;
  className = '';
  disabled = false;
  append(...nodes) {
    this.children.push(...nodes);
    if (this.tag==='select' && !this.value) this.value = nodes[0]?.value ?? '';
  }
  prepend(node) { this.children.unshift(node); }
  replaceChildren() {
    this.children = [];
    if (this.tag==='select') this.value = '';
  }
  addEventListener(event,fn) { this.callbacks.set(event,fn); }
  setAttribute(key,value) { this.attrs.set(key,value); }
  removeAttribute(key) { this.attrs.delete(key); }
  querySelector(key) { return key==='button' ? this.submitButton : null; }
  event(key) { return this.callbacks.get(key)?.({preventDefault(){}}); }
  checkValidity() { return true; }
  focus() {}
  click() { this.event('click'); }
}
function boot(storage=new Map()) {
  const nodes = Object.fromEntries(['canvas','.table',...ids].map(id => [id,new Control()]));
  nodes['#preset-list'].tag = 'select';
  nodes['#skin-side'].tag = 'select';
  nodes['#notation-form'].submitButton = new Control();
  for (const node of Object.values(nodes)) node.classList.remove = node.classList.delete.bind(node.classList);
  let reduced = false, lastFrame, words=[], now=0, downloads=[];
  const plates=[];
  const gradient = {addColorStop(index) { assert.ok(index>=0&&index<=1); }};
  const context = new Proxy({
    fillText(text){ plates.push(text); },
    createRadialGradient(){ return gradient; },
    createLinearGradient(){ return gradient; },
  },{get:(object,key)=>object[key]??(()=>{})});
  Object.assign(nodes.canvas,{getContext:()=>context,getBoundingClientRect:()=>({width:640,height:420})});
  Object.assign(nodes['#skin-model'],{clientWidth:165,clientHeight:115,getContext:()=>context});
  const sandbox = vm.createContext({
    window:{devicePixelRatio:1},
    document:{querySelector:key=>nodes[key],addEventListener(){},createElement(tag){
      const node = new Control();
      node.tag=tag;
      if (tag==='a') node.click=()=>downloads.push(node.download);
      if (tag==='canvas') Object.assign(node,{getContext:()=>context,toDataURL:()=> 'data:image/webp;base64,AA=='});
      return node;
    }},
    ResizeObserver:class {observe(){}},
    createImageBitmap:async()=>({width:512,height:512,close(){}}), Image:class {},
    localStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)},
    matchMedia:()=>({get matches(){return reduced;}}),
    crypto:{getRandomValues:word=>{word[0]=words.shift()??0;}},
    performance:{now:()=>now},
    requestAnimationFrame:fn=>{lastFrame=fn;},
    confirm:()=>true, Blob,
    URL:{createObjectURL:()=> 'blob:qa',revokeObjectURL(){}},setTimeout:fn=>fn(),
  });
  for (const file of scripts) vm.runInContext(read(file),sandbox,{filename:file});
  return {nodes,sandbox,storage,downloads,plates,
    setRolls(values){words=values.flatMap(value=>[value,0]);},
    frame(t){lastFrame?.(t);now=t;},
    reduce(){reduced=true;},
  };
}

(async()=>{
  const app=boot();
  const {nodes,sandbox,storage}=app;
  const parse=sandbox.DiceSession.parse;
  const format=sandbox.DiceSession.format;
  assert.equal(format(parse('3C+2D20kh1 + d6 - 2')),'3c+1d6+2d20kh1-2');
  assert.equal(format(parse('24d4')),'24d4');
  for (const bad of ['25d4','0d20','2d20kh3','2d20kh1+d20','c+2','d20++2','d7','d6/2']) {
    assert.throws(()=>parse(bad),undefined,bad);
  }

  const values = {d4:[-2,0,0,3],d6:[1,2,3,4,5,6]};
  for (const notation of ['3d4kh2+d6-2','3d4kl1+d6','2d4+2d6+3','4d4kh3']) {
    const pool = parse(notation);
    const outcomes = Object.entries(pool.counts).flatMap(([type,count]) =>
      Array.from({length:count},() => type));
    const counts = new Map();
    let cases = 0;
    function enumerate(rows) {
      if (rows.length===outcomes.length) {
        const {total} = sandbox.DiceSession.settle(rows,pool);
        counts.set(total,(counts.get(total)??0)+1);
        cases++;
        return;
      }
      const type = outcomes[rows.length];
      for (const label of values[type]) enumerate([...rows,{type,label:String(label)}]);
    }
    enumerate([]);
    const calculation = sandbox.DiceOdds.distribution(pool,values);
    let result = calculation.next();
    while (!result.done) result = calculation.next();
    assert.equal(result.value.size,counts.size,notation);
    for (const [sum,weight] of counts) {
      assert.ok(Math.abs(result.value.get(sum)-weight/cases)<1e-12,notation+' at '+sum);
    }
  }
  assert.equal(sandbox.DiceOdds.distribution(parse('2c'),{}).next().value,null);
  nodes['#odds-target'].value='15';
  await nodes['#odds-form'].event('submit');
  assert.match(nodes['#odds-result'].textContent,/至少 15：30%.*恰好 15：5%/);

  nodes['#notation'].value='2d20kh1+d6+3';
  nodes['#preset-name'].value='察觉';
  nodes['#preset-save'].click();
  assert.equal(nodes['#preset-list'].children.length,1);
  nodes['#preset-load'].click();
  assert.match(nodes['#range'].textContent,/5 至 29/);
  assert.match(nodes['#odds-result'].textContent,/当前生效/);
  app.setRolls([1,19,2]);
  nodes['#notation-form'].event('submit');
  assert.equal(nodes['#value'].textContent,'投掷中');
  assert.equal(nodes['#skin-fields'].disabled,true);
  app.frame(440);
  nodes['#skip'].click();
  app.frame(1600);
  assert.equal(nodes['#value'].textContent,'合计 25');
  assert.match(nodes['#faces'].textContent,/3（舍弃）/);
  assert.equal(nodes['#summary'].textContent,'1 轮投掷 · 3 枚结果');
  nodes['#export-history'].click();
  assert.equal(app.downloads[0],'westmarch-dice-history.json');
  const reopened=boot(storage);
  assert.equal(reopened.nodes['#summary'].textContent,'1 轮投掷 · 3 枚结果');
  assert.equal(reopened.nodes['#preset-list'].children.length,1);

  nodes['#skin-material'].value='hollow';
  nodes['#skin-material'].event('change');
  assert.equal(sandbox.DiceCustom.get('d20').material,'hollow');
  nodes['#skin-number'].value='73';
  nodes['#skin-image'].files=[{type:'image/png',size:256}];
  await nodes['#skin-save'].event('click');
  assert.equal(sandbox.DiceCustom.face('d20','1').number,'73');
  assert.match(sandbox.DiceCustom.face('d20','1').image,/^data:/);
  app.reduce();
  nodes['#notation'].value='d20+d12+d10+d8+d6+d4+c';
  app.setRolls([0,0,1,2,1,1,0]);
  nodes['#notation-form'].event('submit');
  assert.equal(nodes['#value'].textContent,'合计 82');
  assert.ok(app.plates.includes('73'));
  assert.equal(nodes['#reveal'].children.length,7);
  assert.ok(nodes['#combos'].children.some(badge=>badge.textContent.startsWith('同点')));
  nodes['#reveal'].children[0].click();
  assert.equal(nodes['#reveal'].children[0].attrs.get('aria-pressed'),'true');

  nodes['#notation'].value='25d20';
  nodes['#notation-form'].event('submit');
  assert.match(nodes['#pool-status'].textContent,/1 到 24/);
  assert.equal(nodes['#summary'].textContent,'2 轮投掷 · 10 枚结果');
  nodes['#notation'].value='24d20';
  nodes['#notation-form'].event('submit');
  assert.equal(nodes['#reveal'].children.length,24);
  assert.equal(nodes['#value'].textContent,'合计 1752');
  assert.equal(nodes['#summary'].textContent,'3 轮投掷 · 34 枚结果');

  const unavailable=new Map();
  unavailable.set=()=>{throw Error('Storage disabled');};
  const transient=boot(unavailable);
  transient.reduce();
  transient.nodes['#notation'].value='3c';
  transient.nodes['#notation-form'].event('submit');
  assert.equal(transient.nodes['#value'].textContent,'硬币结果');
  assert.match(transient.nodes['#pool-status'].textContent,/存储不可用/);

  nodes['#preset-remove'].click();
  nodes['#reset'].click();
  assert.equal(nodes['#summary'].textContent,'尚无投掷记录');
  const final=boot(storage);
  assert.equal(final.nodes['#history'].children.length,0);
  assert.equal(final.nodes['#preset-list'].children.length,0);
  console.log('PASS exact odds against exhaustive cases, notation, presets, keep and offset, roll lock, skip, reveal, export, restore, seven die types, hollow material, face patch, combos, invalid input, 24 hollow dice, disabled storage, reset');
})().catch(error=>{console.error(error);process.exitCode=1;});



