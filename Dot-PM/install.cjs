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
 const {setup}=require('./adapter/setup.cjs');
 const targets=process.argv.slice(2);
 setup(targets,true);
 const cli=executable();
 const invoke=(...a)=>execFileSync(cli,['plugin',...a,'--json'],options).trim();
 const manifest=JSON.parse(fs.readFileSync(path.join(src,plugin,'.codex-plugin/plugin.json'),'utf8'));
 const version=manifest.version;
 if(fs.existsSync(root)&&!fs.existsSync(path.join(root,'.dot-desktop-install')))throw Error('该目录已被其他文件占用 '+root);
 if(fs.existsSync(legacy)&&(!fs.existsSync(path.join(legacy,'scripts/dot.cjs'))||!fs.readFileSync(path.join(legacy,'SKILL.md'),'utf8').includes('Dot 派工台')))throw Error('已有其他同名技能，未覆盖 '+legacy);
 const backup=path.join(home,'local-plugins','dot-backups',String(Date.now()));
 if(fs.existsSync(root))fs.cpSync(root,path.join(backup,'marketplace'),{recursive:true});
 if(fs.existsSync(legacy))fs.cpSync(legacy,path.join(backup,'skill'),{recursive:true});
 fs.mkdirSync(root,{recursive:true});
 fs.writeFileSync(path.join(root,'.dot-desktop-install'),version);
 fs.cpSync(src,root,{recursive:true,force:true});
 const existing=JSON.parse(invoke('marketplace','list')).marketplaces.find(x=>x.name===marketplace);
 if(!existing)invoke('marketplace','add',root);
 else if(path.resolve(existing.root).toLowerCase()!==root.toLowerCase())throw Error('同名插件来源路径不同，请检查本地插件来源。');
 const installed=invoke('add',slug+'@'+marketplace);
 if(!installed.includes(slug))throw Error('未收到插件安装确认');
 const file=path.join(root,skill,'scripts/dot.cjs');
 const health=JSON.parse(execFileSync(process.execPath,['--no-warnings',file,'health'],options));
 fs.cpSync(path.join(root,skill),legacy,{recursive:true,force:true});
 const pm=setup(targets);
 console.log('已接入 Schlenk '+pm.roots.join('、'));
 if(pm.backup)console.log('已备份原 PM 文件到 '+pm.backup);
 console.log('Dot 派工台 '+version+' 已安装。');
 console.log(health.paired?'已保留个人 Dot 配对。':'在 Codex 输入 $dot 开始接单，首次连接会同时配对。');
 console.log('请在 Codex 新对话输入 $dot 进度 。如未刷新，请重启桌面版。');
 if(fs.existsSync(backup))console.log('已备份原版本到 '+backup);
}
try{main()}catch(e){console.error(String(e.stderr||e.message).slice(0,1000));process.exitCode=1}
