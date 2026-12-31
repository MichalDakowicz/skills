import secs from './lengths.js';   // measured from the files in media/, not typed

const BY3 = ['CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0/'];
const BY4 = ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'];
const PD = ['Public domain', 'https://creativecommons.org/publicdomain/mark/1.0/'];
const ia = id => 'https://archive.org/details/' + id;
const cm = f => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f);
const pt = id => 'https://video.blender.org/w/' + id;
const WORDLESS = 'Music and sound, no dialogue', SILENT = 'Silent film';

export const KINDS = { drawn: 'Animation', trick: 'Trick films', real: 'Real things' };

// focus: where to look when the frame is cropped. from: where the silent preview starts.
export const titles = [
  { id: 'spring', name: 'Spring', year: 2019, by: 'Andy Goralczyk', land: 'Netherlands', kind: 'drawn', sound: WORDLESS, focus: '52% 40%', from: 60, hue: 235,
    text: 'A shepherd girl and her dog climb to meet the old spirits who keep winter in place. Somebody has to ask it to leave.',
    note: 'Dark in places. Small children may want company.', credit: '(c) Blender Foundation | cloud.blender.org/spring', licence: BY4, source: pt('8B5QmoLSS3mWJ4fmZZu3Ye') },
  { id: 'coffee', name: 'Coffee Run', year: 2020, by: 'Hjalti Hjálmarsson', land: 'Netherlands', kind: 'drawn', sound: WORDLESS, focus: '42% 50%', from: 25, hue: 330,
    text: 'One cup of coffee, and a woman runs through every room of a love affair that is over.',
    credit: '(CC) Blender Foundation | studio.blender.org', licence: BY4, source: 'https://studio.blender.org/projects/coffee-run/pages/licensing/' },
  { id: 'caminandes', name: 'Caminandes', year: 2013, by: 'Pablo Vázquez', land: 'Netherlands', kind: 'drawn', sound: WORDLESS, focus: '45% 40%', from: 15, hue: 58,
    text: 'Koro the llama lives in Patagonia and wants what is on the other side: of the road, of the fence, of the penguin.',
    credit: '(CC) Blender Foundation | www.caminandes.com', licence: BY3, source: 'https://studio.blender.org/projects/caminandes-2/',
    eps: [
      ['cam1', 'Llama Drama', 'A road. Koro would like to be across it.', 2013, 'https://studio.blender.org/projects/caminandes-2/?asset=2362'],
      ['cam2', 'Gran Dillama', 'An electric fence with better grass behind it.', 2013, 'https://studio.blender.org/projects/caminandes-2/?asset=2363'],
      ['cam3', 'Llamigos', 'Winter, one bush of berries, and a small penguin who saw it first.', 2016, pt('5ruRYckTcQMTMQvyqMnVsr')]] },
  { id: 'hero', name: 'Hero', year: 2018, by: 'Daniel M. Lara', land: '', kind: 'drawn', sound: WORDLESS, focus: '50% 40%', from: 12, hue: 20,
    text: 'A red-haired man in a heavy coat goes through a machine and across one world after another. Drawn by hand inside a 3D program.',
    credit: '(c) Blender Foundation | studio.blender.org/projects/hero', licence: BY4, source: pt('8KerEHuf8qyGtCVoAoEdzQ') },
  { id: 'glass', name: 'Glass Half', year: 2015, by: 'Beorn Leonard', land: 'Netherlands', kind: 'drawn', sound: 'A quarrel in a made-up language', focus: '50% 45%', from: 95, hue: 140,
    text: 'Two people in a gallery look at the same pictures and see entirely different ones. They say so, loudly.',
    credit: '(c) Blender Foundation | cloud.blender.org', licence: BY4, source: pt('dnayqfMS4PAE9pSZ3kyVUb') },
  { id: 'dweebs', name: 'The Daily Dweebs', year: 2017, by: 'Hjalti Hjálmarsson', land: 'Netherlands', kind: 'drawn', sound: 'One spoken line, no captions exist', focus: '60% 40%', from: 20, hue: 15,
    text: 'A small brown pet, one full bowl, and a hen who has noticed.',
    credit: '(c) Blender Foundation | cloud.blender.org', licence: BY4, source: pt('gdfAeNysimipmpo7AbgaTp') },
  { id: 'fantas', name: 'Fantasmagorie', year: 1908, by: 'Émile Cohl', land: 'France', kind: 'drawn', sound: SILENT, focus: '50% 60%', from: 14, hue: 200,
    text: 'A hand draws a clown and the clown will not stay what he is. Some 700 drawings, often called the first animated cartoon.',
    credit: 'Émile Cohl, Gaumont, 1908', licence: PD, source: ia('fantasmagorie_1908') },
  { id: 'beetle', name: 'The Golden Beetle', year: 1907, by: 'Segundo de Chomón', land: 'France', kind: 'trick', sound: SILENT, focus: '50% 45%', from: 135, hue: 95,
    text: 'A sorcerer burns a beetle. It comes back with wings, a fountain and fireworks. Painted by hand.',
    credit: 'Segundo de Chomón, Pathé Frères, 1907', licence: PD, source: ia('the-golden-beetle-1907') },
  { id: 'cauldron', name: 'The Infernal Cauldron', year: 1903, by: 'Georges Méliès', land: 'France', kind: 'trick', sound: SILENT, focus: '45% 60%', from: 20, hue: 165,
    text: 'Two green demons, a very hot pot, and ghosts who do not take it well. Hand-coloured.',
    note: 'People are thrown into a pot. It is 1903 and it is stagecraft.', credit: 'Georges Méliès, Star Film, 1903', licence: PD, source: ia('le-chaudron-infernal-georges-melies-1903') },
  { id: 'rubber', name: 'The Man with the Rubber Head', year: 1901, by: 'Georges Méliès', land: 'France', kind: 'trick', sound: SILENT, focus: '50% 40%', from: 65, hue: 110,
    text: 'A chemist puts his own head on a table and inflates it with bellows. Then he lets his assistant try.',
    credit: 'Georges Méliès, Star Film, 1901', licence: PD, source: ia('lhomme-a-la-tete-en-caoutchouc-1901') },
  { id: 'band', name: 'The One-Man Band', year: 1900, by: 'Georges Méliès', land: 'France', kind: 'trick', sound: SILENT, focus: '50% 55%', from: 30, hue: 80,
    text: 'Méliès takes seven chairs and sits on all of them. The same strip of film went through the camera seven times.',
    credit: 'Georges Méliès, Star Film, 1900', licence: PD, source: ia('the-one-man-band-1900') },
  { id: 'heads', name: 'The Four Troublesome Heads', year: 1898, by: 'Georges Méliès', land: 'France', kind: 'trick', sound: SILENT, focus: '50% 50%', from: 14, hue: 250,
    text: 'A man takes off his head, puts it on the table, and grows another. The heads start to sing.',
    credit: 'Georges Méliès, Star Film, 1898', licence: PD, source: ia('un-homme-de-tetes-1898') },
  { id: 'motorist', name: 'The ‘?’ Motorist', year: 1906, by: 'Walter R. Booth', land: 'United Kingdom', kind: 'trick', sound: SILENT, focus: '50% 45%', from: 45, hue: 220,
    text: 'A couple in a motor car would rather drive up a wall, around the Moon and along the rings of Saturn than stop for a policeman.',
    credit: 'Walter R. Booth for R. W. Paul, 1906', licence: PD, source: cm("The '?' Motorist (1906).webm") },
  { id: 'swallow', name: 'The Big Swallow', year: 1901, by: 'James Williamson', land: 'United Kingdom', kind: 'trick', sound: SILENT, focus: '50% 40%', from: 22, hue: 40,
    text: 'A gentleman does not want to be filmed. He walks up to the camera and eats it.',
    credit: 'James Williamson, 1901', licence: PD, source: ia('the-big-swallow-1901-directed-by-james-williamson') },
  { id: 'serp', name: 'Annabelle Serpentine Dance', year: 1895, by: 'William K. L. Dickson', land: 'United States', kind: 'real', sound: SILENT, focus: '50% 50%', from: 2, hue: 60,
    text: 'Annabelle Moore turns metres of cloth into a moth, a flower and a flame. The colour was painted on the film afterwards.',
    credit: 'Edison Manufacturing Company, 1895', licence: PD, source: ia('serpentine-dance-1895-yt') },
  { id: 'moon', name: 'Tour of the Moon', year: 2018, by: 'Ernie Wright, NASA', land: 'United States', kind: 'real', sound: 'Shown without sound. NASA’s narration is in the captions', caps: true, focus: '50% 60%', from: 55, hue: 285,
    text: 'A slow flight over the lunar surface, built from the measurements of the Lunar Reconnaissance Orbiter. Down to the place where Apollo 17 landed.',
    note: 'The original has licensed music, which is not free to pass on. So this copy is silent and NASA’s own captions carry the narration.',
    credit: 'NASA’s Scientific Visualization Studio', licence: ['Public domain, NASA', 'https://www.nasa.gov/nasa-brand-center/images-and-media/'], source: 'https://svs.gsfc.nasa.gov/4619' },
  { id: 'fly', name: 'The Acrobatic Fly', year: 1910, by: 'F. Percy Smith', land: 'United Kingdom', kind: 'real', sound: SILENT, focus: '50% 40%', from: 100, hue: 0,
    text: 'A housefly juggles a ball, a stalk and another fly. Smith filmed it to show how strong a fly is for its size.',
    credit: 'F. Percy Smith, 1910', licence: PD, source: cm('The Acrobatic Fly (1910).webm') },
  { id: 'lumiere', name: 'Seven from the First Night', year: 1895, by: 'Louis Lumière', land: 'France', kind: 'real', sound: SILENT, focus: '50% 50%', from: 4, hue: 180,
    text: 'On 28 December 1895 people in Paris paid to see ten films of under a minute each. Here are seven of those ten subjects, in the order of the programme.',
    credit: 'Louis Lumière, 1895', licence: PD, source: 'https://commons.wikimedia.org/wiki/Category:Films_by_Louis_Lumi%C3%A8re',
    eps: [
      ['lum01', 'Leaving the Factory', 'The gate opens and everyone goes home. Lumière filmed it three times. This is the first.', 1895, cm("La Sortie de l'Usine Lumière à Lyon I 1895.webm")],
      ['lum02', 'Horse Trick Riders', 'A man learns to get on a horse. The horse has seen this before.', 1895, cm('La Voltige (1895).webm')],
      ['lum03', 'Fishing for Goldfish', 'A baby, a bowl, a plan.', 1895, cm('Pêche aux poissons rouges - Film 1895.webm')],
      ['lum04', 'The Congress Comes Ashore', 'Photographers leave a boat and notice that somebody is filming them.', 1895, cm('Le débarquement du Congrès de photographie à Lyon.webm')],
      ['lum05', 'Blacksmiths', 'Hammer, iron, water, steam.', 1895, cm('Les Forgerons- Film 1895.webm')],
      ['lum06', 'The Gardener', 'A boy steps on a hose. Perhaps the first joke told on film.', 1895, cm("Le Jardinier (l'Arroseur arrosé) (1895).webm")],
      ['lum07', 'Baby’s Breakfast', 'Auguste Lumière feeds his daughter. Watch the leaves behind them: the audience did.', 1895, cm('Repas de bébé (1895).webm')]] },
];

