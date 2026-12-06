'use strict';
const demoNote = () => `<p class="demo-note">${icon('info')}<span>Versi demo · Penyedia, harga, jarak, dan foto adalah contoh. Data aktivitas tersimpan di browser ini.</span></p>`;
const empty = (title,body,link='#home',label='Kembali ke Home',glyph='search') => `<div class="empty-state">${icon(glyph)}<h2>${esc(title)}</h2><p>${esc(body)}</p><a class="secondary-button" href="${link}">${esc(label)}</a></div>`;
const heading = (title,subtitle='',extra='') => `<div class="view-heading"><div><h1>${esc(title)}</h1>${subtitle?`<p>${esc(subtitle)}</p>`:''}</div>${extra}</div>`;
const back = (link='#home',label='Kembali') => `<a class="back-link" href="${link}">${icon('arrowLeft')}${label}</a>`;
const rating = item => `<span class="rating">${icon('star')}${item.custom?'Draf':item.rating.toFixed(1)}</span>`;
function card(item){
  const selected=state.favorites.has(item.id),compared=state.compare.has(item.id);
  return `<article class="listing-card"><div class="card-photo"><a href="${path('detail',item.id)}" aria-label="Lihat detail ${esc(item.name)}"><img src="${imgSrc(item)}" alt="Ilustrasi ${esc(item.name)}" width="640" height="430" loading="lazy"></a><button class="favorite-button ${selected?'saved':''}" data-save="${esc(item.id)}" aria-label="${selected?'Hapus':'Simpan'} ${esc(item.name)} ${selected?'dari':'ke'} favorit" aria-pressed="${selected}">${icon('heart')}</button><span class="card-badge">${esc(serviceFor(item).name)}</span></div><div class="card-body"><div class="card-top"><h3><a href="${path('detail',item.id)}">${esc(item.name)}</a></h3>${rating(item)}</div><p class="card-location">${icon('pin')}${esc(item.area)} · ${esc(distanceLabel(item))}</p><p class="card-desc">${esc(item.subtitle)}</p><div class="card-price">${money(item.price)} <small>/${esc(item.unit)}</small></div><div class="card-actions"><button class="compare-button" data-compare="${esc(item.id)}" aria-pressed="${compared}">${icon(compared?'check':'compare')}${compared?'Dipilih':'Bandingkan'}</button><a href="${path('detail',item.id)}">Detail ${icon('arrow-right')}</a></div></div></article>`;
}

function roomRow(item) {
  const photo = item.thumbnail ? 'assets/' + item.thumbnail : imgSrc(item);
  return `<a class="room-row" href="${path('detail', item.id)}">
    <img src="${photo}" alt="" loading="lazy">
    <div>${rating(item)}<h3>${esc(item.name)}</h3>
      <p>${esc(item.area)} · ${esc(distanceLabel(item))}</p>
      <strong>${money(item.price)}</strong> <small>/${esc(item.unit)}</small>
    </div>
  </a>`;
}

function promoBanner() {
  const slides = [
    { image: 'kos-eksterior.webp', alt: 'Ilustrasi rumah kos dengan teras dan pepohonan', title: 'Temukan kos<br>di Malang.', link: '#catalog/room', button: 'Lihat pilihan kos' },
    { image: 'grocery.webp', alt: 'Ilustrasi pilihan belanja harian', title: 'Belanja sekitar<br>kosmu.', link: '#catalog/shop', button: 'Buka KosShop' }
  ];
  const slide = slides[state.banner];
  const buttons = slides.map((entry, i) => `<button class="${i === state.banner ? 'active' : ''}" data-banner="${i}" aria-label="Banner ${i + 1}: ${entry.button}" aria-pressed="${i === state.banner}"></button>`);
  return `<div class="promo-banner">
    <img src="assets/${slide.image}" alt="${slide.alt}" fetchpriority="high">
    <div class="promo-content"><h2>${slide.title}</h2>
      <a class="promo-link" href="${slide.link}">${slide.button} ${icon('arrow-right')}</a>
    </div>
  </div><div class="banner-controls" role="group" aria-label="Pilihan banner">${buttons.join('')}</div>`;
}

