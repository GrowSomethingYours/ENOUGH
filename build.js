const fs=require('node:fs');
const path=require('node:path');
const file=f=>path.join(__dirname,f);
const read=f=>fs.readFileSync(file(f),'utf8');
const html=read('index.in').replace('/* ENGINE */',()=>read('engine.js'))
                          .replace('/* LAB */',()=>read('lab.js'))
                          .replace('/* REPORT UI */',()=>read('report-ui.js'))
                          .replace('/* SOURCE UI */',()=>read('source-ui.js'))
                          .replace('/* STRATEGY */',()=>read('strategy.js'))
                          .replace('/* TREE */',()=>read('tree.js'))
                          .replace('/* INTERFACE */',()=>read('interface.js'))
                          .replace('/* MOMENTS */',()=>read('moments.js'))
                          .replace('/* STORY */',()=>read('story.js'));
if (require.main===module) fs.writeFileSync(file('ENOUGH.html'),html);
module.exports=html;
