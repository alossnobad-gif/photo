export const POND_SAVE = 'nature-photo:first-pond:v1';
export const CYCLE_SECONDS = 32;
const MAX_OFFLINE_SECONDS = 8 * 60;
export const MAX_AGE = 365 * 24 * 60 * 60;
export const POND_SLOTS = [
  {id:'pond', name:'池塘', hint:'在风光足迹收录池塘、荷塘或湿地照片'},
  {id:'reeds', name:'芦苇', hint:'在图鉴收藏收录芦苇'},
  {id:'fish', name:'小鱼', hint:'在图鉴收藏收录鱼类，例如鲫鱼'},
  {id:'bird', name:'翠鸟', hint:'在图鉴收藏收录翠鸟'},
];

function savedPhoto(row) {
  return Boolean(row?.id && typeof row.photo === 'string' && row.photo.trim() && !row.demo && !/^\/?demo[-/]/i.test(row.id) && !/^\/?demo[-/]/i.test(row.photo));
}

export function findPondRecords(species, landscapes) {
  const animals = (Array.isArray(species) ? species : []).filter(savedPhoto);
  const water = (Array.isArray(landscapes) ? landscapes : []).filter(savedPhoto);
  return {
    // Never match geography from placeCandidate, description or AI location guesses.
    pond: water.find(x => /池塘|荷塘|鱼塘|莲塘|湿地/.test(x.title || '') || (Array.isArray(x.tags) && x.tags.some(t => ['池塘','湿地','荷塘'].includes(t)))),
    reeds: animals.find(x => x.category === '植物' && (/^(芦苇|芦苇草|普通芦苇)$/.test(x.name?.trim() || '') || /^phragmites australis\b/i.test(x.latin || ''))),
    fish: animals.find(x => x.category === '动物' && (/^(?:鱼类|鱼|小鱼|淡水鱼|泥鳅|麦穗鱼|乌鳢|鳑鲏|小鳔鮈|食蚊鱼|鲫鱼|鲤鱼|草鱼|鲢鱼|鳙鱼|鲶鱼|鳜鱼|鲈鱼|鲫|鲤|鲢|鳙)$/.test(x.name?.trim() || '') || /^(?:carassius|cyprinus|pseudorasbora|hypophthalmichthys|misgurnus|rhodeus|ctenopharyngodon|silurus)\b/i.test(x.latin || ''))),
    bird: animals.find(x => x.category === '鸟类' && (/^(?:普通|白胸|斑|蓝耳|三趾|冠|蓝翡翠|白领)?翠鸟$|^(?:蓝翡翠|白胸翡翠)$/.test(x.name?.trim() || '') || /^alcedo atthis\b/i.test(x.latin || ''))),
  };
}

export function habitatKey(records) {
  return POND_SLOTS.map(({id}) => Boolean(records[id]));
}

export function clockFromSave(raw, now, key, allowOffline) {
  const clean = { elapsed:0, paused:false, at:now, key };
  if (!raw || raw.v !== 1 || !Number.isFinite(raw.elapsed) || !Number.isFinite(raw.at) || raw.elapsed < 0 ||
      raw.at < 0 || typeof raw.paused !== 'boolean' || JSON.stringify(raw.key) !== JSON.stringify(key)) return clean;
  const away = (!raw.paused && allowOffline) ? Math.min(MAX_OFFLINE_SECONDS, Math.max(0,(now - raw.at)/1000)) : 0;
  return {...clean, elapsed:Math.min(MAX_AGE,raw.elapsed + away), paused:raw.paused };
}

export function elapsedAt(clock, now) {
  return Math.min(MAX_AGE, clock.elapsed + (clock.paused ? 0 : Math.max(0, (now-clock.at)/1000)));
}

export function pondLife(records, age) {
  const pond = Boolean(records.pond);
  const reeds = pond && Boolean(records.reeds);
  const fish = pond && Boolean(records.fish);
  const bird = pond && Boolean(records.bird);
  const phase = Math.max(0, age) % CYCLE_SECONDS;
  // Eight seconds after opening a viable habitat, the first hunt is visible.
  const dive = bird && fish && phase >= 8 && phase < 10;
  const flight = bird && (fish ? phase >= 20 && phase < 25 : phase >= 3 && phase < 8);
  const visibleBird = bird && (fish || phase < 8);
  const breeding = reeds && fish && age >= CYCLE_SECONDS * 2;
  const fishCount = fish ? Math.min(8, 3 + (breeding ? Math.floor(age / (CYCLE_SECONDS * 2)) : 0)) : 0;
  const band = Math.floor(age / 120) % 4;
  return {pond,reeds,fish,bird,flight,dive,visibleBird,fishCount,breeding,phase,day:['清晨','午后','黄昏','月夜'][band],band};
}
