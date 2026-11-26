// Assemble the exact Unity gzip payload; no assets or save data are modified.
const originalCreateUnityInstance = createUnityInstance;
createUnityInstance = async function(canvas, config, progress) {
  const names = ["WebGL.data.unityweb.part0","WebGL.data.unityweb.part1"];
  const chunks = [];
  for (let i=0;i<names.length;i++) {
    const response = await fetch(names[i]);
    if (!response.ok) throw new Error('Game data download failed: '+response.status);
    chunks.push(await response.arrayBuffer());
    progress(.25*(i+1)/names.length);
  }
  const url = URL.createObjectURL(new Blob(chunks,{type:'application/octet-stream'}));
  config.dataUrl = url;
  config.cacheControl = () => 'no-store';
  try { return await originalCreateUnityInstance(canvas,config,p=>progress(.25+.75*p)); }
  finally { URL.revokeObjectURL(url); }
};