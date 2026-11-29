const cutDialog = $("cut-dialog");
const cutPreview = $("cut-preview");
const cutConfirm = $("cut-confirm");
const cutUndo = $("cut-undo");
const cutStatus = $("cut-status");
let cutSession;

function canvasPath(ctx, points, close) {
  ctx.beginPath();
  ctx.moveTo(points[0].x,points[0].y);
  for (const point of points.slice(1)) ctx.lineTo(point.x,point.y);
  if (close) ctx.closePath();
}

function drawCutPreview() {
  const {image,points} = cutSession;
  const ctx = cutPreview.getContext("2d");
  const w = cutPreview.width;
  const h = cutPreview.height;
  ctx.clearRect(0,0,w,h);
  ctx.drawImage(image,0,0,w,h);
  const scaled = points.map(point => ({x:point.x*w,y:point.y*h}));
  if (scaled.length) {
    canvasPath(ctx,scaled,scaled.length >= 3);
    ctx.lineWidth = 2;
    if (scaled.length >= 3) {
      ctx.fillStyle = "#638cf64d";
      ctx.fill();
    }
    ctx.strokeStyle = "#769cff";
    ctx.stroke();
    for (const point of scaled) {
      ctx.beginPath();
      ctx.arc(point.x,point.y,3.5,0,2*Math.PI);
      ctx.fillStyle = "#f7f8fd";
      ctx.fill();
      ctx.strokeStyle = "#2859bf";
      ctx.stroke();
    }
  }
  cutUndo.disabled = points.length === 0;
  cutConfirm.disabled = points.length < 3;
  cutStatus.textContent = points.length ? "已标记 " + points.length + " 个顶点" : "点击图片，依次标记碎片边缘。";
}

async function openImageCut(layer) {
  if (cutDialog.open || layer?.type !== "image" || !safeImage(layer.src)) return;
  const scene = viewScene();
  const image = new Image();
  image.src = layer.src;
  try {
    await image.decode();
    if (runtime || cutDialog.open || activeLayer() !== layer || viewScene() !== scene) return;
    if (image.naturalWidth * image.naturalHeight > 20000000) {
      say("图片超过 2000 万像素，请先缩小后再圈选");
      return;
    }
    cutSession = {scene,layer,image,points:[]};
    const ratio = Math.min(1,760/image.naturalWidth,500/image.naturalHeight);
    cutPreview.width = Math.max(1,Math.round(image.naturalWidth*ratio));
    cutPreview.height = Math.max(1,Math.round(image.naturalHeight*ratio));
    drawCutPreview();
    cutDialog.showModal();
  } catch {
    say("图片无法用于圈选");
  }
}

function hasPixels(ctx, x, y, width, height) {
  const pixels = ctx.getImageData(x,y,width,height).data;
  for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) return true;
  return false;
}

function splitImage() {
  const {scene,layer,image,points} = cutSession;
  const w = image.naturalWidth;
  const h = image.naturalHeight;
  const pixels = points.map(point => ({x:point.x*w,y:point.y*h}));
  const minX = Math.floor(Math.min(...pixels.map(point => point.x)));
  const minY = Math.floor(Math.min(...pixels.map(point => point.y)));
  const maxX = Math.ceil(Math.max(...pixels.map(point => point.x)));
  const maxY = Math.ceil(Math.max(...pixels.map(point => point.y)));
  if (maxX <= minX || maxY <= minY) {
    cutStatus.textContent = "选区需要围出一个区域。";
    return;
  }
  try {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d",{willReadFrequently:true});
    ctx.save();
    canvasPath(ctx,pixels,true);
    ctx.clip();
    ctx.drawImage(image,0,0);
    ctx.restore();
    if (!hasPixels(ctx,minX,minY,maxX-minX,maxY-minY)) {
      cutStatus.textContent = "选区没有可拆出的可见像素。";
      return;
    }
    const piece = canvas.toDataURL("image/png");
    ctx.clearRect(0,0,w,h);
    ctx.drawImage(image,0,0);
    ctx.globalCompositeOperation = "destination-out";
    canvasPath(ctx,pixels,true);
    ctx.fill();
    if (!hasPixels(ctx,0,0,w,h)) {
      cutStatus.textContent = "选区包含了全部可见像素，请保留一部分在原层。";
      return;
    }
    const remainder = canvas.toDataURL("image/png");
    const newLayer = {...layer,id:uid(),name:layer.name + " · 拆件",src:piece,collisionOutline:points.map(point=>({...point}))};
    layer.src = remainder;
    delete layer.collisionOutline;
    scene.layers.splice(scene.layers.indexOf(layer)+1,0,newLayer);
    cutDialog.close();
    selected = newLayer.id;
    mountStage();
    renderEditor();
    say("已拆出 1 个独立图层");
  } catch {
    cutStatus.textContent = "拆分失败，原图层已保留。";
  }
}

cutPreview.addEventListener("click", event => {
  if (!cutSession) return;
  const rect = cutPreview.getBoundingClientRect();
  cutSession.points.push({x:clamp((event.clientX-rect.left)/rect.width,0,1),y:clamp((event.clientY-rect.top)/rect.height,0,1)});
  drawCutPreview();
});
cutUndo.addEventListener("click", () => {
  cutSession.points.pop();
  drawCutPreview();
});
$("cut-cancel").addEventListener("click", () => cutDialog.close());
cutConfirm.addEventListener("click",splitImage);
cutDialog.addEventListener("close", () => { if (!cutDialog.open) cutSession = null; });
