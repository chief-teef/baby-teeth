// One world for the whole desk. The closed book is a 25cm tall scrapbook drawn 1280 units high, so 51.2 units are one
// centimetre, and one art pixel is 4 units everywhere. Real sizes live here; layout and art both read them.
export const UNITS_PER_CM=1280/25,ART_PIXEL=4;
// Pixel drawings are sized to land on exactly 4 art pixels per drawn pixel; other widths smear them.
// base: the CSS box each prop is authored in. cm: real width. tall: height of a standing object in cm (long cast shadow);
// objects without it lie flat and only show their thickness. mass/grip/roll/tip feed the physics.
export const PROPS={
 jar:{base:[121,165],cm:8.8,tall:12,mass:5,grip:7},
 grinder:{base:[112,112],cm:7.2,tall:5,mass:2.6,grip:6},
 lighter:{base:[56,116],cm:3.7,mass:.8,grip:3.4,spin:true},
 pipe:{base:[204,120],cm:11.5,thick:.7,mass:1.6,grip:3.2,spin:true},
 mp3:{base:[280,460],cm:9.4,thick:.6,mass:2.4,grip:4.5,spin:true},
 cat:{base:[104,112],cm:8.125,tall:6,mass:.9,grip:5},
 jester:{base:[80,140],cm:6.25,tall:7,mass:.8,grip:5},
 narwhal:{base:[144,92],cm:11.25,tall:4,mass:1.1,grip:5},
 egg:{base:[112,108],cm:8.75,tall:5,mass:1.5,grip:6},
 bear:{base:[96,120],cm:7.5,tall:6,mass:1,grip:6},
 cub:{base:[64,80],cm:5,tall:4,mass:.5,grip:5},
 tulip:{base:[64,136],cm:5,tall:7,mass:1.3,grip:6},
 teeth:{base:[112,144],cm:8.75,tall:10,mass:4,grip:7},
 muscle:{base:[96,40],cm:7.4,tall:2.4,mass:.9,grip:3,roll:true},
 hotrod:{base:[96,40],cm:7.4,tall:2.4,mass:.9,grip:3,roll:true},
 ashtray:{base:[240,117],cm:17,tall:4,mass:7,grip:8},
 geekbar:{base:[78,132],cm:5,thick:.7,mass:1,grip:3.6,spin:true}
};
export const PAW={base:[160,120],cm:9.2};
export const worldSize=kind=>{const p=kind==='paw'?PAW:PROPS[kind],w=p.cm*UNITS_PER_CM;return [w,w*p.base[1]/p.base[0]];};
