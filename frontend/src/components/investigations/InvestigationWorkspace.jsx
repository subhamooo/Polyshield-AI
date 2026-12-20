import React, {useEffect, useState} from 'react';
import {ShieldCheck, Plus, Search, Pencil, Trash2, LogOut, ClipboardList, RefreshCw} from 'lucide-react';
import {request} from '../../services/investigations';
const statuses = ['open','investigating','resolved'];
const severities = ['low','medium','high','critical'];
const label = str => str.charAt(0).toUpperCase() + str.slice(1);
const blank = {title:'', description:'', severity:'medium', status:'open', scanReference:''};
const empty = {items:[], total:0, pages:1, stats:{open:0,investigating:0,resolved:0}};
const field = 'w-full rounded-lg border border-slate-700 bg-[#0a1120] px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500';
const primary = 'inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-300 disabled:opacity-50';
const secondary = 'inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800 disabled:opacity-40';

function ServiceHealth() {
  const [status,setStatus] = useState(null);
  useEffect(()=>{
    const controller = new AbortController();
    Promise.allSettled([request('/health',{signal:controller.signal}),request('/ai-health',{signal:controller.signal})]).then(([db,ai])=>{
      if (!controller.signal.aborted) setStatus({db:db.status==='fulfilled'?'Connected':'Unavailable',ai:ai.status==='fulfilled'?ai.value.status:'Unavailable'});
    });
    return ()=>controller.abort();
  },[]);
  return <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400"><span className={status?.db==='Connected'?'text-emerald-400':''}>● MongoDB: {status?.db || 'Checking…'}</span><span>AI service: {status?.ai || 'Checking…'}</span></div>;
}

function SignIn({onSession}) {
  const [register,setRegister] = useState(false);
  const [form,setForm] = useState({name:'',email:'',password:''});
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const body = register ? form : {email:form.email,password:form.password};
      const result = await request('/auth/'+(register?'register':'login'),{method:'POST',body});
      onSession(result);
    } catch(err){setError(err.message);} finally{setBusy(false);}
  }
  return <section className="max-w-xl mx-auto glass-panel rounded-2xl p-6 sm:p-9 space-y-5">
    <div className="flex gap-3 items-center"><div className="rounded-xl bg-cyan-500/10 p-3 text-cyan-400"><ShieldCheck size={25}/></div><div><h2 className="text-2xl font-semibold">Investigation workspace</h2><p className="text-sm text-slate-400">Track security findings and follow-up actions.</p></div></div>
    <ServiceHealth/>
    <div className="flex gap-2 border-b border-slate-800 pb-3">
      <button type="button" className={register?secondary:primary} onClick={()=>{setRegister(false);setError('');}} disabled={busy}>Sign in</button>
      <button type="button" className={register?primary:secondary} onClick={()=>{setRegister(true);setError('');}} disabled={busy}>Create account</button>
    </div>
    <form onSubmit={submit} className="space-y-4">
      {register && <label className="block text-sm text-slate-300">Name<input className={field+' mt-1'} value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required minLength={2} maxLength={80} autoComplete="name"/></label>}
      <label className="block text-sm text-slate-300">Email<input className={field+' mt-1'} type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required maxLength={254} autoComplete="email"/></label>
      <label className="block text-sm text-slate-300">Password<input className={field+' mt-1'} type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required minLength={8} maxLength={128} autoComplete={register?'new-password':'current-password'}/></label>
      {error&&<p role="alert" className="rounded-lg bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}
      <button className={primary+' w-full'} disabled={busy}>{busy?'Please wait…':register?'Register and sign in':'Sign in to workspace'}</button>
    </form>
    <p className="text-xs text-slate-500">Your investigation records are stored in MongoDB and are visible only to your account.</p>
  </section>;
}

