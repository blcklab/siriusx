import type { ObservedStar } from "../types.js";
import { degreesToRadians } from "../core/angles.js";

export type SkyProjection = "azimuthal-equidistant" | "stereographic" | "orthographic";

export interface ProjectedPoint { readonly x:number; readonly y:number; readonly visible:boolean; }

export interface ProjectionOptions {
  readonly projection?: SkyProjection;
  readonly padding?: number;
  readonly rotationDegrees?: number;
  readonly zoom?: number;
}

export function projectObservedStar(star:ObservedStar,width:number,height:number,options:ProjectionOptions|number={}):ProjectedPoint{
  const resolved=typeof options==="number"?{padding:options}:options; const padding=resolved.padding??16; const mapRadius=Math.max(0,Math.min(width,height)/2-padding); const zenithDistanceDegrees=90-star.altitudeDegrees; const zenithDistance=degreesToRadians(zenithDistanceDegrees); const projection=resolved.projection??"azimuthal-equidistant"; const zoom=Math.max(0.1,resolved.zoom??1);
  let normalizedRadius:number;
  if(projection==="stereographic") normalizedRadius=Math.tan(zenithDistance/2);
  else if(projection==="orthographic") normalizedRadius=Math.sin(zenithDistance);
  else normalizedRadius=zenithDistanceDegrees/90;
  const radius=mapRadius*normalizedRadius*zoom; const azimuth=degreesToRadians(star.azimuthDegrees+(resolved.rotationDegrees??0));
  return {x:width/2+radius*Math.sin(azimuth),y:height/2-radius*Math.cos(azimuth),visible:star.altitudeDegrees>=0&&radius<=mapRadius};
}
