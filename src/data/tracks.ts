import { FX, FY } from '../engine/GameConfig';
export type Pt = [number, number];
export function spiralTrack(): Pt[] {
  const p: Pt[] = [[-40, 300], [100, 300]];
  for (let a = Math.PI; a < Math.PI * 4; a += 0.3) {
    const r = 270 - 160 * ((a - Math.PI) / (Math.PI * 3));
    p.push([FX + r * Math.cos(a), FY + r * Math.sin(a)]);
  }
  return p;
}
export const JUNGLE: Pt[] = [[-40,60],[740,60],[765,300],[740,540],[60,540],[35,300],[60,140],[640,140],[665,300],[640,460],[160,460],[135,300],[180,230]];
export const DESERT: Pt[] = [[-40,70],[730,70],[765,130],[730,190],[70,190],[35,300],[70,410],[730,410],[765,470],[730,530],[200,530]];
