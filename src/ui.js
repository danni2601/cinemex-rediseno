const paths = {
 film:'<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 9 2 5l18-3 1 4L3 9m4-5 1 4m4-5 1 4m4-5 1 4"/>',
 ticket:'<path d="M3 8V5h18v3a4 4 0 0 0 0 8v3H3v-3a4 4 0 0 0 0-8Zm10-3v3m0 3v2m0 3v3"/>',
 loop:'<ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(40 12 12)"/><ellipse cx="13" cy="8" rx="8" ry="3" transform="rotate(40 13 8)"/><path d="M4 16q5 7 12 4"/>',
 wallet:'<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M3 10h18M6 15h3m3 0h2"/>',
 user:'<circle cx="12" cy="7" r="4"/><path d="M4 22v-2a8 8 0 0 1 16 0v2Z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l-4 2"/>',
 menu:'<path d="M3 5h18M8 12h13m-9 7h9"/>',
 heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/>',
 pin:'<path d="M20 10c0 6-8 11-8 11s-8-5-8-11a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 star:'<path d="m12 2 2.9 6 6.6 1-4.8 4.6 1.1 6.6-5.8-3.1-5.8 3.1 1.1-6.6L2.5 9l6.6-1L12 2Z"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 play:'<path d="m8 4 13 8-13 8Z"/>',
 left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',up:'<path d="m5 15 7-7 7 7"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',plus:'<path d="M4 12h16m-8-8v16"/>',minus:'<path d="M4 12h16"/>',
 check:'<path d="m4 12 5 5L20 6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v1"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4"/>',
 chat:'<path d="M4 4h16v12H9l-5 4V4Zm4 5h8m-8 3h5"/>'
};
export const icon = name => '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(paths[name]||'')+'</svg>';
export const esc = value => String(value??'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const act = (action, label, cls='btn secondary', data='') => '<button type="button" class="'+cls+'" data-action="'+action+'" '+data+'>'+label+'</button>';
export const iconBtn = (action, name, label, data='') => act(action,icon(name),'icon-btn', 'aria-label="'+label+'" '+data);
export const link = (route, label, cls='btn secondary') => '<a class="'+cls+'" href="#'+route+'">'+label+'</a>';
export const poster = (movie, lazy=true) => '<img class="poster-image" '+(lazy?'loading="lazy" ':'')+'src="'+movie.poster+'" alt="Póster de '+esc(movie.title)+'" width="180" height="270">';
export const field = (name,label,type='text',value='',attrs='') => '<label class="field"><span>'+label+'</span><input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'></label>';
export const empty = (name,title,body,extra='') => '<div class="empty">'+icon(name)+'<h2>'+title+'</h2><p>'+body+'</p>'+extra+'</div>';
