const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
const valid=d=>d?.version===2&&Array.isArray(d.profiles)&&d.profiles.length>0&&d.profiles.length<=50&&new Set(d.profiles.map(p=>p.id)).size===d.profiles.length&&d.profiles.every(p=>typeof p.id==='string'&&p.id.length<=100&&typeof p.name==='string'&&p.name.length<=100&&p.weeks&&typeof p.weeks==='object'&&Object.entries(p.weeks).every(([k,w])=>/^\d{4}-W\d{2}$/.test(k)&&w&&Number.isInteger(w.minutes)&&w.minutes>=0&&w.minutes<=10080&&Array.isArray(w.songs)&&w.songs.length<=10&&w.songs.every(s=>typeof s.title==='string'&&s.title.length<=300&&typeof s.artist==='string'&&s.artist.length<=300&&(s.plays===null||Number.isInteger(s.plays)&&s.plays>=0))&&Array.isArray(w.artists)&&w.artists.length<=10&&w.artists.every(a=>typeof a==='string'&&a.length<=300)&&typeof w.notes==='string'&&w.notes.length<=3000&&typeof w.final==='boolean'));

export default {async fetch(req,env){
 const url=new URL(req.url); if(!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
 try{
 if(url.pathname==='/api/health'&&req.method==='GET'){await env.DB.prepare('SELECT revision FROM weekly_workspaces LIMIT 1').all();return json({ok:true});}
 // Only same-origin browser clients; no CORS. Bearer code is the workspace credential.
 if(req.method!=='GET'&&req.headers.get('Origin')!==url.origin)return json({error:'Ungültiger Ursprung'},403);
 if(url.pathname==='/api/create'&&req.method==='POST'){
 const key=token(),h=await hash(key); await env.DB.prepare('INSERT INTO weekly_workspaces(token_hash) VALUES (?)').bind(h).run();return json({key,revision:0},201);
 }
 if(url.pathname!=='/api/workspace')return json({error:'Nicht gefunden'},404);
 const key=(req.headers.get('Authorization')||'').replace(/^Bearer /,'');if(!/^[a-f0-9]{64}$/.test(key))return json({error:'Ungültiger Zugangscode'},401);
 const h=await hash(key);const w=await env.DB.prepare('SELECT revision FROM weekly_workspaces WHERE token_hash=?').bind(h).first();if(!w)return json({error:'Cloud-Gruppe nicht gefunden'},404);
 if(req.method==='GET'){
 // A D1 batch provides a consistent snapshot of revision and content.
 const [meta,parts]=await env.DB.batch([env.DB.prepare('SELECT revision FROM weekly_workspaces WHERE token_hash=?').bind(h),env.DB.prepare('SELECT content FROM weekly_workspace_chunks WHERE token_hash=? ORDER BY part').bind(h)]);
 if(!meta.results.length)return json({error:'Nicht gefunden'},404);
 return json({revision:meta.results[0].revision,data:parts.results.length?JSON.parse(parts.results.map(p=>p.content).join('')):null});
 }
 if(req.method==='PUT'){
 const raw=await req.text(); if(new TextEncoder().encode(raw).length>10000000)return json({error:'Maximal 10 MB je Cloud-Gruppe. Exportiere eine Sicherung.'},413);
 const {revision,data}=JSON.parse(raw);if(!Number.isSafeInteger(revision)||revision<0||!valid(data))return json({error:'Ungültige Daten'},400);
 if(revision!==w.revision)return json({error:'Andere Änderung vorhanden. Lade zuerst die Cloud-Version.'},409);
 const s=JSON.stringify(data);let chunks=[];
 // Avoid splitting UTF-16 surrogate pairs across database values.
 let start=0;while(start<s.length){let end=Math.min(start+200000,s.length);if(end<s.length&&/[\uD800-\uDBFF]/.test(s[end-1]))end--;chunks.push(s.slice(start,end));start=end;}
 const check='EXISTS (SELECT 1 FROM weekly_workspaces WHERE token_hash=? AND revision=?)';
 const stmts=[env.DB.prepare('DELETE FROM weekly_workspace_chunks WHERE token_hash=? AND '+check).bind(h,h,revision),...chunks.map((c,i)=>env.DB.prepare('INSERT INTO weekly_workspace_chunks(token_hash,part,content) SELECT ?,?,? WHERE '+check).bind(h,i,c,h,revision)),env.DB.prepare('UPDATE weekly_workspaces SET revision=revision+1,updated_at=CURRENT_TIMESTAMP WHERE token_hash=? AND revision=?').bind(h,revision)];
 const results=await env.DB.batch(stmts);if(!results.at(-1).meta.changes)return json({error:'Versionskonflikt. Bitte zuerst laden.'},409);return json({revision:revision+1});
 }
 if(req.method==='DELETE'){await env.DB.batch([env.DB.prepare('DELETE FROM weekly_workspace_chunks WHERE token_hash=?').bind(h),env.DB.prepare('DELETE FROM weekly_workspaces WHERE token_hash=?').bind(h)]);return json({ok:true});}
 return json({error:'Methode nicht erlaubt'},405);
 }catch(e){return json({error:'Serverfehler. Prüfe D1-Bindung und schema.sql.'},500);}
}};
