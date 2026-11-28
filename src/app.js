import {asset, movies, cinemas, labels, datesFor, dateLabel, showtimes, isBookable, timeLabel, rows, ticketTypes, service, money, promotions} from './data.js';
import {icon, esc, act, iconBtn, link, poster, field, empty} from './ui.js';
import {demoQR} from './qr.js';

const app = document.querySelector('#app');
const dialog = document.querySelector('#overlay');
const notice = document.querySelector('#notice');
const movieBy = id => movies.find(movie=>movie.id===id);
const cinemaBy = id => cinemas.find(cinema=>cinema.id===id);
const hero = movies[0];
const load = (key, fallback) => {
 try { return JSON.parse(localStorage.getItem('cinemex.'+key)) ?? fallback; }
 catch { return fallback; }
};
const save = (key,value) => {
 try { localStorage.setItem('cinemex.'+key,JSON.stringify(value)); } catch {}
};
const blankCounts = () => ({adulto:0,mayor:0,menor:0});
const demoProfile = {name:'Alex Demo',email:'alex@example.com',phone:'5500000000',updates:false};
const state = {
 favorite:load('favorite',[]), orders:load('orders',[]), profile:load('profile',null),
 loop:load('loop',null), wallet:load('wallet',[]), location:null, filters:{},
 cinema:'', cinemaQuery:'', zone:'', search:'', promo:0, booking:null, order:null,
 payMethod:'tarjeta', payEmail:'', terms:false, outcome:'approved', busy:false, alert:false, zoom:false
};
const navigation = [
 ['/cartelera','film','Cartelera'],['/boletos','ticket','Boletos activos'],['/loop','loop','Loop'],
 ['/wallet','wallet','Wallet'],['/perfil','user','Perfil']
];
const shortcuts = [
 ['/mis-cines','heart','Mis cines'],['/cines','pin','Cartelera por cine'],
 ['/proximas','clock','A punto de comenzar'],['/loop','star','Inscríbete a Loop']
];
const steps = ['Selecciona tus asientos','Selecciona tus boletos','Resumen de compra','Medio de pago'];
let page = '';
let restoreFocus;
let toastTimer;
let lastScroll = {};
let pendingSection = '';
const railObserver=new ResizeObserver(entries=>{for(const entry of entries) updateRail(entry.target);});
function updateRail(rail) {
 const controls=rail.closest('.rail').querySelector('.rail-controls');
 controls.querySelector('[data-dir="-1"]').disabled=rail.scrollLeft<=1;
 controls.querySelector('[data-dir="1"]').disabled=rail.scrollLeft>=rail.scrollWidth-rail.clientWidth-1;
}
function watchRail(rail) {
 rail.addEventListener('scroll',()=>updateRail(rail),{passive:true});
 railObserver.observe(rail);
 updateRail(rail);
}
let touchStart;
const route = () => location.hash.slice(1).split('?')[0] || '/cartelera';
const go = path => { if (route()===path) render(); else location.hash=path; };
const btn = (action,label,data='',className='btn secondary') => act(action,label,className,data);
const meta = movie => '<div class="metadata"><span class="rating">'+movie.rating+'</span><span>'+movie.duration+' min</span><span>'+movie.genre+'</span></div>';
const cinemaName = id => cinemaBy(id)?.name || 'Cinemex';
const trail = movie => movie.trailer ? '<a class="btn secondary" href="'+movie.trailer+'" target="_blank" rel="noopener">'+icon('play')+'Ver tráiler</a>' : '';
const logo = '<img src="'+asset('assets/logo.png')+'" alt="Cinemex" width="336" height="79">';
const section = (title,body, kicker='') => '<main id="contenido" tabindex="-1" class="page shell">'+(kicker?'<p class="eyebrow">'+kicker+'</p>':'')+'<h1>'+title+'</h1>'+body+'</main>';
const panel = (title,body) => '<section class="panel"><h2>'+title+'</h2>'+body+'</section>';
const demo = '<span class="demo-label">Simulación académica</span>';

function notify(message) {
 notice.textContent=message;
 notice.classList.add('visible');
 clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>notice.classList.remove('visible'),3500);
}
function open(type, title, content, className='') {
 if (!dialog.open) restoreFocus=document.activeElement;
 dialog.className=className;
 dialog.dataset.kind=type;
 dialog.innerHTML='<div class="dialog-head"><h2 id="dialog-title">'+title+'</h2>'+iconBtn('close','close','Cerrar')+'</div>'+content;
 if (!dialog.open) dialog.showModal();
 document.body.classList.add('dialog-open');
 dialog.querySelector('button')?.focus({preventScroll:true});
}
function close() { if (dialog.open) dialog.close(); }
dialog.addEventListener('close',()=>{
 document.body.classList.remove('dialog-open');
 restoreFocus?.isConnected && restoreFocus.focus({preventScroll:true});
});
dialog.addEventListener('click', e=>{if(e.target===dialog) close();});
dialog.addEventListener('touchstart',e=>{touchStart=e.touches[0].clientY;},{passive:true});
dialog.addEventListener('touchend',e=>{
 if (dialog.classList.contains('sheet') && dialog.scrollTop===0 && e.changedTouches[0].clientY-touchStart>90) close();
},{passive:true});