function homeView() {
  const listings = allListings();
  const sortBy = {
    new: (a, b) => score(b) - score(a),
    popular: (a, b) => (b.rating || 0) - (a.rating || 0),
    budget: (a, b) => a.price - b.price
  }[state.homeTab];
  const rooms = listings.filter(item => item.category === 'room').sort(sortBy).slice(0, 3);
  const featured = listings.filter(item => item.category !== 'room').sort(sortBy).slice(0, 4);
  const active = state.orders.filter(o => !['done', 'cancelled'].includes(o.status));
  const tabs = [['new', 'Untukmu'], ['popular', 'Populer'], ['budget', 'Terjangkau']];
  const serviceCards = [
    ['laundry', 'laundry.webp', 'KosWash', 'Cuci dan setrika'],
    ['clean', 'cleaning.webp', 'KosClean', 'Bersih-bersih kamar'],
    ['food', 'food.webp', 'KosFood', 'Makanan harian']
  ];
  return `<section class="welcome-row">
      <h1>Welcome, ${state.name ? esc(state.name.split(' ')[0]) : 'teman kos'} 👋</h1>
    </section>
    ${promoBanner()}
    <nav class="services-panel" aria-label="Kategori layanan">
      ${services.map(s => `<a class="service-shortcut" href="${path('catalog', s.id)}"><span>${icon(s.icon)}</span>${s.name}</a>`).join('')}
    </nav>
    <section class="section">
      <div class="section-heading"><h2>Kos pilihan di sekitarmu</h2><a class="soft-link" href="#catalog/room">Lihat semua</a></div>
      <div class="pill-tabs room-tabs" aria-label="Urutkan pilihan kos">
        ${tabs.map(([id, label]) => `<button data-home-tab="${id}" aria-pressed="${state.homeTab === id}">${label}</button>`).join('')}
      </div>
      <div class="room-list">${rooms.map(roomRow).join('')}</div>
    </section>
    <section class="section">
      <div class="section-heading"><h2>Services</h2><a class="text-link" href="#catalog/all">Jelajahi ${icon('arrow-right')}</a></div>
      <div class="service-cards">
        ${serviceCards.map(([id, img, title, sub]) => `<a class="service-card" href="${path('catalog', id)}"><img src="assets/${img}" alt="" loading="lazy"><div><strong>${title}</strong><small>${sub}</small></div><span>${icon('arrow-right')}</span></a>`).join('')}
      </div>
    </section>
    <section class="section">
      <div class="section-heading"><div><h2>Pilihan buat harimu</h2><p>Di sekitar ${esc(state.area)}, Malang.</p></div><a class="soft-link" href="#catalog/all">Lihat semua</a></div>
      <div class="card-grid">${featured.map(card).join('')}</div>
    </section>
    <section class="section">
      <div class="section-heading"><h2>Active Order</h2><a class="soft-link" href="#activity">Lihat semua</a></div>
      ${active.length ? `<div class="order-list">${active.slice(0,2).map(orderCard).join('')}</div>` : `<div class="mini-panel"><span>${icon('activity')}</span><div><h3>Belum ada pesanan aktif</h3><p>Pesanan demo yang sedang berjalan muncul di sini.</p></div><a href="#catalog/all">Jelajahi ${icon('arrow-right')}</a></div>`}
    </section>
    <div class="mini-panel"><span>${icon('calendar')}</span><div><h3>Rencanaku</h3><p>Catat kebutuhan dan perkiraan biayamu.</p></div><a href="#planner">Buka ${icon('arrow-right')}</a></div>
    ${demoNote()}`;
}

