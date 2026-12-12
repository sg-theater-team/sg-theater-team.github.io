import React,{useEffect,useRef,useState} from 'react';import {createRoot} from 'react-dom/client';
import {createClient} from '@supabase/supabase-js';
import logo from './logo.jpg';
const sb=createClient(import.meta.env.VITE_SUPABASE_URL||'http://localhost',import.meta.env.VITE_SUPABASE_ANON_KEY||'anon');
const KINDS={rehearsal:'مواعيد البروفات',script:'النصوص',role:'توزيع الأدوار',note:'إعلانات',verse:'الآيات من الكتاب المقدس'};
const EMPTY={verse:'لسه مفيش آيات هنا.'},TPH={verse:'المرجع، مثلًا: مزمور ٢٣:١'},BPH={verse:'نص الآية'};
const css=`*{box-sizing:border-box}body{margin:0;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;background:#1b1030;color:#f4ecff}
.w{position:relative;max-width:720px;margin:0 auto;padding:20px}h1{color:#e8c46a;margin:.2em 0;font-size:clamp(1.6rem,8vw,2.4rem);white-space:nowrap}.sub{margin:0 0 12px;color:#d9c9f2;font-size:.95rem}::placeholder{color:#c9b6e8;opacity:1}h2{color:#e8c46a;font-size:1.1rem}
.c{background:#2a1a48;border:1px solid #4b2f7c;border-radius:12px;padding:14px;margin:10px 0}
input,textarea,select{width:100%;padding:10px;margin:6px 0;border-radius:8px;border:1px solid #6b4aa3;background:#150b27;color:#fff;font:inherit}
button{background:#e8c46a;color:#1b1030;border:0;border-radius:8px;padding:10px 16px;font:inherit;font-weight:700;cursor:pointer;margin:4px 0 4px 6px}
button.g{background:transparent;color:#e8c46a;border:1px solid #e8c46a}.m{color:#ffb4b4}.s{color:#9fe3b0}.top{position:sticky;top:0;z-index:35;display:flex;justify-content:flex-start;margin:0 0 6px;padding:8px 0;background:#1b1030}.jump{scroll-margin-top:56px}.nav{position:relative}.navbtn{display:inline-flex;align-items:center;gap:6px;background:#2a1a48;color:#e8c46a;border:1px solid #6b4aa3;border-radius:10px;padding:8px 12px;margin:0;font-size:.95rem;font-weight:700}.navmenu{position:absolute;top:calc(100% + 6px);right:0;min-width:210px;background:#2a1a48;border:1px solid #6b4aa3;border-radius:12px;padding:6px;box-shadow:0 12px 28px rgba(0,0,0,.45);z-index:40}.navmenu button{display:block;width:100%;text-align:right;background:transparent;color:#f4ecff;border:0;margin:0;padding:11px 12px;border-radius:8px;font-weight:600}.navmenu button.on{color:#e8c46a}.navmenu button:active{background:#3a2560}.verse{margin:4px auto 2px;max-width:560px;padding:0 6px;color:#f4ecff;font-size:.95rem;line-height:1.7;text-align:center}.vref{margin:0 0 10px;color:#e8c46a;font-size:.85rem;text-align:center}.st{display:flex;gap:8px;margin:4px 0 10px}.st button{flex:1;margin:0}.lb{margin:6px 0;padding:8px 10px;border-radius:8px;background:#150b27;border:1px solid #4b2f7c}.lb b{color:#e8c46a}.opt{display:block;width:100%;text-align:right;background:#150b27;color:#f4ecff;border:1px solid #6b4aa3;margin:6px 0}.opt.ok{border-color:#9fe3b0}.opt.no{border-color:#ffb4b4}`;
function Auth(){const[mode,setMode]=useState('in');const[e,setE]=useState('');const[p,setP]=useState('');const[n,setN]=useState('');const[msg,setMsg]=useState('');
const go=async()=>{setMsg('');if(mode==='in'){const{error}=await sb.auth.signInWithPassword({email:e,password:p});if(error)setMsg('تعذر الدخول: تأكد من البريد وكلمة السر');}
else{const{data,error}=await sb.auth.signUp({email:e,password:p,options:{data:{full_name:n}}});if(error)setMsg('تعذر التسجيل: '+error.message);else if(!data.session)setMsg('تم التسجيل. افتح رسالة التأكيد على بريدك، وبعدها ينتظر طلبك موافقة مينا.');}};
return <div className="c"><h2>{mode==='in'?'دخول الأعضاء':'طلب انضمام'}</h2>
{mode==='up'&&<input placeholder="الاسم" value={n} onChange={x=>setN(x.target.value)}/>}
<input type="email" dir="ltr" placeholder="البريد الإلكتروني" value={e} onChange={x=>setE(x.target.value)}/>
<input type="password" dir="ltr" placeholder="كلمة السر (٨ حروف على الأقل)" value={p} onChange={x=>setP(x.target.value)}/>
<button type="button" onClick={go}>{mode==='in'?'دخول':'إرسال الطلب'}</button>
<button type="button" className="g" onClick={()=>setMode(mode==='in'?'up':'in')}>{mode==='in'?'طلب انضمام جديد':'عندي حساب'}</button>
{msg&&<p className={msg.startsWith('تم')?'s':'m'}>{msg}</p>}</div>;}
function Admin(){const[rows,setRows]=useState([]);const[mem,setMem]=useState([]);const load=async()=>{const{data}=await sb.from('profiles').select('*').order('created_at');const d=data||[];setRows(d.filter(r=>r.status!=='approved'));setMem(d.filter(r=>r.status==='approved'));};useEffect(()=>{load()},[]);
const set=async(id,status)=>{await sb.from('profiles').update({status}).eq('id',id);load();};
return <><div className="c"><h2>طلبات الانضمام</h2>{rows.length===0&&<p>مفيش طلبات دلوقتي.</p>}
{rows.map(r=><div key={r.id}><b>{r.full_name||'بدون اسم'}</b> <span dir="ltr">{r.email}</span> ({r.status==='pending'?'منتظر':'مرفوض'})
<div><button type="button" onClick={()=>set(r.id,'approved')}>موافقة</button><button type="button" className="g" onClick={()=>set(r.id,'rejected')}>رفض</button></div></div>)}</div>
<div className="c"><h2>الأعضاء ({mem.length})</h2>{mem.map(r=><div key={r.id} style={{margin:'8px 0'}}><b>{r.full_name||'بدون اسم'}</b> <span dir="ltr">{r.email}</span>{r.is_admin?' (مسؤول)':''}
{!r.is_admin&&<div><button type="button" className="g" onClick={()=>set(r.id,'rejected')}>إلغاء العضوية</button></div>}</div>)}</div></>;}
function Section({kind,admin}){const[rows,setRows]=useState([]);const[t,setT]=useState('');const[b,setB]=useState('');const[d,setD]=useState('');
const load=async()=>{const{data}=await sb.from('posts').select('*').eq('kind',kind).order('event_date',{nullsFirst:false}).order('created_at',{ascending:false});setRows(data||[]);};useEffect(()=>{load()},[kind]);
const add=async()=>{if(!t)return;await sb.from('posts').insert({kind,title:t,body:b,event_date:d||null});setT('');setB('');setD('');load();};
const del=async id=>{await sb.from('posts').delete().eq('id',id);load();};
return <div><h2>{KINDS[kind]}</h2>{rows.length===0&&<p>{EMPTY[kind]||'لسه مفيش حاجة هنا.'}</p>}
{rows.map(r=><div className="c" key={r.id}><b>{r.title}</b>{r.event_date&&<div dir="ltr">{new Date(r.event_date).toLocaleString('ar-EG')}</div>}<div style={{whiteSpace:'pre-wrap'}}>{r.body}</div>{admin&&<button type="button" className="g" onClick={()=>del(r.id)}>حذف</button>}</div>)}
{admin&&<div className="c"><input placeholder={TPH[kind]||"العنوان"} value={t} onChange={x=>setT(x.target.value)}/>{kind==='rehearsal'&&<input type="datetime-local" dir="ltr" value={d} onChange={x=>setD(x.target.value)}/>}<textarea rows={kind==='verse'?4:3} placeholder={BPH[kind]||"التفاصيل"} value={b} onChange={x=>setB(x.target.value)}/><button type="button" onClick={add}>إضافة</button></div>}</div>;}
function Pic({name}){const[u,setU]=useState('');useEffect(()=>{let o='';sb.storage.from('team-media').download(name).then(({data})=>{if(data){o=URL.createObjectURL(data);setU(o);}});return()=>{if(o)URL.revokeObjectURL(o)};},[name]);return u?<img src={u} alt="" style={{width:'100%',borderRadius:8}}/>:<p>جاري التحميل…</p>;}
function Vid({name}){const[u,setU]=useState('');const[e,setE]=useState('');const play=async()=>{setE('');const{data,error}=await sb.storage.from('team-media').createSignedUrl(name,300);if(error)setE('تعذر تشغيل الفيديو');else setU(data.signedUrl);};
return u?<video src={u} controls autoPlay playsInline style={{width:'100%',borderRadius:8}}/>:<div><button type="button" onClick={play}>تشغيل الفيديو</button>{e&&<p className="m">{e}</p>}</div>;}
function Media({admin}){const[albums,setAlbums]=useState([]);const[cur,setCur]=useState(null);const[nm,setNm]=useState('');const[msg,setMsg]=useState('');
const loadA=async()=>{const{data}=await sb.from('albums').select('*').order('created_at',{ascending:false});setAlbums(data||[]);};useEffect(()=>{loadA()},[]);
const addA=async()=>{const n=nm.trim();if(!n)return;const{error}=await sb.from('albums').insert({name:n});if(error)setMsg('تعذر إنشاء الألبوم: '+error.message);else{setNm('');setMsg('');loadA();}};
if(cur==='root')return <div><button type="button" className="g" onClick={()=>setCur(null)}>رجوع للألبومات</button><Album admin={admin} album={{id:'',name:'صور قديمة بدون ألبوم'}} onGone={()=>setCur(null)}/></div>;
if(cur)return <div><button type="button" className="g" onClick={()=>{setCur(null);loadA();}}>رجوع للألبومات</button><Album admin={admin} album={cur} onGone={()=>{setCur(null);loadA();}}/></div>;
return <div><h2>الصور والفيديوهات</h2>{albums.length===0&&<p>لسه مفيش ألبومات.</p>}
{albums.map(a=><div className="c" key={a.id}><b>{a.name}</b><div><button type="button" onClick={()=>setCur(a)}>فتح الألبوم</button></div></div>)}
<div className="c"><button type="button" className="g" onClick={()=>setCur('root')}>صور قديمة بدون ألبوم</button></div>
{admin&&<div className="c"><input placeholder="اسم ألبوم جديد، مثلًا: البروفات" value={nm} onChange={x=>setNm(x.target.value)}/><button type="button" onClick={addA}>إنشاء ألبوم</button>{msg&&<p className="m">{msg}</p>}</div>}</div>;}
function Album({admin,album,onGone}){const[items,setItems]=useState([]);const[msg,setMsg]=useState('');const[busy,setBusy]=useState(false);const pre=album.id===''?'':album.id+'/';
const load=async()=>{const{data}=await sb.storage.from('team-media').list(String(album.id),{limit:100,sortBy:{column:'created_at',order:'desc'}});const f=(data||[]).filter(x=>x.name&&x.id);
setItems(f.map(x=>({name:pre+x.name,at:x.created_at,type:(x.metadata&&x.metadata.mimetype)||''})));};useEffect(()=>{load()},[album.id]);
const shrink=file=>new Promise(res=>{const img=new Image();const url=URL.createObjectURL(file);img.onload=()=>{const m=1600,r=Math.min(1,m/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*r);c.height=Math.round(img.height*r);c.getContext('2d').drawImage(img,0,0,c.width,c.height);c.toBlob(b=>{URL.revokeObjectURL(url);res(b||file)},'image/jpeg',0.82);};img.onerror=()=>res(file);img.src=url;});
const up=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;setMsg('');
const isI=file.type.startsWith('image/'),isV=file.type.startsWith('video/');if(!isI&&!isV){setMsg('الملف لازم يكون صورة أو فيديو.');return;}
if(isV&&file.size>50*1024*1024){setMsg('الفيديو أكبر من ٥٠ ميجا. استخدم فيديو أقصر أو مضغوط.');return;}
setBusy(true);let body=file,ext=(file.name.split('.').pop()||'bin').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,5)||'bin',ct=file.type;
if(isI&&file.type!=='image/gif'){body=await shrink(file);if(body!==file){ext='jpg';ct='image/jpeg';}}
const name=pre+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+ext;
const{error}=await sb.storage.from('team-media').upload(name,body,{contentType:ct});setBusy(false);
if(error)setMsg('تعذر الرفع: '+error.message);else{setMsg('تم الرفع.');load();}};
const del=async n=>{await sb.storage.from('team-media').remove([n]);load();};
const delA=async()=>{if(!window.confirm('حذف الألبوم وكل اللي فيه؟'))return;const{data}=await sb.storage.from('team-media').list(String(album.id),{limit:1000});const names=(data||[]).filter(x=>x.id).map(x=>pre+x.name);if(names.length)await sb.storage.from('team-media').remove(names);await sb.from('albums').delete().eq('id',album.id);onGone();};
return <div><h2>{album.name}</h2>{items.length===0&&<p>لسه مفيش حاجة هنا.</p>}
{items.map(x=><div className="c" key={x.name}>{x.type.startsWith('video/')?<Vid name={x.name}/>:<Pic name={x.name}/>}
{admin&&<button type="button" className="g" onClick={()=>del(x.name)}>حذف</button>}</div>)}
{admin&&album.id!==''&&<div className="c"><p>رفع صورة أو فيديو في الألبوم (الفيديو لحد ٥٠ ميجا، والصور بتتصغّر تلقائي).</p><input type="file" accept="image/*,video/*" onChange={up} disabled={busy}/>{busy&&<p>جاري الرفع…</p>}{msg&&<p className={msg.startsWith('تم')?'s':'m'}>{msg}</p>}</div>}
{admin&&album.id!==''&&<button type="button" className="g" onClick={delA}>حذف الألبوم</button>}</div>;}
function Nav({items}){const[open,setOpen]=useState(false);const box=useRef(null);useEffect(()=>{if(!open)return;const off=e=>{if(box.current&&!box.current.contains(e.target))setOpen(false)};const key=e=>{if(e.key==='Escape')setOpen(false)};document.addEventListener('pointerdown',off);document.addEventListener('keydown',key);return()=>{document.removeEventListener('pointerdown',off);document.removeEventListener('keydown',key)};},[open]);if(!items.length)return null;return <div className="nav" ref={box}><button type="button" className="navbtn" aria-label="الأقسام" aria-expanded={open} aria-haspopup="menu" onClick={()=>setOpen(o=>!o)}><span aria-hidden="true">☰</span> الأقسام</button>
{open&&<div className="navmenu" role="menu">{items.map(i=><button key={i.key} type="button" role="menuitem" className={i.on?'on':''} onClick={()=>{setOpen(false);i.go();}}>{i.label}</button>)}</div>}</div>;}

