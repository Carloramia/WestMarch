// The D20 cage is a closed shell with open apertures and modeled tunnel walls.
(() => {
  const {meshes,add,sub,mul,dot,cross,unit} = DiceGeometry;
  const centerOf = points => mul(points.reduce(add,[0,0,0]),1/points.length);
  const mix = (a,b,t) => add(a,mul(sub(b,a),t));
  const inside = point => mul(point,.86);
  const surface = (vertices,normal,kind,face=null) => ({vertices,normal,kind,face});
  function shell() {
    const polygons = [];
    function skin(vertices,normal,kind,face) {
      polygons.push(surface(vertices,normal,kind,face),
        surface(vertices.map(inside),mul(normal,-1),'inside'));
    }
    for (const face of meshes.d20) {
      if (face.bevel) {
        skin(face.vertices,face.normal,'bevel');
        continue;
      }
      const plate = face.vertices.map(point => mix(face.center,point,.48));
      skin(plate,face.normal,'plate',face);
      face.vertices.forEach((point,i) => {
        const j = (i+1)%3;
        const sector = [point,face.vertices[j],plate[j],plate[i]];
        const center = centerOf(sector);
        const hole = sector.map(vertex => mix(center,vertex,.73));
        sector.forEach((vertex,k) => {
          const next = (k+1)%4;
          skin([vertex,sector[next],hole[next],hole[k]],face.normal,'frame');
          const wall = [hole[k],hole[next],inside(hole[next]),inside(hole[k])];
          let normal = unit(cross(sub(wall[1],wall[0]),sub(wall[3],wall[0])));
          if (dot(normal,sub(center,wall[0]))<0) normal = mul(normal,-1);
          polygons.push(surface(wall,normal,'wall'));
        });
      });
    }
    return polygons;
  }

  // BSP orders split polygons back to front, including when a far wall is visible through a near opening.
  const epsilon = 1e-7;
  function partition(polygons) {
    if (!polygons.length) return null;
    let splitter = polygons[0], best = Infinity;
    const stride = Math.max(1,Math.floor(polygons.length/9));
    for (let i=0;i<polygons.length;i+=stride) {
      const candidate = polygons[i];
      const offset = dot(candidate.vertices[0],candidate.normal);
      let front=0, back=0, split=0;
      for (const polygon of polygons) {
        const sides = polygon.vertices.map(point => dot(point,candidate.normal)-offset);
        const pos = sides.some(d => d>epsilon), neg = sides.some(d => d< -epsilon);
        if (pos && neg) split++;
        else if (pos) front++;
        else if (neg) back++;
      }
      const cost = Math.abs(front-back)+split*12;
      if (cost<best) { best=cost; splitter=candidate; }
    }
    const {normal} = splitter;
    const offset = dot(splitter.vertices[0],normal);
    const front=[], back=[], flat=[];
    for (const polygon of polygons) {
      const {vertices} = polygon;
      const sides = vertices.map(point => dot(point,normal)-offset);
      const pos = sides.some(d => d>epsilon), neg = sides.some(d => d< -epsilon);
      if (!pos || !neg) {
        (pos ? front : neg ? back : flat).push(polygon);
        continue;
      }
      const ahead=[], behind=[];
      vertices.forEach((vertex,i) => {
        const j = (i+1)%vertices.length;
        const a = sides[i], b = sides[j];
        if (a>=-epsilon) ahead.push(vertex);
        if (a<=epsilon) behind.push(vertex);
        if ((a>epsilon && b< -epsilon) || (a< -epsilon && b>epsilon)) {
          const crossing = mix(vertex,vertices[j],a/(a-b));
          ahead.push(crossing);
          behind.push(crossing);
        }
      });
      front.push({...polygon,vertices:ahead});
      back.push({...polygon,vertices:behind});
    }
    return {normal,flat,front:partition(front),back:partition(back)};
  }

  const polygons = shell();
  let tree;
  function visit(direction,paint) {
    tree ??= partition(polygons);
    function traverse(node) {
      if (!node) return;
      const facing = dot(node.normal,direction)>0;
      traverse(facing ? node.back : node.front);
      for (const polygon of node.flat) {
        if (dot(polygon.normal,direction)>epsilon) paint(polygon);
      }
      traverse(facing ? node.front : node.back);
    }
    traverse(tree);
  }
  globalThis.HollowD20 = {visit,polygons};
})();