// A clip is one thing you can play: a film, or one episode.
export const clips = titles.flatMap(t => (t.eps || [[t.id, t.name, t.text, t.year, t.source]]).map(([id, name, text, year, source], i) => ({
  id, name, text, year, source, title: t.id, secs: secs[id], sound: t.sound, caps: !!t.caps, focus: t.focus, from: Math.min(t.from, secs[id] - 14),
  no: t.eps ? i + 1 : 0, still: `stills/${id}.webp`, media: `media/${id}.webm`,
})));
export const clip = Object.fromEntries(clips.map(c => [c.id, c]));
for (const t of titles) {
  t.clips = clips.filter(c => c.title === t.id);
  t.secs = t.clips.reduce((n, c) => n + c.secs, 0);
  t.still = t.clips[t.eps ? Math.min(1, t.clips.length - 1) : 0].still;
  if (t.id === 'lumiere') t.still = clip.lum07.still;
  t.long = Math.max(...t.name.split(/[\s-]/).map(w => w.length));   // the longest word sets how large the title can be
  t.words = [t.name, t.by, t.land, t.year, KINDS[t.kind], t.text, t.sound, ...t.clips.map(c => c.name + ' ' + c.text)].join(' ');
}
export const title = Object.fromEntries(titles.map(t => [t.id, t]));
export const fullName = c => c.no ? `${title[c.title].name}: ${c.name}` : c.name;
