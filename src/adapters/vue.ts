import { createCanvasSky } from "../canvas/create-canvas-sky.js";
import type { CanvasSkyOptions } from "../canvas/types.js";

export interface VueRef<T>{value:T}
export interface VueRuntime { defineComponent(options:Record<string,unknown>):unknown; h(type:string,props:Record<string,unknown>):unknown; ref<T>(value:T):VueRef<T>; onMounted(callback:()=>void):void; onBeforeUnmount(callback:()=>void):void; }
export function createVueSkyComponent(vue:VueRuntime):unknown{return vue.defineComponent({name:"SiriusXSky",props:{options:{type:Object,required:true}},setup(props:{options:CanvasSkyOptions}){const host=vue.ref<HTMLElement|null>(null);let destroy:(()=>void)|undefined;vue.onMounted(()=>{if(host.value===null)return;const controller=createCanvasSky(host.value,props.options);controller.start();destroy=()=>controller.destroy();});vue.onBeforeUnmount(()=>destroy?.());return()=>vue.h("div",{ref:host,style:{position:"relative"}});}});}