function Editor({record,onSave,onCancel,busy}) {
  const [form,setForm] = useState(record ? Object.fromEntries(Object.keys(blank).map(k=>[k,record[k]??blank[k]])) : blank);
  const update = (key,value)=>setForm(old=>({...old,[key]:value}));
  return <form onSubmit={e=>{e.preventDefault();onSave(form);}} className="glass-panel rounded-2xl p-5 space-y-4">
    <h2 className="text-lg font-semibold">{record?'Edit investigation':'New investigation'}</h2>
    <label className="block text-sm text-slate-300">Title<input className={field+' mt-1'} value={form.title} onChange={e=>update('title',e.target.value)} required minLength={3} maxLength={120} placeholder="e.g. Review suspicious email attachment"/></label>
    <label className="block text-sm text-slate-300">Investigation notes<textarea rows={4} className={field+' mt-1'} value={form.description} onChange={e=>update('description',e.target.value)} maxLength={2000} placeholder="Describe findings and planned follow-up. Do not paste credentials or uploads."/></label>
    <div className="grid sm:grid-cols-2 gap-4">
      <label className="block text-sm text-slate-300">Severity<select aria-label="Severity" className={field+' mt-1'} value={form.severity} onChange={e=>update('severity',e.target.value)}>{severities.map(s=><option key={s} value={s}>{label(s)}</option>)}</select></label>
      <label className="block text-sm text-slate-300">Status<select aria-label="Status" className={field+' mt-1'} value={form.status} onChange={e=>update('status',e.target.value)}>{statuses.map(s=><option key={s} value={s}>{label(s)}</option>)}</select></label>
    </div>
    <label className="block text-sm text-slate-300">Scan reference (optional)<input className={field+' mt-1'} aria-label="Scan reference (optional)" value={form.scanReference} onChange={e=>update('scanReference',e.target.value)} maxLength={100} placeholder="Existing scan ID or internal reference"/><span className="text-xs text-slate-500">Manual reference only; it does not initiate or verify an AI scan.</span></label>
    <div className="flex gap-2 justify-end"><button type="button" className={secondary} onClick={onCancel} disabled={busy}>Cancel</button><button className={primary} disabled={busy}>{busy?'Saving…':'Save investigation'}</button></div>
  </form>;
}

