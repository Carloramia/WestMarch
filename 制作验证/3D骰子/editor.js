(() => {
  const fields = document.querySelector('#skin-fields');
  const type = document.querySelector('#skin-type');
  const side = document.querySelector('#skin-side');
  const number = document.querySelector('#skin-number');
  const palette = document.querySelector('#skin-palette');
  const material = document.querySelector('#skin-material');
  const hollowOption = document.querySelector('#hollow-option');
  const image = document.querySelector('#skin-image');
  const thumb = document.querySelector('#skin-preview');
  const model = document.querySelector('#skin-model');
  const feedback = document.querySelector('#skin-feedback');
  const saveSide = document.querySelector('#skin-save');
  const resetSide = document.querySelector('#skin-reset');
  const {dice} = DiceGeometry;
  let reading = false;
  let locked = false;

  function option(select,value,text) {
    const item = document.createElement('option');
    item.value = value;
    item.textContent = text;
    select.append(item);
  }
  function selection() {
    return dice[type.value].find(face => face.id===side.value);
  }
  function refresh() {
    const face = selection();
    const override = DiceCustom.face(type.value,face.id);
    number.disabled = type.value==='coin';
    number.value = number.disabled ? '' : DiceCustom.label(type.value,face);
    hollowOption.disabled = type.value!=='d20';
    material.value = DiceCustom.get(type.value).material ?? 'matte';
    palette.value = DiceCustom.get(type.value).palette ?? '';
    const files = DiceSkins.standard.faces[type.value] ?? {};
    const url = override.image ?? files[face.id] ?? files.all;
    thumb.hidden = !url;
    if (url) thumb.src = url;
    else thumb.removeAttribute('src');
    image.value = '';
    preview();
  }
  function preview() {
    const face = selection();
    if (face) DiceRoller.previewFace(model,type.value,face);
  }
  function loadSides() {
    side.replaceChildren();
    const unique = new Map(dice[type.value].map(face => [face.id,face.label]));
    for (const [id,label] of unique) {
      option(side,id,label===null ? '侧边' : '面 '+id+' · 原 '+label);
    }
    refresh();
  }
  function commit(id,patch,kind=type.value) {
    const current = DiceCustom.get(kind);
    const faces = {...current.faces};
    if (patch) faces[id] = {...faces[id],...patch};
    else delete faces[id];
    const saved = DiceCustom.update(kind,{faces});
    feedback.textContent = saved ? '已应用并保存到此浏览器。' : '已应用到当前页面。浏览器存储不可用或空间不足。';
    DiceRoller.refreshSkin();
    refresh();
  }
  async function importImage(file) {
    if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size>8*1024*1024) {
      throw new Error('请选择 8 MB 以内的 PNG、JPEG 或 WebP 图片。');
    }
    const bitmap = await createImageBitmap(file);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 256;
      const edge = Math.min(bitmap.width,bitmap.height);
      canvas.getContext('2d').drawImage(bitmap,(bitmap.width-edge)/2,(bitmap.height-edge)/2,
        edge,edge,0,0,256,256);
      return canvas.toDataURL('image/webp',.87);
    } finally {
      bitmap.close();
    }
  }
  function syncLock() { fields.disabled = reading || locked; }
  for (const id of Object.keys(dice)) option(type,id,id==='coin' ? '硬币' : id.toUpperCase());
  type.value = 'd20';
  type.addEventListener('change',loadSides);
  side.addEventListener('change',refresh);
  palette.addEventListener('change',() => {
    const saved = DiceCustom.update(type.value,{palette:palette.value});
    feedback.textContent = saved ? '配色已保存。' : '配色已应用到当前页面。';
    DiceRoller.refreshSkin();
    preview();
  });
  material.addEventListener('change',() => {
    const saved = DiceCustom.update(type.value,{material:material.value});
    feedback.textContent = saved ? '材质已保存。' : '材质已应用到当前页面。';
    DiceRoller.refreshSkin();
    preview();
  });
  saveSide.addEventListener('click',async () => {
    const kind = type.value;
    const id = side.value;
    const file = image.files[0];
    const patch = {};
    if (kind!=='coin') {
      if (!number.value.trim() || !number.checkValidity()) {
        number.reportValidity();
        return;
      }
      patch.number = String(Number(number.value));
    }
    reading = true;
    syncLock();
    try {
      if (file) patch.image = await importImage(file);
      if (locked) {
        feedback.textContent = '请等本轮投掷结束，再应用修改。';
        return;
      }
      commit(id,patch,kind);
    } catch (error) {
      feedback.textContent = error.message || '图片读取失败。';
    } finally {
      reading = false;
      syncLock();
    }
  });
  resetSide.addEventListener('click',() => commit(side.value,null));
  loadSides();
  new ResizeObserver(preview).observe(model);
  globalThis.DiceEditor = {preview,lock(value) { locked = value; syncLock(); }};
})();