function catalogView(isFavorites=false){
 const service=serviceById(state.service),items=getResults(isFavorites),title=isFavorites?'Favoritmu':state.query?'Hasil pencarian':service?.name||'Semua kebutuhan';
 return `${back()}${heading(title,state.query?'Hasil untuk “'+state.query+'”':isFavorites?'Pilihan yang sudah kamu simpan.':service?.description||'Temukan pilihan yang paling pas untukmu.',`<button class="secondary-button" data-action="toggle-map" aria-pressed="${state.mapOpen}">${icon('pin')}${state.mapOpen?'Tutup peta':'Lihat area'}</button>`)}<div class="catalog-controls"><div class="pill-tabs" aria-label="Kategori pencarian"><button data-service="all" aria-pressed="${state.service==='all'}">Semua</button>${services.map(s=>`<button data-service="${s.id}" aria-pressed="${state.service===s.id}">${s.name}</button>`).join('')}</div><div class="sort-controls"><select id="sort" aria-label="Urutkan hasil">${[['recommended','Paling sesuai'],['distance','Jarak terdekat'],['price','Harga terendah'],['rating','Rating tertinggi']].map(([v,l])=>`<option value="${v}" ${state.sort===v?'selected':''}>${l}</option>`).join('')}</select><div class="layout-switch" aria-label="Tampilan hasil"><button data-layout="grid" aria-label="Tampilan kartu" aria-pressed="${state.layout==='grid'}">${icon('grid')}</button><button data-layout="list" aria-label="Tampilan daftar" aria-pressed="${state.layout==='list'}">${icon('list')}</button></div></div></div>${state.mapOpen?mapPanel():''}<div class="filter-chips">${state.budget<2000000?`<button data-clear="budget">Maks. ${money(state.budget)}${icon('close')}</button>`:''}${state.radius<5?`<button data-clear="radius">Radius ${state.radius} km${icon('close')}</button>`:''}${state.minRating?`<button data-clear="minRating">Rating ${state.minRating}+${icon('close')}</button>`:''}</div><div class="result-summary"><span>${items.length} pilihan ditemukan</span><span>Informasi contoh</span></div>${items.length?`<div class="card-grid ${state.layout==='list'?'list-layout':''}">${items.map(card).join('')}</div>`:empty(isFavorites?'Belum ada favorit yang cocok.':'Belum ada yang cocok.','Coba kata kunci lain, atau ubah filter pencarian.','#catalog/all','Jelajahi semua')}${demoNote()}`;
}
function mapPanel(area = state.area){
 const query=encodeURIComponent(area+', Malang, Indonesia');
 return `<div class="map-panel"><svg class="map-drawing" viewBox="0 0 700 240" role="img" aria-label="Ilustrasi area sekitar kos, bukan peta lokasi nyata"><rect width="700" height="240" fill="#eaf2ef"/><g fill="#dae7e2"><rect x="20" y="20" width="100" height="55" rx="10"/><rect x="142" y="15" width="95" height="65" rx="10"/><rect x="265" y="17" width="120" height="65" rx="10"/><rect x="414" y="16" width="115" height="64" rx="10"/><rect x="560" y="20" width="125" height="55" rx="10"/><rect x="28" y="130" width="145" height="70" rx="10"/><rect x="213" y="136" width="96" height="83" rx="10"/><rect x="338" y="140" width="145" height="75" rx="10"/><rect x="520" y="130" width="153" height="80" rx="10"/></g><g fill="none" stroke="#fff" stroke-width="18"><path d="M-20 106Q170 70 345 115T720 96"/><path d="M190 0 190 240M505 0 505 240"/></g><path d="M190 170V100Q275 92 355 115" fill="none" stroke="#65b992" stroke-width="5" stroke-dasharray="9 6"/><circle cx="190" cy="170" r="17" fill="#a8e6cf" stroke="white" stroke-width="5"/><circle cx="355" cy="115" r="15" fill="#35694e" stroke="white" stroke-width="5"/><circle cx="585" cy="150" r="11" fill="#81bd9b" stroke="white" stroke-width="4"/><g font-family="Arial,sans-serif" fill="#637f73" font-size="12"><text x="39" y="52">Area hunian</text><text x="291" y="52">Sekitar kampus</text><text x="360" y="163">Pilihan layanan</text><text x="90" y="203">Area kosmu</text><text x="547" y="185">Kebutuhan harian</text></g></svg><a href="https://www.google.com/maps/search/?api=1&query=${query}" target="_blank" rel="noopener noreferrer">Buka area di Maps ${icon('arrow-up-right')}</a><small>Peta ilustrasi · bukan lokasi atau pelacakan langsung</small></div>`;
}

function facilitiesView(item) {
  if (item.custom || !item.facilities) return '';
  return Object.entries(item.facilities).map(([label, entries]) => `
    <section class="facility-section">
      <h2>${esc(label)}</h2>
      <div class="facility-list">${entries.map(([glyph, text]) => `<span>${icon(glyph)}${esc(text)}</span>`).join('')}</div>
    </section>`).join('');
}

