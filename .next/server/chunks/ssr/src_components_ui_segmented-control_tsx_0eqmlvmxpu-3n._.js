module.exports=[87410,a=>{"use strict";var b=a.i(87924),c=a.i(72131);let d=`
/* Animatable custom properties: the equal segment width and the soft edges glide too */
@property --ui-seg-min { syntax: "<length>"; inherits: true; initial-value: 0px; }
@property --ui-seg-fade-l { syntax: "<length>"; inherits: false; initial-value: 0px; }
@property --ui-seg-fade-r { syntax: "<length>"; inherits: false; initial-value: 0px; }

.ui-seg {
  --ui-seg-tray: var(--aui-subtle, #f0f0f0);
  --ui-seg-pill: var(--aui-surface, #ffffff);
  --ui-seg-line: var(--aui-border, #ececec);
  --ui-seg-ink: var(--aui-ink, #171717);
  --ui-seg-text: var(--aui-ink, #404040);
  --ui-seg-soft: var(--aui-muted, #737373);
  --ui-seg-muted: var(--aui-muted, #8f8f8f);
  --ui-seg-count: rgba(0, 0, 0, 0.06);
  --ui-seg-accent: var(--aui-blue, #4fb0fe);
  --ui-seg-accent-soft: color-mix(in srgb, var(--aui-blue, #0190fe) 10%, transparent);
  --ui-seg-pill-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.08), 0 2px 8px -2px rgba(0, 0, 0, 0.06);
  --ui-seg-focus: var(--aui-focus, rgba(0, 96, 226, 0.7));
  --ui-seg-ease: var(--aui-ease, cubic-bezier(0.22, 1, 0.36, 1));
  /* Size: md */
  --ui-seg-h: 30px;
  --ui-seg-px: 12px;
  --ui-seg-fs: 13.5px;
  --ui-seg-r: calc(var(--aui-radius, 10px) + 1px);
  --ui-seg-pad: 3px;
  --ui-seg-icon: 15px;
  --ui-seg-gap: 20px;
  box-sizing: border-box;
  display: inline-flex;
  max-width: 100%;
  min-width: 0;
  vertical-align: middle;
  border-radius: var(--ui-seg-r);
  background: var(--ui-seg-tray);
  font-family: var(--aui-font, "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
  font-size: var(--ui-seg-fs);
  line-height: 1;
  color: var(--ui-seg-soft);
  -webkit-font-smoothing: antialiased;
}
.ui-seg[data-size="sm"] { --ui-seg-h: 26px; --ui-seg-px: 10px; --ui-seg-fs: 12.5px; --ui-seg-r: calc(var(--aui-radius, 10px) - 1px); --ui-seg-pad: 2px; --ui-seg-icon: 14px; --ui-seg-gap: 16px; }
.ui-seg[data-size="lg"] { --ui-seg-h: 36px; --ui-seg-px: 16px; --ui-seg-fs: 14px; --ui-seg-r: calc(var(--aui-radius, 10px) + 3px); --ui-seg-pad: 4px; --ui-seg-icon: 16px; --ui-seg-gap: 24px; }
.ui-seg[data-full] { display: flex; width: 100%; }
.ui-seg[data-disabled] { opacity: 0.5; pointer-events: none; }
.ui-seg *, .ui-seg *::before, .ui-seg *::after { box-sizing: border-box; }
:where(.ui-seg) button { margin: 0; border: 0; background: none; font: inherit; color: inherit; cursor: pointer; }
:where(.ui-seg) svg { display: block; flex: none; }

/* Scrolls sideways only when it doesn't fit; the padding keeps focus rings from being cut off */
.ui-seg__scroller {
  position: relative;
  flex: 1;
  min-width: 0;
  overflow-x: auto;
  overflow-y: hidden;
  padding: var(--ui-seg-pad);
  border-radius: inherit;
  overscroll-behavior-x: contain;
  scrollbar-width: none;
  -webkit-mask-image: linear-gradient(to right, transparent, #000 var(--ui-seg-fade-l), #000 calc(100% - var(--ui-seg-fade-r)), transparent);
  mask-image: linear-gradient(to right, transparent, #000 var(--ui-seg-fade-l), #000 calc(100% - var(--ui-seg-fade-r)), transparent);
  transition: --ui-seg-fade-l 200ms ease, --ui-seg-fade-r 200ms ease;
}
.ui-seg__scroller::-webkit-scrollbar { display: none; }

.ui-seg__track {
  position: relative;
  display: flex;
  width: max-content;
  min-width: 100%;
  /* Horizontal drags move the pill; vertical ones still scroll the page */
  touch-action: pan-y;
  -webkit-user-select: none;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}
/* When it scrolls, swipes scroll it instead of dragging the pill */
.ui-seg[data-overflow] .ui-seg__track { touch-action: pan-x pan-y; }
/* Equal segments, each as wide as the widest one needs */
.ui-seg[data-full] .ui-seg__track { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(var(--ui-seg-min), 1fr); }
.ui-seg[data-ready] .ui-seg__track { transition: --ui-seg-min 320ms var(--ui-seg-ease); }

/* An option */
.ui-seg__opt {
  position: relative;
  z-index: 1;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  height: var(--ui-seg-h);
  padding: 0 var(--ui-seg-px);
  overflow: clip;
  border-radius: calc(var(--ui-seg-r) - var(--ui-seg-pad));
  white-space: nowrap;
  transition: color 200ms ease;
}
.ui-seg[data-ready]:not([data-full]) .ui-seg__opt { transition: color 200ms ease, width 320ms var(--ui-seg-ease); }
.ui-seg__opt[data-active] { color: var(--ui-seg-ink); }
.ui-seg__opt:disabled { opacity: 0.4; cursor: not-allowed; }
.ui-seg__opt:focus-visible { outline: 2px solid var(--ui-seg-focus); outline-offset: -2px; }
@media (hover: hover) {
  .ui-seg__opt:not([data-active]):not(:disabled):hover { color: var(--ui-seg-text); }
}

.ui-seg__content { display: inline-flex; flex: none; align-items: center; gap: 6px; }
.ui-seg__icon { display: grid; place-items: center; width: var(--ui-seg-icon); height: var(--ui-seg-icon); }
.ui-seg__icon svg, .ui-seg__icon img { width: 100%; height: 100%; }
/* Images fill the tile without leaving it, whatever their shape */
.ui-seg__icon { overflow: hidden; }
.ui-seg__icon img { display: block; object-fit: contain; }

/* Regular and semibold copies of the label crossfade */
.ui-seg__label { display: grid; justify-items: center; }
.ui-seg__text { grid-area: 1 / 1; font-weight: 500; transition: opacity 200ms ease; }
.ui-seg__text-bold { font-weight: 600; opacity: 0; }
.ui-seg__opt[data-active] .ui-seg__text { opacity: 0; }
.ui-seg__opt[data-active] .ui-seg__text-bold { opacity: 1; }

.ui-seg__count {
  display: inline-grid;
  place-items: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9px;
  background: var(--ui-seg-count);
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--ui-seg-text);
  animation: ui-seg-in 260ms var(--ui-seg-ease) both;
}
.ui-seg[data-size="sm"] .ui-seg__count { min-width: 16px; height: 16px; padding: 0 4px; font-size: 10.5px; }
.ui-seg__badge {
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 6px;
  border-radius: calc(var(--aui-radius-sm, 7px) - 1px);
  background: var(--ui-seg-accent-soft);
  font-size: 11px;
  font-weight: 500;
  color: var(--ui-seg-accent);
}

/* The indicator: left and right edges glide separately – the one facing the target leads, so it stretches and settles */
.ui-seg__pill {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 100%;
  z-index: 0;
  border-radius: calc(var(--ui-seg-r) - var(--ui-seg-pad));
  background: var(--ui-seg-pill);
  box-shadow: var(--ui-seg-pill-shadow);
  opacity: 0;
  pointer-events: none;
  transition: left 380ms var(--ui-seg-ease), right 380ms var(--ui-seg-ease), scale 200ms var(--ui-seg-ease), opacity 160ms ease;
}
.ui-seg__pill[data-dir="right"] { transition-duration: 400ms, 270ms, 200ms, 160ms; }
.ui-seg__pill[data-dir="left"] { transition-duration: 270ms, 400ms, 200ms, 160ms; }
/* Press feedback: the pill gives a little while held or dragged */
.ui-seg[data-pressed]:not([data-variant="underline"]) .ui-seg__pill { scale: 0.97; }

/* Underline variant: text tabs on a hairline */
.ui-seg[data-variant="underline"] { --ui-seg-px: 2px; border-radius: 0; background: none; box-shadow: inset 0 -1px 0 var(--ui-seg-line); }
.ui-seg[data-variant="underline"] .ui-seg__scroller { padding: 0; }
.ui-seg[data-variant="underline"]:not([data-full]) .ui-seg__track { gap: var(--ui-seg-gap); }
.ui-seg[data-variant="underline"][data-full] { --ui-seg-px: 10px; }
.ui-seg[data-variant="underline"] .ui-seg__opt { height: calc(var(--ui-seg-h) + 6px); border-radius: 6px; }
.ui-seg[data-variant="underline"] .ui-seg__opt:focus-visible { outline-offset: -2px; }
.ui-seg[data-variant="underline"] .ui-seg__pill { top: auto; height: 2px; border-radius: 2px 2px 0 0; background: var(--ui-seg-ink); box-shadow: none; }

@keyframes ui-seg-in { from { opacity: 0; transform: translateY(3px); filter: blur(2px); } to { opacity: 1; transform: none; filter: none; } }

/* Touch screens: every option at least 40px tall */
@media (hover: none) and (pointer: coarse) {
  .ui-seg[data-size] { --ui-seg-h: 40px; }
  .ui-seg[data-size="lg"] { --ui-seg-h: 44px; }
  .ui-seg[data-variant="underline"] .ui-seg__opt { height: var(--ui-seg-h); }
}
@media (prefers-reduced-motion: reduce) {
  .ui-seg *, .ui-seg *::before, .ui-seg *::after { animation: none !important; transition: none !important; }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .ui-seg {
  --ui-seg-tray: var(--aui-subtle, #111113);
  --ui-seg-pill: var(--aui-surface, #26262a);
  --ui-seg-line: var(--aui-border, #2a2a2e);
  --ui-seg-ink: var(--aui-ink, #ededed);
  --ui-seg-text: var(--aui-ink, #c8c8cc);
  --ui-seg-soft: var(--aui-muted, #8b8b92);
  --ui-seg-muted: var(--aui-muted, #8b8b92);
  --ui-seg-count: rgba(255, 255, 255, 0.08);
  --ui-seg-accent: var(--aui-blue, #4fb0fe);
  --ui-seg-accent-soft: color-mix(in srgb, var(--aui-blue, #4fb0fe) 14%, transparent);
  --ui-seg-pill-shadow: 0 0 0 1px rgba(255, 255, 255, 0.06), 0 1px 2px rgba(0, 0, 0, 0.4);
  --ui-seg-focus: var(--aui-focus, rgba(77, 141, 255, 0.8));
}
`;a.s(["f",0,function({options:a,value:e,defaultValue:f,onChange:g,size:h="md",variant:i="tray",fullWidth:j=!1,kind:k="radio",disabled:l=!1,"aria-label":m,"aria-labelledby":n,className:o}){let p=(0,c.useMemo)(()=>{let b=new Set;return(Array.isArray(a)?a:[]).filter(a=>!(!a||null==a.value||b.has(String(a.value)))&&(b.add(String(a.value)),!0))},[a]),q="sm"===h||"lg"===h?h:"md",r="underline"===i?i:"tray",[s,t]=(0,c.useState)(()=>f??p.find(a=>!a.disabled)?.value),u=void 0!==e?e:s,v=(0,c.useRef)(null),w=(0,c.useRef)(null),x=(0,c.useRef)(null),y=(0,c.useRef)(null),z=(0,c.useRef)(u);z.current=u;let A=(0,c.useRef)(!1),B=(0,c.useRef)(0),C=(0,c.useRef)(void 0),D=(0,c.useRef)(null),E=()=>Array.from(x.current?.querySelectorAll(":scope > .ui-seg__opt")??[]),F=p.findIndex(a=>a.value===u),G=F>=0?F:p.findIndex(a=>!a.disabled),H=a=>{let b=p.find(b=>b.value===a);!b||b.disabled||l||a===z.current||(z.current=a,void 0===e&&t(a),g?.(a))},I=a=>{let b=x.current,c=y.current;if(!b||!c)return;let d=b.querySelector(":scope > .ui-seg__opt[data-active]");if(!d||!d.offsetWidth){c.style.opacity="0";return}let e=d.offsetLeft,f=d.offsetWidth;if("underline"===r){let a=d.firstElementChild;e+=a.offsetLeft,f=a.offsetWidth}let g=!c.dataset.ready||!a&&!A.current,h=parseFloat(c.style.left)||0;g||e===h||(c.dataset.dir=e>h?"right":"left"),g&&(c.style.transition="none"),c.style.opacity="1",c.style.left=`${e}px`,c.style.right=`${b.clientWidth-e-f}px`,g&&(c.dataset.ready="1",c.offsetWidth,c.style.transition="")},J=()=>{let a=w.current;if(!a)return;let b=a.scrollWidth-a.clientWidth;v.current?.toggleAttribute("data-overflow",b>1),a.style.setProperty("--ui-seg-fade-l",a.scrollLeft>1?"24px":"0px"),a.style.setProperty("--ui-seg-fade-r",a.scrollLeft<b-1?"24px":"0px")};(0,c.useLayoutEffect)(()=>{let a=x.current,b=w.current;if(!a||!b)return;let c=()=>{(()=>{let a=E(),b=a[0];if(!b||!x.current)return;let c=getComputedStyle(b),d=parseFloat(c.paddingLeft)+parseFloat(c.paddingRight),e=a.map(a=>a.firstElementChild.offsetWidth+d);j?(x.current.style.setProperty("--ui-seg-min",`${Math.max(...e)}px`),a.forEach(a=>a.style.width="")):a.forEach((a,b)=>a.style.width=`${e[b]}px`)})(),I(!1),J()};c();let d=requestAnimationFrame(()=>v.current?.setAttribute("data-ready","")),e=0,f=new ResizeObserver(()=>{cancelAnimationFrame(e),e=requestAnimationFrame(c)});return f.observe(b),f.observe(a),a.querySelectorAll(".ui-seg__opt, .ui-seg__content").forEach(a=>f.observe(a)),()=>{f.disconnect(),cancelAnimationFrame(e),cancelAnimationFrame(d)}},[p.length,j,r,q]),(0,c.useLayoutEffect)(()=>{if(C.current===u)return;let a=void 0===C.current;C.current=u,a||(A.current=!0,clearTimeout(B.current),B.current=window.setTimeout(()=>A.current=!1,440)),I(!a),(a=>{let b=w.current,c=x.current,d=c?.querySelector(":scope > .ui-seg__opt[data-active]");if(!b||!c||!d||b.scrollWidth<=b.clientWidth+1)return;let e=c.offsetLeft+d.offsetLeft-(b.clientWidth-d.offsetWidth)/2;b.scrollTo({left:Math.max(0,e),behavior:a?"smooth":"auto"})})(!a);let b=x.current;!a&&b&&b.contains(document.activeElement)&&E()[F]?.focus({preventScroll:!0})},[u]),(0,c.useEffect)(()=>()=>clearTimeout(B.current),[]);let K=a=>{let b=-1,c=1/0;return E().forEach((d,e)=>{let f=d.getBoundingClientRect(),g=a<f.left?f.left-a:a>f.right?a-f.right:0;g<c&&(c=g,b=e)}),p[b]},L=()=>{D.current=null,v.current?.removeAttribute("data-pressed")},M="tabs"===k;return(0,b.jsxs)("div",{ref:v,className:["ui-seg",o].filter(Boolean).join(" "),"data-size":q,"data-variant":r,"data-full":j||void 0,"data-disabled":l||void 0,children:[(0,b.jsx)("style",{href:"ui-segmented-control",precedence:"default",children:d}),(0,b.jsx)("div",{ref:w,className:"ui-seg__scroller",onScroll:J,children:(0,b.jsxs)("div",{ref:x,className:"ui-seg__track",role:M?"tablist":"radiogroup","aria-label":m,"aria-labelledby":n,"aria-disabled":l||void 0,"aria-orientation":M?"horizontal":void 0,onKeyDown:a=>{let b,c=p.filter(a=>!a.disabled);if(!c.length||l)return;let d=c.findIndex(a=>a.value===z.current);("radio"===k?["ArrowLeft","ArrowUp"]:["ArrowLeft"]).includes(a.key)?b=c[(d-1+c.length)%c.length]:("radio"===k?["ArrowRight","ArrowDown"]:["ArrowRight"]).includes(a.key)?b=c[(d+1)%c.length]:"Home"===a.key?b=c[0]:"End"===a.key&&(b=c[c.length-1]),b&&(a.preventDefault(),H(b.value),E()[p.indexOf(b)]?.focus())},onPointerDown:a=>{if(l||0!==a.button)return;let b=K(a.clientX);if(!b||b.disabled)return;let c="touch"===a.pointerType,d=!c||b.value===z.current;if(D.current={id:a.pointerId,touch:c,drag:d,x:a.clientX,moved:!1},d&&v.current?.setAttribute("data-pressed",""),!c){H(b.value);try{a.currentTarget.setPointerCapture(a.pointerId)}catch{}}},onPointerMove:a=>{let b=D.current;if(!b||b.id!==a.pointerId||!b.moved&&Math.abs(a.clientX-b.x)<(b.touch?8:3)||(b.moved=!0,!b.drag))return;let c=K(a.clientX);c&&!c.disabled&&H(c.value)},onPointerUp:a=>{let b=D.current;if(b&&b.id===a.pointerId){if(b.touch&&!b.moved){let b=K(a.clientX);b&&H(b.value)}L()}},onPointerCancel:L,onLostPointerCapture:L,children:[(0,b.jsx)("span",{ref:y,className:"ui-seg__pill","aria-hidden":"true"}),p.map((a,c)=>{let d,e=c===F,f=a.label??(a.icon?null:String(a.value)),g="number"==typeof(d=a.count)?Number.isFinite(d)?d.toLocaleString("en-US"):null:d;return(0,b.jsx)("button",{type:"button",className:"ui-seg__opt",role:M?"tab":"radio","aria-checked":M?void 0:e,"aria-selected":M?e:void 0,"aria-controls":M?a.controls:void 0,"aria-label":a.ariaLabel,"data-active":e||void 0,disabled:a.disabled||l,tabIndex:c===G?0:-1,onClick:()=>H(a.value),children:(0,b.jsxs)("span",{className:"ui-seg__content",children:[a.icon&&(0,b.jsx)("span",{className:"ui-seg__icon",onErrorCapture:a=>a.target.style.visibility="hidden",children:a.icon}),null!=f&&(0,b.jsxs)("span",{className:"ui-seg__label",dir:"auto",children:[(0,b.jsx)("span",{className:"ui-seg__text",children:f}),(0,b.jsx)("span",{className:"ui-seg__text ui-seg__text-bold","aria-hidden":"true",children:f})]}),null!=g&&""!==g&&(0,b.jsx)("span",{className:"ui-seg__count",children:g},String(g)),null!=a.badge&&(0,b.jsx)("span",{className:"ui-seg__badge",children:a.badge})]})},String(a.value))})]})})]})}])}];

//# sourceMappingURL=src_components_ui_segmented-control_tsx_0eqmlvmxpu-3n._.js.map