// Does a ball reach between two edges of the picture? at: how far it is to the side (or up), f: how far ahead, from and to: the edges, r: its size.
export const between=(at,f,from,to,r)=>at>f*from-r*Math.hypot(1,from)&&at<f*to+r*Math.hypot(1,to);
