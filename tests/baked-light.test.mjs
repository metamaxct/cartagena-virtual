import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {lightTexture,lightVariant} from '../src/baked-light.js';
import * as THREE from '../vendor/three.module.js';

test('La selección de compresión consulta las extensiones del contexto WebGL 2',()=>{
  for(const [name,expected] of [['EXT_texture_compression_bptc','bc7'],['WEBGL_compressed_texture_etc','etc2'],['','rgba']]){
    assert.equal(lightVariant({getExtension:id=>id===name}),expected);
  }
});
for(const variant of ['etc2','bc7','rgba']){
  for(const compact of variant==='rgba'?[true]:[false,true]){
    const url=new URL('../assets/lighting/centro'+(compact&&variant!=='rgba'?'-compacto':'')+'-'+variant+'.ktx2',import.meta.url);
    test('KTX2 · '+url.pathname.split('/').pop(),async()=>{
      const data=await readFile(url);
      const buffer=data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength);
      const texture=await lightTexture(buffer,variant);
      const size=compact?1024:2048;
      assert.equal(texture.image.width,size);
      assert.equal(texture.format,({etc2:THREE.RGBA_ETC2_EAC_Format,bc7:THREE.RGBA_BPTC_Format,rgba:THREE.RGBAFormat})[variant]);
      assert.equal(texture.mipmaps.length,Math.log2(size)+1);
      assert.equal(texture.mipmaps.at(-1).width,1);
      assert.equal(texture.generateMipmaps,false);
      assert.ok(texture.mipmaps[0].data.some(n=>n>0));
      await assert.rejects(lightTexture(buffer.slice(0,128),variant));
      texture.dispose();
    });
  }
}
