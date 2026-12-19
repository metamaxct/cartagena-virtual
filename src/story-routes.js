import { chapters } from './story-cues.js';
import { expansion } from './story-expansion.js';

export const stories = [
  {name:'Leyendas',intro:'Del sueño de Escipión a las leyendas marineras de Santa Lucía',stops:[
    ['punica','El sueño de Escipión','Según la tradición que recoge Polibio, Escipión contó que Neptuno le había prometido ayuda en sueños. La maniobra fue bien terrenal. Sus soldados cruzaron la laguna y sorprendieron a los defensores por un flanco desguarnecido.','https://aespa.revistas.csic.es/index.php/aespa/article/download/167/166#page=14'],
    ['caridad','El temporal de 1723','La imagen de la Caridad llegó desde Nápoles el 7 de abril de 1723. Los marineros contaban que durante la travesía los había salvado de un temporal la propia Virgen que llevaban a bordo. Así se mezclaron en el puerto la noticia y la devoción.','https://www.roldan1693.es/la-imagen/'],
    ['castillo','Doña Sol y don Mendo','Cuenta la leyenda del subterráneo que doña Sol quiso casarse con don Mendo. Era noble, pero su fortuna no convencía a los padres de la joven. Al recorrer la colina, imagina cómo los pasadizos del castillo se convirtieron en escenario de este amor prohibido.','https://puertodeculturas.cartagena.es/gestion/documentos/actividades/24508.pdf#page=14']
  ]},
  {name:'Misterios',intro:'Diez enigmas bajo las calles y en las defensas de la bahía',stops:[
    ['teatro','¿Cómo se pierde un teatro?','En octubre de 1988, una cata arqueológica abrió una ventana al pasado. Siglos de construcciones superpuestas habían escondido un edificio capaz de reunir a miles de espectadores. Mira la pendiente y busca dónde se apoya el graderío.','https://teatroromano.cartagena.es/historia_hallazgo.asp?idioma=1'],
    ['molinete','¿Dónde estaba el palacio?','Polibio situó en esta colina los palacios de Asdrúbal. Lo difícil es pasar de su descripción a una planta precisa. El barrio romano que visitas pertenece a una época posterior. ¿Qué pistas buscarías para distinguir los dos periodos?','https://puertodeculturas.cartagena.es/gestion/documentos/actividades/25492.pdf#page=10'],
    ['ciega','¿A quién recuerda la torre?','Las caras cerradas del monumento explican el apodo de Torre Ciega. Una inscripción casi borrada conserva otra pista. Gracias a las copias antiguas podemos leer el nombre del difunto, Tito Didio, hijo de Publio.','https://teatroromano.cartagena.es/gestion/documentos/actividades/45415.pdf#page=27']
  ]},
  {name:'Personajes ilustres',intro:'Artistas, escritores, inventores y protagonistas de la Antigüedad',stops:[
    ['museonaval','Isaac Peral','El ingeniero cartagenero eligió la electricidad para mover su submarino bajo el agua. En el Museo Naval se conserva el casco original. Fíjate en lo poco que quedaba para la tripulación después de instalar baterías, motores y tubo lanzatorpedos.','https://patrimoniocultural.defensa.gob.es/es/node/523'],
    ['granhotel','Tomás Rico','El encargo del Gran Hotel llegó a Tomás Rico en 1907. El arquitecto municipal murió en 1912 sin verlo terminado. Quien tomó el relevo fue Víctor Beltrí, al que volveremos a encontrar en la próxima parada.','https://archivogeneral.carm.es/archivoGeneral/arg.detalle_documento?idDetalle=3969025'],
    ['aguirre','Víctor Beltrí','En la esquina de la calle San Diego, el empresario minero Camilo Aguirre encargó a Beltrí su vivienda. Desde 1901 el palacio forma parte de la plaza del Lago. Compara el remate de esta esquina con el del Gran Hotel.','https://turismo.cartagena.es/gestion/documentos/27755.pdf#page=8']
  ]}
];

for (const [i, additions] of [expansion.leyendas, expansion.misterios, expansion.personajes].entries()) {
  for (const {site,name,summary,source} of additions)
    stories[i].stops.push([site,name,summary,source]);
}

export function createStories(guide,routes,watch) {
  let dialog;
  const localizers=[];
  function open(){
    if(!dialog){
      dialog=document.createElement('dialog');
      dialog.id='story-routes';
      dialog.setAttribute('aria-labelledby','story-title');
      dialog.innerHTML='<header><h2 id="story-title">Historias de Cartagena</h2><button autofocus>Cerrar</button></header><p>Elige el idioma de la narración o visita cada parada con el GPS. Iniciar un recorrido sustituye la ruta activa.</p>';
      dialog.querySelector('button').onclick=()=>dialog.close();
      const lang=document.createElement('select');
      lang.id='stories-language';
      lang.ariaLabel='Idioma de la narración';
      lang.innerHTML='<option value="es">Español</option><option value="en">English</option><option value="fr">Français</option>';
      lang.onchange=()=>{
        localizers.forEach(localize=>localize());
        const settings=document.getElementById(document.getElementById('welcome').open?'start-language':'language');
        settings.value=lang.value;
        settings.dispatchEvent(new Event('change'));
      };
      dialog.append(lang);
      for(const {name,intro,stops} of stories){
        const section=document.createElement('section');
        const steps=stops.map(([id,title,text,url])=>({point:guide.places.find(p=>p.id===id),title,text,url}));
        section.innerHTML='<h3>'+name+'</h3><p>'+intro+'</p><ol></ol><button>Iniciar GPS · '+steps.length+' paradas</button>';
        for(const {point,title,url} of steps){
          const li=document.createElement('li');
          const source=document.createElement('a');
          source.textContent='Fuente ↗';
          source.href=url; source.target='_blank'; source.rel='noopener noreferrer';
          const chapter=chapters[point.id];
          const play=document.createElement('button');
          play.className='story-chapter';
          const localize=()=>{ play.textContent='▶ '+(chapter[lang.value]||title); };
          localizers.push(localize);
          play.onclick=()=>{dialog.close();watch(chapter.id,false);};
          li.append(play,' · '+point.name+' ',source);
          section.querySelector('ol').append(li);
        }
        section.querySelector(':scope > button').onclick=()=>{
          dialog.close();
          routes.startPreset({name,stops:steps.map(({point,title,text})=>({point,chapter:chapters[point.id].id,text:title+' · '+text}))});
        };
        const film=document.createElement('button');
        film.className='story-film';
        film.textContent='Ver documental';
        film.onclick=()=>{dialog.close();watch(chapters[stops[0][0]].id,true);};
        section.append(film,section.querySelector('ol'));
        dialog.append(section);
      }
      document.body.append(dialog);
    }
    dialog.querySelector('select').value=document.getElementById(document.getElementById('welcome').open?'start-language':'language').value;
    localizers.forEach(localize=>localize());
    dialog.showModal();
    dialog.scrollTop=0;
  }
  return {open,get visible(){return Boolean(dialog?.open);}};
}
