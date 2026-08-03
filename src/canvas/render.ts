import type { ObservedStar, SkyFrame } from "../types.js";
import { projectObservedStar, type ProjectedPoint } from "./projection.js";
import type { CanvasSize, CanvasSkyOptions } from "./types.js";

export interface RenderedStarPoint { readonly star:ObservedStar; readonly point:ProjectedPoint; }
export function resizeCanvasBackingStore(canvas:HTMLCanvasElement,size:CanvasSize):void{canvas.width=Math.max(0,Math.round(size.width*size.dpr));canvas.height=Math.max(0,Math.round(size.height*size.dpr));}
function starRadius(magnitude:number):number{return Math.max(0.55,Math.min(3.5,2.5-magnitude*0.55));}

export function renderSkyFrame(context:CanvasRenderingContext2D,frame:SkyFrame,size:CanvasSize,options:CanvasSkyOptions):readonly RenderedStarPoint[]{
  context.setTransform(size.dpr,0,0,size.dpr,0,0);context.clearRect(0,0,size.width,size.height);if(options.background!==null){context.fillStyle=options.background??"#05070d";context.fillRect(0,0,size.width,size.height);} const centerX=size.width/2,centerY=size.height/2,radius=Math.max(0,Math.min(size.width,size.height)/2-16);
  if(options.showGrid??true){context.strokeStyle=options.gridColor??"rgba(255,255,255,0.12)";context.lineWidth=1;for(const fraction of [1/3,2/3,1]){context.beginPath();context.arc(centerX,centerY,radius*fraction,0,Math.PI*2);context.stroke();}context.beginPath();context.moveTo(centerX-radius,centerY);context.lineTo(centerX+radius,centerY);context.moveTo(centerX,centerY-radius);context.lineTo(centerX,centerY+radius);context.stroke();}
  context.strokeStyle=options.horizonColor??"rgba(255,255,255,0.35)";context.lineWidth=1.25;context.beginPath();context.arc(centerX,centerY,radius,0,Math.PI*2);context.stroke();
  if(options.showCardinalLabels??true){context.fillStyle=options.labelColor??"rgba(255,255,255,0.72)";context.font="12px system-ui, sans-serif";context.textAlign="center";context.textBaseline="middle";for(const [label,x,y] of [["N",centerX,centerY-radius-9],["E",centerX+radius+9,centerY],["S",centerX,centerY+radius+9],["W",centerX-radius-9,centerY]] as const)context.fillText(label,x,y);}
  const projected=new Map<string,ProjectedPoint>();const output:RenderedStarPoint[]=[];for(const star of frame.stars){const point=projectObservedStar(star,size.width,size.height,{...(options.projection===undefined?{}:{projection:options.projection}),...(options.rotationDegrees===undefined?{}:{rotationDegrees:options.rotationDegrees}),...(options.zoom===undefined?{}:{zoom:options.zoom})});projected.set(star.source.id,point);if(point.visible)output.push({star,point});}
  if(options.constellationLines!==undefined){context.strokeStyle=options.constellationColor??"rgba(110,160,255,0.28)";context.lineWidth=0.8;for(const line of options.constellationLines){const from=projected.get(line.from),to=projected.get(line.to);if(from?.visible&&to?.visible){context.beginPath();context.moveTo(from.x,from.y);context.lineTo(to.x,to.y);context.stroke();}}}
  for(const item of output){const {star,point}=item;context.globalAlpha=Math.max(0.35,Math.min(1,1.05-Math.max(-1.5,star.source.magnitude)*0.12));context.fillStyle=star.color;context.beginPath();context.arc(point.x,point.y,starRadius(star.source.magnitude),0,Math.PI*2);context.fill();}
  context.globalAlpha=1;
  if(options.showStarLabels??false){context.fillStyle=options.labelColor??"rgba(255,255,255,0.72)";context.font="11px system-ui, sans-serif";context.textAlign="left";context.textBaseline="middle";const limit=options.labelMagnitudeLimit??1.5;const occupied:{x:number;y:number;width:number}[]=[];for(const {star,point} of output){if(star.source.magnitude>limit||star.source.name===undefined)continue;const width=context.measureText(star.source.name).width;const candidate={x:point.x+5,y:point.y-5,width};if(occupied.some((box)=>Math.abs(box.y-candidate.y)<12&&candidate.x<box.x+box.width+6&&candidate.x+candidate.width+6>box.x))continue;context.fillText(star.source.name,candidate.x,candidate.y);occupied.push(candidate);}}
  return output;
}