function detailView(item) {
  const isRoom = item.category === 'room';
  const service = serviceFor(item);
  const favorite = state.favorites.has(item.id);
  const features = item.features || ['Draf usaha tersimpan pada perangkat ini'];
  return `${back(path('catalog', service.id), service.name)}
    <div class="detail-grid">
      <div class="detail-media">
        <img class="detail-image" src="${imgSrc(item)}" alt="Foto ilustrasi ${esc(item.name)}">
        ${facilitiesView(item)}
      </div>
      <div class="detail-copy">
        <div class="detail-summary">
          <span class="demo-tag">${item.custom ? 'Draf lokal' : 'Penyedia contoh'}</span>
          <div class="detail-title"><h1>${esc(item.name)}</h1>
            <button class="favorite-button ${favorite ? 'saved' : ''}" data-save="${esc(item.id)}" aria-label="${favorite ? 'Hapus dari' : 'Simpan ke'} favorit" aria-pressed="${favorite}">${icon('heart')}</button>
          </div>
          <div class="detail-meta"><span>${icon('pin')}${esc(item.area)}, Malang</span>
            <span>${icon('compass')}${esc(distanceLabel(item))}</span>${rating(item)}
          </div>
          <div class="detail-price">${money(item.price)} <small>/${esc(item.unit)}</small></div>
          <div class="detail-actions">
            <a class="secondary-button" href="${path('conversation', item.id)}">${icon('chat')}Chat mitra</a>
            <a class="primary-button" href="${path('checkout', item.id)}">${isRoom ? 'Coba pesan kos' : 'Coba pesan'}${icon('arrow-right')}</a>
          </div>
          <div class="detail-extras"><button class="text-link" data-plan-item="${esc(item.id)}">${icon('plus')}Ke Rencanaku</button>
            <button class="text-link" data-compare="${esc(item.id)}">${icon('compare')}${state.compare.has(item.id) ? 'Dipilih untuk dibandingkan' : 'Bandingkan'}</button>
          </div>
          ${item.custom ? `<div class="detail-extras"><button class="text-link" data-partner-edit="${esc(item.id)}">Edit draf</button><button class="text-link danger" data-partner-delete="${esc(item.id)}">Hapus draf</button></div>` : ''}
        </div>
        <div class="detail-info"><h2>${isRoom ? 'Tentang kos ini' : 'Detail layanan'}</h2>
          <p class="detail-desc">${esc(item.desc)}</p>
          <ul>${features.map(text => `<li>${esc(text)}</li>`).join('')}</ul>
          <button class="text-link" data-action="location">${icon('pin')}Area pencarian · ${esc(state.area)}</button>
        </div>
        ${mapPanel(item.area)}
      </div>
    </div>${demoNote()}`;
}

