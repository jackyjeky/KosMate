'use strict';
const storageKey='kosmate-v1';
const uid=()=>typeof crypto.randomUUID==='function'?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
function readSaved(){try{const v=JSON.parse(localStorage.getItem(storageKey));return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch{return {};}}
const saved=readSaved();
const validCustom=x=>x&&typeof x.id==='string'&&typeof x.name==='string'&&typeof x.desc==='string'&&typeof x.unit==='string'&&Number.isFinite(x.price)&&x.price>=0&&categories.some(c=>c.id!=='all'&&c.id===x.category)&&areas.includes(x.area);
const validOrder=x=>x&&typeof x.id==='string'&&typeof x.itemId==='string'&&typeof x.name==='string'&&typeof x.unit==='string'&&Number.isFinite(x.price)&&x.price>=0&&Number.isInteger(x.quantity)&&x.quantity>=1&&x.quantity<=30&&Number.isFinite(x.total)&&x.total===x.price*x.quantity&&typeof x.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&areas.includes(x.area)&&['cod','gopay','dana','bank'].includes(x.payment)&&['pending','processing','done','cancelled'].includes(x.status);
const cleanChats={};
if(saved.chats&&typeof saved.chats==='object'&&!Array.isArray(saved.chats))for(const [id,msgs]of Object.entries(saved.chats)){if(Array.isArray(msgs))cleanChats[id]=msgs.filter(x=>x&&typeof x.text==='string'&&typeof x.at==='string'&&!Number.isNaN(Date.parse(x.at))).slice(-100).map(x=>({text:x.text.slice(0,1000),at:x.at}));}
const state={
 name:typeof saved.name==='string'?saved.name.slice(0,35):'',area:areas.includes(saved.area)?saved.area:'Lowokwaru',
 favorites:new Set(Array.isArray(saved.favorites)?saved.favorites.filter(x=>typeof x==='string'):[]),
 custom:Array.isArray(saved.custom)?saved.custom.filter(validCustom).map(x=>({...x,subtitle:typeof x.subtitle==='string'?x.subtitle:x.desc,custom:true})):[],
 recent:Array.isArray(saved.recent)?saved.recent.filter(x=>typeof x==='string').slice(0,4):[],
 tasks:Array.isArray(saved.tasks)?saved.tasks.filter(x=>x&&typeof x.id==='string'&&typeof x.title==='string'&&(x.cost===null||Number.isFinite(x.cost)&&x.cost>=0)&&typeof x.done==='boolean').map(x=>({id:x.id,title:x.title.slice(0,90),cost:x.cost,done:x.done})):[],
 orders:Array.isArray(saved.orders)?saved.orders.filter(validOrder).map(x=>({...x,note:typeof x.note==='string'?x.note.slice(0,300):''})):[],
 chats:cleanChats,demoSession:saved.demoSession===true,layout:saved.layout==='list'?'list':'grid',
 query:'',service:'all',budget:2000000,radius:5,minRating:0,sort:'recommended',view:'home',id:'',compare:new Set(),homeTab:'new',banner:0,mapOpen:false,orderFilter:'active',taskFilter:'all'
};
const allListings=()=>[...baseListings,...state.custom];
const findItem=id=>allListings().find(x=>x.id===id);
const serviceById=id=>services.find(s=>s.id===id);
const serviceFor=item=>services.find(s=>s.categories.includes(item.category))||services[1];
const imgSrc=item=>'assets/'+(item.custom?'partner.svg':item.image);
const orderImage=o=>findItem(o.itemId)?imgSrc(findItem(o.itemId)):'assets/partner.svg';
const path=(view,id)=>'#'+view+(id?'/'+encodeURIComponent(id):'');
const distance=item=>item.custom?null:item.distances[areas.indexOf(state.area)];
const distanceLabel=item=>distance(item)===null?'Jarak belum tersedia':distance(item)<1?Math.round(distance(item)*1000)+' m':distance(item).toLocaleString('id-ID')+' km';
const score=item=>(5-(distance(item)??4))*2+(item.rating??3);
const localDate=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
const dateLabel=str=>{const d=new Date(str+'T12:00:00');return Number.isNaN(d.getTime())?'Tanggal belum ditentukan':d.toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});};
const timeLabel=str=>new Date(str).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
const orderStatus=s=>({pending:'Menunggu · demo',processing:'Disiapkan · demo',done:'Selesai · demo',cancelled:'Dibatalkan · demo'}[s]||'Demo');
const paymentName=id=>({cod:'Cash on Delivery',gopay:'GoPay',dana:'DANA',bank:'Transfer bank'}[id]||'Metode demo');
let toastTimer,searchTimer,lastFocus;
const dialog=$('#dialog');
function persist(){try{localStorage.setItem(storageKey,JSON.stringify({name:state.name,area:state.area,favorites:[...state.favorites],custom:state.custom,recent:state.recent,tasks:state.tasks,layout:state.layout,orders:state.orders,chats:state.chats,demoSession:state.demoSession}));}catch{toast('Penyimpanan browser penuh atau dibatasi. Perubahan hanya berlaku di sesi ini.');}}
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),3600);}
function openDialog(html,wide=false){if(!dialog.open)lastFocus=document.activeElement;dialog.classList.toggle('wide-dialog',wide);$('#dialog-content').innerHTML=html;hydrate(dialog);if(!dialog.open)dialog.showModal();dialog.scrollTop=0;}
function closeDialog(){dialog.close();}
dialog.addEventListener('close',()=>{if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});});
function getResults(favorites=false){const terms=state.query.toLowerCase().split(/\s+/).filter(Boolean),s=serviceById(state.service);return allListings().filter(item=>{
 if(favorites&&!state.favorites.has(item.id))return false;
 if(s&&!s.categories.includes(item.category))return false;
 if(state.budget<2000000&&item.price>state.budget)return false;
 if(distance(item)!==null&&distance(item)>state.radius)return false;
 if(state.minRating&&(item.rating??0)<state.minRating)return false;
 const text=[item.name,item.subtitle,item.keywords,serviceFor(item).name,item.area,categories.find(c=>c.id===item.category)?.name].join(' ').toLowerCase();return terms.every(t=>text.includes(t));
 }).sort((a,b)=>state.sort==='price'?a.price-b.price:state.sort==='distance'?(distance(a)??100)-(distance(b)??100):state.sort==='rating'?(b.rating??0)-(a.rating??0):score(b)-score(a));}
