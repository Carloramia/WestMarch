// Convex solids in object space. The renderer looks down the negative Z axis.
(() => {
  const add = (a,b) => a.map((v,i) => v+b[i]);
  const mul = (a,s) => a.map(v => v*s);
  const sub = (a,b) => add(a,mul(b,-1));
  const dot = (a,b) => a.reduce((s,v,i) => s+v*b[i],0);
  const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];
  const length = a => Math.hypot(...a);
  const unit = a => mul(a,1/length(a));
  const mean = points => mul(points.reduce(add,[0,0,0]),1/points.length);
  const ring = (count,z,offset=0) => Array.from({length:count},(_,i) => {
    const angle = (i+offset)*2*Math.PI/count;
    return [Math.cos(angle),Math.sin(angle),z];
  });

  function hull(points) {
    const faces = new Map();
    for (let i=0;i<points.length;i++) for (let j=i+1;j<points.length;j++) {
      for (let k=j+1;k<points.length;k++) {
        const crossProduct = cross(sub(points[j],points[i]),sub(points[k],points[i]));
        if (length(crossProduct)<1e-7) continue;
        let normal = unit(crossProduct);
        const distances = points.map(p => dot(sub(p,points[i]),normal));
        if (distances.some(d => d>1e-7) && distances.some(d => d< -1e-7)) continue;
        if (distances.some(d => d>1e-7)) normal = mul(normal,-1);
        const indices = distances.flatMap((d,index) => Math.abs(d)<1e-7 ? [index] : []);
        const key = indices.join(',');
        if (!faces.has(key)) faces.set(key,{indices,normal});
      }
    }
    return [...faces.values()];
  }

  const dual = points => hull(points).map(({indices,normal}) =>
    mul(normal,1/dot(normal,points[indices[0]])));
  const phi = (1+Math.sqrt(5))/2;
  const signs = [-1,1];
  const ico = signs.flatMap(a => signs.flatMap(b => [
    [0,a,b*phi],[a,b*phi,0],[b*phi,0,a],
  ]));
  const cube = signs.flatMap(x => signs.flatMap(y => signs.map(z => [x,y,z])));
  const oct = [0,1,2].flatMap(axis => signs.map(s => [0,1,2].map(i => i===axis?s:0)));

  function solid(vertices, labels, isResult=()=>true, orientTip=false) {
    const radius = Math.max(...vertices.map(length));
    const points = vertices.map(p => mul(p,1/radius));
    let resultIndex = 0;
    return hull(points).map(({indices,normal}, faceIndex) => {
      const vertices = indices.map(i => points[i]);
      const center = mean(vertices);
      const result = isResult(normal);
      const up = orientTip && result ? unit(sub(vertices[0],center)) :
        unit(cross(normal,unit(cross(Math.abs(normal[1])>.9?[0,0,1]:[0,1,0],normal))));
      const right = cross(up,normal);
      const offsets = vertices.map(p => sub(p,center));
      const extent = Math.max(...offsets.flatMap(p => [Math.abs(dot(p,right)),Math.abs(dot(p,up))]));
      return { vertices, normal, center, right, up, extent,
        id: result ? String(resultIndex+1) : 'rim',
        label: result ? labels[resultIndex++] : null,
        edge: faceIndex,
      };
    });
  }
  const numbered = (count,start=1) => Array.from({length:count},(_,i) => String(i+start));
  // The dual of a pentagonal antiprism has ten kite faces.
  const antiprism = [...ring(5,.45),...ring(5,-.45,.5)];
  const dice = {
    coin: solid([...ring(32,.09),...ring(32,-.09)],['正面','反面'],n => Math.abs(n[2])>.99),
    d4: solid(cube.filter(([x,y,z]) => x*y*z===1),numbered(4),undefined,true),
    d6: solid(cube,numbered(6)),
    d8: solid(oct,numbered(8),undefined,true),
    d10: solid(dual(antiprism),numbered(10,0)),
    d12: solid(dual(ico),numbered(12)),
    d20: solid(ico,numbered(20),undefined,true),
  };
  // Keep the logical face frames and IDs. Only the render mesh gains bevel faces.
  function bevel(faces, amount) {
    const edges = new Map();
    const corners = new Map();
    const originalIds = new Map();
    const insetFaces = faces.map(face => {
      const ordered = order(face.vertices,face.center,face.right,face.up);
      const inset = ordered.map(point => {
        if (!originalIds.has(point)) originalIds.set(point,originalIds.size);
        if (!corners.has(point)) corners.set(point,[]);
        const vertex = add(point,mul(sub(face.center,point),amount));
        corners.get(point).push(vertex);
        return vertex;
      });
      ordered.forEach((point,i) => {
        const next = (i+1)%ordered.length;
        const start = originalIds.get(point), end = originalIds.get(ordered[next]);
        const key = Math.min(start,end)+':'+Math.max(start,end);
        const segment = start<end ? [inset[i],inset[next]] : [inset[next],inset[i]];
        if (!edges.has(key)) edges.set(key,[]);
        edges.get(key).push(segment);
      });
      return {...face,vertices:inset};
    });
    const bevels = [];
    for (const [[a,b],[c,d]] of edges.values()) bevels.push(facet([a,b,d,c]));
    for (const [point,vertices] of corners) {
      const normal = unit(point);
      const right = unit(cross(Math.abs(normal[1])>.9 ? [0,0,1] : [0,1,0],normal));
      const center = mean(vertices);
      const ordered = order(vertices,center,right,cross(normal,right));
      if (ordered.length===3) {
        bevels.push(facet(ordered));
        continue;
      }
      for (let i=0;i<ordered.length;i++) {
        bevels.push(facet([center,ordered[i],ordered[(i+1)%ordered.length]]));
      }
    }
    return [...insetFaces,...bevels];
  }
  function order(vertices,center,right,up) {
    const angle = point => Math.atan2(dot(sub(point,center),up),dot(sub(point,center),right));
    return [...vertices].sort((a,b) => angle(a)-angle(b));
  }
  function facet(vertices) {
    const center = mean(vertices);
    let normal = unit(cross(sub(vertices[1],vertices[0]),sub(vertices[2],vertices[0])));
    if (dot(normal,center)<0) normal = mul(normal,-1);
    const right = unit(sub(vertices[1],vertices[0]));
    const up = cross(normal,right);
    const extent = Math.max(...vertices.map(point => length(sub(point,center))));
    return {vertices,center,normal,right,up,extent,label:null,bevel:true};
  }
  const bevelSize = {coin:.045,d4:.21,d6:.15,d8:.16,d10:.14,d12:.13,d20:.14};
  const meshes = Object.fromEntries(Object.entries(dice).map(([type,faces]) => [
    type,bevel(faces,bevelSize[type]),
  ]));
  globalThis.DiceGeometry = {dice,meshes,add,mul,sub,dot,cross,unit};
})();