function checkoutView(item){
 return `${back(path('detail',item.id),'Detail pilihan')}${heading('Detail pesanan','Coba alur pemesanan sebelum menentukan pilihan.',`<span class="demo-tag">Simulasi</span>`)}<form id="checkout-form" data-item="${esc(item.id)}" class="checkout-grid"><section class="panel"><div class="order-product"><img src="${imgSrc(item)}" alt="Ilustrasi ${esc(item.name)}"><div><h3>${esc(item.name)}</h3><p>${esc(item.area)}, Malang</p><strong>${money(item.price)} / ${esc(item.unit)}</strong></div></div><div class="form-columns"><label class="field"><span>Jumlah (${esc(item.unit)})</span><input name="quantity" id="order-quantity" type="number" min="1" max="30" step="1" value="1" required></label><label class="field"><span>Tanggal ${item.category==='room'?'mulai':'layanan'}</span><input name="date" type="date" min="${localDate()}" value="${localDate()}" required></label></div><label class="field"><span>Area layanan</span><select name="area">${areas.map(a=>`<option ${a===state.area?'selected':''}>${a}</option>`).join('')}</select><small>Gunakan area contoh untuk mencoba alurnya.</small></label><label class="field"><span>Catatan tambahan <small>opsional</small></span><textarea name="note" maxlength="300" placeholder="Contoh: jadwal yang diinginkan"></textarea></label><p class="form-note">Pesanan ini hanya simulasi. Tidak ada tagihan, pemesanan kamar, atau pengiriman ke mitra.</p></section><section class="panel checkout-summary"><h2>Pilih Metode Pembayaran</h2>${[['cod','COD','Cash on Delivery','Bayar saat layanan diterima'],['gopay','gopay','GoPay','Dompet digital'],['dana','DANA','DANA','Dompet digital'],['bank','BANK','Transfer bank','Transfer melalui bank']].map(([id,logo,name,sub],n)=>`<label class="payment-option"><input type="radio" name="payment" value="${id}" ${n===0?'checked':''} required><span class="payment-logo ${id}">${logo}</span><span><strong>${name}</strong><small>${sub} · demo</small></span></label>`).join('')}<div class="bill-row"><span>Harga satuan</span><span>${money(item.price)}</span></div><div class="bill-row"><span>Jumlah</span><span id="bill-quantity">1 ${esc(item.unit)}</span></div><div class="bill-row"><span>Biaya tambahan</span><span>Tidak diterapkan di demo</span></div><div class="bill-row bill-total"><span>Total</span><strong id="bill-total">${money(item.price)}</strong></div><p class="form-error" id="checkout-error" role="alert"></p><button class="primary-button full-button" type="submit">Buat pesanan demo ${icon('arrow-right')}</button><p class="form-note">Metode pembayaran ditampilkan sebagai contoh UI. Tidak terhubung ke penyedia pembayaran.</p></section></form>`;
}
function orderCard(o){return `<a class="order-card" href="${path('order',o.id)}"><div class="order-card-top"><span>${dateLabel(o.date)} · Demo</span><span class="status-pill ${o.status==='cancelled'?'cancelled':''}">${orderStatus(o.status)}</span></div><div class="order-card-body"><img src="${orderImage(o)}" alt="Ilustrasi pilihan pesanan"><div><h3>${esc(o.name)}</h3><p>${o.quantity} ${esc(o.unit)} · ${esc(o.area)}</p><span class="demo-tag">${paymentName(o.payment)}</span></div></div><div class="order-card-bottom"><span>Total simulasi <strong>${money(o.total)}</strong></span>${icon('arrow-right')}</div></a>`;}
function activityView(){
 const visible=state.orders.filter(o=>state.orderFilter==='all'||(state.orderFilter==='active'?!['done','cancelled'].includes(o.status):['done','cancelled'].includes(o.status)));
 return `${heading('Activity','Semua aktivitasmu, lebih mudah diikuti.')}<div class="activity-shortcuts"><a href="#planner">${icon('calendar')}Rencanaku</a><a href="#favorites">${icon('heart')}Favorit</a><a href="#partners">${icon('store')}Draf mitra</a></div><div class="pill-tabs" aria-label="Status pesanan">${[['active','Aktif'],['history','Riwayat'],['all','Semua']].map(([id,title])=>`<button data-order-filter="${id}" aria-pressed="${state.orderFilter===id}">${title}</button>`).join('')}</div>${visible.length?`<div class="order-list">${visible.map(orderCard).join('')}</div>`:`<section class="section">${empty('Belum ada aktivitas di sini.','Pesanan demo yang kamu buat akan muncul di halaman ini.','#catalog/all','Temukan kebutuhanmu','activity')}</section>`}${demoNote()}`;
}
function orderView(o){
 const stage={pending:0,processing:1,done:2,cancelled:-1}[o.status];
 return `${back('#activity','Activity')}${heading('Pantau pesanan','Ringkasan dan perkembangan simulasi pesananmu.',`<span class="demo-tag">Pesanan demo</span>`)}<div class="checkout-grid"><section><div class="order-status-banner">${icon(o.status==='done'?'check':'clock')}<div><h2>${orderStatus(o.status)}</h2><p>${o.status==='done'?'Simulasi selesai. Tidak ada layanan yang benar-benar dikirim.':o.status==='cancelled'?'Pesanan demo ini telah dibatalkan.':'Status berubah saat kamu melanjutkan simulasi.'}</p></div></div>${mapPanel(o.area)}<div class="contact-row"><span>${icon('user')}</span><div><strong>Mitra demo · ${esc(o.name)}</strong><small>Belum ada mitra atau driver yang ditugaskan</small></div><a href="${path('conversation',o.itemId)}" aria-label="Buka chat mitra">${icon('chat')}</a></div><div class="status-steps">${[['activity','Dibuat'],['truck','Disiapkan'],['check','Selesai']].map(([i,t],n)=>`<div class="status-step ${stage>=n?'active':''}"><span>${icon(i)}</span>${t}</div>`).join('')}</div>${stage>=0&&stage<2?`<button class="primary-button full-button" data-order-next="${esc(o.id)}">Lanjutkan simulasi ${icon('arrow-right')}</button>`:''}${o.status==='pending'?`<button class="text-link danger" style="margin-top:15px" data-order-cancel="${esc(o.id)}">Batalkan pesanan demo</button>`:''}</section><section class="panel"><div class="order-product"><img src="${orderImage(o)}" alt="Ilustrasi pilihan pesanan"><div><h3>${esc(o.name)}</h3><p>${esc(o.area)}, Malang</p><strong>${money(o.price)} / ${esc(o.unit)}</strong></div></div><p class="order-detail-line">Tanggal: <strong>${dateLabel(o.date)}</strong></p><p class="order-detail-line">Jumlah: <strong>${o.quantity} ${esc(o.unit)}</strong></p><p class="order-detail-line">Metode: <strong>${paymentName(o.payment)}</strong></p><p class="order-detail-line">Pembayaran: <strong>Simulasi, tidak ditagihkan</strong></p>${o.note?`<p class="order-detail-line">Catatan: ${esc(o.note)}</p>`:''}<div class="bill-row bill-total"><span>Total simulasi</span><strong>${money(o.total)}</strong></div><p class="form-note">Aktivitas ini tersimpan di browser dan tidak dikirim ke penyedia.</p><a class="secondary-button full-button" href="${path('detail',o.itemId)}">Lihat pilihan lagi</a></section></div>`;
}
function chatView(){
 const threads=Object.keys(state.chats).map(findItem).filter(Boolean);const suggested=allListings().filter(x=>!threads.some(t=>t.id===x.id)).slice(0,3);
 return `<div class="chat-layout">${heading('Chat','Tanyakan detail pilihanmu lewat tampilan percakapan.',`<span class="demo-tag">Draf lokal</span>`)}${threads.map(item=>{const list=state.chats[item.id]||[],last=list.at(-1);return `<a class="chat-item" href="${path('conversation',item.id)}"><span class="chat-avatar"><img src="${imgSrc(item)}" alt=""></span><div><h3>${esc(item.name)}</h3><p>${last?'Draf: '+esc(last.text):'Mulai menulis pesanmu'}</p></div><time>${last?timeLabel(last.at):''}</time></a>`;}).join('')}${!threads.length?`<div class="mini-panel"><span>${icon('chat')}</span><div><h3>Obrolanmu dimulai di sini</h3><p>Pilih mitra untuk mencoba menulis pesan.</p></div></div>`:''}<section class="section"><div class="section-heading"><h2>Mulai percakapan</h2></div>${suggested.map(item=>`<a class="chat-item" href="${path('conversation',item.id)}"><span class="chat-avatar">${icon(serviceFor(item).icon)}</span><div><h3>${esc(item.name)}</h3><p>${serviceFor(item).name} · ${esc(item.area)}</p></div>${icon('arrow-right')}</a>`).join('')}</section><p class="form-note">Chat ini adalah prototipe. Pesan hanya disimpan di browser dan tidak dikirim ke mitra.</p></div>`;
}
function conversationView(item){
 const messages=state.chats[item.id]||[];
 return `<section class="chat-conversation"><div class="conversation-heading"><a href="#chat" aria-label="Kembali ke daftar chat">${icon('arrowLeft')}</a><span class="chat-avatar">${icon('user')}</span><div><h1>${esc(item.name)}</h1><small>${serviceFor(item).name} · percakapan demo</small></div><a href="${path('detail',item.id)}" aria-label="Lihat profil mitra">${icon('info')}</a></div><div class="conversation-note">Pesan tersimpan lokal, tidak dikirim ke mitra. Jangan masukkan informasi sensitif.</div><div class="messages" id="messages" aria-label="Pesan percakapan"><div class="message"><p>Halo! Ada yang ingin kamu tanyakan tentang ${esc(item.name)}?</p><small>Contoh pesan mitra</small></div>${messages.map(m=>`<div class="message mine"><p>${esc(m.text)}</p><small>${timeLabel(m.at)} · draf lokal</small></div>`).join('')}</div><div class="quick-replies">${['Apakah masih tersedia?','Boleh tahu detail harganya?','Bagaimana jam layanannya?'].map(t=>`<button data-quick-message="${esc(t)}">${t}</button>`).join('')}</div><form id="chat-form" class="chat-composer" data-item="${esc(item.id)}"><label class="sr-only" for="chat-message">Ketik pesan</label><input id="chat-message" name="message" placeholder="Ketik pesan..." maxlength="1000" autocomplete="off" required><button type="submit" aria-label="Simpan pesan demo">${icon('send')}</button></form></section>`;
}
function recentView() {
  const items = state.recent.map(findItem).filter(Boolean);
  if (!items.length) return '';
  return `<section class="section">
    <div class="section-heading"><h2>Terakhir dilihat</h2></div>
    <div class="card-grid">${items.map(card).join('')}</div>
  </section>`;
}
function profileView(){
 return `${heading('Profilku','Pengaturan kecil untuk pengalaman yang lebih pas.')}<div class="profile-grid"><div><section class="profile-card"><span class="chat-avatar">${icon('user')}</span><h1>${esc(state.name||'Teman Kos')}</h1><p>${esc(state.area)}, Malang · Profil demo</p><div class="profile-stats"><a href="#favorites"><strong>${[...state.favorites].filter(findItem).length}</strong><span>Favorit</span></a><a href="#planner"><strong>${state.tasks.length}</strong><span>Rencana</span></a><a href="#activity"><strong>${state.orders.length}</strong><span>Aktivitas</span></a></div></section><div class="profile-menu">${[['heart','Pilihan favorit','#favorites'],['activity','Rencanaku','#planner'],['store','Kelola draf mitra','#partners'],['book','Panduan anak kos','#guide'],['user',state.demoSession?'Tampilan masuk & daftar':'Masuk / Daftar','#welcome']].map(([i,t,link])=>`<a href="${link}">${icon(i)}${t}<span class="menu-arrow">${icon('arrow-right')}</span></a>`).join('')}<button data-action="about">${icon('info')}Tentang KosMate</button>${state.demoSession?`<button data-action="logout">${icon('arrowLeft')}Keluar dari sesi demo</button>`:''}</div></div><form id="profile-form" class="panel profile-form"><h2>Atur profilmu</h2><label class="field"><span>Nama panggilan</span><input name="name" value="${esc(state.name)}" placeholder="Kamu mau dipanggil apa?" maxlength="35"></label><label class="field"><span>Area kos</span><select name="area">${areas.map(a=>`<option ${a===state.area?'selected':''}>${a}</option>`).join('')}</select></label><button class="primary-button full-button" type="submit">Simpan perubahan ${icon('check')}</button><p class="form-note">Profil dan aktivitas tersimpan di browser ini. Belum ada akun online atau sinkronisasi antarperangkat.</p></form></div>${recentView()}`;
}
function welcomeView(){return `<section class="welcome-screen"><div class="welcome-logo">${icon('home')}KosMate</div><h1>Selamat Datang</h1><p>Teman untuk setiap kebutuhan anak kos.</p><div class="welcome-actions"><a href="#register">${icon('user')}Registrasi</a><a href="#login">${icon('mail')}Login dengan Email</a><button data-action="google-demo"><span class="google-mark">G</span>Login dengan Google</button></div><a class="browse-link" href="#home">Jelajahi dulu</a><p class="form-note">Tampilan akun demo. Login Google belum terhubung.</p></section>`;}
function authView(register){return `<section class="auth-page">${back('#welcome','Selamat datang')}<div class="welcome-logo">${icon('home')}KosMate</div><h1>${register?'Buat profilmu':'Selamat datang kembali'}</h1><p>Gunakan data contoh untuk mencoba tampilan akun.</p><form id="auth-form" data-register="${register}"><label class="field"><span>Masukkan Email</span><input name="email" type="email" placeholder="nama@example.com" autocomplete="off" maxlength="100" required></label><label class="field"><span>Masukkan Password</span><input name="password" type="password" minlength="6" maxlength="100" placeholder="Minimal 6 karakter" autocomplete="new-password" required><small>Gunakan password contoh, bukan password akun aslimu.</small></label>${register?`<label class="field"><span>Masukkan kembali Password</span><input name="confirm" type="password" minlength="6" maxlength="100" autocomplete="new-password" required></label><label class="field"><span>Nama Lengkap</span><input name="name" maxlength="35" placeholder="Nama untuk profil demo" required></label><label class="field"><span>Nomor Handphone <small>opsional</small></span><input name="phone" type="tel" maxlength="20" placeholder="Contoh: 081234567890" autocomplete="off"></label>`:''}<p class="form-error" id="auth-error" role="alert"></p><button class="primary-button full-button" type="submit">${register?'Daftar':'Masuk'} ke demo ${icon('arrow-right')}</button><p class="form-note">Ini simulasi antarmuka, bukan pembuatan akun nyata. Email, nomor handphone, dan password tidak disimpan atau dikirim.</p></form><p class="auth-footer">${register?'Sudah punya profil? <a href="#login">Lihat login</a>':'Belum punya profil? <a href="#register">Lihat registrasi</a>'}</p></section>`;}
function plannerView(){
 const done=state.tasks.filter(t=>t.done).length,total=state.tasks.length,amount=state.tasks.reduce((n,t)=>n+(t.cost||0),0),pending=state.tasks.filter(t=>!t.done).reduce((n,t)=>n+(t.cost||0),0),items=state.tasks.filter(t=>state.taskFilter==='all'||(state.taskFilter==='done'?t.done:!t.done));
 return `${back('#activity','Activity')}${heading('Rencanaku','Catat dulu, selesaikan satu per satu.',`<button class="primary-button" data-action="task-add">${icon('plus')}Tambah kebutuhan</button>`)}<div class="planner-summary"><div class="progress-card"><span>Langkah kecilmu hari ini</span><strong>${done} <small>/ ${total} selesai</small></strong><div class="progress-track" role="progressbar" aria-label="Kebutuhan selesai" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${total?Math.round(done/total*100):0}"><span style="width:${total?done/total*100:0}%"></span></div></div><div class="budget-card"><span>Total perkiraan biaya</span><strong>${money(amount)}</strong><small>Dari semua kebutuhan</small></div><div class="budget-card"><span>Yang belum selesai</span><strong>${money(pending)}</strong><small>Perkiraan, bukan transaksi</small></div></div><div class="section-heading"><div class="pill-tabs" aria-label="Status kebutuhan">${[['all','Semua'],['pending','Belum selesai'],['done','Selesai']].map(([id,label])=>`<button data-task-filter="${id}" aria-pressed="${state.taskFilter===id}">${label}</button>`).join('')}</div><button class="icon-button" data-action="export-plan" aria-label="Unduh rencana dalam CSV" ${total?'':'disabled'}>${icon('download')}</button></div>${items.length?`<div class="task-list">${items.map(t=>`<article class="task-item ${t.done?'done':''}"><input type="checkbox" data-task-check="${esc(t.id)}" ${t.done?'checked':''} aria-label="Tandai ${esc(t.title)} ${t.done?'belum selesai':'selesai'}"><div><strong>${esc(t.title)}</strong><p>${t.cost===null?'Belum ada perkiraan biaya':money(t.cost)} · ${t.done?'Selesai':'Belum selesai'}</p></div><button class="icon-button" data-task-edit="${esc(t.id)}" aria-label="Edit ${esc(t.title)}">${icon('edit')}</button><button class="icon-button danger" data-task-delete="${esc(t.id)}" aria-label="Hapus ${esc(t.title)}">${icon('trash')}</button></article>`).join('')}</div>`:empty('Ruang untuk rencana kecilmu.','Tambahkan kebutuhan dari tombol di atas atau halaman detail pilihan.','#catalog/all','Cari kebutuhanmu','activity')}<p class="form-note">Catatan tersimpan di browser. Unduh CSV untuk menyimpan salinannya.</p>`;
}
function partnersView(){return `${back('#profile','Profil')}${heading('Draf mitra','Susun penawaran usahamu di browser ini.',`<button class="primary-button" data-action="partner-add">${icon('plus')}Buat draf</button>`)}${state.custom.length?`<div class="partner-list">${state.custom.map(item=>`<article class="panel"><span class="demo-tag">Draf lokal</span><h2 style="margin-top:12px">${esc(item.name)}</h2><p>${esc(serviceFor(item).name)} · ${esc(item.area)}</p><strong>${money(item.price)} / ${esc(item.unit)}</strong><p>${esc(item.desc)}</p><div class="detail-extras"><a class="text-link" href="${path('detail',item.id)}">Lihat detail</a><button class="text-link" data-partner-edit="${esc(item.id)}">Edit</button><button class="text-link danger" data-partner-delete="${esc(item.id)}">Hapus</button></div></article>`).join('')}</div>`:empty('Usahamu bisa mulai dari sini.','Tekan Buat draf untuk menyusun profil dan penawaran contoh.','#catalog/all','Lihat contoh penyedia','store')}<p class="form-note">Draf belum dipublikasikan kepada pengguna lain. Tidak ada rating, jarak, atau verifikasi yang dibuat untuk drafmu.</p>`;}
function guideView(){const tips=[['wallet','Sesuaikan dengan budget','Tulis kebutuhan utama sebelum memilih.','Bandingkan harga dengan satuan yang sama. Harga per kilogram, per porsi, dan per bulan tidak dapat dibandingkan langsung.'],['pin','Kenali area kosmu','Cari yang dekat dan sesuai aktivitasmu.','Pada layanan nyata, pastikan alamat, akses, dan jam layanan. Jarak di KosMate ini hanya data contoh.'],['activity','Beres satu per satu','Rencana kecil bikin hari lebih ringan.','Buat catatan kebutuhan, tentukan perkiraan biaya total, lalu tandai selesai ketika sudah terpenuhi.'],['shield','Cek informasi penyedia','Detail yang jelas membantu kamu memilih.','Tanyakan fasilitas, aturan, ketersediaan, dan harga akhir sebelum bertransaksi pada layanan nyata.']];return `${back('#profile','Profil')}${heading('Panduan anak kos','Beberapa hal kecil untuk hari yang lebih nyaman.')}<div class="guide-grid">${tips.map(([i,t,s,b])=>`<article class="guide-card">${icon(i)}<h2>${t}</h2><p>${s}</p><details><summary>Baca tipsnya</summary><p>${b}</p></details></article>`).join('')}</div>`;}
