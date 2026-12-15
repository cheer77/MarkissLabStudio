import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const base=fileURLToPath(new URL('../../assets/characters/markiss-lab-bot/',import.meta.url));
export const bot=JSON.parse(fs.readFileSync(base+'character.json'));
export function original(entry){
 const bytes=fs.readFileSync(base+entry.file);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),entry.sha256,'Изменился оригинал '+entry.file);
 return bytes;
}
export function selectPose(s){
 if(s.pose && s.pose!=='auto'){
  assert(Object.hasOwn(bot.poses,s.pose),'Неизвестная поза '+s.pose);
  return s.pose;
 }
 const line=(s.title+' '+s.text).toLowerCase().replaceAll('ё','е');
 if(/нажм|нажима|кнопк|запустим|включим/.test(line))return 'pressing-button';
 if(/опасн|осторож|испуг|страшн|берегис/.test(line.replace(/безопасн|неопасн|не опасн|не страшн/g,'')))return 'frightened';
 if(s.type==='ending'||/молодец|верно!|правильно!/.test(line))return 'thumbs-up';
 if(/невесом|парит|парим|летит|полет|космос|взлета/.test(line))return 'floating';
 if(/ура!|получилось|отлично|радост|здорово/.test(line))return 'joyful';
 if(/удиви|неожидан|невероят|ого!|вот это да/.test(line))return 'surprised';
 if(/почему|зачем|подума|сравни|\?/.test(line))return 'thoughtful';
 return ({intro:'joyful',comparison:'thoughtful',fact:'surprised'})[s.type]||'neutral';
}
export function stageBot(s,work,images,settings){
 const pose=selectPose(s),entry=bot.poses[pose],file='bot-'+pose+'.png';
 const side=s.botSide??settings.side;
 assert(['left','right'].includes(side),'botSide: left или right');
 if(!images[file]){
  fs.writeFileSync(work+'/'+file,original(entry));images[file]=true;
 }
 s.bot={pose,file,side,bob:entry.bob,tilt:entry.tilt};
}
