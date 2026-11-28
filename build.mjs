import {readFile, writeFile, readdir} from 'node:fs/promises';

const read = path => readFile(new URL(path,import.meta.url),'utf8');
const template = await read('index.html');
const styles = await read('src/styles.css');
const modules = await Promise.all(['data','ui','qr','app'].map(name=>read('src/'+name+'.js')));
const bundle = modules.map(source=>source.replace(/^import .*;\n/gm,'').replace(/^export /gm,'')).join('\n');
const assets = new Map();
for (const name of await readdir(new URL('assets/',import.meta.url))) {
 const type=name.endsWith('.png')?'png':'jpeg';
 const bytes=await readFile(new URL('assets/'+name,import.meta.url));
 assets.set('assets/'+name,'data:image/'+type+';base64,'+bytes.toString('base64'));
}
const assetValues=JSON.stringify(Object.fromEntries(assets));
const inlineStyles=styles.replace(/\.\.\/(assets\/[\w.-]+)/g,(_,path)=>assets.get(path)||path);
const html=template.replace('<link rel="stylesheet" href="src/styles.css">',()=>'<style>'+inlineStyles+'</style>')
 .replace('href="assets/logo.png"',()=> 'href="'+assets.get('assets/logo.png')+'"')
 .replace('<script type="module" src="src/app.js"></script>', '')
 .replace('</body>',()=>'<script>\nglobalThis.CINEMEX_ASSETS='+assetValues+';\n'+bundle+'\n</script>\n</body>');
await writeFile(new URL('Demo Cinemex.html',import.meta.url),html);
console.log('Demo Cinemex.html generada.');
