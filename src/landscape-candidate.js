import {provinceForCity} from './city-provinces.js';
import {normalizeProvince} from './landscape-progress.js';

function placeFields(value){
 const city=String(value?.city||'').trim();
 const province=normalizeProvince(String(value?.province||'').trim())||provinceForCity(city)||'';
 return {province,city,location:String(value?.location||'').trim()};
}
const cityKey=city=>city.replace(/市$/,'').toLowerCase();

// Treat the suggestion as one place. Do not attach a landmark to a region the
// candidate did not establish, or silently change a region the user entered.
export function planLandscapeCandidate(current, candidate){
 const saved=placeFields(current), next=placeFields(candidate);
 const sameCity=!!saved.city&&cityKey(saved.city)===cityKey(next.city);
 const sameProvince=!!saved.province&&saved.province===next.province;
 const conflict=!!(
  (saved.city&&next.city&&!sameCity)||
  (saved.province&&next.province&&!sameProvince)||
  (saved.location&&next.location&&saved.location!==next.location)||
  (next.location&&((saved.city&&!next.city)||(saved.province&&!next.province&&!sameCity)))||
  (saved.location&&((next.city&&!saved.city)||(next.province&&!saved.province&&!sameCity)))
 );
 const fields=conflict?next:{province:saved.province||next.province,city:saved.city||next.city,location:saved.location||next.location};
 return {conflict,fields};
}