function navLinks(path) {
 return navigation.map(([href,glyph,label])=>'<a href="#'+href+'" '+(path===href?'aria-current="page"':'')+'>'+icon(glyph)+'<span>'+label+'</span></a>').join('');
}
function layout(content,path) {
 return '<header class="header"><div class="nav-shell"><a class="brand" href="#/cartelera">'+logo+'</a><nav aria-label="Navegación principal" class="desktop-nav">'+navLinks(path)+'</nav><div class="header-actions">'+link('/proximas',icon('clock')+'<span>Próximas funciones</span>','header-clock')+iconBtn('menu','menu','Abrir menú')+'</div></div></header>'+content+'<footer class="site-footer shell">'+logo+'<p>Rediseño académico · Cartelera, precios y funciones de demostración</p></footer><nav class="mobile-nav" aria-label="Navegación principal">'+navLinks(path)+'</nav>';
}
function rail(title,list,id) {
 if (!list.length) return '';
 return '<section class="rail" id="'+id+'"><div class="section-head"><h2>'+title+'</h2><div class="rail-controls">'+iconBtn('rail','left','Desplazar '+title+' hacia atrás','data-id="'+id+'" data-dir="-1"')+iconBtn('rail','right','Desplazar '+title+' hacia adelante','data-id="'+id+'" data-dir="1"')+'</div></div><div class="poster-rail">'+list.map(movie=>btn('quick',poster(movie)+(movie.status==='preventa'||movie.status==='proximo'?'<span class="poster-tag">'+(movie.status==='preventa'?'Preventa':movie.id==='gohan'?'10 diciembre':'3 diciembre')+'</span>':''),'data-id="'+movie.id+'" aria-label="'+esc(movie.title)+'"','poster-card')).join('')+'</div></section>';
}
function promoContent() {
 const p=promotions[state.promo];
 return '<div class="promo-grid"><button class="promo-feature" data-action="promo" data-id="'+p.id+'"><img src="'+p.image+'" alt=""><span><small>'+p.tag+'</small><strong>'+p.title+'</strong></span></button><div class="promo-list">'+promotions.map((item,i)=>btn('promo-slide','<img src="'+item.image+'" alt=""><span><small>'+item.tag+'</small><strong>'+item.title+'</strong></span>','data-index="'+i+'" aria-pressed="'+(state.promo===i)+'"','promo-option')).join('')+'</div></div><div class="promo-dots">'+promotions.map((item,i)=>btn('promo-slide','<span></span>','data-index="'+i+'" aria-pressed="'+(state.promo===i)+'" aria-label="'+item.title+'"','dot-btn')).join('')+'</div>';
}
const marquee = kind => '<div class="marquee '+kind+'" aria-hidden="true"><span>'+Array(12).fill('✦ &nbsp; DESTACADO DE LA SEMANA &nbsp; ').join('')+'</span></div>';
function home() {
 return '<main id="contenido" tabindex="-1"><section class="hero"><div class="hero-art"><img src="'+hero.poster+'" alt="Póster de '+hero.title+'"></div>'+marquee('mobile-marquee')+'<div class="hero-inner shell"><div class="hero-copy"><p class="eyebrow"><span></span> Destacado de la semana</p><h1>Los Juegos del Hambre<span> Amanecer en la Cosecha</span></h1>'+meta(hero)+'<p class="hero-description">'+hero.plot+'</p><div class="actions">'+link('/pelicula/amanecer',icon('ticket')+'Comprar boletos','btn primary')+trail(hero)+'</div></div></div></section>'+marquee('desktop-marquee')+'<div class="catalog"><div class="shell"><div class="quickbar"><nav aria-label="Accesos rápidos">'+shortcuts.map(([href,glyph,label])=>link(href,icon(glyph)+'<span>'+label+'</span>','quicklink')).join('')+'</nav><label class="search">'+icon('search')+'<input id="movie-search" type="search" value="'+esc(state.search)+'" placeholder="Buscar película" aria-label="Buscar película"></label></div><div id="catalog-content">'+catalogContent()+'</div></div></div></main>';
}
const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
function catalogContent() {
 if(state.search.trim()) {
  const list=movies.filter(movie=>normalize(movie.title).includes(normalize(state.search)));
  return list.length?rail('Resultados de búsqueda',list,'resultados'):empty('search','Sin coincidencias','Prueba con otro título o parte de su nombre.');
 }
 return '<section id="promociones" class="promotions"><div class="section-head"><h2>Promociones</h2></div><div id="promo-content">'+promoContent()+'</div></section>'+
 rail('Estrenos',movies.filter(m=>m.status==='estreno'),'estrenos')+
 rail('Todas las películas',movies.filter(m=>['estreno','cartelera'].includes(m.status)),'todas')+
 rail('Preventas',movies.filter(m=>m.status==='preventa'),'preventas')+
 rail('Próximos estrenos',movies.filter(m=>m.status==='proximo'),'proximos');
}
function quick(movie) {
 open('quick','Información de la película','<div class="film-modal">'+poster(movie,false)+'<div><span class="badge">'+labels[movie.status]+'</span><h3>'+movie.title+'</h3>'+meta(movie)+'<p>'+movie.plot+'</p><div class="actions">'+link('/pelicula/'+movie.id,'Ver más','btn primary')+trail(movie)+'</div></div></div>','sheet');
}
function filtersFor(movie) {
 return state.filters[movie.id] ??= {
  cinema:state.cinema||state.favorite[0]||cinemas[0].id, day:datesFor(movie)[0], format:'', selected:''
 };
}
function detail(movie) {
 const f=filtersFor(movie);
 const list=showtimes(movie,f.cinema,f.day);
 const formats=[...new Set(list.map(s=>s.format))];
 const visible=list.filter(s=>!f.format||s.format===f.format);
 const picked=visible.find(s=>s.id===f.selected&&isBookable(s));
 return '<main id="contenido" tabindex="-1" class="detail"><div class="detail-top" style="--art:url('+new URL(movie.poster,document.baseURI).href+')"><div class="shell">'+link('/cartelera',icon('left')+'Cartelera','back-link')+'<div class="detail-info">'+poster(movie,false)+'<div><span class="badge">'+labels[movie.status]+'</span><h1>'+movie.title+'</h1>'+meta(movie)+'<p>'+movie.plot+'</p><p class="muted">Idiomas según función · Español y subtitulada</p>'+(movie.director?'<p><strong>Dirección</strong> · '+movie.director+'</p>':'')+(movie.cast?'<p><strong>Reparto</strong> · '+movie.cast+'</p>':'')+trail(movie)+'</div></div></div></div><div class="shell screening">'+(movie.status==='proximo'?panel('Próximamente','<p>Las funciones estarán disponibles al abrir la venta.</p>'):panel('Elige tu función','<p class="muted">Horarios de demostración. Selecciona cine, fecha y horario.</p><div class="show-filters"><label class="field"><span>Cine</span><select data-filter="cinema">'+[...cinemas].sort((a,b)=>Number(state.favorite.includes(b.id))-Number(state.favorite.includes(a.id))).map(c=>'<option value="'+c.id+'" '+(f.cinema===c.id?'selected':'')+'>'+(state.favorite.includes(c.id)?'♥ ':'')+c.name+'</option>').join('')+'</select></label><label class="field"><span>Formato</span><select data-filter="format"><option value="">Todos los formatos</option>'+formats.map(s=>'<option '+(f.format===s?'selected':'')+'>'+s+'</option>').join('')+'</select></label></div><div class="date-strip" aria-label="Fechas">'+datesFor(movie).map((day,i)=>btn('day',movie.status!=='preventa'&&i===0?'Hoy':dateLabel(day),'data-day="'+day+'" aria-pressed="'+(f.day===day)+'"','chip')).join('')+'</div><div class="show-list">'+visible.map(s=>showButton(s,picked?.id)).join('')+'</div><div class="actions">'+btn('start',icon('ticket')+'Comprar boletos','data-id="'+esc(picked?.id)+'" '+(!picked?'disabled':''),'btn primary')+'</div>'))+'</div></main>';
}
function showButton(show,selected,action='show') {
 const enabled=isBookable(show)||(action==='swap'&&selected===show.id);
 const label=enabled||show.state==='Agotada'?show.state:'Función iniciada';
 return btn(action,'<strong>'+timeLabel(show.time)+'</strong><span>'+show.format+' · '+show.language+'</span><small>'+label+'</small>','data-id="'+esc(show.id)+'" aria-pressed="'+(selected===show.id)+'" '+(!enabled?'disabled':''),'showtime');
}
function getTotals(counts) {
 const quantity=ticketTypes.reduce((sum,t)=>sum+counts[t.id],0);
 const subtotal=ticketTypes.reduce((sum,t)=>sum+counts[t.id]*t.price,0);
 return {quantity,subtotal,fee:quantity*service,total:subtotal+quantity*service};
}
function sessionText(show) {
 return '<dl class="session-data"><div><dt>Cine</dt><dd>Cinemex '+cinemaName(show.cinema)+'</dd></div><div><dt>Fecha y hora</dt><dd>'+dateLabel(show.day)+' · '+timeLabel(show.time)+'</dd></div><div><dt>Sala</dt><dd>'+show.room+' · '+show.format+'</dd></div><div><dt>Idioma</dt><dd>'+show.language+'</dd></div></dl>';
}
function summary(booking,{full=false, edit=false}={}) {
 const movie=movieBy(booking.show.movie);
 const totals=getTotals(booking.counts);
 return '<div class="summary"><div class="summary-film">'+(full?poster(movie,false):'')+'<div><h3>'+movie.title+'</h3>'+(full?meta(movie):'')+'</div></div>'+sessionText(booking.show)+
 '<div class="summary-line"><span>Asientos</span><strong>'+([...booking.seats].sort().join(', ')||'Por seleccionar')+'</strong></div>'+
 '<div class="summary-line"><span>Boletos</span><strong>'+(totals.quantity||'Por asignar')+'</strong></div>'+
 ticketTypes.filter(t=>booking.counts[t.id]).map(t=>'<div class="summary-line muted"><span>'+booking.counts[t.id]+' × '+t.label+'</span><span>'+money(booking.counts[t.id]*t.price)+'</span></div>').join('')+
 '<div class="divider"></div><div class="summary-line"><span>Subtotal</span><span>'+money(totals.subtotal)+'</span></div><div class="summary-line"><span>Costo por servicio</span><span>'+money(totals.fee)+'</span></div><div class="summary-line total"><strong>Total</strong><strong>'+money(totals.total)+'</strong></div>'+
 (edit?'<div class="actions">'+btn('edit-step','Editar sesión y asientos','data-step="1"')+btn('edit-step','Editar boletos','data-step="2"')+'</div>':'')+'</div>';
}
function seatStatus(show,row,col) {
 const shape=rows[row][col];
 const id=String.fromCharCode(65+row)+(col+1);
 const prior=state.orders.some(order=>order.show.id===show.id&&order.seats.includes(id));
 const alternate=show.index!==2&&(row*7+col*3+(show.index||0))%23===0;
 return {id,occupied:shape==='x'||prior||alternate,exists:!!shape&&shape!=='.'};
}
function seatMap(booking) {
 return '<div class="room"><div class="screen"><strong>PANTALLA</strong><div></div></div><div class="seat-grid" role="group" aria-label="Mapa de asientos, filas A a K">'+
 rows.map((row,r)=>'<div class="seat-row"><b aria-hidden="true">'+String.fromCharCode(65+r)+'</b>'+Array.from({length:17},(_,c)=>{
  const seat=seatStatus(booking.show,r,c);
  if(!seat.exists) return '<i></i>';
  const selected=booking.seats.includes(seat.id);
  return btn('seat','<span>'+(seat.occupied?'×':selected?'✓':'')+'</span>','data-id="'+seat.id+'" aria-label="Asiento '+seat.id+', '+(seat.occupied?'ocupado':selected?'seleccionado':'disponible')+'" '+(seat.occupied?'disabled':'aria-pressed="'+selected+'"'),'seat '+(seat.occupied?'occupied':selected?'selected':''));
 }).join('')+'<b aria-hidden="true">'+String.fromCharCode(65+r)+'</b></div>').join('')+'</div></div>';
}
function seatStep(booking) {
 const show=booking.show;
 const movie=movieBy(show.movie);
 return '<div class="checkout-context"><p>Otras sesiones · <strong>'+movie.title+'</strong><br>Cinemex '+cinemaName(show.cinema)+' · '+dateLabel(show.day)+'</p><div class="show-list checkout-shows">'+(booking.sessions||showtimes(movie,show.cinema,show.day)).map(s=>showButton(s,show.id,'swap')).join('')+'</div></div>'+
 '<div class="map-tools">'+btn('zoom',state.zoom?'Ver mapa completo':'Ampliar mapa','aria-pressed="'+state.zoom+'"','text-btn')+'</div><div class="seat-area '+(state.zoom?'zoomed':'')+'" tabindex="0" aria-label="Mapa de sala">'+seatMap(booking)+'</div><div class="seat-legend"><span><i></i>Disponible</span><span><i class="selected">✓</i>Seleccionado</span><span><i class="occupied">×</i>Ocupado</span></div><p class="seat-count" aria-live="polite">'+booking.seats.length+' '+(booking.seats.length===1?'asiento seleccionado':'asientos seleccionados')+' · Máximo 8</p>';
}
function ticketStep(booking) {
 const {quantity}=getTotals(booking.counts);
 const remaining=booking.seats.length-quantity;
 return '<p class="step-intro" aria-live="polite">'+(remaining?'Faltan '+remaining+' de '+booking.seats.length+' boletos por asignar.':'Todos los asientos tienen boleto asignado.')+'</p><div class="ticket-counters">'+ticketTypes.map(t=>'<div class="counter">'+iconBtn('count','minus','Quitar un boleto '+t.label,'data-id="'+t.id+'" data-dir="-1" '+(booking.counts[t.id]===0?'disabled':''))+'<div><strong>'+booking.counts[t.id]+'</strong><h2>'+t.label+'</h2><small>'+money(t.price)+' MXN c/u</small></div>'+iconBtn('count','plus','Agregar un boleto '+t.label,'data-id="'+t.id+'" data-dir="1" '+(remaining<=0?'disabled':''))+'</div>').join('')+'</div>';
}
function paymentStep(booking) {
 return '<form id="payment-form" data-form="payment" class="panel payment"><h2>Pago de demostración</h2><p class="muted">Usa un correo de prueba, como alex@example.com. Selecciona un método ficticio.</p>'+field('email','Correo electrónico','email',state.payEmail||state.profile?.email||'','required autocomplete="off" placeholder="alex@example.com"')+
 '<fieldset><legend>Método de pago</legend><div class="pay-methods">'+[['tarjeta','Tarjeta de crédito o débito'],['paypal','PayPal de prueba'],['google','Google Pay de prueba']].map(([id,label])=>'<label><input name="method" type="radio" value="'+id+'" '+(state.payMethod===id?'checked':'')+'>'+label+'</label>').join('')+'</div></fieldset>'+
 '<label class="field"><span>Resultado de la simulación</span><select name="outcome"><option value="approved" '+(state.outcome==='approved'?'selected':'')+'>Pago aprobado</option><option value="declined" '+(state.outcome==='declined'?'selected':'')+'>Pago rechazado</option></select></label>'+
 '<label class="checkline"><input name="terms" type="checkbox" required '+(state.terms?'checked':'')+'>Acepto las condiciones de compra de demostración.</label><div class="policies">'+btn('terms','Términos y condiciones','','text-btn')+btn('privacy','Aviso de privacidad','','text-btn')+'</div><p class="form-error" role="alert">'+esc(booking.error||'')+'</p><div class="summary-line total"><strong>Importe final</strong><strong>'+money(getTotals(booking.counts).total)+' MXN</strong></div></form>';
}
function checkout(step) {
 const b=state.booking;
 if(!b) return section('Tu compra',empty('ticket','Empieza con una función','Elige una película y un horario para comenzar.',link('/cartelera','Explorar cartelera','btn primary')));
 const totals=getTotals(b.counts);
 const [primary,disabled]=[
 ['Continuar a selección de boletos',!b.seats.length||!b.deadline],
 ['Continuar al resumen de compra',totals.quantity!==b.seats.length||!b.seats.length],
 ['Ir a forma de pago',false],
 [state.busy?'Procesando pago…':'Finalizar compra',state.busy]
 ][step-1];
 const warning='<p class="payment-warning">'+icon('info')+'Esta información no es válida como boleto. Transacción pendiente de pago.</p>';
 const content=[()=>seatStep(b),()=>ticketStep(b),()=>'<section class="panel">'+summary(b,{full:true,edit:true})+warning+'</section>',()=>paymentStep(b)][step-1]();
 return '<div class="checkout checkout-'+step+'"><header class="checkout-header"><div class="shell">'+iconBtn('back-step','left','Regresar','data-step="'+step+'"')+'<a class="brand" href="#/cartelera">'+logo+'</a>'+btn('cancel','Salir de compra','','text-btn')+'</div></header><main id="contenido" tabindex="-1" class="shell checkout-shell"><div class="checkout-main"><div class="step-head"><h1>'+steps[step-1]+'</h1><div class="step-progress" aria-label="Etapa '+step+' de 4">'+[1,2,3,4].map(i=>'<span '+(i===step?'class="current"':'')+'></span>').join('')+'<b>'+step+'/4</b></div><div class="countdown" aria-label="Tiempo restante">'+icon('clock')+'<span id="timer">'+remainingTime()+'</span></div></div>'+content+'</div><aside class="checkout-aside panel"><h2>Tu compra</h2>'+summary(b,{full:true})+'</aside></main><div class="checkout-footer"><div class="shell">'+btn('summary','<span class="expand">'+icon('up')+'</span><span><strong>'+money(totals.total)+'</strong><small>Ver detalle</small></span>','','checkout-total')+
 (step===4?'<button form="payment-form" class="btn primary" '+(disabled?'disabled':'')+'>'+primary+'</button>':btn('next-step',primary,'data-step="'+step+'" '+(disabled?'disabled':''),'btn primary'))+'</div></div></div>';
}
function remainingTime() {
 const seconds=state.booking?.deadline?Math.max(0,Math.ceil((state.booking.deadline-Date.now())/1000)):300;
 return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}
