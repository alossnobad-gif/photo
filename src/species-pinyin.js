import {pinyin,customPinyin} from 'pinyin-pro';

// Species terms can differ from everyday phrase readings. Keep corrections here.
customPinyin({'重楼':'chóng lóu'});
export function speciesPinyin(name){
 if(typeof name!=='string'||! /\p{Script=Han}/u.test(name))return '';
 return pinyin(name.trim(),{toneSandhi:false,nonZh:'consecutive'});
}
