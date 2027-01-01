import {PNG} from 'pngjs'
import {writeFileSync} from 'node:fs'

// Draw Willow's sprig directly at each target resolution.
export function icons(dir) {
  for(const size of [180,192,512]){
    const png=new PNG({width:size,height:size})
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      let u=(x+y-size)/size,v=(x-y)/size
      let leaf=Math.abs(u)<.018&&v>-.44&&v<.32
      for(let i=0;i<2;i++)for(let side of [-1,1]){
        const t=v+.34-i*.27
        leaf ||= t>0&&t<.34&&Math.abs(u*side-t*.82)<.098*Math.sin(Math.PI*t/.34)
      }
      leaf ||= ((v-.32)/.18)**2+(u/.09)**2<1
      png.data.set(leaf?[249,244,221,255]:[53,84,68,255],4*(size*y+x))
    }
    writeFileSync(dir+'/icon-'+size+'.png',PNG.sync.write(png))
  }
}
