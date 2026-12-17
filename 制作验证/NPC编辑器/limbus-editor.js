"use strict";
const limbusPacks=window.LIMBUS_PARTS||{};
const limbusKeys=[...new Set(["10201","10401","10204","10901",...Object.keys(limbusPacks)])].filter(id=>limbusPacks[id]);
const limbusDefaults={outfit:limbusKeys[0]||"",head:limbusKeys[0]||"",hair:"head",scar:"无",weapon:"显示",coat:"显示"};
let limbusLook={...limbusDefaults,fits:{},limbOffsets:{}};
const limbusFields=[
 ["outfit","服装","日常造型",limbusKeys],
 ["head","头部","基础身份",limbusKeys],
 ["hair","活动发层","日常造型",["head","none",...limbusKeys.filter(id=>limbusPacks[id].layers.some(x=>isHair(x.slot)))]],
 ["coat","外衣层","日常造型",["显示","隐藏"]],
 ["weapon","武器","日常造型",["显示","隐藏"]],
 ["scar","面部疤痕","途径附加件",["无","斜疤","短疤"]]
];
const limbusInputs=new Map();
const optionLabels={head:"随所选头部",none:"隐藏独立发层"};
function isHair(slot){return /^hair/i.test(slot);}
function isOuter(slot){return /^(coat|cape)/i.test(slot);}
const limbusFitDefaults={x:0,y:0,scale:100};
const limbusFitLimits={x:[-100,100],y:[-100,100],scale:[60,160]};
function limbusFitKey(){return limbusLook.outfit+"/"+limbusLook.head;}
function currentLimbusFit(){return limbusLook.fits?.[limbusFitKey()]||limbusFitDefaults;}
function readLimbusFit(value){
 if(!value||typeof value!=="object")return null;
 const valid=Object.entries(limbusFitLimits).every(([key,[min,max]])=>
    Number.isInteger(value[key])&&value[key]>=min&&value[key]<=max);
 return valid?{x:value.x,y:value.y,scale:value.scale}:null;
}
function headMount(head){
 return head.mount||{x:head.x+head.w/2,y:head.y+head.h*.86,unit:Math.min(head.w,head.h)*.52,face:false};
}
function fitLimbusHead(layer,donor,host,fit){
 const from=headMount(donor), to=headMount(host);
 const same=donor===host;
 const ratio=same?1:from.face&&to.face
   ? Math.max(host.h/donor.h*.78,Math.min(host.h/donor.h*1.25,to.unit/from.unit))
   : host.h/donor.h;
 const scale=ratio*fit.scale/100;
 return {...layer,x:to.x+(layer.x-from.x)*scale+fit.x,
         y:to.y+(layer.y-from.y)*scale+fit.y,w:layer.w*scale,h:layer.h*scale,scale};
}
function initLimbusFit(){
 const editor=$("limbusFit");
 for(const [key,label] of [["x","左右偏移"],["y","上下偏移"],["scale","头部比例 %"]]){
   const row=document.createElement("label");
   row.textContent=label;
   const input=document.createElement("input");
   input.id="limbus-fit-"+key;
   input.type="number";
   [input.min,input.max]=limbusFitLimits[key];
   input.step=1;
   input.onchange=()=>{
     if(!editable("日常造型"))return;
     const candidate=readLimbusFit({...currentLimbusFit(),[key]:input.valueAsNumber});
     if(candidate)limbusLook.fits={...limbusLook.fits,[limbusFitKey()]:candidate};
     renderLimbusEditor();
   };
   row.append(input);
   editor.insertBefore(row,$("limbusFitReset"));
 }
 $("limbusFitReset").onclick=()=>{
   if(!editable("日常造型"))return;
   delete limbusLook.fits[limbusFitKey()];
   renderLimbusEditor();
 };
}

let selectedLimb="";
const limbOffset=value=>value&&["x","y"].every(key=>Number.isInteger(value[key])&&Math.abs(value[key])<=100)
 ? {x:value.x,y:value.y}:null;