function begin(show) {
 const movie=movieBy(show.movie);
 state.booking={show,sessions:showtimes(movie,show.cinema,show.day),seats:[],counts:blankCounts(),deadline:null};
 state.alert=false;
 state.zoom=false;
 state.payEmail='';
 state.terms=false;
 state.outcome='approved';
 state.payMethod='tarjeta';
 go('/compra/1');
}
function acceptTimer() {
 if(!state.booking || state.booking.deadline) return;
 state.booking.deadline=Date.now()+300000;
 close();
 render();
}
function timerDialog() {
 open('timer','Tiempo para completar tu compra','<p class="timer-message">A partir de este momento cuentas con 5 minutos para comprar tus boletos.</p>'+btn('accept-timer','OK','','btn primary wide'),'timer-dialog');
}
function tick() {
 const b=state.booking;
 if(!b?.deadline) return;
 const left=b.deadline-Date.now();
 for(const timer of document.querySelectorAll('#timer, #summary-timer')) timer.textContent=remainingTime();
 if(left<=0) {
  state.booking=null; state.busy=false;
  if(page.startsWith('/compra/')) {
   close();
   go('/pelicula/'+b.show.movie);
   setTimeout(()=>open('expired','Terminó el tiempo de compra','<p>Se liberaron tus asientos. Selecciona un horario para empezar una nueva reserva de demostración.</p>'+btn('close','Entendido','','btn primary')),30);
  }
 } else if(left<61000&&!state.alert) {
  state.alert=true;
  notify('Te queda menos de un minuto para completar la compra.');
 }
}
setInterval(tick,250);
function orderState(order) {
 const start=new Date(order.show.day+'T'+order.show.time+':00-06:00').getTime();
 return order.used?'Utilizado':Date.now()>start+Number(movieBy(order.show.movie).duration)*60000?'Vencido':'Próximo';
}
function digitalTicket(order,small=false) {
 const movie=movieBy(order.show.movie);
 return '<article class="digital-ticket"><div class="ticket-top">'+poster(movie,false)+'<div><span class="badge">'+orderState(order)+'</span><h2>'+movie.title+'</h2>'+sessionText(order.show)+'</div></div><div class="ticket-bottom"><div><p><strong>Asientos</strong> · '+order.seats.join(', ')+'</p><p><strong>Orden</strong> · '+order.id+'</p><p><strong>Total pagado</strong> · '+money(getTotals(order.counts).total)+' MXN</p><small>Simulación académica · Sin validez comercial</small></div>'+demoQR(order.id)+'</div>'+(small?btn('order','Ver boleto','data-id="'+order.id+'"','btn secondary'):'')+'</article>';
}
function cinemaList(mode) {
 const isFavorite=mode==='/mis-cines';
 const near=mode==='/proximas';
 const isZones=mode==='/zonas';
 const title=isFavorite?'Mis cines':near?'A punto de comenzar':isZones?'Cartelera por zonas':'Cartelera por cine';
 return section(title,'<p class="muted">Complejos y horarios de demostración.</p><div class="show-filters directory-tools"><label class="search">'+icon('search')+'<input id="cinema-search" type="search" aria-label="Buscar cine" placeholder="Buscar cine" value="'+esc(state.cinemaQuery)+'"></label><label class="field"><span>Zona de CDMX</span><select data-filter="zone"><option value="">Todas las zonas</option>'+['Centro','Poniente','Sur'].map(z=>'<option '+(z===state.zone?'selected':'')+'>'+z+'</option>').join('')+'</select></label></div><div id="cinema-results">'+cinemaResults(mode)+'</div>');
}
function cinemaResults(mode) {
 const isFavorite=mode==='/mis-cines';
 const near=mode==='/proximas';
 const found=cinemas.filter(c=>(!isFavorite||state.favorite.includes(c.id))&&(!state.zone||state.zone===c.zone)&&normalize(c.name).includes(normalize(state.cinemaQuery)));
 if(!found.length) return empty('pin',isFavorite&&!state.favorite.length?'Todavía no tienes cines favoritos':'Sin coincidencias',isFavorite&&!state.favorite.length?'Toca el corazón junto a un cine para guardarlo aquí.':'Cambia la zona o prueba otro nombre.',isFavorite?link('/cines','Explorar cines','btn primary'):'');
 return '<div class="directory">'+found.map(c=>{
  const mark=state.favorite.includes(c.id);
  const favorite=iconBtn('favorite','heart',mark?'Quitar '+c.name+' de favoritos':'Agregar '+c.name+' a favoritos','data-id="'+c.id+'" aria-pressed="'+mark+'"');
  const items=near?movies.filter(m=>m.status==='estreno').slice(0,3).map(m=>{
   const show=showtimes(m,c.id,datesFor(m)[0])[0];
   return '<div class="near-show"><div><strong>'+m.title+'</strong><small>'+timeLabel(show.time)+' · '+show.format+' · Sala '+show.room+'</small></div>'+btn('choose-cinema','Elegir función','data-id="'+c.id+'" data-movie="'+m.id+'" data-show="'+show.id+'"')+'</div>';
  }).join(''):btn('choose-cinema','Ver cartelera','data-id="'+c.id+'"');
  return '<article class="panel cinema-card"><div class="section-head"><div><small class="eyebrow">'+c.zone+'</small><h2>Cinemex '+c.name+'</h2></div>'+favorite+'</div>'+items+'</article>';
 }).join('')+'</div>';
}
function cinemaPage(cinema) {
 const items=movies.filter(movie=>['estreno','cartelera'].includes(movie.status));
 return section('Cinemex '+cinema.name,link('/cines','Volver a cines','back-link')+'<p class="muted">Funciones de demostración para hoy · '+cinema.zone+' de CDMX</p><div class="directory">'+items.map(movie=>{
  const today=datesFor(movie)[0];
  return '<article class="panel"><div class="summary-film">'+poster(movie)+'<div><h2>'+movie.title+'</h2>'+meta(movie)+'</div></div><div class="show-list">'+showtimes(movie,cinema.id,today).slice(0,4).map(show=>showButton(show,'','cinema-show')).join('')+'</div>'+link('/pelicula/'+movie.id,'Ver información y horarios','back-link')+'</article>';
 }).join('')+'</div>');
}
function tickets(history=false) {
 const ordered=state.orders.filter(o=>history||orderState(o)==='Próximo');
 const title=history?'Historial de compras':'Boletos activos';
 return section(title,'<div class="actions tab-links">'+link('/boletos','Activos',history?'btn secondary':'btn primary')+link('/historial','Historial',history?'btn primary':'btn secondary')+'</div>'+(ordered.length?'<div class="ticket-grid">'+ordered.map(o=>digitalTicket(o,true)).join('')+'</div>':empty('ticket',history?'Todavía no tienes compras':'Todavía no tienes boletos activos','Tus boletos de demostración aparecerán aquí al completar una compra.',link('/cartelera','Explorar cartelera','btn primary'))));
}
function confirmation() {
 const order=state.order||state.orders[0];
 if(!order) return tickets();
 return section('Compra realizada correctamente','<div class="confirm-mark">'+icon('check')+'</div><p class="muted">Tu orden de demostración '+order.id+' está lista.</p>'+digitalTicket(order)+'<div class="actions">'+link('/boletos','Ver mis boletos','btn primary')+link('/cartelera','Volver a cartelera')+'</div>',demo);
}
function loopPage() {
 const linked=state.loop;
 const body=linked?'<p class="eyebrow">Tarjeta vinculada · •••• '+linked+'</p><p class="points">'+(250+state.orders.length*40)+' <small>puntos simulados</small></p>'+
 panel('Beneficios','<p>Consulta cupones de demostración y estrenos en preventa.</p>'+link('/wallet','Ver cupones'))+
 panel('Movimientos','<ul><li>Bienvenida · +250 puntos</li>'+state.orders.map(o=>'<li>Compra '+o.id+' · +40 puntos</li>').join('')+'</ul>')+btn('unlink-loop','Desvincular tarjeta'):
 '<form data-form="loop" class="loop-form">'+field('number','Número Cinemex Loop de prueba','text','','required inputmode="numeric" pattern="[0-9]{14}" maxlength="14" placeholder="Ej. 30868100000000"')+'<div class="actions"><button class="btn primary">Vincular tarjeta</button>'+btn('register-loop','Inscribirme a Loop')+'</div><p class="form-error" role="alert"></p></form>';
 return section(linked?'Cinemex Loop':'Ingresa tu número Cinemex Loop','<div class="loop-layout"><div>'+body+'</div><div class="loop-visual"><img src="'+asset('assets/loop.jpg')+'" alt="Tarjeta Cinemex Loop Platino negra"><p>'+icon('info')+'Encuentra el número al reverso de tu tarjeta. Para esta demostración, usa 30868100000000.</p></div></div>',demo);
}
function walletPage() {
 return section('Wallet','<div class="dashboard">'+panel('Métodos de pago',state.wallet.length?state.wallet.map(m=>'<div class="list-row"><span>'+icon('wallet')+esc(m.name)+'</span>'+btn('remove-wallet','Eliminar','data-id="'+m.id+'"','text-btn')+'</div>').join(''):'<p class="muted">Aún no tienes métodos de pago ficticios.</p>')+
 panel('Agregar método','<form data-form="wallet"><label class="field"><span>Método ficticio</span><select name="method"><option>Tarjeta de prueba •••• 4242</option><option>PayPal de prueba</option><option>Google Pay de prueba</option></select></label><button class="btn primary">Agregar método</button></form>')+
 panel('Beneficios y cupones',state.loop?'<div class="list-row"><span>Cupón Loop de demostración</span>'+btn('coupon','Ver cupón')+'</div>':'<p>Vincula una tarjeta Loop de prueba para consultar beneficios.</p>'+link('/loop','Ir a Cinemex Loop'))+'</div>',demo);
}
function authPage(mode) {
 const login=mode==='/ingresar';
 const reset=mode==='/recuperar';
 const title=login?'¡Hola!':reset?'Recupera tu contraseña':'Crea tu cuenta';
 const subtitle=login?'Bienvenido':reset?'Ingresa un correo de prueba':'Usa datos ficticios';
 return '<main id="contenido" tabindex="-1" class="auth"><div class="auth-wrap">'+logo+'<h1>'+title+'</h1><h2>'+subtitle+'</h2><form data-form="'+(login?'login':reset?'reset':'register')+'">'+
 (!login&&!reset?field('name','Nombre ficticio','text','','required autocomplete="off"'):'')+field('email',login?'Usuario (correo de prueba)':'Correo de prueba','email','','required autocomplete="off" placeholder="alex@example.com"')+
 (!reset?'<p class="muted">Contraseña de prueba · Cinemex123</p><div class="password-field">'+field('password','Contraseña de prueba','password','','required minlength="6" autocomplete="off"')+iconBtn('password','info','Mostrar contraseña','aria-pressed="false"')+'</div>':'')+
 '<p class="form-error" role="alert"></p><button class="btn primary wide">'+(login?'Ingresar':reset?'Enviar solicitud simulada':'Registrarme')+'</button></form>'+
 (login?'<div class="actions auth-actions">'+btn('demo-login','Usar cuenta demo')+link('/recuperar','Olvidé mi contraseña','text-btn')+link('/registro','Registrarme','text-btn')+'</div>':'<div class="actions auth-actions">'+link('/ingresar','Volver al inicio de sesión','text-btn')+'</div>')+link('/cartelera','Continuar como invitado','text-btn')+'</div></main>';
}
function profilePage() {
 const p=state.profile;
 return section('Perfil',(!p?'<div class="panel profile-card"><div class="avatar">'+icon('user')+'</div><div><h2>Invitado</h2><p>Entra con una cuenta de demostración para editar tu perfil.</p><div class="actions">'+link('/ingresar','Iniciar sesión','btn primary')+link('/registro','Crear cuenta')+'</div></div></div>':
 '<div class="panel profile-card"><div class="avatar">'+icon('user')+'</div><div><h2>'+esc(p.name)+'</h2><p>'+esc(p.email)+' · '+esc(p.phone||'Teléfono por agregar')+'</p>'+btn('edit-profile','Editar información')+'</div></div>')+
 '<div class="dashboard">'+panel('Tu actividad','<div class="profile-links">'+link('/historial',icon('ticket')+'Historial de compras','quicklink')+link('/mis-cines',icon('heart')+'Cines favoritos','quicklink')+'</div>')+
 panel('Cinemex Loop','<div class="profile-links">'+link('/loop','Vincular tarjeta','quicklink')+btn('register-loop','Inscribirme a Cinemex Loop','','text-btn')+'</div>')+
 (p?panel('Preferencias','<label class="checkline"><input type="checkbox" data-filter="updates" '+(p.updates?'checked':'')+'>Mostrar novedades en mi perfil</label>'+(p.updates?'<p>Explora las novedades y preventas en cartelera.</p>':'')+btn('logout','Cerrar sesión','','text-btn')):'')+'</div>',demo);
}
const faq = [
 ['¿Cómo compro boletos?','Elige una película y una función. Selecciona asientos, asigna un boleto a cada asiento, revisa el resumen y completa el pago de demostración.'],
 ['¿Dónde encuentro mi código QR?','Ve a Boletos activos y abre tu compra. El QR contiene el identificador de la orden de demostración.'],
 ['¿Qué ocurre si se acaba el tiempo?','La selección de asientos se libera. Puedes elegir una función y comenzar una reserva nueva.'],
 ['¿Cómo vinculo mi tarjeta Loop?','Abre Loop y usa el número de prueba 30868100000000. Los puntos y beneficios son simulados.']
];
function render() {
 const next=route();
 const changed=next!==page;
 const previous=page;
 const current=document.activeElement;
 let focusKey=null;
 if(!changed&&current?.matches('[data-action], [data-filter]')) {
  const attrs=['action','filter','id','day','dir','step','index'];
  focusKey=attrs.filter(key=>current.dataset[key]!==undefined).map(key=>'[data-'+key+'="'+CSS.escape(current.dataset[key])+'"]').join('');
 }
 const showRail=document.querySelector('.checkout-shows')?.scrollLeft;
 const mapScroll=document.querySelector('.seat-area')?.scrollLeft;
 if(changed) {
  if(previous) lastScroll[previous]=window.scrollY;
  if(dialog.open) close();
  page=next;
 }
 const path=next.split('/');
 let content;
 if(next==='/cartelera') content=home();
 else if(path[1]==='pelicula'&&movieBy(path[2])) content=detail(movieBy(path[2]));
 else if(path[1]==='compra'&&[1,2,3,4].includes(Number(path[2]))) {
  const booking=state.booking;
  const count=booking&&getTotals(booking.counts).quantity;
  const max=booking?.seats.length?(count===booking.seats.length?4:2):1;
  if(booking&&Number(path[2])>max) { go('/compra/'+max); return; }
  content=checkout(Number(path[2]));
 }
 else if(next==='/confirmacion') content='<div class="confirmation">'+confirmation()+'</div>';
 else if(next==='/boletos'||next==='/historial') content=tickets(next==='/historial');
 else if(['/mis-cines','/proximas','/zonas','/cines'].includes(next)) content=cinemaList(next);
 else if(path[1]==='cine'&&cinemaBy(path[2])) content=cinemaPage(cinemaBy(path[2]));
 else if(next==='/loop') content=loopPage();
 else if(next==='/wallet') content=walletPage();
 else if(next==='/perfil') content=profilePage();
 else if(['/ingresar','/registro','/recuperar'].includes(next)) content=authPage(next);
 else if(next==='/asistente') content=section('Asistente virtual','<p class="muted">Preguntas frecuentes sobre la demostración.</p><div class="faq">'+faq.map(([q,a])=>'<details class="panel"><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</div>');
 else content=section('Página no disponible',empty('film','Volvamos a la cartelera','Elige una película para continuar.',link('/cartelera','Explorar cartelera','btn primary')));
 const standalone=path[1]==='compra'&&state.booking||['/ingresar','/registro','/recuperar'].includes(next);
 railObserver.disconnect();
 app.innerHTML=standalone?content:layout(content,next);
 app.querySelectorAll('.poster-rail').forEach(watchRail);
 if(showRail!==undefined&&!changed&&document.querySelector('.checkout-shows')) document.querySelector('.checkout-shows').scrollLeft=showRail;
 if(mapScroll&&!changed&&document.querySelector('.seat-area')) document.querySelector('.seat-area').scrollLeft=mapScroll;
 if(focusKey) app.querySelector(focusKey+':not(:disabled)')?.focus({preventScroll:true});
 document.title='Cinemex · '+(app.querySelector('h1')?.textContent||'Cartelera');
 if(changed) {
  window.scrollTo({top:next==='/cartelera'?(lastScroll[next]||0):0,behavior:'instant'});
  if(previous) app.querySelector('main')?.focus({preventScroll:true});
 }
 if(pendingSection&&next==='/cartelera') {
  const target=document.getElementById(pendingSection);
  pendingSection='';
  target?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
 if(next==='/compra/1'&&state.booking&&!state.booking.deadline&&!dialog.open) timerDialog();
}
window.addEventListener('hashchange',render);
document.querySelector('.skip').addEventListener('click', e=>{
 e.preventDefault(); document.querySelector('#contenido')?.focus();
});
function goSection(id) {
 state.search='';
 pendingSection=id;
 close();
 go('/cartelera');
}
function setFavorite(id) {
 const mark=state.favorite.includes(id);
 state.favorite=mark?state.favorite.filter(c=>c!==id):[...state.favorite,id];
 save('favorite',state.favorite);
 for(const [key,filter] of Object.entries(state.filters)) {
  if(!filter.selected&&!state.cinema) {
   filter.cinema=state.favorite[0]||cinemas[0].id;
   filter.day=datesFor(movieBy(key))[0];
  }
 }
 render();
 notify(mark?'Cine eliminado de favoritos.':'Cine guardado en favoritos.');
}
function swapShow(id) {
 const b=state.booking;
 const movie=movieBy(b.show.movie);
 const next=b.sessions.find(s=>s.id===id);
 if(!isBookable(next)) return;
 b.seats=b.seats.filter(seat=>{
  const s=seatStatus(next,seat.charCodeAt(0)-65,Number(seat.slice(1))-1);
  return s.exists&&!s.occupied;
 });
 trimCounts(b);
 b.show=next;
 const filter=filtersFor(movie);
 Object.assign(filter,{cinema:next.cinema,day:next.day,selected:next.id,format:''});
 close();
 render();
 notify('Horario actualizado. Se conservaron los asientos disponibles.');
}
function trimCounts(booking) {
 let excess=getTotals(booking.counts).quantity-booking.seats.length;
 for(const type of [...ticketTypes].reverse()) {
  if(excess<=0) break;
  const trim=Math.min(excess,booking.counts[type.id]);
  booking.counts[type.id]-=trim;
  excess-=trim;
 }
}
function clearBooking() {
 const b=state.booking;
 state.booking=null;
 state.busy=false;
 close();
 go(b?'/pelicula/'+b.show.movie:'/cartelera');
}
function editProfile() {
 const p=state.profile;
 open('profile','Editar información','<p class="muted">Utiliza únicamente datos ficticios.</p><form data-form="profile">'+field('name','Nombre','text',p.name,'required maxlength="70"')+field('email','Correo de prueba','email',p.email,'required')+field('phone','Teléfono ficticio','tel',p.phone,'pattern="[0-9]{10}" inputmode="numeric" maxlength="10"')+'<p class="form-error" role="alert"></p><button class="btn primary">Guardar cambios</button></form>');
}
function menu() {
 const entries=[['/proximas','clock','A punto de comenzar'],['/zonas','pin','Cartelera por zonas'],['/asistente','chat','Asistente virtual']];
 open('menu','Menú','<nav class="menu-links" aria-label="Menú Cinemex">'+entries.slice(0,2).map(([href,glyph,label])=>link(href,icon(glyph)+label,'quicklink')).join('')+btn('section',icon('star')+'Promociones','data-id="promociones"','quicklink')+link(entries[2][0],icon(entries[2][1])+entries[2][2],'quicklink')+btn('logout',icon('user')+'Cerrar sesión','','quicklink')+'</nav>','drawer');
}
const handlers = {
 close:()=>close(),
 menu,
 rail:({id,dir})=>{
  const rail=document.querySelector('#'+id+' .poster-rail');
  rail.scrollBy({left:rail.clientWidth*.7*Number(dir),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 },
 quick:({id})=>quick(movieBy(id)),
 'promo-slide':({index})=>{
  state.promo=Number(index);
  const previous=document.activeElement?.classList.contains('dot-btn')?'dot-btn':'promo-option';
  document.querySelector('#promo-content').innerHTML=promoContent();
  document.querySelector('.'+previous+'[data-index="'+index+'"]')?.focus({preventScroll:true});
 },
 promo:({id})=>{
  const p=promotions.find(item=>item.id===id);
  open('promo',p.title,'<p>'+p.body+'</p>'+(p.url?'<a href="'+p.url+'" class="btn primary" target="_blank" rel="noopener">Escuchar episodio</a>':p.section?btn('section','Ver preventas','data-id="'+p.section+'"','btn primary'):link(p.route,'Ver beneficios','btn primary')),'sheet');
 },
 section:({id})=>goSection(id),
 day:({day})=>{const f=filtersFor(movieBy(page.split('/')[2]));f.day=day;f.selected='';render();},
 show:({id})=>{filtersFor(movieBy(page.split('/')[2])).selected=id;render();},
 start:({id})=>{
  const movie=movieBy(page.split('/')[2]);
  const f=filtersFor(movie);
  const show=showtimes(movie,f.cinema,f.day).find(s=>s.id===id&&isBookable(s));
  if(!show) return;
  if(state.booking?.show.id===show.id) go('/compra/1');
  else if(state.booking) open('new-booking','Cambiar de función','<p>Iniciar otra reserva libera tu selección actual.</p><div class="actions">'+btn('close','Conservar reserva')+btn('confirm-start','Iniciar nueva reserva','data-id="'+id+'"','btn primary')+'</div>');
  else begin(show);
 },
 'confirm-start':({id})=>{
  const movie=movieBy(page.split('/')[2]);
  const f=filtersFor(movie);
  const show=showtimes(movie,f.cinema,f.day).find(s=>s.id===id&&isBookable(s));
  if(show) begin(show);
 },
 'accept-timer':acceptTimer,
 'back-step':({step})=>{
  if(state.busy) return;
  if(step==='1') go('/pelicula/'+state.booking.show.movie);
  else go('/compra/'+(Number(step)-1));
 },
 'edit-step':({step})=>go('/compra/'+step),
 cancel:()=>{if(!state.busy) open('cancel','¿Salir de la compra?','<p>Si sales, se liberarán los asientos de esta reserva.</p><div class="actions">'+btn('close','Seguir comprando')+btn('confirm-cancel','Salir de compra','','btn primary')+'</div>');},
 'confirm-cancel':clearBooking,
 zoom:()=>{state.zoom=!state.zoom;render();},
 swap:({id})=>{
  const b=state.booking;
  if(b.show.id===id) return;
  if(b.seats.length) open('swap','Cambiar de horario','<p>Se volverá a comprobar la disponibilidad. Podrías perder algunos asientos.</p><div class="actions">'+btn('close','Conservar horario')+btn('confirm-swap','Cambiar horario','data-id="'+id+'"','btn primary')+'</div>');
  else swapShow(id);
 },
 'confirm-swap':({id})=>swapShow(id),
 seat:({id})=>{
  const b=state.booking;
  if(!b.deadline) {timerDialog();return;}
  const seat=seatStatus(b.show,id.charCodeAt(0)-65,Number(id.slice(1))-1);
  if(!seat.exists||seat.occupied) return;
  if(b.seats.includes(id)) b.seats=b.seats.filter(s=>s!==id);
  else if(b.seats.length>=8) {notify('Puedes seleccionar hasta ocho asientos.');return;}
  else b.seats=[...b.seats,id];
  trimCounts(b);render();
 },
 count:({id,dir})=>{
  const b=state.booking;
  const change=Number(dir);
  if(b.counts[id]+change<0 || getTotals(b.counts).quantity+change>b.seats.length) return;
  b.counts[id]+=change;
  render();
 },
 'next-step':({step})=>go('/compra/'+(Number(step)+1)),
 summary:()=>open('summary','Ocultar resumen de compra','<div class="countdown" aria-label="Tiempo restante">'+icon('clock')+'<span id="summary-timer">'+remainingTime()+'</span></div>'+summary(state.booking,{full:true}),'sheet summary-dialog'),
 terms:()=>open('terms','Términos y condiciones','<p>Las funciones y precios pertenecen a una simulación académica. Las órdenes son ficticias y no dan acceso a salas.</p>'),
 privacy:()=>open('privacy','Aviso de privacidad','<p>El correo ingresado para el pago permanece en esta sesión y no se envía. El navegador guarda datos de demostración como favoritos, perfil y boletos.</p>'),
 order:({id})=>{
  const order=state.orders.find(o=>o.id===id);
  open('order','Boleto de demostración',digitalTicket(order)+(orderState(order)==='Próximo'?btn('use-ticket','Simular uso de boleto','data-id="'+id+'"'):''),'sheet');
 },
 'use-ticket':({id})=>{
  const order=state.orders.find(o=>o.id===id);
  order.used=true; save('orders',state.orders); close(); render(); notify('Boleto marcado como utilizado.');
 },
 favorite:({id})=>setFavorite(id),
 'choose-cinema':({id,movie,show})=>{
  state.cinema=id;
  for(const f of Object.values(state.filters)) Object.assign(f,{cinema:id,selected:''});
  if(movie) {
   const f=filtersFor(movieBy(movie));
   Object.assign(f,{cinema:id,day:datesFor(movieBy(movie))[0],format:'',selected:show||''});
   go('/pelicula/'+movie);
  } else go('/cine/'+id);
 },
 'cinema-show':({id})=>{
  const [movie,cinema,day]=id.split('/');
  handlers['choose-cinema']({id:cinema,movie,show:id});
  filtersFor(movieBy(movie)).day=day;
 },
 'register-loop':()=>open('loop-register','Inscripción Cinemex Loop','<p>La inscripción crea una tarjeta de demostración.</p><form data-form="loop-register">'+field('name','Nombre ficticio','text','','required maxlength="70"')+'<button class="btn primary">Crear tarjeta de prueba</button></form>'),
 'unlink-loop':()=>{state.loop=null;save('loop',null);render();notify('Tarjeta desvinculada.');},
 'remove-wallet':({id})=>{state.wallet=state.wallet.filter(m=>m.id!==id);save('wallet',state.wallet);render();notify('Método de demostración eliminado.');},
 coupon:()=>open('coupon','Cupón Cinemex Loop','<p class="points">LOOP-DEMO</p><p>Cupón de demostración sin valor comercial.</p>'),
 password:(_,button)=>{
  const input=button.parentElement.querySelector('input');
  const display=input.type==='password';
  input.type=display?'text':'password';
  button.setAttribute('aria-label',display?'Ocultar contraseña':'Mostrar contraseña');
  button.setAttribute('aria-pressed',String(display));
 },
 'demo-login':()=>{state.profile={...demoProfile};save('profile',state.profile);go('/perfil');notify('Has ingresado con la cuenta demo.');},
 'edit-profile':editProfile,
 logout:()=>{
  state.profile=null;save('profile',null);close();go('/ingresar');notify('Sesión de demostración cerrada.');
 }
};
document.addEventListener('click',e=>{
 const active=e.target.closest('[data-action]');
 if(active&&!active.disabled) handlers[active.dataset.action]?.(active.dataset,active);
 const anchor=e.target.closest('a[href^="#/"]');
 if(anchor&&dialog.open) close();
});
document.addEventListener('input',e=>{
 if(e.target.id==='movie-search') {
  state.search=e.target.value;
  railObserver.disconnect();
  document.querySelector('#catalog-content').innerHTML=catalogContent();
  app.querySelectorAll('.poster-rail').forEach(watchRail);
 }
 if(e.target.id==='cinema-search') {
  state.cinemaQuery=e.target.value;
  document.querySelector('#cinema-results').innerHTML=cinemaResults(page);
 }
 if(e.target.form?.id==='payment-form'&&e.target.name==='email') state.payEmail=e.target.value;
});
document.addEventListener('change',e=>{
 const item=e.target;
 if(item.dataset.filter==='zone') {
  state.zone=item.value;
  document.querySelector('#cinema-results').innerHTML=cinemaResults(page);
 }
 if(['cinema','format'].includes(item.dataset.filter)) {
  const f=filtersFor(movieBy(page.split('/')[2]));
  f[item.dataset.filter]=item.value;f.selected='';render();
 }
 if(item.dataset.filter==='updates') {state.profile.updates=item.checked;save('profile',state.profile);render();}
 if(item.form?.id==='payment-form') {
  if(item.name==='terms') state.terms=item.checked;
  if(item.name==='method') state.payMethod=item.value;
  if(item.name==='outcome') state.outcome=item.value;
 }
});
const testEmail = email => /^.+@example\.(com|org|net)$/i.test(email);
function submitPayment(form) {
 const b=state.booking;
 if(!b?.deadline||state.busy||Date.now()>=b.deadline||b.seats.length!==getTotals(b.counts).quantity) return;
 if(!testEmail(state.payEmail||state.profile?.email||'')) {
  form.querySelector('.form-error').textContent='Usa un correo de prueba con dominio example.com.';
  form.elements.email.focus();
  return;
 }
 const outcome=state.outcome;
 state.busy=true;
 b.error='';
 render();
 setTimeout(()=>{
  if(state.booking!==b||Date.now()>=b.deadline) return;
  state.busy=false;
  if(outcome==='declined') {
   b.error='El pago simulado fue rechazado. Cambia el método o selecciona el resultado aprobado para reintentar.';
   render();
   return;
  }
  const order={id:'CX-'+crypto.randomUUID().replaceAll('-','').slice(0,10).toUpperCase(),show:b.show,seats:[...b.seats],counts:{...b.counts}};
  state.order=order;
  state.orders=[order,...state.orders];
  save('orders',state.orders);
  state.booking=null;
  go('/confirmacion');
 },850);
}
document.addEventListener('submit',e=>{
 const form=e.target;
 const action=form.dataset.form;
 if(!action) return;
 e.preventDefault();
 const data=Object.fromEntries(new FormData(form));
 const fail=message=>{const error=form.querySelector('.form-error');if(error) error.textContent=message;};
 if(action==='payment') return submitPayment(form);
 if(['login','register','reset','profile'].includes(action)&&!testEmail(data.email)) return fail('Usa un correo de prueba con dominio example.com.');
 if(action==='login') {
  if(data.email.toLowerCase()==='alex@example.com'&&data.password==='Cinemex123') {handlers['demo-login']();return;}
  const registered=load('registered',null);
  if(registered?.email.toLowerCase()!==data.email.toLowerCase()||data.password!=='Cinemex123') return fail('Revisa el correo y usa la contraseña de prueba Cinemex123.');
  state.profile=registered;save('profile',state.profile);go('/perfil');notify('Sesión de demostración iniciada.');return;
 }
 if(action==='reset') {go('/ingresar');notify('Solicitud simulada registrada. Puedes seguir usando la cuenta demo.');return;}
 if(action==='register'||action==='profile') {
  if(!data.name.trim()) return fail('Escribe un nombre ficticio.');
  if(action==='register'&&data.password!=='Cinemex123') return fail('Escribe la contraseña compartida de demostración Cinemex123.');
  const registered=load('registered',null);
  const oldEmail=state.profile?.email;
  state.profile={...demoProfile,...state.profile,name:data.name.trim(),email:data.email,phone:data.phone||''};
  save('profile',state.profile);
  if(action==='register'||registered?.email===oldEmail) save('registered',state.profile);
  close();go('/perfil');notify('Perfil de demostración guardado.');return;
 }
 if(action==='loop'||action==='loop-register') {
  if(action==='loop'&&data.number!=='30868100000000') return fail('Para la demostración, usa el número 30868100000000.');
  state.loop='0000';save('loop',state.loop);close();go('/loop');notify('Tarjeta Loop de demostración vinculada.');return;
 }
 if(action==='wallet') {
  if(state.wallet.some(m=>m.name===data.method)) {notify('Ese método ya está en tu Wallet.');return;}
  state.wallet=[...state.wallet,{id:String(Date.now()),name:data.method}];save('wallet',state.wallet);render();notify('Método de demostración agregado.');
 }
});
render();
if(!sessionStorage.getItem('cinemex.welcome')&&page==='/cartelera') {
 sessionStorage.setItem('cinemex.welcome','1');
 const splash=document.createElement('div');
 splash.className='splash';
 splash.setAttribute('aria-hidden','true');
 splash.innerHTML=logo;
 document.body.append(splash);
 setTimeout(()=>splash.remove(),850);
}
