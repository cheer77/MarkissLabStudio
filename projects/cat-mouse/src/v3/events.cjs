const A=require('../../../../core/adventure/index.cjs')
// Absolute frame, stage position, cue and mix strength.
const events=[
 [1153,465,623,'land',.65,'dust'],[1182,1430,624,'land',.86,'dust'],
 [1205,724,405,'whip',1],[1216,1160,415,'spin',1.22],[1242,1035,420,'gasp',.77],
 [1272,797,492,'wood',.84,'impact'],[1299,708,602,'kick',.84,'impact'],
 [1311,716,376,'swish',1],[1300,1167,624,'steel',.6,'impact'],
 [1338,522,619,'fall',1.13,'dust'],[1362,1480,623,'land',.76,'dust'],
 [1380,1384,436,'light',.75,'impact'],[1410,1241,469,'kick',1.16,'impact'],
 [1440,1017,615,'fall',.96,'dust'],[1464,875,670,'pop',.85,'impact'],
 [1494,634,436,'light',.92,'impact'],[1521,786,466,'heavy',.9,'impact'],
 [1557,1294,378,'land',.74,'dust'],[1567,734,617,'fall',.79,'dust'],
 [1593,1154,329,'swish',1],[1629,824,603,'land',.88,'dust'],
 [1650,788,469,'wood',.49],[1688,865,377,'whip',.95],
 [1713,549,465,'heavy',1.15,'impact'],[1738,505,618,'fall',.94,'dust'],
 [1767,1002,490,'swish',.73],[1806,1302,374,'land',.72,'dust'],
 [1818,1168,371,'wood',.78],[1869,1397,376,'land',.57,'dust'],
 [1908,1320,310,'gasp',.66],[1965,791,617,'land',.58,'dust'],
 [1998,989,623,'land',.78,'dust'],[2028,1077,382,'whip',.78],
 [2043,1153,235,'kick',.85,'impact'],[2101,600,200,'pop',.55],
 [2127,729,361,'swish',1.35],[2154,870,449,'heavy',.91,'impact'],
 [2178,1080,470,'boing',1.07,'impact'],[2217,1074,610,'fall',.7,'dust'],
 [2298,1077,615,'pop',.54,'dust'],[2350,969,137,'boing',.28]
].map(([frame,x,y,sound,force,kind],i)=>({frame,time:frame/60,point:[x,y],sound,force,kind,seed:i+1,direction:x>970?-1:1,pan:(x-940)/850,pitch:1+.105*Math.sin(13*i),timbre:1+.09*Math.sin(i),stop:force>.95?.055:.035}))
const hits=events.filter(e=>e.kind&&e.force>.65)
module.exports={events,hits}
