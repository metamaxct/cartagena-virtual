// Guion en español para grabar un recorrido con ElevenLabs: node scripts/recorridos-guion.mjs teatro
// Escribe docs/guiones/<maqueta>-elevenlabs.md a partir de src/diorama/recorridos/<maqueta>.js
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { catalogo } from '../src/diorama/catalogo.js';

const reloj = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export async function guion(id) {
  const { recorrido } = await import(`../src/diorama/recorridos/${id}.js`), d = catalogo.find((c) => c.id === id), { frases } = JSON.parse(readFileSync(new URL(`../assets/dioramas/voz/${id}-es.json`, import.meta.url), 'utf8'));
  let n = 0;
  const bloques = recorrido.map((e, i) => { const t = frases[n][0]; n += e.frases.length; const texto = e.frases.map((f) => f.cora).join('\n\n'); return `### ${String(i + 1).padStart(2, '0')} · ${e.titulo.es}\n\nEntra hacia ${reloj(t)}. Guárdalo como \`${String(i + 1).padStart(2, '0')}.mp3\`.\n\n\`\`\`text\n${texto}\n\`\`\`\n`; });
  return `# ${d.nombre}: guion para ElevenLabs

Voz: **Cora - Relaxed & Natural** (\`Sp57wugtIMQc3lhms94f\`). Modelo: **Eleven v4**. Idioma: español de España. Son ${recorrido.length} bloques, uno por escena.

Este archivo sale de \`src/diorama/recorridos/${id}.js\`. Para cambiar una frase, cámbiala allí y ejecuta \`node scripts/recorridos-guion.mjs ${id}\`.

## Cómo grabarlo

1. Pega cada bloque por separado y descarga cada uno como 01.mp3, 02.mp3… en una carpeta.
2. Mantén la misma voz y los mismos ajustes en todos los bloques, y pide una sola toma: cada una se cobra. Si ignora las indicaciones o exagera, prueba a mover **Stability** en un solo bloque antes de grabar el resto.
3. Ejecuta \`python scripts/recorridos-voz.py ${id} es --grabado CARPETA\`. Une los bloques, busca dónde empieza cada frase y vuelve a sincronizar cámara y subtítulos.

No cambies las palabras al grabar: los subtítulos muestran estas mismas frases.

## Qué significa cada indicación

ElevenLabs documenta estas indicaciones en inglés. No se leen en voz alta: cambian la interpretación de lo que viene detrás.

| Indicación | Qué hace |
| --- | --- |
| \`[softly]\`, \`[quietly]\` | con suavidad; en voz baja |
| \`[whispers]\` | susurrando |
| \`[slowly]\` | más despacio, dejando sitio a cada palabra |
| \`[curious]\` | con curiosidad, como quien va a contar algo |
| \`[awe]\` | con asombro |
| \`[excited]\` | con entusiasmo |
| \`[mischievously]\` | con picardía |
| \`[sorrowful]\` | con pena |
| \`[chuckles]\` | una risa breve |
| \`[warmly]\` | con calidez; es el tono de base |
| \`[playfully]\` | con gracia |
| \`[happy]\` | con alegría |
| \`[surprised]\` | con sorpresa |
| \`[dramatically]\` | con dramatismo |
| \`[sighs]\` | un suspiro |
| \`[pause]\`, \`[short pause]\` | una pausa; una pausa corta |
| MAYÚSCULAS | énfasis en esa palabra |
| … | duda o respiración |

## Guion

${bloques.join('\n')}`;
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) for (const id of process.argv.slice(2)) { mkdirSync(new URL('../docs/guiones/', import.meta.url), { recursive: true }); writeFileSync(new URL(`../docs/guiones/${id}-elevenlabs.md`, import.meta.url), await guion(id)); console.log(id); }
