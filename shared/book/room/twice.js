// For a shape that hides much of itself: first only its depth, then its color, so each dot is colored once. all: draws it, the same both times.
// Its shader has a uniform int stage: 0 all at once; 1 may leave dots out but works out no color; 2 only colors what 1 left on top.
export function twice(gl,paint,all){gl.uniform1i(paint.u.stage,1);gl.colorMask(false,false,false,false);all();gl.colorMask(true,true,true,true);
 gl.uniform1i(paint.u.stage,2);gl.depthMask(false);gl.depthFunc(gl.EQUAL);all();gl.depthFunc(gl.LEQUAL);gl.depthMask(true);}
