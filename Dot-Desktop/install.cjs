'use strict';
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {execFileSync}=require('node:child_process');
const home=path.resolve(process.env.CODEX_HOME||path.join(os.homedir(),'.codex'));
const src=path.join(__dirname,'marketplace');
const slug='dot-desktop', marketplace='dot-desktop-local';
const root=path.join(home,'local-plugins',marketplace);
const plugin='plugins/'+slug, skill=plugin+'/skills/dot';
const legacy=path.join(home,'skills','dot');
const cache=path.join(home,'plugins','cache',marketplace,slug);
const marker='.dot-desktop-install';
const exists=fs.existsSync;
const read=f=>fs.readFileSync(f,'utf8');
const own=(dir)=>exists(path.join(dir,'scripts','dot.cjs'))&&
 exists(path.join(dir,'SKILL.md'))&&read(path.join(dir,'SKILL.md')).includes('# Dot 派工台')&&
 !exists(path.join(dir,'scripts','pm.cjs'));
function checkFolder(dir){
 if(!exists(dir))return;
 if(!fs.lstatSync(dir).isDirectory()||path.relative(fs.realpathSync(home),fs.realpathSync(dir))!==path.relative(home,dir))
   throw Error('安装目录指向其他位置，已停止 '+dir);
}
function checkEdition(){
 for(const d of [root,legacy,cache])checkFolder(d);
 if(exists(root)&&(!exists(path.join(root,marker))||!own(path.join(root,skill))))
   throw Error('检测到其他版本或未知来源，已保留原安装 '+root);
 if(exists(legacy)&&!own(legacy))throw Error('同名技能已存在，已保留原技能 '+legacy);
 if(exists(cache))for(const v of fs.readdirSync(cache)){
   if(!own(path.join(cache,v,'skills','dot')))throw Error('检测到其他版本的插件，请保留原安装。');
 }
}
function health(dir){
 return JSON.parse(execFileSync(process.execPath,['--no-warnings',path.join(dir,'scripts','dot.cjs'),'health'],options));
}
const options={windowsHide:true,encoding:'utf8',timeout:45000,stdio:'pipe'};
function executable(){
 const ps=cmd=>execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',cmd],options).trim();
 const cli=ps("[Console]::OutputEncoding=[Text.Encoding]::UTF8\nGet-Process -Name Codex -ErrorAction SilentlyContinue | Where-Object { $_.Path -like '*\\resources\\codex.exe' } | Select-Object -ExpandProperty Path -First 1");
 if(cli&&fs.existsSync(cli))return cli;
 const app=ps("[Console]::OutputEncoding=[Text.Encoding]::UTF8\nGet-AppxPackage -Name OpenAI.Codex | Select-Object -ExpandProperty InstallLocation -First 1");
 const f=path.join(app,'app','resources','codex.exe');
 if(app&&fs.existsSync(f))return f;
 throw Error('没有找到桌面版 Codex。请先启动 Codex Desktop。');
}
function main(){
 require('node:sqlite');
 if(process.argv.length>3||process.argv[2]&&process.argv[2]!=='--uninstall')throw Error('不支持的安装选项');
 const uninstall=process.argv[2]==='--uninstall';
 checkEdition();
 const cli=executable();
 const invoke=(...a)=>execFileSync(cli,['plugin',...a,'--json'],options).trim();
 const registered=()=>JSON.parse(invoke('marketplace','list')).marketplaces.find(x=>x.name===marketplace);
 const existing=registered();
 if(existing&&path.resolve(existing.root).toLowerCase()!==root.toLowerCase())throw Error('同名插件来源路径不同，已停止。');
 const backup=path.join(home,'local-plugins','dot-backups',String(Date.now()));
 const archive=(from,name)=>{
   if(!exists(from))return;
   checkFolder(from);
   fs.mkdirSync(backup,{recursive:true});
   checkFolder(backup);
   fs.renameSync(from,path.join(backup,name));
 };
 if(uninstall){
   if(!exists(root)&&!exists(legacy)&&!exists(cache)&&!existing){
     console.log('没有安装 Dot 派工台独立版。');return;
   }
   if(!exists(path.join(root,marker)))throw Error('缺少安装标记，保留现有文件。');
   const state=health(path.join(root,skill));
   if(state.jobs.some(j=>j.state!=='queued')||state.webBusy||state.offers||state.invitationUntil||['busy','listening','resuming'].includes(state.listener.state))
     throw Error('仍有任务在执行、投递或待命，请先在 Codex 输入 $dot 进度 并结束相关任务。');
   if(exists(cache)&&fs.readdirSync(cache).length)invoke('remove',slug+'@'+marketplace);
   if(existing)invoke('marketplace','remove',marketplace);
   if(registered()||exists(cache)&&fs.readdirSync(cache).length)throw Error('插件仍在注册，保留本地文件。');
   archive(legacy,'skill');
   archive(root,'marketplace');
   console.log('已卸载 Dot 派工台独立版，配对和历史已保留。请重新打开 Codex。');
   console.log('插件文件已移至 '+backup);return;
 }
 const manifest=JSON.parse(fs.readFileSync(path.join(src,plugin,'.codex-plugin/plugin.json'),'utf8'));
 const version=manifest.version;
 if(!own(path.join(src,skill))||manifest.name!==slug||health(path.join(src,skill)).version!==version)
   throw Error('安装文件不完整，请重新解压整个安装包。');
 const cached=path.join(cache,version,'skills','dot');
 let state,rootChanged=false,skillChanged=false;
 try{
   archive(root,'marketplace');rootChanged=true;
   fs.mkdirSync(root,{recursive:true});
   checkFolder(root);
   fs.writeFileSync(path.join(root,marker),version);
   fs.cpSync(src,root,{recursive:true,force:true});
   if(!existing)invoke('marketplace','add',root);
   const installed=invoke('add',slug+'@'+marketplace);
   if(!installed.includes(slug)||health(cached).version!==version)throw Error('插件未成功注册');
   archive(legacy,'skill');skillChanged=true;
   fs.mkdirSync(legacy,{recursive:true});
   checkFolder(legacy);
   fs.cpSync(path.join(root,skill),legacy,{recursive:true,force:true});
   state=health(legacy);
   if(state.version!==version||state.defaultFollow!==false)throw Error('快捷入口核对失败');
 }catch(e){
   const restore=(dir,name)=>{
     archive(dir,'partial-'+name);
     const old=path.join(backup,name);
     if(exists(old))fs.renameSync(old,dir);
   };
   if(skillChanged)restore(legacy,'skill');
   if(rootChanged){
     if(!existing&&registered()){
       if(exists(cached))invoke('remove',slug+'@'+marketplace);
       invoke('marketplace','remove',marketplace);
     }
     restore(root,'marketplace');
     if(existing&&exists(root))invoke('add',slug+'@'+marketplace);
   }
   throw e;
 }
 console.log('Dot 派工台 '+version+' 已安装。');
 console.log(state.paired?'已保留个人 Dot 配对。':'在 Codex 输入 $dot 开始接单，首次连接会同时配对。');
 console.log('请在 Codex 新对话输入 $dot 进度 。如未刷新，请重启桌面版。');
 if(fs.existsSync(backup))console.log('已备份原版本到 '+backup);
}
try{main()}catch(e){console.error(String(e.stderr||e.message).slice(0,1000));process.exitCode=1}
