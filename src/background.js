export const BACKGROUND_THEMES=[['classic','Остров'],['plain','Однотонный'],['forest','Лес'],['space','Космос']];
export function validateBackdrop(backdrop){
 if(!backdrop||!BACKGROUND_THEMES.some(([id])=>id===backdrop.theme)||(backdrop.assetId!==null&&typeof backdrop.assetId!=='string')||!['cover','contain'].includes(backdrop.fit))throw new Error('Некорректный фон сцены.');
}
export function drawBackground(ctx,scene,images=new Map(),cameraColor){
 const {width:w,height:h}=scene,b=scene.backdrop,theme=b?.theme||'classic';
 ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();ctx.fillStyle=b?scene.background:cameraColor||scene.background;ctx.fillRect(0,0,w,h);
 if(theme==='space'){for(let n=0;n<70;n++){const x=(n*137.37)%w,y=(n*97.17)%h;ctx.fillStyle=n%4?'#c8dce0':'#c1a2ff';ctx.fillRect(x,y,n%5?2:3,n%5?2:3);}ctx.fillStyle='#9c88c344';ctx.beginPath();ctx.arc(w*.78,h*.25,h*.13,0,Math.PI*2);ctx.fill();}
 if(theme==='classic'){ctx.fillStyle='#a3c8b02b';for(let n=0;n<18;n++)ctx.fillRect((n*137)%w,(n*89)%(h*.6),3,3);for(let layer=0;layer<2;layer++){ctx.fillStyle=layer?'#2e413b':'#293a38';ctx.beginPath();ctx.moveTo(0,h);for(let i=0;i<=8;i++)ctx.lineTo(w*i/8,h*(.65+layer*.12+(i%2)*.18));ctx.lineTo(w,h);ctx.fill();}}
 if(theme==='forest'){for(let layer=0;layer<2;layer++)for(let n=0;n<12;n++){const x=n*w/10+layer*35,y=h*(.72+layer*.13),height=h*(.35+(n%3)*.08);ctx.fillStyle=layer?'#345e4b':'#29463f';ctx.fillRect(x-4,y,8,h-y);ctx.beginPath();ctx.moveTo(x,y-height);ctx.lineTo(x-35,y+15);ctx.lineTo(x+35,y+15);ctx.fill();}}
 const image=images.get(b?.assetId);if(image?.complete&&image.naturalWidth){const ratio=(b.fit==='contain'?Math.min:Math.max)(w/image.naturalWidth,h/image.naturalHeight),ww=image.naturalWidth*ratio,hh=image.naturalHeight*ratio;ctx.drawImage(image,(w-ww)/2,(h-hh)/2,ww,hh);}
 ctx.restore();
}
