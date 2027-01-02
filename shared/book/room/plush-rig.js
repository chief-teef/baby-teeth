// Where the velvet flower bed stands: against the DJ's wall, past Darren and before the bedroom's doorway, its low petals towards the hall.
// x, z: its middle; deep, wide: half of what it takes up across the hall and along it. Everything else hangs off these numbers.
export const PLUSH={x:5.0,z:39,deep:1.46,wide:1.72,h:1.17};
// Where somebody can lie: the cushion, along the wall; head and feet rest on the slopes of the petals. y: how high the cushion is there.
export const LIE={x:PLUSH.x,z:PLUSH.z,y:.48,deep:.66,wide:.80};
// You walk around it. It is stretched into the wall, so nobody ends up behind it.
export const ROUNDPLUSH={x:PLUSH.x+.40,z:PLUSH.z,a:PLUSH.deep+.40+.22,b:PLUSH.wide+.22};
// Whether the camera has room at a point: lower over the front petals and the cushion than over the back.
export const clearPlush=(x,y,z,m=.12)=>{const a=(x-PLUSH.x)/(PLUSH.deep+m),b=(z-PLUSH.z)/(PLUSH.wide+m);return y>(x<PLUSH.x-.3?.78:PLUSH.h)+m||a*a+b*b>1;};
// Velvet in five colors each: deep in a fold, in shade, the cloth itself, in full light, and the pale sheen of the pile seen from the side.
export const DYES={
 butter:['#6b4a2e','#b98f58','#e8cf94','#f8ecc4','#fffbe9'],
 sage:['#27453c','#5f8c74','#a3c7a8','#d2e6cb','#f2fbea'],
 periwinkle:['#2b2c5e','#5f67a8','#98a4dc','#c6d0f4','#f0f3ff'],
 plum:['#1f0716','#4a1233','#7d2450','#ad4a78','#eea9c6'],
 apricot:['#70301f','#c06a46','#f0a67c','#fbd0ac','#fff0df'],
 ivory:['#5d5468','#a59bab','#dcd3d8','#f3ecea','#fffdf8'],
 lilac:['#3d2858','#8566a8','#bd9fdc','#dfcbf2','#faf1ff'],
 midnight:['#070a22','#151f50','#283a84','#4b65b4','#b4c6f2'],
 emerald:['#04231c','#0b4a39','#17755a','#3fa287','#b5ead2'],
 teal:['#06303a','#15616c','#2c929a','#66c0c0','#d2f5ee'],
 ruby:['#2a0410','#6a0a20','#a8152f','#d4475a','#ffb9b9'],
 sunflower:['#6e3a08','#c17a12','#f0b429','#fbd66c','#fff6cf'],
 terracotta:['#3d140c','#82351f','#bb5c3a','#dd8d68','#fbd6bd'],
 black:['#050408','#15121c','#2a2533','#4d4659','#b9aecb'],
 pink:['#7c2636','#cc5f6e','#f08f99','#f9bfc1','#fff1f0']};
// The author's choice, 2027-01-01.
export const DYE='black';
