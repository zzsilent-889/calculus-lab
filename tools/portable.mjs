/** node tools/portable.mjs [output.html] or node tools/portable.mjs --pwa [static directory] */
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const text=name=>readFileSync(resolve(root,name),'utf8');
const pwa=process.argv[2]==='--pwa';
const file=pwa?resolve(process.argv[3]||'dist/web','index.html'):resolve(process.argv[2]||'dist/Calculus-Lab.html');
const dest=dirname(file);
mkdirSync(dest,{recursive:true});
let page=text('index.html');
page=page.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,name)=>{
 let css=text(name);
 if(name.endsWith('katex.min.css'))css=css.replace(/src:url\((fonts\/[^)]+\.woff2)\)[^;}]+/g,(_,p)=>
   'src:url(data:font/woff2;base64,'+readFileSync(resolve(root,dirname(name),p)).toString('base64')+') format("woff2")');
 return '<style>'+css+'</style>'
});
page=page.replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>'<script>'+text(name).replace(/<\/script/gi,'<\\/script')+'</script>');
page=page.replace('</head>',()=>'<!--\n'+(text('LICENSE')+'\n\n'+text('THIRD_PARTY_NOTICES.txt')).replaceAll('--','- -')+'\n-->\n</head>');
if(pwa){
 page=page.replace('</head>','<link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./icon-192.png"></head>');
 page=page.replace(/<\/body>(?=\s*<\/html>\s*$)/,'<script>if(location.protocol!=="file:"&&"serviceWorker"in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{})</script></body>');
 for(const name of ['icon-192.png','icon-512.png'])copyFileSync(resolve(root,'vendor/studio',name),resolve(dest,name));
 const manifest=text('tools/manifest.webmanifest');
 writeFileSync(resolve(dest,'manifest.webmanifest'),manifest);
 const rev=createHash('sha256').update(page).update(manifest).update(text('tools/sw.js')).digest('hex').slice(0,20);
 writeFileSync(resolve(dest,'sw.js'),text('tools/sw.js').replace('__REVISION__',rev));
}
const scripts=Array.from(page.matchAll(/<script>([\s\S]*?)<\/script>/gi));
if(scripts.length!==(pwa?3:2))throw new Error('Invalid script count');
for(const [,body] of scripts)new Script(body,{filename:'inline.js'});
writeFileSync(file,page);
console.log('Ready: '+file+' ('+Math.round(Buffer.byteLength(page)/1024)+' KB)');
