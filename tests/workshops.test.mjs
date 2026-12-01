import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {pixelDocument,pixelColor,getPixel,setPixel,pixelLine,pixelFill,pixelShape,mirrorPixels,resizePixels,spriteTemplate,PixelHistory} from '../src/pixel-art.js';
import {createDemo,validateProject} from '../src/model.js';
import {Runtime} from '../src/engine/runtime.js';
import {scriptRecipes,projectGuide,referencesMarkdown,referenceHTML} from '../src/project-guide.js';
import {courseMarkdown} from '../src/learning.js';
import {exportGame} from '../src/game-export.js';

test('pixel lines have no holes, fill respects boundaries, eraser preserves transparency and undo/resize are reversible',()=>{
 const d=pixelDocument(16,16),c=pixelColor('#85c9d8');pixelShape(d,'rectangle',{x:2,y:2},{x:12,y:12},c);pixelFill(d,5,5,pixelColor('#ffffff'));
 assert.deepEqual(getPixel(d,5,5),[255,255,255,255]);assert.equal(getPixel(d,0,0)[3],0);assert.deepEqual(getPixel(d,2,2),c);
 pixelLine(d,0,0,15,15,c);for(let n=0;n<16;n++)assert.deepEqual(getPixel(d,n,n),c);
 const history=new PixelHistory();history.push(d);const resized=resizePixels(d,32,48);assert.deepEqual(history.undo(resized).pixels,d.pixels);assert.equal(history.redo(d).height,48);
 const mirror=mirrorPixels(d);assert.deepEqual(getPixel(mirror,15,0),getPixel(d,0,0));setPixel(d,5,5,[0,0,0,0]);assert.equal(getPixel(d,5,5)[3],0);
 assert.throws(()=>pixelDocument(9999,16));assert.equal(spriteTemplate('character').height,48);assert.equal(spriteTemplate('object').height,32);
});
test('sprite categories and backgrounds round trip, old projects stay unchanged and broken references are rejected',()=>{
 const p=createDemo();assert.deepEqual(validateProject(p),p);
 p.assets.push({id:'paint',type:'image',category:'character',name:'hero.png',data:'data:image/png;base64,AA=='});p.objects[0].sprite.assetId='paint';p.scene.backdrop={theme:'plain',assetId:'paint',fit:'cover'};
 assert.deepEqual(validateProject(JSON.parse(JSON.stringify(p))),p);
 p.scene.backdrop.assetId='missing';assert.throws(()=>validateProject(p),/фон/);p.scene.backdrop.assetId='paint';p.scene.backdrop.fit='bad';assert.throws(()=>validateProject(p),/фон/);
 p.scene.backdrop.fit='cover';p.assets.at(-1).category='unknown';assert.throws(()=>validateProject(p),/категория/);
});
test('all full cheat-sheet scripts execute against the real API without exceptions',()=>{
 for(const recipe of scriptRecipes){const p=createDemo();p.assets[0].code=recipe.source;const events=[],r=new Runtime(p,e=>events.push(e));for(let n=0;n<120;n++)r.tick();assert.deepEqual(events.filter(e=>e.level==='error'),[],recipe.title);}
});
test('player and pickup recipes cooperate: exactly one point, early exit blocked, then victory',()=>{
 const p=createDemo(),player=p.objects[0],coin=p.objects.find(o=>o.tag==='Coin'),flag=p.objects.find(o=>o.tag==='Finish');p.objects=[player,coin,flag];
 p.assets[0].code=scriptRecipes.find(r=>r.id==='player').source;
 p.assets.push({id:'pickup',type:'script',name:'Pickup.js',code:scriptRecipes.find(r=>r.id==='pickup').source});coin.script={assetId:'pickup',enabled:true};
 const events=[],r=new Runtime(p,e=>events.push(e));r.instances.find(e=>e.objectId==='player').instance.onTriggerEnter(r.api(r.objects.get(flag.id)));assert.equal(r.won,false);
 r.api(r.objects.get('player')).transform.x=coin.transform.x;r.api(r.objects.get('player')).transform.y=coin.transform.y;r.tick();r.tick();assert.equal(r.score,1);assert.equal(r.objects.has(coin.id),false);
 r.instances.find(e=>e.objectId==='player').instance.onTriggerEnter(r.api(r.objects.get(flag.id)));assert.equal(r.won,true);assert.equal(events.filter(e=>e.type==='win').length,1);
});
test('guide has scoring, complete recipes, final assignment and self-contained download',()=>{
 assert.equal(projectGuide.rubric.reduce((sum,[,points])=>sum+points,0),20);
 const md=courseMarkdown();assert.ok(md.includes('Урок 22. Финальный урок'));for(const r of scriptRecipes)assert.ok(md.includes(r.source));assert.ok(referencesMarkdown().includes('Тест-план'));
 const html=referenceHTML();assert.ok(html.includes('Шпаргалка'));assert.ok(!/<(?:script|link|img)[^>]+(?:src|href)=/.test(html));
});
test('HTML export bundles backgrounds and includes custom art without external imports',async()=>{
 const p=createDemo();p.assets.push({id:'backdrop',type:'image',category:'background',name:'bg.png',data:'data:image/png;base64,AA=='});p.scene.backdrop={theme:'forest',assetId:'backdrop',fit:'contain'};
 const html=await exportGame(p,path=>fs.readFile(new URL('../src/'+path,import.meta.url),'utf8'));const source=html.match(/<script>([\s\S]*)<\/script>/)[1];new vm.Script(source);assert.ok(source.includes('function drawBackground'));assert.ok(source.includes('data:image/png;base64,AA=='));assert.ok(!/^import /m.test(source));
});
