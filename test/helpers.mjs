export class FakeEventTarget {
  constructor() { this.listeners = new Map(); }
  addEventListener(type, listener) { const set = this.listeners.get(type) ?? new Set(); set.add(listener); this.listeners.set(type, set); }
  removeEventListener(type, listener) { this.listeners.get(type)?.delete(listener); }
  listenerCount(type) { return this.listeners.get(type)?.size ?? 0; }
}
export class FakeContext {
  constructor() { this.calls=[]; this.globalAlpha=1; this.fillStyle="#000"; this.strokeStyle="#000"; this.lineWidth=1; this.font=""; this.textAlign="start"; this.textBaseline="alphabetic"; }
  record(name,...args){this.calls.push([name,...args]);}
  setTransform(...a){this.record("setTransform",...a)} clearRect(...a){this.record("clearRect",...a)} fillRect(...a){this.record("fillRect",...a)} beginPath(){this.record("beginPath")} arc(...a){this.record("arc",...a)} fill(){this.record("fill")} stroke(){this.record("stroke")} moveTo(...a){this.record("moveTo",...a)} lineTo(...a){this.record("lineTo",...a)} fillText(...a){this.record("fillText",...a)}
}
export class FakeElement extends FakeEventTarget {
  constructor(tagName, ownerDocument, width=320, height=180){super();this.tagName=tagName.toUpperCase();this.ownerDocument=ownerDocument;this.rect={width,height};this.attributes=new Map();this.children=[];this.parent=null;this.style={position:"",inset:"",width:"",height:"",display:"",pointerEvents:""};}
  getBoundingClientRect(){return {...this.rect,x:0,y:0,top:0,left:0,right:this.rect.width,bottom:this.rect.height,toJSON(){return{}}};}
  setAttribute(k,v){this.attributes.set(k,String(v))} getAttribute(k){return this.attributes.get(k)??null} removeAttribute(k){this.attributes.delete(k)} prepend(c){c.parent=this;this.children.unshift(c)} remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null}}
}
export class FakeCanvas extends FakeElement { constructor(doc,w,h){super("canvas",doc,w,h);this.width=0;this.height=0;this.context=new FakeContext()} getContext(k){return k==="2d"?this.context:null} }
export function createEnvironment(){
  const document=new FakeEventTarget(); const timers=new Map(); let next=1; const observers=[];
  const window=new FakeEventTarget(); window.devicePixelRatio=2; window.getComputedStyle=(e)=>({position:e.style.position||"static"}); window.setInterval=(fn)=>{const id=next++;timers.set(id,fn);return id}; window.clearInterval=(id)=>timers.delete(id); window.ResizeObserver=class{constructor(cb){this.cb=cb;this.disconnected=false;observers.push(this)}observe(){}disconnect(){this.disconnected=true}};
  document.defaultView=window; document.createElement=(tag)=>tag==="canvas"?new FakeCanvas(document,320,180):new FakeElement(tag,document); const host=new FakeElement("div",document); return {document,window,host,timers,observers};
}
