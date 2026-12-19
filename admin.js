import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.89.0';
const SUPABASE_URL='https://penlwtkjjtgkkoxwysuf.supabase.co';
const SUPABASE_KEY='sb_publishable_7Suo7RGjwIXJ0MyjwRywFQ_5GaTx68h';
const supabase=createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const $=id=>document.getElementById(id);
const names={volunteers:'Volunteer applications',ambassadors:'Ambassador applications',enquiries:'Contact enquiries',supporters:'Supporter subscriptions',opportunities:'Volunteer opportunities'};
const config={
 volunteers:{table:'volunteer_applications',select:'id,full_name,email,country,city_region,applicant_type,preferred_mode,motivation,status,created_at',status:['received','under_review','shortlisted','accepted','declined','withdrawn'],label:'full_name',detail:r=>[r.email,r.country,r.city_region,r.applicant_type,r.preferred_mode,r.motivation].filter(Boolean).join(' · ')},
 ambassadors:{table:'ambassador_applications',select:'id,full_name,email,country,city_region,experience,motivation,proposed_contribution,status,created_at',status:['received','under_review','interview','approved','declined'],label:'full_name',detail:r=>[r.email,r.country,r.city_region,r.experience,r.motivation,r.proposed_contribution].filter(Boolean).join(' · ')},
 enquiries:{table:'contact_enquiries',select:'id,category,full_name,email,country,subject,message,status,created_at',status:['new','in_review','replied','closed'],label:'full_name',detail:r=>[r.category,r.email,r.country,r.subject,r.message].filter(Boolean).join(' · ')},
 supporters:{table:'supporter_subscriptions',select:'id,email,full_name,country,topics,status,created_at',status:['pending','active','unsubscribed'],label:'email',detail:r=>[r.full_name,r.country,(r.topics||[]).join(', ')].filter(Boolean).join(' · ')},
 opportunities:{table:'volunteer_opportunities',select:'id,title,summary,country,location,mode,status,application_deadline,created_at',status:['draft','open','closed','archived'],label:'title',detail:r=>[r.summary,r.location,r.country,r.mode,r.application_deadline].filter(Boolean).join(' · ')}
};
let current='overview',cache={};
function notice(id,msg,error=false){const n=$(id);n.className=msg?'notice'+(error?' error':''):'';n.textContent=msg||''}
function cell(text,tag='td'){const n=document.createElement(tag);n.textContent=text??'';return n}
function formatDate(v){return v?new Date(v).toLocaleString():''}
async function checkAccess(){
 const {data:{session}}=await supabase.auth.getSession();
 if(!session){$('loginPanel').classList.remove('hidden');$('appPanel').classList.add('hidden');return}
 const {data:bootstrapped,error:bootstrapError}=await supabase.rpc('bootstrap_wearerooted_owner');
 const {data:allowed,error}=await supabase.rpc('is_current_user_admin');
 if(error||allowed!==true){await supabase.auth.signOut();$('loginPanel').classList.remove('hidden');$('appPanel').classList.add('hidden');notice('loginNotice','This account is not authorised for the WEAREROOTED admin portal. Ask the portal owner to grant administrator access.',true);return}
 $('loginPanel').classList.add('hidden');$('appPanel').classList.remove('hidden');$('welcome').textContent='Signed in as '+(session.user.email||'administrator');await loadAll();
}
async function loadAll(){
 const keys=Object.keys(config);
 const results=await Promise.all(keys.map(async k=>{const c=config[k];const {data,error}=await supabase.from(c.table).select(c.select).order('created_at',{ascending:false}).limit(250);if(error)throw error;cache[k]=data||[];}));
 renderStats();render(current);
}
function renderStats(){
 const s=$('stats');s.replaceChildren();
 for(const [key,label] of [['volunteers','Volunteers'],['ambassadors','Ambassadors'],['enquiries','Enquiries'],['supporters','Supporters'],['opportunities','Opportunities']]){
 const d=document.createElement('div');d.className='stat';const b=document.createElement('strong');b.textContent=(cache[key]||[]).length;const t=document.createElement('span');t.textContent=label;d.append(b,t);s.append(d)}
}
function render(view){
 current=view;document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
 const root=$('view');root.replaceChildren();
 if(view==='overview'){
 const box=document.createElement('div');box.className='panel';const h=document.createElement('h2');h.textContent='Your organisation at a glance';const p=document.createElement('p');p.className='muted';p.textContent='Use the sections above to review submissions, update decisions and manage volunteer opportunities. New records are kept private until an authorised team member signs in.';box.append(h,p);root.append(box);return;
 }
 const c=config[view];const toolbar=document.createElement('div');toolbar.className='toolbar';const title=document.createElement('h2');title.textContent=names[view];const actions=document.createElement('div');actions.className='rowactions';
 const search=document.createElement('input');search.placeholder='Search this list…';search.setAttribute('aria-label','Search records');actions.append(search);
 if(view==='opportunities'){const add=document.createElement('button');add.className='btn';add.textContent='＋ New opportunity';add.onclick=()=>openModal();actions.append(add)}
 toolbar.append(title,actions);root.append(toolbar);
 const wrap=document.createElement('div');wrap.className='tablewrap';const table=document.createElement('table'),thead=document.createElement('thead'),tr=document.createElement('tr');
 ['Name / title','Details','Received','Status','Action'].forEach(x=>tr.append(cell(x,'th')));thead.append(tr);table.append(thead);const tbody=document.createElement('tbody');table.append(tbody);wrap.append(table);root.append(wrap);
 function fill(){
 tbody.replaceChildren();const q=search.value.toLowerCase();const rows=(cache[view]||[]).filter(r=>JSON.stringify(r).toLowerCase().includes(q));
 if(!rows.length){const row=document.createElement('tr'),td=cell('No records found.');td.colSpan=5;td.className='empty';row.append(td);tbody.append(row);return}
 rows.forEach(r=>{
 const row=document.createElement('tr');row.append(cell(c.label==='email'?(r.full_name||r.email):r[c.label]));
 const det=cell('');const small=document.createElement('small');small.textContent=c.detail(r);det.append(small);row.append(det);
 row.append(cell(formatDate(r.created_at)));
 const statusCell=cell('');const select=document.createElement('select');c.status.forEach(st=>{const op=document.createElement('option');op.value=st;op.textContent=st.replaceAll('_',' ');select.append(op)});select.value=r.status;statusCell.append(select);row.append(statusCell);
 const action=cell('');const save=document.createElement('button');save.className='btn light';save.textContent='Save status';save.onclick=async()=>{save.disabled=true;const {error}=await supabase.from(c.table).update({status:select.value,...(view==='volunteers'||view==='ambassadors'?{updated_at:new Date().toISOString()}:{})}).eq('id',r.id);save.disabled=false;if(error){notice('appNotice','Could not update this record: '+error.message,true);return}r.status=select.value;notice('appNotice','Status updated.');};action.append(save);if(view==='opportunities'){const edit=document.createElement('button');edit.className='btn light';edit.style.marginLeft='6px';edit.textContent='Edit details';edit.onclick=()=>openModal(r);action.append(edit)}row.append(action);tbody.append(row);
 });
 }
 search.addEventListener('input',fill);fill();
}
function openModal(record=null){ $('opportunityForm').reset();$('opportunityForm').dataset.editId=record?.id||'';$('modalTitle').textContent=record?'Edit opportunity':'Create opportunity';if(record){const form=$('opportunityForm');for(const [key,value] of Object.entries({title:record.title,summary:record.summary,description:record.description,location:record.location,country:record.country,mode:record.mode,opportunity_type:record.opportunity_type,application_deadline:record.application_deadline?new Date(record.application_deadline).toISOString().slice(0,16):'',requirements:(record.requirements||[]).join('\\n'),skills:(record.skills||[]).join('\\n'),status:record.status})){if(form.elements[key])form.elements[key].value=value??'';}}notice('modalNotice','');$('modal').classList.remove('hidden')}
function closeModal(){$('modal').classList.add('hidden')}
$('loginForm').addEventListener('submit',async e=>{e.preventDefault();const email=new FormData(e.currentTarget).get('email').trim();notice('loginNotice','Sending your secure sign-in link…');const {error}=await supabase.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+'/admin.html'}});if(error)notice('loginNotice',error.message,true);else notice('loginNotice','Check your inbox for the sign-in link. Only approved administrators can enter this dashboard.')});
$('signOut').onclick=async()=>{await supabase.auth.signOut();location.reload()};
$('tabs').addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)render(b.dataset.view)});
$('closeModal').onclick=closeModal;$('cancelModal').onclick=closeModal;$('modal').addEventListener('click',e=>{if(e.target===$('modal'))closeModal()});
$('opportunityForm').addEventListener('submit',async e=>{
 e.preventDefault();const f=new FormData(e.currentTarget);const title=f.get('title').trim();const slug=title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'-'+crypto.randomUUID().slice(0,8);
 const payload={title,slug: $('opportunityForm').dataset.editId?(cache.opportunities||[]).find(x=>x.id===$('opportunityForm').dataset.editId)?.slug:slug,summary:f.get('summary').trim(),description:f.get('description').trim(),location:f.get('location').trim()||null,country:f.get('country').trim()||null,mode:f.get('mode'),opportunity_type:f.get('opportunity_type'),application_deadline:f.get('application_deadline')?new Date(f.get('application_deadline')).toISOString():null,requirements:f.get('requirements').split('\n').map(x=>x.trim()).filter(Boolean),skills:f.get('skills').split('\n').map(x=>x.trim()).filter(Boolean),status:f.get('status'),updated_at:new Date().toISOString()};
 const editId=$('opportunityForm').dataset.editId;const result=editId?await supabase.from('volunteer_opportunities').update(payload).eq('id',editId):await supabase.from('volunteer_opportunities').insert(payload);if(result.error){notice('modalNotice','Could not save: '+result.error.message,true);return}closeModal();await loadAll();render('opportunities');notice('appNotice',editId?'Opportunity updated.':'Opportunity created.');
});
supabase.auth.onAuthStateChange(()=>{setTimeout(()=>checkAccess(),0)});
checkAccess().catch(e=>notice('loginNotice',e.message,true));