function renderHeader(){
 const auth=['welcome','login','register'].includes(state.view);$('#app-header').hidden=auth;$('#bottom-nav').hidden=auth;document.body.classList.toggle('auth-mode',auth);
 $('#header-area').textContent=state.area+', Malang';$('#profile-avatar').innerHTML=state.name?esc(state.name[0].toUpperCase()):icon('user');
 if(document.activeElement!==$('#search-input'))$('#search-input').value=state.query;
 $('#search-clear').hidden=!$('#search-input').value;
 const count=Number(state.service!=='all')+Number(state.budget<2000000)+Number(state.radius<5)+Number(state.minRating>0);$('#filter-count').hidden=!count;$('#filter-count').textContent=count;
 const nav=['activity','order','planner'].includes(state.view)?'activity':['chat','conversation'].includes(state.view)?'chat':'home';
 document.querySelectorAll('[data-nav]').forEach(a=>{const active=a.dataset.nav===nav;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
}
function render(keepScroll=true){
 const y=window.scrollY;renderHeader();const item=findItem(state.id);let html='';
 switch(state.view){
  case 'home':html=homeView();break;
  case 'catalog':html=catalogView();break;
  case 'favorites':html=catalogView(true);break;
  case 'detail':html=item?detailView(item):empty('Pilihan tidak tersedia.','Draf lokal ini mungkin sudah dihapus.');break;
  case 'checkout':html=item?checkoutView(item):empty('Pilihan tidak tersedia.','Draf atau pilihan ini tidak ditemukan.');break;
  case 'activity':html=activityView();break;
  case 'order':{const order=state.orders.find(o=>o.id===state.id);html=order?orderView(order):empty('Pesanan tidak ditemukan.','Pesanan demo hanya tersedia di browser tempat kamu membuatnya.','#activity','Buka Activity');break;}
  case 'chat':html=chatView();break;
  case 'conversation':html=item?conversationView(item):empty('Pilihan mitra tidak tersedia.','Pilih mitra lain untuk mencoba percakapan.','#chat','Kembali ke Chat');break;
  case 'profile':html=profileView();break;
  case 'welcome':html=welcomeView();break;
  case 'login':html=authView(false);break;
  case 'register':html=authView(true);break;
  case 'planner':html=plannerView();break;
  case 'partners':html=partnersView();break;
  case 'guide':html=guideView();break;
  default:html=homeView();
 }
 $('#main').innerHTML=html;renderTray();if(keepScroll)window.scrollTo({top:y,behavior:'instant'});else window.scrollTo({top:0,behavior:'instant'});
 if(state.view==='conversation'){const el=$('#messages');el.scrollTop=el.scrollHeight;}
}
function navigate(url){if(location.hash===url){route();}else location.hash=url;}
function resetFilters(){state.query='';state.service='all';state.budget=2000000;state.radius=5;state.minRating=0;state.sort='recommended';$('#search-input').value='';}
function route(){
 clearTimeout(searchTimer);let raw=location.hash.slice(1);const aliases={jelajahi:'home',explore:'catalog/all',favorit:'favorites',rencana:'planner',panduan:'guide'};raw=aliases[raw]||raw;
 let [view,id]=raw.split('/');try{id=decodeURIComponent(id||'');}catch{id='';}
 if(!['home','catalog','favorites','detail','checkout','activity','order','chat','conversation','profile','welcome','login','register','planner','partners','guide'].includes(view))view='home';
 const changed=state.view!==view;state.view=view;state.id=id;
 if(view==='catalog')state.service=id==='all'||serviceById(id)?id:'all';
 if(view==='favorites'&&changed)resetFilters();
 if(view==='home')state.query='';
 if(view==='detail'&&findItem(id)){state.recent=[id,...state.recent.filter(x=>x!==id)].slice(0,4);persist();}
 if(view==='conversation'&&findItem(id)&&!Object.hasOwn(state.chats,id)){state.chats[id]=[];persist();}
 if(dialog.open)closeDialog();render(false);document.title=(view==='home'?'KosMate — Teman hidup ngekos':({catalog:'Pilihan',favorites:'Favorit',detail:findItem(id)?.name,checkout:'Detail pesanan',activity:'Activity',order:'Pantau pesanan',chat:'Chat',conversation:'Chat',profile:'Profil',welcome:'Selamat datang',login:'Masuk',register:'Registrasi',planner:'Rencanaku',partners:'Draf mitra',guide:'Panduan'}[view]||'KosMate')+' · KosMate');
}
function renderTray(){
 const selected=[...state.compare].map(findItem).filter(Boolean);const show=selected.length&&!['welcome','login','register','checkout','conversation'].includes(state.view);
 $('#compare-tray').hidden=!show;document.body.classList.toggle('has-compare',!!show);
 if(show)$('#compare-tray').innerHTML=`<div><strong>${selected.length}/3 pilihan</strong><small>Bandingkan sebelum memilih</small></div><button class="primary-button" data-action="compare" ${selected.length<2?'disabled':''}>Bandingkan ${icon('compare')}</button><button class="icon-button" data-action="compare-clear" aria-label="Reset perbandingan">${icon('close')}</button>`;
}
function toggleSave(id){if(!findItem(id))return;const had=state.favorites.has(id);had?state.favorites.delete(id):state.favorites.add(id);persist();render();toast(had?'Pilihan dihapus dari favorit.':'Pilihan tersimpan di Favorit.');}
function toggleCompare(id){if(!findItem(id))return;if(state.compare.has(id))state.compare.delete(id);else if(state.compare.size===3){toast('Bandingkan maksimal 3 pilihan.');return;}else state.compare.add(id);render();if($('#comparison-content'))openCompare();}
function openCompare(){const list=[...state.compare].map(findItem).filter(Boolean);if(list.length<2){closeDialog();toast('Pilih minimal 2 pilihan untuk dibandingkan.');return;}const rows=[['Harga',x=>money(x.price)+' / '+esc(x.unit)],['Area',x=>esc(x.area)],['Jarak contoh',x=>esc(distanceLabel(x))],['Rating contoh',x=>x.custom?'Belum ada':x.rating.toFixed(1)],['Kategori',x=>serviceFor(x).name]];openDialog(`<div id="comparison-content"><h2 id="dialog-title">Mana yang paling cocok?</h2><p class="dialog-intro">Bandingkan informasi, lalu pilih sesuai kebutuhanmu.</p><div class="comparison-scroll"><table class="comparison-table"><thead><tr><th>Informasi</th>${list.map(x=>`<th><img src="${imgSrc(x)}" alt=""><strong>${esc(x.name)}</strong><button class="text-link" data-compare="${esc(x.id)}">Keluarkan ${icon('close')}</button></th>`).join('')}</tr></thead><tbody>${rows.map(([title,fn])=>`<tr><th scope="row">${title}</th>${list.map(x=>`<td>${fn(x)}</td>`).join('')}</tr>`).join('')}<tr><th>Selanjutnya</th>${list.map(x=>`<td><a class="primary-button" href="${path('detail',x.id)}">Lihat detail</a></td>`).join('')}</tr></tbody></table></div><p class="form-note">Perhatikan satuan harga. Semua informasi penyedia pada demo ini bersifat ilustratif.</p></div>`,true);}
function openFilters(){openDialog(`<h2 id="dialog-title">Sesuaikan pilihanmu</h2><p class="dialog-intro">Atur kategori, budget, dan jarak yang nyaman.</p><form id="filters-form"><label class="field"><span>Kategori</span><select name="service"><option value="all">Semua kebutuhan</option>${services.map(s=>`<option value="${s.id}" ${state.service===s.id?'selected':''}>${s.name}</option>`).join('')}</select></label><label class="field"><span>Harga maksimal (Rp)</span><input name="budget" type="number" min="0" max="2000000" step="1" value="${state.budget}" required><small>Isi 2.000.000 untuk semua harga. Perhatikan satuan masing-masing pilihan.</small></label><div class="form-columns"><label class="field"><span>Jarak maksimal</span><select name="radius">${[.5,1,2,3,5].map(n=>`<option value="${n}" ${state.radius===n?'selected':''}>${n.toLocaleString('id-ID')} km</option>`).join('')}</select></label><label class="field"><span>Rating minimal</span><select name="rating">${[[0,'Semua'],[4.5,'4,5 ke atas'],[4.8,'4,8 ke atas']].map(([n,t])=>`<option value="${n}" ${state.minRating===n?'selected':''}>${t}</option>`).join('')}</select></label></div><p class="form-note">Jarak dan rating adalah contoh. Draf tanpa jarak tetap ditampilkan.</p><button class="primary-button full-button" type="submit">Terapkan filter ${icon('check')}</button><button class="text-link" style="margin-top:15px" type="button" data-action="reset-filters">Reset filter</button></form>`);}
function openLocation(){openDialog(`<h2 id="dialog-title">Area kosmu di mana?</h2><p class="dialog-intro">Pilih area di Malang untuk menyesuaikan pilihan contoh.</p><div class="area-options">${areas.map(a=>`<button class="area-option ${state.area===a?'selected':''}" data-area="${a}">${icon('pin')}<span>${a}<small>Malang, Jawa Timur</small></span></button>`).join('')}</div><p class="form-note">Lokasi dipilih secara manual. Aplikasi ini tidak mengambil GPS perangkatmu.</p>`);}
function openTask(id,sourceId){const t=state.tasks.find(x=>x.id===id),item=findItem(sourceId);openDialog(`<h2 id="dialog-title">${t?'Edit kebutuhan':'Tambah kebutuhan'}</h2><p class="dialog-intro">Catatan kecil bikin harimu lebih terencana.</p><form id="task-form" data-task="${esc(t?.id||'')}"><label class="field"><span>Nama kebutuhan</span><input name="title" maxlength="90" value="${esc(t?.title||item?.name||'')}" required></label><label class="field"><span>Perkiraan biaya total (Rp)</span><input name="cost" type="number" min="0" max="100000000" step="1" value="${t?.cost??item?.price??''}" placeholder="Opsional"><small>${item?'Angka awal untuk 1 '+esc(item.unit)+'. Sesuaikan dengan jumlah kebutuhanmu.':'Kosongkan jika belum tahu.'}</small></label><button class="primary-button full-button" type="submit">${t?'Simpan perubahan':'Tambahkan ke Rencanaku'}</button></form>`);}
function openPartner(id){const p=state.custom.find(x=>x.id===id);openDialog(`<h2 id="dialog-title">${p?'Edit draf mitra':'Kenalkan usahamu'}</h2><p class="dialog-intro">Susun penawaran contoh. Draf tersimpan di browser ini.</p><form id="partner-form" data-partner="${esc(p?.id||'')}"><label class="field"><span>Nama usaha</span><input name="name" maxlength="50" value="${esc(p?.name||'')}" required></label><div class="form-columns"><label class="field"><span>Kategori</span><select name="category">${categories.filter(x=>x.id!=='all').map(c=>`<option value="${c.id}" ${p?.category===c.id?'selected':''}>${c.name}</option>`).join('')}</select></label><label class="field"><span>Area usaha</span><select name="area">${areas.map(a=>`<option ${a===(p?.area||state.area)?'selected':''}>${a}</option>`).join('')}</select></label></div><div class="form-columns"><label class="field"><span>Harga mulai (Rp)</span><input name="price" type="number" min="0" max="2000000" step="1" value="${p?.price??''}" required></label><label class="field"><span>Satuan harga</span><select name="unit">${['porsi','kg','item','bulan','kunjungan','galon','jam','lembar'].map(u=>`<option ${p?.unit===u?'selected':''}>${u}</option>`).join('')}</select></label></div><label class="field"><span>Ceritakan usahamu</span><textarea name="description" maxlength="400" required>${esc(p?.desc||'')}</textarea></label><button class="primary-button full-button" type="submit">${p?'Simpan perubahan':'Buat draf mitra'}</button></form>`);}
function exportPlan(){const cell=s=>'"'+String(s).replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';const csv='\uFEFF'+[['Kebutuhan','Perkiraan biaya (Rp)','Status'],...state.tasks.map(t=>[t.title,t.cost??'',t.done?'Selesai':'Belum selesai'])].map(row=>row.map(cell).join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='rencana-kosmate.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Salinan rencana diunduh.');}
function about(){openDialog(`<h2 id="dialog-title">Teman hidup ngekos</h2><p class="dialog-intro">KosMate membantu anak kos menjelajahi kebutuhan, membandingkan pilihan, dan merencanakan aktivitas.</p><p class="form-note">Versi ini merupakan prototipe interaktif. Penyedia, foto, harga, rating, jarak, dan fasilitas adalah contoh. Pesanan, pembayaran, akun, peta, serta chat belum terhubung ke layanan nyata. Favorit, rencana, draf mitra, pesan demo, dan pesanan demo hanya tersimpan di browser ini.</p><a class="primary-button full-button" href="#guide">Buka panduan</a>`);}
function runSearch(){clearTimeout(searchTimer);state.query=$('#search-input').value.trim();if(!['catalog','favorites'].includes(state.view)){state.service='all';navigate('#catalog/all');}else render();}
const actions={
 filters:openFilters,location:openLocation,about,'task-add':()=>openTask(),'partner-add':()=>openPartner(),'export-plan':exportPlan,compare:openCompare,
 'compare-clear':()=>{state.compare.clear();render();},
 'toggle-map':()=>{state.mapOpen=!state.mapOpen;render();},
 'reset-filters':()=>{resetFilters();closeDialog();navigate('#catalog/all');toast('Filter direset.');},
 'google-demo':()=>openDialog('<h2 id="dialog-title">Login Google belum terhubung</h2><p class="dialog-intro">Tampilan ini mengikuti rancangan akun KosMate. Kamu bisa mencoba formulir email dengan data contoh atau langsung menjelajahi aplikasi.</p><a class="primary-button full-button" href="#login">Coba formulir email</a><a class="text-link" style="margin-top:15px" href="#home">Jelajahi dulu</a>'),
 logout:()=>{state.demoSession=false;persist();navigate('#welcome');toast('Sesi demo diakhiri. Catatan lokalmu tetap tersimpan.');}
};
document.addEventListener('click',e=>{
 const target=e.target.closest('button,a');if(!target)return;const d=target.dataset;
 if (target.classList.contains('skip-link')) {
   e.preventDefault();
   const main = $('#main');
   main.focus({preventScroll:true});
   main.scrollIntoView({block:'start'});
   return;
 }
 if(d.save)return toggleSave(d.save);
 if(d.compare)return toggleCompare(d.compare);
 if(d.planItem)return openTask(undefined,d.planItem);
 if(d.taskEdit)return openTask(d.taskEdit);
 if(d.partnerEdit)return openPartner(d.partnerEdit);
 if(d.taskDelete){state.tasks=state.tasks.filter(t=>t.id!==d.taskDelete);persist();render();toast('Kebutuhan dihapus dari rencana.');return;}
 if(d.partnerDelete){const p=state.custom.find(x=>x.id===d.partnerDelete);if(p)openDialog(`<h2 id="dialog-title">Hapus draf mitra?</h2><p class="dialog-intro">Draf ${esc(p.name)} akan dihapus dari daftar lokal. Pesanan demo yang sudah dibuat tetap ada di Activity.</p><button class="primary-button full-button" data-confirm-delete="${esc(p.id)}">Hapus draf</button><button class="text-link" style="margin-top:15px" data-action="close">Batal</button>`);return;}
 if(d.confirmDelete){state.custom=state.custom.filter(x=>x.id!==d.confirmDelete);state.favorites.delete(d.confirmDelete);state.compare.delete(d.confirmDelete);state.recent=state.recent.filter(x=>x!==d.confirmDelete);persist();closeDialog();navigate('#partners');toast('Draf mitra dihapus.');return;}
 if(d.service){state.service=d.service;if(state.view==='favorites')render();else navigate(path('catalog',d.service));return;}
 if(d.layout){state.layout=d.layout;persist();render();return;}
 if(d.homeTab){state.homeTab=d.homeTab;render();return;}
 if(d.banner!==undefined){state.banner=Number(d.banner);render();return;}
 if(d.clear){const defaults={budget:2000000,radius:5,minRating:0};if(Object.hasOwn(defaults,d.clear))state[d.clear]=defaults[d.clear];render();return;}
 if(d.area){if(areas.includes(d.area)){state.area=d.area;persist();closeDialog();render();toast('Area kosmu diperbarui.');}return;}
 if(d.orderFilter){state.orderFilter=d.orderFilter;render();return;}
 if(d.taskFilter){state.taskFilter=d.taskFilter;render();return;}
 if(d.orderNext){const o=state.orders.find(o=>o.id===d.orderNext);if(o&&['pending','processing'].includes(o.status)){o.status=o.status==='pending'?'processing':'done';persist();render();toast(o.status==='done'?'Simulasi pesanan selesai.':'Simulasi berlanjut: pesanan disiapkan.');}return;}
 if(d.orderCancel){const o=state.orders.find(o=>o.id===d.orderCancel);if(o?.status==='pending'){o.status='cancelled';persist();render();toast('Pesanan demo dibatalkan.');}return;}
 if(d.quickMessage){$('#chat-message').value=d.quickMessage;$('#chat-message').focus();return;}
 if(d.action==='close'){closeDialog();return;}
 if(d.action&&actions[d.action])actions[d.action]();
});
document.addEventListener('change',e=>{
 const t=e.target;if(t.id==='sort'){state.sort=t.value;render();}
 if(t.dataset.taskCheck){const task=state.tasks.find(x=>x.id===t.dataset.taskCheck);if(task){task.done=t.checked;persist();render();}}
});
document.addEventListener('input',e=>{
 if(e.target.id==='search-input'){const v=e.target.value;$('#search-clear').hidden=!v;clearTimeout(searchTimer);searchTimer=setTimeout(runSearch,170);}
 if(e.target.id==='order-quantity'){const item=findItem(state.id),qty=Number(e.target.value),valid=Number.isInteger(qty)&&qty>=1&&qty<=30;$('#bill-quantity').textContent=valid?qty+' '+item.unit:'Isi 1–30';$('#bill-total').textContent=valid?money(item.price*qty):'—';}
});
document.addEventListener('submit',e=>{
 const form=e.target;if(!form.matches('form'))return;e.preventDefault();const f=new FormData(form);
 if(form.id==='search-form'){runSearch();return;}
 if(form.id==='profile-form'){state.name=String(f.get('name')||'').trim().slice(0,35);const area=f.get('area');if(areas.includes(area))state.area=area;persist();render();toast('Profil diperbarui.');return;}
 if(form.id==='filters-form'){const s=f.get('service');state.service=serviceById(s)?s:'all';state.budget=Math.min(2000000,Math.max(0,Number(f.get('budget'))||0));state.radius=Number(f.get('radius'));state.minRating=Number(f.get('rating'));closeDialog();if(state.view==='favorites')render();else navigate(path('catalog',state.service));return;}
 if(form.id==='task-form'){
  const title=String(f.get('title')||'').trim(),raw=String(f.get('cost')||'').trim(),cost=raw===''?null:Number(raw);if(!title||cost!==null&&(!Number.isFinite(cost)||cost<0||cost>100000000)){toast('Isi nama dan perkiraan biaya yang valid.');return;}
  const old=state.tasks.find(t=>t.id===form.dataset.task),task={id:old?.id||'task-'+uid(),title:title.slice(0,90),cost,done:old?.done||false};if(old)state.tasks=state.tasks.map(t=>t.id===old.id?task:t);else state.tasks.push(task);persist();closeDialog();render();toast(old?'Rencana diperbarui.':'Ditambahkan ke Rencanaku.');return;
 }
 if(form.id==='partner-form'){
  const name=String(f.get('name')||'').trim(),desc=String(f.get('description')||'').trim();const p={id:form.dataset.partner||'local-'+uid(),name:name.slice(0,50),desc:desc.slice(0,400),subtitle:desc.slice(0,400),category:f.get('category'),area:f.get('area'),price:Number(f.get('price')),unit:f.get('unit'),custom:true};
  if(!name||!desc||!validCustom(p)||p.price>2000000){toast('Lengkapi draf dengan data yang valid.');return;}const exists=state.custom.some(x=>x.id===p.id);if(exists)state.custom=state.custom.map(x=>x.id===p.id?p:x);else state.custom.push(p);persist();closeDialog();navigate(path('detail',p.id));toast('Draf mitra tersimpan di browser ini.');return;
 }
 if(form.id==='checkout-form'){
  const item=findItem(form.dataset.item),qty=Number(f.get('quantity')),date=String(f.get('date')||''),payment=f.get('payment'),area=f.get('area');
  if(!item||!Number.isInteger(qty)||qty<1||qty>30||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<localDate()||!areas.includes(area)||!['cod','gopay','dana','bank'].includes(payment)){$('#checkout-error').textContent='Periksa jumlah, tanggal, area, dan metode pembayaran.';return;}
  const order={id:'order-'+uid(),itemId:item.id,name:item.name,unit:item.unit,price:item.price,quantity:qty,total:item.price*qty,area,date,payment,note:String(f.get('note')||'').trim().slice(0,300),status:'pending',createdAt:new Date().toISOString()};state.orders.unshift(order);persist();navigate(path('order',order.id));toast('Pesanan demo dibuat. Tidak ada pembayaran nyata.');return;
 }
 if(form.id==='chat-form'){
  const item=findItem(form.dataset.item),text=String(f.get('message')||'').trim();if(!item||!text)return;if(!Object.hasOwn(state.chats,item.id))state.chats[item.id]=[];state.chats[item.id].push({text:text.slice(0,1000),at:new Date().toISOString()});state.chats[item.id]=state.chats[item.id].slice(-100);persist();render();$('#chat-message').focus();return;
 }
 if(form.id==='auth-form'){
  const register=form.dataset.register==='true',password=String(f.get('password')||''),email=String(f.get('email')||'').trim();
  if(!email||!email.includes('@')||password.length<6){$('#auth-error').textContent='Isi email dan password contoh minimal 6 karakter.';return;}
  if(register&&password!==String(f.get('confirm')||'')){$('#auth-error').textContent='Konfirmasi password belum sama.';return;}
  if(register){const name=String(f.get('name')||'').trim();if(!name){$('#auth-error').textContent='Isi nama untuk profil demo.';return;}state.name=name.slice(0,35);}
  state.demoSession=true;form.reset();persist();navigate('#home');toast('Profil demo siap. Tidak ada akun online yang dibuat.');return;
 }
});
$('#search-clear').addEventListener('click',()=>{clearTimeout(searchTimer);state.query='';$('#search-input').value='';render();$('#search-input').focus();});
$('#dialog-close').addEventListener('click',closeDialog);
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();}});
document.addEventListener('keydown',e=>{const typing=e.target.matches('input,textarea,select,[contenteditable="true"]');if(!dialog.open&&!typing&&(e.key==='/'||(e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey)))){e.preventDefault();if(['welcome','login','register'].includes(state.view))navigate('#home');else $('#search-input').focus();}});
window.addEventListener('hashchange',route);
hydrate();route();
