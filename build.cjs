// No dependencies. Run: node build.cjs
const fs=require('fs'),path=require('path');
const root=__dirname,dist=path.join(root,'dist');
fs.mkdirSync(dist,{recursive:true});
for(const name of fs.readdirSync(root)){
 if(/\.(html|css|js|png|webp)$/.test(name)&&name!=='build.cjs')fs.copyFileSync(path.join(root,name),path.join(dist,name));
 if(['fonts','team'].includes(name))fs.cpSync(path.join(root,name),path.join(dist,name),{recursive:true});
}
console.log('Static build ready: dist/');
