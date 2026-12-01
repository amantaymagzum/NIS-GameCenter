// A small, browser-independent pixel model used by both workshops.
export const PIXEL_SIZES=[[16,16],[32,32],[32,48],[64,64]];
export const PIXEL_PALETTE=['#20292d','#ffffff','#f6a664','#ffd0a0','#c5ed8a','#559d69','#85c9d8','#447cbb','#c1a2ff','#7752a8','#e76d75','#bb455a','#e5c16d','#a17852','#62727b','#b9c9cf'];
export function pixelDocument(width=32,height=32,pixels){
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>128||height>128)throw new Error('Размер рисунка: от 1 до 128 пикселей по каждой стороне.');
  if(pixels&&pixels.length!==width*height*4)throw new Error('Повреждённый рисунок.');
  return {width,height,pixels:new Uint8ClampedArray(pixels||width*height*4)};
}
export function pixelColor(hex){if(!/^#[\da-f]{6}([\da-f]{2})?$/i.test(hex))throw new Error('Некорректный цвет');return [...[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),hex.length===9?parseInt(hex.slice(7,9),16):255];}
export function getPixel(doc,x,y){if(x<0||y<0||x>=doc.width||y>=doc.height)return [0,0,0,0];return [...doc.pixels.slice((y*doc.width+x)*4,(y*doc.width+x)*4+4)];}
export function setPixel(doc,x,y,color){x=Math.trunc(x);y=Math.trunc(y);if(x>=0&&y>=0&&x<doc.width&&y<doc.height)doc.pixels.set(color,(y*doc.width+x)*4);}
export function pixelLine(doc,x0,y0,x1,y1,color,size=1){
  const steps=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=steps;i++){const x=Math.round(x0+(x1-x0)*i/steps),y=Math.round(y0+(y1-y0)*i/steps);for(let a=0;a<size;a++)for(let b=0;b<size;b++)setPixel(doc,x+a,y+b,color);}
}
export function pixelFill(doc,x,y,color){
  if(x<0||y<0||x>=doc.width||y>=doc.height)return;
  const original=getPixel(doc,x,y),same=(a,b)=>a.every((v,i)=>v===b[i]);if(same(original,color))return;
  const stack=[[x,y]];setPixel(doc,x,y,color);
  while(stack.length){const [px,py]=stack.pop();for(const [nx,ny]of [[px-1,py],[px+1,py],[px,py-1],[px,py+1]])if(nx>=0&&ny>=0&&nx<doc.width&&ny<doc.height&&same(getPixel(doc,nx,ny),original)){setPixel(doc,nx,ny,color);stack.push([nx,ny]);}}
}
export function pixelShape(doc,tool,start,end,color){
  const x0=Math.min(start.x,end.x),x1=Math.max(start.x,end.x),y0=Math.min(start.y,end.y),y1=Math.max(start.y,end.y);
  if(tool==='line'){pixelLine(doc,start.x,start.y,end.x,end.y,color);return;}
  if(tool==='rectangle'){pixelLine(doc,x0,y0,x1,y0,color);pixelLine(doc,x1,y0,x1,y1,color);pixelLine(doc,x1,y1,x0,y1,color);pixelLine(doc,x0,y1,x0,y0,color);return;}
  const cx=(x0+x1)/2,cy=(y0+y1)/2,rx=(x1-x0)/2,ry=(y1-y0)/2;
  if(rx===0||ry===0){pixelLine(doc,x0,y0,x1,y1,color);return;}
  const steps=Math.max(16,Math.ceil((rx+ry)*8));for(let i=0;i<=steps;i++){const a=i/steps*Math.PI*2;setPixel(doc,Math.round(cx+Math.cos(a)*rx),Math.round(cy+Math.sin(a)*ry),color);}
}
export function mirrorPixels(doc){const out=pixelDocument(doc.width,doc.height);for(let y=0;y<doc.height;y++)for(let x=0;x<doc.width;x++)setPixel(out,doc.width-1-x,y,getPixel(doc,x,y));return out;}
export function resizePixels(doc,width,height){const out=pixelDocument(width,height);for(let y=0;y<height;y++)for(let x=0;x<width;x++)setPixel(out,x,y,getPixel(doc,Math.floor(x*doc.width/width),Math.floor(y*doc.height/height)));return out;}
export function spriteTemplate(category){
  const doc=pixelDocument(32,category==='character'?48:32),rect=(x,y,w,h,c)=>{for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)setPixel(doc,xx,yy,pixelColor(c));};
  if(category==='character'){rect(10,3,12,12,'#ffd0a0');rect(8,15,16,19,'#85c9d8');rect(4,17,4,14,'#ffd0a0');rect(24,17,4,14,'#ffd0a0');rect(9,34,5,11,'#447cbb');rect(18,34,5,11,'#447cbb');rect(13,7,2,3,'#20292d');rect(19,7,2,3,'#20292d');}
  else{rect(3,7,26,21,'#a17852');rect(3,5,26,7,'#559d69');rect(5,5,22,3,'#c5ed8a');rect(7,17,4,3,'#e5c16d');rect(20,22,5,3,'#e5c16d');}
  return doc;
}
export class PixelHistory{
  constructor(){this.undoStack=[];this.redoStack=[];}
  push(doc){this.undoStack.push(pixelDocument(doc.width,doc.height,doc.pixels));if(this.undoStack.length>40)this.undoStack.shift();this.redoStack=[];}
  undo(doc){if(!this.undoStack.length)return doc;this.redoStack.push(pixelDocument(doc.width,doc.height,doc.pixels));return this.undoStack.pop();}
  redo(doc){if(!this.redoStack.length)return doc;this.undoStack.push(pixelDocument(doc.width,doc.height,doc.pixels));return this.redoStack.pop();}
}