const norm=s=>String(s||'').replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[\u0623\u0625\u0622\u0627]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647').replace(/\s+/g,' ').trim().toLowerCase();
function Quiz({admin,uid}){const[qs,setQs]=useState([]);const[at,setAt]=useState([]);const[board,setBoard]=useState([]);const[msg,setMsg]=useState('');const[val,setVal]=useState('');const[busy,setBusy]=useState(false);const[pin,setPin]=useState(null);const[p,setP]=useState('');const[op,setOp]=useState(['','','','']);const[ans,setAns]=useState('');const[pts,setPts]=useState('1');
const load=async()=>{const{data:q}=await sb.from('quiz_questions').select('*').order('id');setQs(q||[]);const{data:a}=await sb.from('quiz_attempts').select('*');setAt((a||[]).filter(x=>x.user_id===uid));const{data:b}=await sb.rpc('quiz_leaderboard');setBoard(b||[]);};
useEffect(()=>{load()},[]);
const mine=id=>at.find(x=>x.question_id===id);
const nextQ=qs.find(q=>{const m=mine(q.id);return !m||(!m.correct&&m.tries<2);});const cur=pin?qs.find(q=>q.id===pin)||nextQ:nextQ;
const m=cur?mine(cur.id):null;const tries=m?m.tries:0;
const submit=async choice=>{if(!cur||busy)return;setBusy(true);setMsg('');const ok=norm(choice)===norm(cur.answer);const nt=tries+1;
const{error}=await sb.from('quiz_attempts').upsert({question_id:cur.id,user_id:uid,tries:nt,correct:ok,points:ok?cur.points:0,updated_at:new Date().toISOString()},{onConflict:'question_id,user_id'});setBusy(false);
if(error){setMsg('تعذر الحفظ: '+error.message);return;}
setMsg(ok?'صح ✓ +'+cur.points+' نقطة':(nt<2?'غلط ✗ جرّب مرة كمان.':'غلط ✗ خلصت المحاولتين. الإجابة الصحيحة: '+cur.answer));setPin(cur.id);
setVal('');load();};
const addQ=async()=>{if(!p.trim()||!ans.trim())return;const opts=op.map(x=>x.trim()).filter(Boolean);const{error}=await sb.from('quiz_questions').insert({prompt:p.trim(),options:opts.length>=2?opts:null,answer:ans.trim(),points:Math.max(1,parseInt(pts,10)||1)});if(error)setMsg('تعذر إضافة السؤال: '+error.message);else{setP('');setOp(['','','','']);setAns('');setPts('1');setMsg('');load();}};
const delQ=async id=>{await sb.from('quiz_questions').delete().eq('id',id);load();};
const total=at.filter(x=>x.correct).reduce((n,x)=>n+(x.points||0),0);
return <div><h2>مسابقة الآيات من الكتاب المقدس</h2>
<p className="sub">سؤال واحد في المرة. محاولتين للسؤال، والإجابة الصحيحة بنقطة.</p>
{!cur&&<div className="c">خلصت كل الأسئلة المتاحة دلوقتي. استنى مينا يضيف أسئلة جديدة.</div>}
{cur&&<div className="c qcard"><b>{cur.prompt}</b>
{Array.isArray(cur.options)&&cur.options.length>=2?<div style={{marginTop:8}}>{cur.options.map(o=><button key={o} type="button" className="opt" disabled={busy} onClick={()=>submit(o)}>{o}</button>)}</div>
:<div><input placeholder="اكتب الإجابة" value={val} onChange={x=>setVal(x.target.value)}/><button type="button" disabled={busy} onClick={()=>submit(val)}>تأكيد</button></div>}
{tries>0&&!msg&&<p className="m">دي محاولتك التانية، خد وقتك.</p>}
{msg&&<p className={msg.startsWith('صح')?'s':'m'}>{msg}</p>}
{msg&&(msg.startsWith('صح')||msg.includes('خلصت المحاولتين'))&&<button type="button" className="g" onClick={()=>{setMsg('');setPin(null);}}>السؤال التالي</button>}
</div>}
<p className="sub">نقطك: <b>{total}</b> من {qs.reduce((n,q)=>n+(q.points||0),0)}</p>
<h2>لوحة المتصدرين</h2>
{board.length===0&&<p>لسه محدش جاوب صح.</p>}
{board.map((r,i)=><div className="lb" key={r.full_name+i}><b>{i+1}. {r.full_name}</b> — {r.points} نقطة</div>)}
{admin&&<div className="c"><h2>إضافة سؤال (للأدمن)</h2><input placeholder="نص السؤال" value={p} onChange={x=>setP(x.target.value)}/>
{[0,1,2,3].map(i=><input key={i} placeholder={'اختيار '+(i+1)+' (اختياري: اختيارين أو أكثر يخلّي السؤال اختيار من متعدد)'} value={op[i]} onChange={x=>setOp(op.map((v,j)=>j===i?x.target.value:v))}/>)}
<input placeholder="الإجابة الصحيحة" value={ans} onChange={x=>setAns(x.target.value)}/>
<input placeholder="النقط" dir="ltr" value={pts} onChange={x=>setPts(x.target.value)}/>
<button type="button" onClick={addQ}>إضافة سؤال</button>
{qs.map(q=><div key={q.id} style={{margin:'8px 0'}}><b>{q.prompt}</b><div className="sub">الإجابة: {q.answer} · {q.points} نقطة</div><button type="button" className="g" onClick={()=>delQ(q.id)}>حذف السؤال</button></div>)}
</div>}</div>;}
function Verses({admin,uid}){const[v,setV]=useState('v');return <div><div className="st"><button type="button" className={v==='v'?'':'g'} onClick={()=>setV('v')}>الآيات</button><button type="button" className={v==='q'?'':'g'} onClick={()=>setV('q')}>المسابقة</button></div>
{v==='v'?<Section kind="verse" admin={admin}/>:<Quiz admin={admin} uid={uid}/>}</div>;}
function App(){const[s,setS]=useState(null);const[prof,setProf]=useState(null);const[tab,setTab]=useState('rehearsal');
useEffect(()=>{sb.auth.getSession().then(({data})=>setS(data.session));const{data}=sb.auth.onAuthStateChange((_e,x)=>setS(x));return()=>data.subscription.unsubscribe();},[]);
useEffect(()=>{if(!s){setProf(null);return;}sb.from('profiles').select('*').eq('id',s.user.id).single().then(({data})=>setProf(data));},[s]);
const authRef=useRef(null),adminRef=useRef(null),tabsRef=useRef(null);
const jump=r=>{const el=r.current;if(el&&el.scrollIntoView)el.scrollIntoView({behavior:'smooth',block:'start'});};
const ok=!!(s&&prof&&prof.status==='approved');
const items=ok?[...Object.keys(KINDS).map(k=>({key:k,label:KINDS[k],on:tab===k,go:()=>{setTab(k);jump(tabsRef);}})),{key:'media',label:'صور وفيديو',on:tab==='media',go:()=>{setTab('media');jump(tabsRef);}}].concat(prof.is_admin?[{key:'admin',label:'الأعضاء والطلبات',on:false,go:()=>jump(adminRef)}]:[]):(s?[]:[{key:'login',label:'دخول الأعضاء',on:false,go:()=>jump(authRef)}]);
return <div className="w"><style>{css}</style><div className="top"><Nav items={items}/></div><img src={logo} alt="شعار فريق سان چورج" style={{display:'block',margin:'0 auto 8px',width:'min(240px,60vw)',height:'auto',borderRadius:12}}/><p className="verse">لا تُهْمِلِ الْمَوْهِبَةَ الَّتِي فِيكَ، الْمُعْطَاةَ لَكَ بِالنُّبُوَّةِ مَعَ وَضْعِ أَيْدِي الْمَشْيَخَةِ</p><p className="vref">١ تي ٤:١٤</p><h1>فريق سان چورج</h1><p className="sub">كواليس الفريق · للأعضاء المعتمدين فقط</p>
{!s&&<div className="jump" ref={authRef}><Auth/></div>}
{s&&!prof&&<p>جاري التحميل…</p>}
{s&&prof&&prof.status==='pending'&&<div className="c">طلبك وصل وبانتظار موافقة مينا.</div>}
{s&&prof&&prof.status==='rejected'&&<div className="c">لم تتم الموافقة على هذا الحساب.</div>}
{s&&prof&&prof.status==='approved'&&<><div className="jump" ref={adminRef}>{prof.is_admin&&<Admin/>}</div>
<div className="jump" ref={tabsRef}>{Object.keys(KINDS).map(k=><button key={k} type="button" className={tab===k?'':'g'} onClick={()=>setTab(k)}>{KINDS[k]}</button>)}<button type="button" className={tab==='media'?'':'g'} onClick={()=>setTab('media')}>صور وفيديو</button></div>
{tab==='media'?<Media admin={prof.is_admin} key="media"/>:tab==='verse'?<Verses admin={prof.is_admin} uid={prof.id} key="verse"/>:<Section kind={tab} admin={prof.is_admin} key={tab}/>}</>}
{s&&<button type="button" className="g" onClick={()=>sb.auth.signOut()}>خروج</button>}</div>;}
createRoot(document.getElementById('root')).render(<App/>);