function Board({session,onLogout}) {
  const [data,setData] = useState(empty);
  const [search,setSearch] = useState('');
  const [filters,setFilters] = useState({q:'',status:'',severity:'',page:1});
  const [editor,setEditor] = useState(null); // null closed, {} new, record edit
  const [deleting,setDeleting] = useState(null);
  const [version,setVersion] = useState(0);
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  const {token,user} = session;
  useEffect(()=>{
    const controller = new AbortController();
    const query = new URLSearchParams(Object.entries(filters).filter(([,v])=>v!==''));
    setLoading(true); setError('');
    request('/investigations?'+query,{token,signal:controller.signal}).then(result=>{
      if (!controller.signal.aborted) setData(result);
    }).catch(err=>{
      if (!controller.signal.aborted) {if(err.status===401) onLogout(); else setError(err.message);}
    }).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return ()=>controller.abort();
  },[token,filters,version,onLogout]);
  function refresh(){setVersion(v=>v+1);}
  async function mutate(endpoint, method, body, message) {
    setBusy(true);setError('');setNotice('');
    try {
      await request(endpoint,{token,method,body});
      setEditor(null);setDeleting(null);setNotice(message);
      if (filters.page!==1) setFilters(prev=>({...prev,page:1})); else refresh();
    } catch(err) {if(err.status===401) onLogout();else setError(err.message);}
    finally {setBusy(false);}
  }
  const changeFilter=(key,val)=>setFilters(prev=>({...prev,[key]:val,page:1}));
  const total=Object.values(data.stats).reduce((sum,x)=>sum+x,0);
  return <section className="space-y-5">
    <header className="flex flex-wrap gap-4 items-center justify-between"><div><div className="text-xs font-medium text-cyan-400">SECURITY OPERATIONS</div><h1 className="text-3xl font-semibold tracking-tight mt-1">Investigations</h1><p className="text-sm text-slate-400 mt-2">Welcome, {user.name}. Record findings, prioritize incidents and track resolution.</p></div><div className="flex gap-2"><button className={secondary} onClick={onLogout}><LogOut size={16}/>Sign out</button><button className={primary} onClick={()=>{setEditor({});setDeleting(null);setNotice('');}} disabled={busy}><Plus size={17}/>New investigation</button></div></header>
    <ServiceHealth/>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {[['Total',total,'text-slate-100'],['Open',data.stats.open,'text-cyan-400'],['Investigating',data.stats.investigating,'text-amber-300'],['Resolved',data.stats.resolved,'text-emerald-400']].map(([name,num,color])=><div key={name} className="glass-panel rounded-xl p-4"><div className="text-sm text-slate-400">{name}</div><div className={'text-3xl font-semibold mt-2 '+color}>{num}</div></div>)}
    </div>
    {notice&&<p role="status" className="rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-300">{notice}</p>}
    {error&&<p role="alert" className="rounded-lg bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}
    {editor&&<Editor key={editor.id||'new'} record={editor.id?editor:null} busy={busy} onCancel={()=>setEditor(null)} onSave={form=>mutate('/investigations'+(editor.id?'/'+editor.id:''),editor.id?'PATCH':'POST',form,editor.id?'Investigation updated.':'Investigation created.')}/>}
    {deleting&&<div className="glass-panel p-4 rounded-xl flex flex-wrap items-center justify-between gap-3" role="alert"><span>Delete “{deleting.title}”? This cannot be undone.</span><div className="flex gap-2"><button className={secondary} onClick={()=>setDeleting(null)} disabled={busy}>Cancel</button><button className="rounded-lg px-3 py-2 text-sm bg-rose-600 text-white disabled:opacity-50" disabled={busy} onClick={()=>mutate('/investigations/'+deleting.id,'DELETE',undefined,'Investigation deleted.')}>Confirm delete</button></div></div>}
    <div className="glass-panel rounded-2xl p-4 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <form className="flex gap-2 flex-1 min-w-[200px]" onSubmit={e=>{e.preventDefault();changeFilter('q',search.trim());}}><input aria-label="Search investigations" className={field} placeholder="Search title, notes or reference" maxLength={100} value={search} onChange={e=>setSearch(e.target.value)}/><button className={secondary} aria-label="Apply search"><Search size={17}/></button></form>
        <select aria-label="Filter status" className={field+' sm:w-auto'} value={filters.status} onChange={e=>changeFilter('status',e.target.value)}><option value="">All statuses</option>{statuses.map(s=><option key={s} value={s}>{label(s)}</option>)}</select>
        <select aria-label="Filter severity" className={field+' sm:w-auto'} value={filters.severity} onChange={e=>changeFilter('severity',e.target.value)}><option value="">All severities</option>{severities.map(s=><option key={s} value={s}>{label(s)}</option>)}</select>
        <button type="button" className={secondary} onClick={refresh} aria-label="Refresh investigations"><RefreshCw size={16}/></button>
      </div>
      {!loading && !error && data.items.length===0 && <div className="py-10 text-center text-slate-400"><ClipboardList className="mx-auto mb-3 text-slate-500" size={34}/><p>No investigations match your filters.</p><p className="text-xs mt-1">Create a new investigation or clear the filters.</p></div>}
      {loading?<p role="status" className="text-slate-400 text-sm p-3">Loading investigations…</p>:<div className="divide-y divide-slate-800">
        {data.items.map(item=><article key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="min-w-0 space-y-2"><div className="flex flex-wrap items-center gap-2"><h3 className="text-base font-semibold break-words">{item.title}</h3><span className={'text-xs rounded-full px-2 py-1 '+({low:'bg-slate-800 text-slate-300',medium:'bg-amber-500/10 text-amber-300',high:'bg-orange-500/10 text-orange-300',critical:'bg-rose-500/10 text-rose-300'}[item.severity])}>{label(item.severity)}</span><span className="text-xs rounded-full px-2 py-1 bg-cyan-500/10 text-cyan-300">{label(item.status)}</span></div><p className="text-sm text-slate-400 whitespace-pre-wrap break-words">{item.description || 'No notes yet.'}</p>{item.scanReference&&<p className="text-xs text-slate-400 break-all">Reference: {item.scanReference}</p>}<p className="text-xs text-slate-500">Updated {new Date(item.updatedAt).toLocaleString()}</p></div>
          <div className="flex gap-2 shrink-0"><button className={secondary} disabled={busy} onClick={()=>{setEditor(item);setDeleting(null);}} aria-label={'Edit '+item.title}><Pencil size={15}/>Edit</button><button className={secondary} disabled={busy} onClick={()=>{setDeleting(item);setEditor(null);}} aria-label={'Delete '+item.title}><Trash2 size={15}/></button></div>
        </article>)}
      </div>}
      <footer className="flex justify-between items-center text-xs text-slate-400 border-t border-slate-800 pt-3"><span>{data.total} matching · page {filters.page} of {data.pages}</span><div className="flex gap-2"><button className={secondary} disabled={loading||filters.page<=1} onClick={()=>setFilters(prev=>({...prev,page:prev.page-1}))}>Previous</button><button className={secondary} disabled={loading||filters.page>=data.pages} onClick={()=>setFilters(prev=>({...prev,page:prev.page+1}))}>Next</button></div></footer>
    </div>
  </section>;
}

export default function InvestigationWorkspace({session,onSession,onLogout}) {
  return session?<Board session={session} onLogout={onLogout}/>:<SignIn onSession={onSession}/>;
}
