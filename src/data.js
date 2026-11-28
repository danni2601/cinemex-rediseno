export const asset = path => globalThis.CINEMEX_ASSETS?.[path] || path;
const raw = [
 ['amanecer','Los Juegos del Hambre: Amanecer en la Cosecha','B','142','Aventura · Ciencia ficción','En el segundo Vasallaje de los Veinticinco, Haymitch Abernathy es arrancado de su hogar y enviado a una arena con el doble de tributos. Sobrevivir implica desafiar las reglas del Capitolio.','estreno','Francis Lawrence','Joseph Zada, Whitney Peak y McKenna Grace','https://www.youtube.com/watch?v=fS35YSjopjE'],
 ['sol','Mi Amigo el Sol','A','92','Animación · Familiar','Una joven emprende un viaje lleno de música y amistad para recuperar la luz que su comunidad necesita.','estreno'],
 ['godzilla','Godzilla Minus Zero','B','125','Acción · Ciencia ficción','Cuando una nueva amenaza emerge, los supervivientes deben defender el futuro que están reconstruyendo.','estreno','Takashi Yamazaki','','https://godzilla.com/pages/godzilla-minus-zero'],
 ['minotauro','Minotauro','B15','114','Drama','Secretos familiares salen a la luz cuando un hombre se enfrenta a las consecuencias de sus decisiones.','estreno'],
 ['rocky','Yo Soy Rocky','B','118','Drama · Biografía','Un actor sin oportunidades apuesta todo por la historia de un boxeador y se propone llevarla a la pantalla.','cartelera'],
 ['balada','Los Juegos del Hambre: Balada de Pájaros Cantores y Serpientes','B','157','Aventura · Ciencia ficción','Coriolanus Snow debe entrenar a Lucy Gray Baird, tributo del Distrito 12, durante la décima edición de los Juegos del Hambre.','cartelera','Francis Lawrence','Tom Blyth y Rachel Zegler'],
 ['ebenezer','Ebenezer: Los Fantasmas de Navidad','A','106','Fantasía','Tres visitas sobrenaturales obligan a Ebenezer Scrooge a reconsiderar su vida durante una Nochebuena.','cartelera'],
 ['avengers','Avengers: Doomsday','B','145','Acción · Aventura','Los héroes de distintos mundos se reúnen ante una amenaza que pone en peligro sus universos.','preventa'],
 ['duna','Duna: Parte Tres','B','148','Aventura · Ciencia ficción','Paul Atreides enfrenta las consecuencias de su ascenso al poder, mientras una conspiración amenaza el futuro de Arrakis.','preventa','Denis Villeneuve','Timothée Chalamet, Zendaya y Rebecca Ferguson'],
 ['familia','La Nueva Familia','B','105','Comedia','Una reunión obliga a una familia a redefinir su idea de estar unida.','preventa'],
 ['hechizo','Hechizados','A','104','Animación · Aventura','Una joven descubre que un hechizo puede cambiar tanto a quienes ama como al mundo que conoce.','proximo'],
 ['verlo','Puedes Verlo Todo','B','111','Drama','Un encuentro cambia la manera en que una mujer ve su pasado y a las personas que la rodean.','proximo'],
 ['gohan','Gohan','A','99','Drama · Familiar','Un perro pasa por tres hogares y transforma la vida de quienes lo acogen.','proximo']
];
export const movies = raw.map(([id,title,rating,duration,genre,plot,status,director,cast,trailer]) => ({id,title,rating,duration,genre,plot,status,director,cast,trailer,poster:asset('assets/'+id+'.jpg')}));
export const labels = {estreno:'Estreno',cartelera:'En cartelera',preventa:'Preventa',proximo:'Próximamente'};
export const cinemas = [
 {id:'metropoli',name:'Metrópoli CDMX',zone:'Centro'},
 {id:'reforma',name:'Reforma 222',zone:'Centro'},
 {id:'parque',name:'Parque Delta',zone:'Centro'},
 {id:'santa',name:'Santa Fe',zone:'Poniente'},
 {id:'perisur',name:'Perisur',zone:'Sur'},
 {id:'oasis',name:'Oasis Coyoacán',zone:'Sur'}
];
export const ticketTypes = [{id:'adulto',label:'Adulto',price:80},{id:'mayor',label:'Mayor de 60 años',price:72},{id:'menor',label:'Menor',price:72}];
export const service = 8;
const dateFormat = new Intl.DateTimeFormat('es-MX',{dateStyle:'long',timeZone:'America/Mexico_City'});
const dayKey = new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'America/Mexico_City'});
export const dateLabel = day => dateFormat.format(new Date(day+'T12:00:00-06:00'));
export const datesFor = movie => Array.from({length:4},(_,i)=>dayKey.format(new Date(Date.now()+864e5*(i+(movie.status==='preventa'?14:0)))));
const near = Date.now()+25*60000;
const clock = new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'America/Mexico_City'});
export const isBookable = show => !!show && show.state!=='Agotada' && new Date(show.day+'T'+show.time+':00-06:00').getTime()>Date.now();
export function showtimes(movie, cinema, day) {
 if (!movie || movie.status==='proximo') return [];
 const today = datesFor(movies[0])[0];
 const first = day===today ? (dayKey.format(new Date(near))===day ? clock.format(new Date(near)) : '23:59') : '17:00';
 const variant = ['amanecer','godzilla','duna','avengers'].includes(movie.id);
 return [first,'19:00','20:00','20:40','21:10','22:00'].map((time,i)=>({
  index:i, id:[movie.id,cinema,day,i,time].join('/'), movie:movie.id, cinema, day,time,
  format:variant && i>=4?'IMAX':'2D', room:i>=4&&variant?8:2+(i%3),
  language:i%3===1?'Subtitulada':'Español', state:i===0&&day===today?'Próxima a comenzar':i===1?'Agotada':'Disponible'
 }));
}
export const rows = [
 'oxxxxx...ooooooo.','oxxxxxx..oooooooo','oxx.xxx..oooooooo',
 '..oo........o.oo.','............xxxxx','............x.xxx',
 '...ooooo.o..ooooo','...xxxxx.oooooo..','...xxxxx.oooooooo',
 '...ooooo.o..ooooo','...oooooooooooooo'
];
export const money = n => new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(n);
export const timeLabel = time => new Intl.DateTimeFormat('es-MX',{hour:'numeric',minute:'2-digit',hour12:true,timeZone:'UTC'}).format(new Date('2026-01-01T'+time+':00Z'));
export const promotions = [
 {id:'podcast',title:'Alfonso Herrera es El Gato con Sombrero',tag:'DE QUE LA VES, LA VES',image:asset('assets/promo.jpg'),body:'Alfonso Herrera cuenta cómo le dio voz al Gato con Sombrero en este episodio especial.',url:'https://podcasts.apple.com/mx/podcast/167-alfonso-herrera-en-el-gato-con-sombrero/id1702787510?i=1000800304800'},
 {id:'loop',title:'Beneficios Cinemex Loop',tag:'CINEMEX LOOP',image:asset('assets/loop.jpg'),body:'Vincula tu tarjeta de prueba para consultar puntos, movimientos y beneficios.',route:'/loop'},
 {id:'preventa',title:'Preventa en Cinemex',tag:'PRÓXIMAS PELÍCULAS',image:asset('assets/duna.jpg'),body:'Elige tu función y aparta tus lugares en las preventas de demostración.',route:'/cartelera',section:'preventas'}
];
