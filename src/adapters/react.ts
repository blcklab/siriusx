import { createCanvasSky } from "../canvas/create-canvas-sky.js";
import type { CanvasSkyOptions } from "../canvas/types.js";

export interface ReactRuntime { createElement(type:string,props:Record<string,unknown>):unknown; useEffect(effect:()=>void|(()=>void),dependencies:readonly unknown[]):void; useRef<T>(initial:T):{current:T}; }
export interface ReactSkyProps { readonly options:CanvasSkyOptions;readonly className?:string;readonly style?:Record<string,string|number>; }
export function createReactSkyComponent(react:ReactRuntime):(props:ReactSkyProps)=>unknown{return function SiriusXSky(props:ReactSkyProps):unknown{const host=react.useRef<HTMLElement|null>(null);react.useEffect(()=>{if(host.current===null)return;const controller=createCanvasSky(host.current,props.options);controller.start();return()=>controller.destroy();},[props.options]);return react.createElement("div",{ref:host,className:props.className,style:{position:"relative",...props.style}});};}
