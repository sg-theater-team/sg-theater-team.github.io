// LOCAL VISUAL TEST ONLY: fake client, no real authorization
const posts=[{id:1,kind:'rehearsal',title:'مثال: بروفة (بيانات تجريبية)',body:'تفاصيل تجريبية',event_date:'2026-12-01T18:00:00Z'},{id:2,kind:'rehearsal',title:'مثال: بروفة ثانية',body:'',event_date:null}];
const verses=window.location.search.includes('verse')?[{id:3,kind:'verse',title:'مزمور ٢٣:١',body:'الرب راعي فلا يعوزني شيئًا.',event_date:null}]:[];
posts.push(...verses);
const pend=[{id:'u1',email:'member@example.com',full_name:'عضو تجريبي',status:'pending'}];
const quiz=[{id:11,prompt:'(نموذج) أكمل الآية: «الرَّبُّ رَاعِي فَلَا ___ شَيْئًا»',options:['يَعُوزُنِي','يَتْرُكُنِي','يَنْسَانِي','يُخْطِئُنِي'],answer:'يَعُوزُنِي',points:1},
{id:12,prompt:'(نموذج) مين قال: «أَنَا هُوَ الْكَرْمَةُ وَأَنْتُمُ الأَغْصَانُ»؟',options:['المسيح','موسى','داود','إشعياء'],answer:'المسيح',points:1}];
let attempts=[{id:1,question_id:99,user_id:'u2',tries:1,correct:true,points:1,updated_at:'2026-12-12T10:00:00Z'},{id:2,question_id:98,user_id:'u2',tries:1,correct:true,points:1,updated_at:'2026-12-12T10:05:00Z'},{id:3,question_id:97,user_id:'u3',tries:1,correct:true,points:1,updated_at:'2026-12-12T09:00:00Z'}];
const board=[{full_name:'مارك مجدي',points:5,first_at:'2026-12-12T09:00:00Z'},{full_name:'مينا نشأت',points:4,first_at:'2026-12-12T10:00:00Z'},{full_name:'كيرلس سمير',points:2,first_at:'2026-12-12T11:00:00Z'}];
const q=(t)=>{let f=[];const o={select:()=>o,eq:(k,v)=>{f.push([k,v]);return o},neq:()=>o,order:()=>o,
single:()=>Promise.resolve({data:{id:'a',status:'approved',is_admin:true}}),
insert:(row)=>{if(t==='quiz_questions')quiz.push(Object.assign({id:100+quiz.length},row));return o},
update:()=>o,
upsert:(row)=>{attempts=attempts.filter(a=>!(a.question_id===row.question_id&&a.user_id===row.user_id)).concat([Object.assign({id:200+attempts.length},row)]);return o},
delete:()=>o,
then:(r)=>r({data:t==='posts'?posts.filter(p=>f.every(([k,v])=>p[k]===v)):t==='quiz_questions'?quiz:t==='quiz_attempts'?attempts.filter(a=>f.every(([k,v])=>a[k]===v)):pend})};return o};
export const createClient=()=>({from:q,rpc:(fn)=>Promise.resolve({data:fn==='quiz_leaderboard'?board:[],error:null}),auth:{getSession:()=>Promise.resolve({data:{session:window.location.search.includes('in')?{user:{id:'a'}}:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signOut(){}}});