function limbusLimbSlots(outfit){
 return limbusPacks[outfit]?.layers.filter(layer=>layer.slot!=="head"&&!isHair(layer.slot)).map(layer=>layer.slot)||[];
}
function currentLimbOffset(slot){
 return limbusLook.limbOffsets[limbusLook.outfit]?.[slot]||{x:0,y:0};
}
function syncLimbControls(){
 const selector=$("limbusLimbSlot");
 const slots=limbusLimbSlots(limbusLook.outfit);
 if(!slots.includes(selectedLimb))selectedLimb=slots[0]||"";
 if(selector.dataset.outfit!==limbusLook.outfit){
    selector.replaceChildren(...slots.map(slot=>new Option(slot,slot)));
    selector.dataset.outfit=limbusLook.outfit;
 }
 selector.value=selectedLimb;
 const active=!!selectedLimb&&editable("日常造型");
 selector.disabled=!active;
 const offset=currentLimbOffset(selectedLimb);
 for(const [key,value] of Object.entries(offset)){
    const input=$("limbus-limb-"+key);
    input.value=value;
    input.disabled=!active;
 }
 $("limbusLimbReset").disabled=!active;
}
function initLimbControls(){
 $("limbusLimbSlot").onchange=event=>{selectedLimb=event.target.value;syncLimbControls();};
 for(const axis of ["x","y"]){
    const input=$("limbus-limb-"+axis);
    input.onchange=()=>{
       if(!editable("日常造型")||!selectedLimb)return;
       const offset=limbOffset({...currentLimbOffset(selectedLimb),[axis]:input.valueAsNumber});
       if(offset)(limbusLook.limbOffsets[limbusLook.outfit]??={})[selectedLimb]=offset;
       renderLimbusEditor();
    };
 }
 $("limbusLimbReset").onclick=()=>{
    if(!editable("日常造型"))return;
    const offsets=limbusLook.limbOffsets[limbusLook.outfit];
    if(offsets)delete offsets[selectedLimb];
    renderLimbusEditor();
 };
}
function importLimbOffsets(data){
 if(!editable("日常造型")||!data||typeof data!=="object")return;
 const clean={};
 for(const [outfit,items] of Object.entries(data)){
    if(!limbusKeys.includes(outfit)||!items||typeof items!=="object")continue;
    const slots=limbusLimbSlots(outfit);
    const valid=Object.entries(items).filter(([slot,value])=>slots.includes(slot)&&limbOffset(value));
    if(valid.length)clean[outfit]=Object.fromEntries(valid.map(([slot,value])=>[slot,limbOffset(value)]));
 }
 limbusLook.limbOffsets=clean;
}

function createLimbusControls(){
 for(const [key,label,group,options] of limbusFields){
    const row=document.createElement("label");
    row.textContent=label;
    const select=document.createElement("select");
    select.id="limbus-"+key;
    for(const option of options)select.add(new Option(limbusPacks[option]?.name||optionLabels[option]||option,option));
    select.onchange=()=>{
      if(!editable(group))return;
      limbusLook[key]=select.value;
      renderLimbusEditor();
    };
    row.append(select);
    $("limbusControls").append(row);
    limbusInputs.set(key,select);
 }
 $("limbusZoom").onchange=renderLimbusEditor;
 $("limbusPng").onclick=exportLimbusPng;
 initLimbusFit();
 initLimbControls();
}
function importLimbusLook(data){
 if(!data||typeof data!=="object")return;
 importLimbOffsets(data.limbOffsets);
 for(const [key,,group,options] of limbusFields){
    if(editable(group)&&options.includes(data[key]))limbusLook[key]=data[key];
 }
 if(editable("日常造型")&&data.fits&&typeof data.fits==="object"){
    const fits={};
    for(const [key,value] of Object.entries(data.fits)){
       const [outfit,head,...rest]=key.split("/");
       const fit=readLimbusFit(value);
       if(!rest.length&&limbusKeys.includes(outfit)&&limbusKeys.includes(head)&&fit)fits[key]=fit;
    }
    limbusLook.fits=fits;
 }
}
function renderLimbusEditor(){
 const stage=$("limbusEditorStage");
 stage.replaceChildren();
 const host=limbusPacks[limbusLook.outfit], donor=limbusPacks[limbusLook.head];
 if(!host||!donor){
   $("limbusEditorNote").textContent="本机分层资源索引缺失。见 README 的重建说明。";
   return;
 }
 const headOf=pack=>pack.layers.find(x=>x.slot==="head");
 const hostHead=headOf(host), donorHead=headOf(donor);
 const fit=currentLimbusFit();
 const placedHead=fitLimbusHead(donorHead,donorHead,hostHead,fit);
 const close=$("limbusZoom").value==="head";
 const zoom=close?Math.min(360/placedHead.w,350/placedHead.h):1;
 const originX=close?280-(placedHead.x+placedHead.w/2)*zoom:0;
 const originY=close?240-(placedHead.y+placedHead.h/2)*zoom:0;
 const proportions=layer=>({
   left:(originX+layer.x*zoom)/5.6+"%",top:(originY+layer.y*zoom)/5.6+"%",
   width:layer.w*zoom/5.6+"%",height:layer.h*zoom/5.6+"%"
 });
 const append=(layer,role)=>{
    const image=document.createElement("img");
    image.src=layer.image;
    image.alt=layer.slot;
    image.dataset.role=role;
    Object.assign(image.style,proportions(layer));
    stage.append(image);
 };
 const hair=limbusLook.hair==="head"?donor:limbusPacks[limbusLook.hair];
 const nativeHair=hair===host;
 const hairHead=hair&&headOf(hair);
 const hairLayers=hair?hair.layers.filter(x=>isHair(x.slot)):[];
 const drawHair=layer=>append(fitLimbusHead(layer,hairHead,hostHead,fit),/back/i.test(layer.slot)?"rear-hair":"front-hair");
 const drawScar=()=>{
   if(limbusLook.scar==="无")return;
   const anchor=headMount(donorHead), unit=anchor.unit*placedHead.scale;
   const scar=document.createElement("i");
   scar.className="limbus-scar "+(limbusLook.scar==="短疤"?"short":"");
   scar.dataset.role="scar";
   Object.assign(scar.style,proportions({
      x:placedHead.x+(anchor.x-donorHead.x)*placedHead.scale+unit*.05,
      y:placedHead.y+(anchor.y-donorHead.y)*placedHead.scale-unit*.46,
      w:unit*.24,h:Math.max(1.5,unit*.025)
   }));
   stage.append(scar);
 };
 if(!nativeHair)for(const layer of hairLayers)if(/back/i.test(layer.slot))drawHair(layer);
 for(const layer of host.layers){
    if(isHair(layer.slot)){
      if(nativeHair)drawHair(layer);
      continue;
    }
    if(limbusLook.weapon==="隐藏"&&/weapon/i.test(layer.slot))continue;
    if(limbusLook.coat==="隐藏"&&isOuter(layer.slot))continue;
    if(layer===hostHead){append(placedHead,"head");drawScar();}
    else if(!close){
       const offset=currentLimbOffset(layer.slot);
       append({...layer,x:layer.x+offset.x,y:layer.y+offset.y},"outfit");
    }
 }
 if(!nativeHair)for(const layer of hairLayers)if(!/back/i.test(layer.slot))drawHair(layer);
 for(const [key,value] of Object.entries(fit)){
    const field=$("limbus-fit-"+key);
    field.value=value;
    field.disabled=!editable("日常造型");
 }
 $("limbusFitReset").disabled=!editable("日常造型");
 syncLimbControls();
 for(const [key,,group] of limbusFields){
    const input=limbusInputs.get(key);
    input.value=limbusLook[key];
    input.disabled=!editable(group)||(key==="coat"&&!host.layers.some(x=>isOuter(x.slot)));
 }
 $("limbusEditorNote").textContent=headMount(hostHead).face&&headMount(donorHead).face?"按下颌定位，可微调比例与位置":"遮面或特殊头部使用轮廓定位，可手动微调";
}

