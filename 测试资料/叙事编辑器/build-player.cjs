const fs = require("node:fs");
const path = require("node:path");
const dir = path.join(__dirname,"dist");
const read = file => fs.readFileSync(path.join(dir,file),"utf8").replace(/\r\n/g,"\n");
const scripts=[];
const head=read("index.html").replace(/<script src="([^"]+)" defer><\/script>/g,(_,file)=>{
  if (!["player-source.js","packaging.js"].includes(file)) scripts.push(file);
  return "";
}).replace('<link rel="stylesheet" href="style.css">',()=>"<style>\n"+read("style.css")+"\n</style>");
const code=scripts.map(file=>{
  const js=read(file);
  if (/<\/script/i.test(js)) throw Error("Unsafe script closing tag in "+file);
  return "<script>\n"+js+"\n</script>";
}).join("\n");
const notices=["vendor/LICENSE","vendor/Matter-LICENSE"].map(read).join("\n\n").replace(/-->/g,"—>");
const html=head.replace("</body>",()=>code+"\n</body>").replace("</head>",()=> "<!-- "+notices+" -->\n</head>");
fs.writeFileSync(path.join(dir,"player-source.js"),"window.portablePlayerSource = "+JSON.stringify(html)+";\n");
