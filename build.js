const fs=require('node:fs');
const read=f=>fs.readFileSync(f,'utf8');
const html=read('index.in').replace('/* ENGINE */',()=>read('engine.js'))
                          .replace('/* INTERFACE */',()=>read('interface.js'));
if (require.main===module) fs.writeFileSync('ENOUGH.html',html);
module.exports=html;