const embeddedLimbus = new Map();
function loadLimbusImageData(packs){
 const paths=[...new Set(packs.map(pack=>pack?.exportData).filter(Boolean))];
 return Promise.all(paths.map(path=>{
   if(embeddedLimbus.has(path))return embeddedLimbus.get(path);
   const pending=new Promise((resolve,reject)=>{
     const script=document.createElement("script");
     script.src=path;
     script.onload=()=>{script.remove();resolve();};
     script.onerror=()=>{script.remove();reject(Error("无法加载本机导出数据"));};
     document.head.append(script);
   }).catch(error=>{embeddedLimbus.delete(path);throw error;});
   embeddedLimbus.set(path,pending);
   return pending;
 }));
}
async function exportLimbusPng(){
 const button=$("limbusPng");
 button.disabled=true;
 const stage=$("limbusEditorStage");
 const current={...limbusLook};
 const pixel=value=>parseFloat(value)*5.6;
 const items=[...stage.children].map(node=>({
   path:node.getAttribute("src"),scar:node.dataset.role==="scar",short:node.classList.contains("short"),
   x:pixel(node.style.left),y:pixel(node.style.top),w:pixel(node.style.width),h:pixel(node.style.height)
 }));
 try{
   if(!items.length)throw Error("当前预览没有可导出的部件");
   await loadLimbusImageData([limbusPacks[current.outfit],limbusPacks[current.head],limbusPacks[current.hair]]);
   const canvas=document.createElement("canvas");
   canvas.width=canvas.height=560;
   const pen=canvas.getContext("2d");
   for(const item of items){
     if(item.scar){
       pen.save();
       pen.translate(item.x+item.w/2,item.y+item.h/2);
       pen.rotate((item.short?65:-35)*Math.PI/180);
       pen.fillStyle="rgba(139,53,46,.78)";
       pen.beginPath();
       pen.ellipse(0,0,item.w*(item.short?.31:.5),item.h/2,0,0,Math.PI*2);
       pen.fill();
       pen.restore();
     }else{
       const payload=window.LIMBUS_EXPORT_IMAGES?.[item.path];
       if(!payload)throw Error("缺少原版部件的本机导出数据");
       const image=new Image();
       image.src="data:image/png;base64,"+payload;
       await image.decode();
       pen.drawImage(image,item.x,item.y,item.w,item.h);
     }
   }
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
   if(!blob)throw Error("PNG 编码失败");
   download(blob,"外境-边狱小人.png");
   message("已导出透明 PNG。");
 }catch(error){message(error.message);}
 finally{button.disabled=false;}
}
