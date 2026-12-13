'use strict';
const fs=require('node:fs'), path=require('node:path'), os=require('node:os');
const {execFileSync}=require('node:child_process');
const {randomUUID,createHash}=require('node:crypto');
const digest=s=>createHash('sha256').update(s.trim().replaceAll('\r\n','\n')).digest('hex');
const home=path.resolve(process.env.CODEX_HOME||path.join(os.homedir(),'.codex'));
const file='dot-dispatch.mjs', mark='dot-dispatch.mjs';
const read=f=>fs.readFileSync(f,'utf8');
function replace(s,a,b,count=1){
 const parts=s.split(a);
 if(parts.length!==count+1)throw Error('未识别的 Schlenk 代码结构，未安装。检查 '+a.slice(0,55));
 return parts.join(b);
}
function ticket(s){
 s="import { dotChoice, dotPlan, registerDot, denyOtherLaunch } from './dot-dispatch.mjs';\n"+s;
 s=replace(s,"  let selection;\n  if (windowRequested) {",[
  '  let selection;',
  "  if (opts.dotMode && requested !== 'dot') throw new Error('--dot-mode 需要指定 --host dot');",
  "  if (requested === 'dot') {",
  '    selection = dotChoice(repo, opts, noProcess);',
  '  } else if (windowRequested) {'].join('\n'));
 s=replace(s,'  let briefFile = headless?.briefFile || subagent?.briefFile;',[
   '  let dot = null, dotPack = null;',
   "  if (mode === 'dot') {",
   '    dotPack = launchSubagent({ host, ticketId: ticket.id, workerId, sessionLabel, promptFile, brief,',
   '      td, codeRepo: opts.codeRepo || repo, teamCli, dryRun: noProcess, preview, model: finalModel, links: cfg.worktreeLinks || [] });',
   '    dot = dotPlan(dotPack, selection.dotMode, noProcess);',
   '  }',
   '  let briefFile = dotPack?.briefFile || headless?.briefFile || subagent?.briefFile;'].join('\n'));
 s=replace(s,'    cwd: subagent?.cwd || headless?.cwd || repo,','    cwd: dotPack?.cwd || subagent?.cwd || headless?.cwd || repo,\n    ...(dot ? { dot } : {}),');
 s=replace(s,'  let humanNext;\n  if (subagent?.ok) {','  let humanNext;\n  if (dot) {\n    humanNext = registerDot(repo, ticket.id, teamCli, dot);\n  } else if (subagent?.ok) {');
 s=replace(s,'    modeSkipped: selection.skipped || [],','    ...(dot ? { dot } : {}),\n    modeSkipped: selection.skipped || [],');
 s=replace(s,'  const t = store.tickets.find((x) => x.id === ticketId);','  const t = store.tickets.find((x) => x.id === ticketId);\n  denyOtherLaunch(t);',2);
 return s;
}
function router(s){
 s="import { applyDotReport } from './dot-dispatch.mjs';\n"+s;
 s=replace(s,'export function reportTicket(td, {','export function reportTicket(td, {\n  dotEvent,');
 s=replace(s,'    const t = findTicket(store, ticketId);\n    const entry = {',[
   '    const t = findTicket(store, ticketId);',
   '    if (applyDotReport(t, dotEvent, kind)) return { ticket: t, duplicate: true, sponsorInterrupt: false };',
   '    const entry = {'].join('\n'));
 s=replace(s,"  if (['ready', 'blocked', 'failed', 'done', 'dropped'].includes(kind)) {","  if (result.duplicate) return result;\n  if (['ready', 'blocked', 'failed', 'done', 'dropped'].includes(kind)) {");
 return s;
}
function cli(s){
 for(const tag of ['const proof = dispatchTicket(repo, td, {','const out = dispatchModules(repo, td, {']){
   s=replace(s,tag,tag+"\n      dotMode: argVal(args, '--dot-mode') || '',");
 }
 s=replace(s,'    const result = reportTicket(td, {',[
   '    const result = reportTicket(td, {',
   "      dotEvent: args.includes('--dot-job') ? {",
   "        id: argVal(args, '--dot-job'), seq: Number(argVal(args, '--dot-seq')),",
   "        worker: argVal(args, '--dot-worker'), assigned: argVal(args, '--dot-assigned'),",
   "        state: argVal(args, '--dot-state'), step: argVal(args, '--dot-step') || null,",
   '      } : undefined,'].join('\n'));
 s=replace(s,"if (kind !== 'ready' && isQuotaError(text)","if (!result.ticket.execution?.dot && kind !== 'ready' && isQuotaError(text)");
 s=replace(s,'  ticket dispatch --title "..."','  ticket dispatch / modules dispatch --host dot [--dot-mode standard|fast|persistent|fast-persistent]\n  ticket dispatch --title "..."');
 return s;
}
function modules(s){
 s=replace(s,'    const proof = dispatchTicket(repo, td, {','    const proof = dispatchTicket(repo, td, {\n      dotMode: opts.dotMode,');
 return replace(s,'      humanNext: proof.humanNext,','      humanNext: proof.humanNext,\n      ...(proof.dot ? { dot: proof.dot } : {}),');
}
function brief(s){
 return replace(s,'    project: snapshot.repo.name,',[
   '    project: snapshot.repo.name,',
   '    ...(tickets.some(t => t.execution?.dot) ? {',
   '      dot: tickets.filter(t => t.execution?.dot).slice(-20).map(t => ({',
   '        ticketId: t.id, jobId: t.execution.dot.jobId, status: t.status,',
   '        state: t.execution.dot.state, step: t.execution.dot.step || null,',
   '        note: t.reports?.at(-1)?.conclusion,',
   '      })),',
   '    } : {}),'].join('\n'));
}
function skill(s){
 const pos=s.indexOf('\n# ');
 if(pos<0)throw Error('未识别的 PM 技能说明');
 const end=s.indexOf('\n',pos+2);
 return s.slice(0,end)+'\n\n'+read(path.join(__dirname,'pm-guide.md')).trim()+'\n'+s.slice(end);
}
const files={
 'src/ticket-dispatch.mjs':ticket,'src/router.mjs':router,'skill/scripts/team.mjs':cli,
 'src/orchestrator.mjs':modules,'src/status-brief.mjs':brief,'skill/SKILL.md':skill
};
function plan(root){
 const pkg=JSON.parse(read(path.join(root,'package.json')));
 if(pkg.name!=='schlenk'||pkg.version!=='0.5.1')throw Error('适配器只验证过 Schlenk 0.5.1');
 const src=path.join(root,'src',file), adapter=read(path.join(__dirname,file));
 const initial=read(path.join(root,'src/ticket-dispatch.mjs'));
 if(initial.includes(mark)){
   const guide=path.join(root,'skill/SKILL.md'),text=read(guide);
   const old=text.match(/^## Dot 派工台融合版\r?\n[\s\S]*?^4\.[^\r\n]+/m)?.[0];
   const updated=read(path.join(__dirname,'pm-guide.md')).trim();
   if(!fs.existsSync(src)||!old)throw Error('缺少适配文件，保留现有安装');
   const before=read(src),changes=[];
   if(digest(before)!==digest(adapter)){
     if(digest(before)!=='b369a39525e6bb7759e2c71de595d4e087d685582e175a7bab934dd48484c15b')throw Error('已修改过的 PM 适配器，保留现状');
     execFileSync(process.execPath,['--input-type=module','--check'],{input:adapter,windowsHide:true,stdio:'pipe'});
     changes.push({dest:src,previous:before,data:adapter});
   }
   if(digest(old)!==digest(updated)){
     if(!['670c83aeb4d3042d4d6dac37ccf3182abcd68d529ec603d192f81eb1e7807123','f507cba7e21690571fca88941a0a083a820f89fc32b31ae74867ccff40e82e36'].includes(digest(old)))throw Error('已修改过的 PM 使用说明，保留现状');
     const next=old.includes('\r\n')?updated.replace(/\r?\n/g,'\r\n'):updated;
     changes.push({dest:guide,previous:text,data:text.replace(old,()=>next)});
   }
   return changes;
 }
 if(fs.existsSync(src))throw Error('同名适配器已存在');
 const items=[{dest:src,data:adapter,previous:null}];
 for(const [rel,transform] of Object.entries(files)){
   const dest=path.join(root,rel),previous=read(dest),crlf=previous.includes('\r\n');
   const next=transform(previous.replaceAll('\r\n','\n'));
   items.push({dest,previous,data:crlf?next.replaceAll('\n','\r\n'):next});
 }
 for(const item of items){
   if(item.dest.endsWith('.mjs'))execFileSync(process.execPath,['--input-type=module','--check'],{input:item.data,windowsHide:true,stdio:'pipe'});
 }
 return items;
}
function setup(selected,checkOnly=false){
 let paths=selected;
 const cfg=path.join(home,'dot-pm-roots.json');
 const prev=fs.existsSync(cfg)?JSON.parse(read(cfg)):[];
 const pm=path.join(home,'skills','pm');
 if(!paths.length)paths=[...prev.filter(p=>fs.existsSync(p)),...(fs.existsSync(pm)?[path.dirname(fs.realpathSync(pm))]:[])];
 const roots=[...new Set(paths.map(p=>fs.realpathSync(p)))];
 if(!roots.length)throw Error('未找到 PM 安装。可以用 node adapter/setup.cjs 后跟 Schlenk 根目录。');
 const plans=roots.map(root=>({root,edits:plan(root)}));
 if(checkOnly)return plans.map(p=>({root:p.root,files:p.edits.length}));
 const backup=path.join(home,'local-plugins','dot-pm-backups',String(Date.now())+'-'+randomUUID().slice(0,6));
 const done=[];
 try{
   for(const [i,{root,edits}] of plans.entries())for(const item of edits){
     if(item.previous!==null){
       if(read(item.dest)!==item.previous)throw Error('PM 文件有变更，停止安装');
       const f=path.join(backup,String(i),path.relative(root,item.dest));
       fs.mkdirSync(path.dirname(f),{recursive:true});
       fs.copyFileSync(item.dest,f);
     }
   }
   if(plans.some(p=>p.edits.length))fs.writeFileSync(path.join(backup,'roots.json'),JSON.stringify(roots,null,2));
   for(const {edits} of plans)for(const item of edits){
     if(item.previous!==null&&read(item.dest)!==item.previous)throw Error('PM 文件有变更，停止安装');
     const temp=item.dest+'.'+randomUUID()+'.tmp';
     fs.writeFileSync(temp,item.data,{flag:'wx'});
     fs.renameSync(temp,item.dest);
     done.push(item);
   }
   fs.mkdirSync(home,{recursive:true});
   const temp=cfg+'.'+randomUUID()+'.tmp';
   fs.writeFileSync(temp,JSON.stringify([...new Set([...prev,...roots])],null,2),{flag:'wx'});
   fs.renameSync(temp,cfg);
 }catch(e){
   for(const it of done.reverse()){
     if(read(it.dest)!==it.data)continue;
     if(it.previous===null)fs.unlinkSync(it.dest);
     else fs.writeFileSync(it.dest,it.previous);
   }
   throw e;
 }
 return {roots,files:done.length,backup:done.length?backup:undefined};
}
if(require.main===module)console.log(JSON.stringify(setup(process.argv.slice(2).filter(x=>x!=='--check'),process.argv.includes('--check'))));
module.exports={setup};
