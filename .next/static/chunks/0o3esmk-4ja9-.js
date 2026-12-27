(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,24476,a=>{var b=a.i(43476),c=a.i(71645),d=a.i(22016),e=a.i(67688),f=a.i(5455),g=a.i(3406),h=a.i(87486),i=a.i(95187);let j=(0,i.createServerReference)("40d19007f4d3c6d145a35059f2ff76fbc26699c1da",i.callServer,void 0,i.findSourceMapURL,"createBookingAction"),k=(0,i.createServerReference)("40ac2c149f7f656d307e9dc12f2a1be976d4cdec4b",i.callServer,void 0,i.findSourceMapURL,"getAvailabilityAction");function l(a){let b=a.getFullYear(),c=String(a.getMonth()+1).padStart(2,"0"),d=String(a.getDate()).padStart(2,"0");return`${b}-${c}-${d}`}let m=["Servicio","Día y horario","Tus datos","Confirmar"];a.s(["BookingWizard",0,function({services:a,initialServiceId:i}){let n=function(){let a=[],b=new Date;for(b.setHours(0,0,0,0);a.length<6;)0!==b.getDay()&&a.push(new Date(b)),b.setDate(b.getDate()+1);return a}(),[o,p]=(0,c.useState)(1),[q,r]=(0,c.useState)(a.find(a=>a.id===i)?.category??"quick_wash"),[s,t]=(0,c.useState)(i&&a.some(a=>a.id===i)?i:a.find(a=>"quick_wash"===a.category)?.id??""),[u,v]=(0,c.useState)(l(n[0])),[w,x]=(0,c.useState)([]),[y,z]=(0,c.useState)(!1),[A,B]=(0,c.useState)(null),[C,D]=(0,c.useState)(""),[E,F]=(0,c.useState)(""),[G,H]=(0,c.useState)(""),[I,J]=(0,c.useState)(""),[K,L]=(0,c.useState)(""),[M,N]=(0,c.useState)(!1),[O,P]=(0,c.useState)(null),[Q,R]=(0,c.useState)(null),S=a.find(a=>a.id===s),T=a.filter(a=>a.active&&a.category===q);return(0,c.useEffect)(()=>{if(2!==o||!s)return;let a=!1;return z(!0),B(null),k({serviceId:s,day:new Date(`${u}T12:00:00`).toISOString()}).then(b=>{a||(b.success?x(b.data):P(b.error))}).catch(()=>{a||P("No se pudo consultar disponibilidad")}).finally(()=>{a||z(!1)}),()=>{a=!0}},[o,s,u]),(0,b.jsxs)("div",{className:"mx-auto max-w-4xl px-4 py-10",children:[(0,b.jsx)(h.Badge,{tone:"warning",dot:!0,children:"Reserva en 3 pasos"}),(0,b.jsx)("h1",{className:"racing-title mt-4 text-3xl sm:text-5xl",children:"Reservar turno"}),(0,b.jsx)("div",{className:"t-progress mt-6 h-2 w-full overflow-hidden rounded-full bg-[#2A2A2E]",children:(0,b.jsx)("div",{className:"t-progress-fill h-full bg-[var(--site-primary)]",style:{width:`${Q?100:25*o}%`}})}),(0,b.jsx)("ol",{className:"mt-3 flex justify-between text-[11px] font-bold uppercase tracking-wider text-[#A1A1AA]",children:m.map((a,c)=>(0,b.jsxs)("li",{className:o>=c+1?"text-[var(--site-accent)]":"",children:[c+1,". ",a]},a))}),O&&(0,b.jsx)("div",{className:"t-input is-error is-shaking mt-6 rounded-lg border border-[var(--site-primary)] bg-[var(--site-primary)]/10 p-4 text-sm",children:(0,b.jsx)("p",{className:"t-error-msg",children:O})}),Q?(0,b.jsxs)("div",{className:"racing-card mt-8 flex flex-col items-center p-8 text-center",children:[(0,b.jsx)("div",{className:"t-success-check","data-state":"in","aria-hidden":"true",children:(0,b.jsxs)("svg",{width:"64",height:"64",viewBox:"0 0 64 64",fill:"none",children:[(0,b.jsx)("circle",{cx:"32",cy:"32",r:"30",stroke:"var(--site-success)",strokeWidth:"3"}),(0,b.jsx)("path",{d:"M18 33l9 9 19-21",stroke:"var(--site-success)",strokeWidth:"4",strokeLinecap:"round",strokeLinejoin:"round"})]})}),(0,b.jsx)("h2",{className:"racing-title mt-5 text-2xl",children:"Turno registrado"}),(0,b.jsxs)("p",{className:"mt-2 text-sm text-[#A1A1AA]",children:[S?.name," · ",new Date(Q.startsAt).toLocaleString("es-AR",{dateStyle:"medium",timeStyle:"short"})," · Patente ",Q.plate]}),(0,b.jsx)("p",{className:"mt-4 max-w-md rounded-lg border border-[#2A2A2E] bg-[#0B0B0C] p-3 text-sm text-[#D4D4D8]",children:Q.noticeBody}),(0,b.jsxs)("div",{className:"mt-6 flex flex-wrap justify-center gap-3",children:[Q.noticeLink&&(0,b.jsx)("a",{href:Q.noticeLink,target:"_blank",rel:"noreferrer",className:"btn-racing btn-racing--signal t-press",children:"Enviar aviso por WhatsApp"}),(0,b.jsx)(d.default,{href:`/mi-vehiculo?patente=${encodeURIComponent(Q.plate)}`,className:"btn-racing btn-racing--ghost t-press",children:"Ver mi vehículo"})]})]}):(0,b.jsxs)("div",{className:"racing-card mt-8 p-5 sm:p-8",children:[1===o&&(0,b.jsxs)("div",{children:[(0,b.jsx)(f.f,{"aria-label":"Categoría de servicio",kind:"tabs",value:q,onChange:a=>r(a),options:[{value:"quick_wash",label:"Quick Wash"},{value:"detailing",label:"Detailing"}]}),(0,b.jsx)("div",{className:"mt-6 grid gap-3 sm:grid-cols-2",children:T.map(a=>(0,b.jsxs)("button",{type:"button",onClick:()=>t(a.id),"aria-pressed":s===a.id,className:`t-press t-focus-ring min-h-11 rounded-xl border p-4 text-left ${s===a.id?"border-[var(--site-primary)] bg-[var(--site-primary)]/10":"border-[#2A2A2E] bg-[var(--site-surface)]"}`,children:[(0,b.jsxs)("div",{className:"flex items-center justify-between gap-2",children:[(0,b.jsx)("span",{className:"font-bold",children:a.name}),(0,b.jsxs)("span",{className:"bay-number",children:["$",Number(a.basePrice).toLocaleString("es-AR")]})]}),(0,b.jsxs)("p",{className:"mt-1 text-xs text-[#A1A1AA]",children:[a.durationMinutes," min"]})]},a.id))}),(0,b.jsx)("div",{className:"mt-7 flex justify-end",children:(0,b.jsx)(e.f,{size:"lg",disabled:!s,onClick:()=>p(2),children:"Elegir día y horario"})})]}),2===o&&(0,b.jsxs)("div",{children:[(0,b.jsxs)("h2",{className:"text-lg font-bold",children:["Elegí día y horario · ",S?.name]}),(0,b.jsx)("div",{className:"mt-5 flex flex-wrap gap-2",children:n.map(a=>{let c=l(a);return(0,b.jsx)("button",{type:"button",onClick:()=>v(c),"aria-pressed":u===c,className:`t-press t-focus-ring min-h-11 rounded-lg border px-4 text-sm font-bold uppercase ${u===c?"border-[var(--site-accent)] bg-[var(--site-accent)] text-[#0B0B0C]":"border-[#2A2A2E]"}`,children:a.toLocaleDateString("es-AR",{weekday:"short",day:"numeric",month:"short"})},c)})}),y&&(0,b.jsx)("div",{className:"t-progress mt-6 h-1 w-full overflow-hidden bg-[#2A2A2E]",children:(0,b.jsx)("div",{className:"t-progress-sweep h-full w-1/3 bg-[var(--site-accent)]"})}),(0,b.jsx)("div",{className:"mt-6 grid grid-cols-3 gap-2 sm:grid-cols-5",children:w.map(a=>(0,b.jsx)("button",{type:"button",onClick:()=>B(a),"aria-pressed":A?.startsAt===a.startsAt,className:`t-press t-focus-ring min-h-11 rounded-lg border text-sm font-bold ${A?.startsAt===a.startsAt?"border-[var(--site-primary)] bg-[var(--site-primary)] text-white":"border-[#2A2A2E] text-[var(--site-accent)] hover:border-[var(--site-accent)]"}`,children:new Date(a.startsAt).toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit"})},a.startsAt))}),!y&&0===w.length&&(0,b.jsx)("p",{className:"mt-6 text-sm text-[#A1A1AA]",children:"No hay cupos para ese día. Probá con otra fecha."}),A&&(0,b.jsxs)("p",{className:"mt-4 text-xs uppercase tracking-wider text-[#A1A1AA]",children:["Asignación automática: ",A.bayName]}),(0,b.jsxs)("div",{className:"mt-7 flex justify-between",children:[(0,b.jsx)(e.f,{variant:"ghost",size:"lg",onClick:()=>p(1),children:"Volver"}),(0,b.jsx)(e.f,{size:"lg",disabled:!A,onClick:()=>p(3),children:"Ingresar datos"})]})]}),3===o&&(0,b.jsxs)("div",{children:[(0,b.jsx)("h2",{className:"text-lg font-bold",children:"Datos del cliente y vehículo"}),(0,b.jsxs)("div",{className:"mt-5 grid gap-4 sm:grid-cols-2",children:[(0,b.jsx)(g.f,{label:"Nombre y apellido",value:C,onChange:a=>D(a.target.value),required:!0,size:"lg"}),(0,b.jsx)(g.f,{label:"Teléfono / WhatsApp",value:E,onChange:a=>F(a.target.value),required:!0,size:"lg"}),(0,b.jsx)(g.f,{label:"Patente",value:G,onChange:a=>H(a.target.value.toUpperCase()),required:!0,size:"lg",maxLength:10}),(0,b.jsx)(g.f,{label:"Marca",value:I,onChange:a=>J(a.target.value),optional:!0,size:"lg"}),(0,b.jsx)(g.f,{label:"Modelo",value:K,onChange:a=>L(a.target.value),optional:!0,size:"lg"})]}),(0,b.jsxs)("div",{className:"mt-7 flex justify-between",children:[(0,b.jsx)(e.f,{variant:"ghost",size:"lg",onClick:()=>p(2),children:"Volver"}),(0,b.jsx)(e.f,{size:"lg",loading:M,disabled:!C.trim()||!E.trim()||!G.trim(),onClick:async function(){if(!A||!S)return;N(!0),P(null);let a=await j({serviceId:s,startsAt:A.startsAt,fullName:C.trim(),phone:E.trim(),plate:G.trim(),...I.trim()?{brand:I.trim()}:{},...K.trim()?{model:K.trim()}:{}});N(!1),a.success?(R(a.data),p(4)):P(a.error)},children:"Confirmar reserva"})]})]})]})]})}],24476)},87486,a=>{var b=a.i(43476),c=a.i(71645);let d=["neutral","info","success","warning","danger","purple"];function e({icon:a}){return Array.isArray(a)&&a.length>0&&a.every(a=>Array.isArray(a)&&"string"==typeof a[0])?(0,b.jsx)("svg",{viewBox:"0 0 24 24",fill:"none",focusable:"false",children:a.map(([a,{key:b,...d}],e)=>(0,c.createElement)(a,{...d,key:String(b??e),..."strokeWidth"in d?{strokeWidth:f}:null}))}):(0,b.jsx)(b.Fragment,{children:a})}let f=2,g=`
/* Colors as variables – override them on .ui-bdg (see Theming in the docs) */
.ui-bdg {
  --ui-bdg-neutral-bg: var(--aui-subtle, #f0f0f0);
  --ui-bdg-neutral-fg: #616161;
  --ui-bdg-neutral-dot: #a3a3a3;
  --ui-bdg-info-bg: var(--aui-info-soft, #eaf1ff);
  --ui-bdg-info-fg: var(--aui-info, #2456d6);
  --ui-bdg-success-bg: var(--aui-success-soft, #e6f6ed);
  --ui-bdg-success-fg: var(--aui-success, #1e8a4f);
  --ui-bdg-warning-bg: var(--aui-warning-soft, #fff1e0);
  --ui-bdg-warning-fg: var(--aui-warning, #b25e00);
  --ui-bdg-danger-bg: var(--aui-danger-soft, #fdecea);
  --ui-bdg-danger-fg: var(--aui-danger, #c4320a);
  --ui-bdg-purple-bg: #f4ebfd;
  --ui-bdg-purple-fg: #8a35d6;

  --bg: var(--ui-bdg-neutral-bg);
  --fg: var(--ui-bdg-neutral-fg);
  --dot: currentColor;
  --h: 20px;
  --pad: 8px;
  --lead: 6px;
  --mark: 12px;

  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 4px;
  box-sizing: border-box;
  max-width: 100%;
  height: var(--h);
  padding: 0 var(--pad);
  border-radius: 999px;
  background: var(--bg);
  color: var(--fg);
  font-family: var(--aui-font, "Inter", "InterVariable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
  font-size: 11px;
  font-weight: 500;
  line-height: 16px;
  letter-spacing: 0;
  white-space: nowrap;
  vertical-align: middle;
  font-variant-numeric: tabular-nums;
  -webkit-font-smoothing: antialiased;
}
.ui-bdg[data-size="md"] {
  --h: 22px;
  --pad: 9px;
  --lead: 7px;
  --mark: 13px;
  gap: 5px;
  font-size: 12px;
}
/* A dot or icon in front sits a little closer to the edge, so it looks as far in as the text on the other side */
.ui-bdg[data-lead] {
  padding-inline-start: var(--lead);
}

.ui-bdg[data-tone="neutral"] { --dot: var(--ui-bdg-neutral-dot); }
.ui-bdg[data-tone="info"] { --bg: var(--ui-bdg-info-bg); --fg: var(--ui-bdg-info-fg); }
.ui-bdg[data-tone="success"] { --bg: var(--ui-bdg-success-bg); --fg: var(--ui-bdg-success-fg); }
.ui-bdg[data-tone="warning"] { --bg: var(--ui-bdg-warning-bg); --fg: var(--ui-bdg-warning-fg); }
.ui-bdg[data-tone="danger"] { --bg: var(--ui-bdg-danger-bg); --fg: var(--ui-bdg-danger-fg); }
.ui-bdg[data-tone="purple"] { --bg: var(--ui-bdg-purple-bg); --fg: var(--ui-bdg-purple-fg); }

/* Long text ends in … instead of pushing the row wider */
.ui-bdg__label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ui-bdg__dot {
  position: relative;
  flex: none;
  width: 6px;
  height: 6px;
  margin: 0 1px;
  border-radius: 50%;
  background: var(--dot);
}
/* Live: a soft halo grows out of the dot and fades, over and over */
.ui-bdg__dot[data-live]::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--dot);
  animation: ui-bdg-live 1.8s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}
@keyframes ui-bdg-live {
  0% { transform: scale(1); opacity: 0.5; }
  70%, 100% { transform: scale(2.6); opacity: 0; }
}

.ui-bdg__icon {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--mark);
  height: var(--mark);
}
.ui-bdg__icon > svg,
.ui-bdg__icon > img {
  display: block;
  width: 100%;
  height: 100%;
}

/* Count: round, at least as wide as it is high, the number centred */
.ui-bdg[data-count] {
  justify-content: center;
  min-width: var(--h);
  padding: 0 6px;
}

@media (prefers-reduced-motion: reduce) {
  .ui-bdg__dot[data-live]::after {
    animation: none;
    opacity: 0;
  }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .ui-bdg {
  --ui-bdg-neutral-bg: var(--aui-subtle, #26262a);
  --ui-bdg-neutral-fg: #a1a1a6;
  --ui-bdg-neutral-dot: #6b6b72;
  --ui-bdg-info-bg: var(--aui-info-soft, #16243f);
  --ui-bdg-info-fg: var(--aui-info, #8ab4ff);
  --ui-bdg-success-bg: var(--aui-success-soft, #123020);
  --ui-bdg-success-fg: var(--aui-success, #5fc88a);
  --ui-bdg-warning-bg: var(--aui-warning-soft, #3a2610);
  --ui-bdg-warning-fg: var(--aui-warning, #ffb35c);
  --ui-bdg-danger-bg: var(--aui-danger-soft, #3b1c14);
  --ui-bdg-danger-fg: var(--aui-danger, #ff8a7a);
  --ui-bdg-purple-bg: #2a1c3d;
  --ui-bdg-purple-fg: #c9a2f5;
}
`;a.s(["Badge",0,function({tone:a="neutral",size:c="sm",dot:f,live:h,icon:i,count:j,max:k=99,className:l,children:m,...n}){var o,p;let q,r,s,t=d.includes(a)?a:"neutral",u="number"==typeof j&&Number.isFinite(j),v=u?null:h||f?"dot":null!=i&&!1!==i?"icon":null;return u||v||null!=m&&!1!==m&&""!==m?(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("style",{href:"ui-badge",precedence:"default",children:g}),(0,b.jsxs)("span",{className:["ui-bdg",l].filter(Boolean).join(" "),"data-tone":t,"data-size":"md"===c?"md":"sm","data-count":u?"":void 0,"data-lead":v??void 0,...n,children:["dot"===v&&(0,b.jsx)("span",{className:"ui-bdg__dot","data-live":h?"":void 0,"aria-hidden":"true"}),"icon"===v&&(0,b.jsx)("span",{className:"ui-bdg__icon","aria-hidden":"true",children:(0,b.jsx)(e,{icon:i})}),u?(o=j,p=k,q=Math.max(0,Math.floor(o)),r=Math.max(0,Math.floor(Number.isFinite(p)?p:99)),s=a=>new Intl.NumberFormat().format(a),q>r?`${s(r)}+`:s(q)):(0,b.jsx)("span",{className:"ui-bdg__label",children:m})]})]}):null}])},5455,a=>{var b=a.i(43476),c=a.i(71645);let d=`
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
`;a.s(["f",0,function({options:a,value:e,defaultValue:f,onChange:g,size:h="md",variant:i="tray",fullWidth:j=!1,kind:k="radio",disabled:l=!1,"aria-label":m,"aria-labelledby":n,className:o}){let p=(0,c.useMemo)(()=>{let b=new Set;return(Array.isArray(a)?a:[]).filter(a=>!(!a||null==a.value||b.has(String(a.value)))&&(b.add(String(a.value)),!0))},[a]),q="sm"===h||"lg"===h?h:"md",r="underline"===i?i:"tray",[s,t]=(0,c.useState)(()=>f??p.find(a=>!a.disabled)?.value),u=void 0!==e?e:s,v=(0,c.useRef)(null),w=(0,c.useRef)(null),x=(0,c.useRef)(null),y=(0,c.useRef)(null),z=(0,c.useRef)(u);z.current=u;let A=(0,c.useRef)(!1),B=(0,c.useRef)(0),C=(0,c.useRef)(void 0),D=(0,c.useRef)(null),E=()=>Array.from(x.current?.querySelectorAll(":scope > .ui-seg__opt")??[]),F=p.findIndex(a=>a.value===u),G=F>=0?F:p.findIndex(a=>!a.disabled),H=a=>{let b=p.find(b=>b.value===a);!b||b.disabled||l||a===z.current||(z.current=a,void 0===e&&t(a),g?.(a))},I=a=>{let b=x.current,c=y.current;if(!b||!c)return;let d=b.querySelector(":scope > .ui-seg__opt[data-active]");if(!d||!d.offsetWidth){c.style.opacity="0";return}let e=d.offsetLeft,f=d.offsetWidth;if("underline"===r){let a=d.firstElementChild;e+=a.offsetLeft,f=a.offsetWidth}let g=!c.dataset.ready||!a&&!A.current,h=parseFloat(c.style.left)||0;g||e===h||(c.dataset.dir=e>h?"right":"left"),g&&(c.style.transition="none"),c.style.opacity="1",c.style.left=`${e}px`,c.style.right=`${b.clientWidth-e-f}px`,g&&(c.dataset.ready="1",c.offsetWidth,c.style.transition="")},J=()=>{let a=w.current;if(!a)return;let b=a.scrollWidth-a.clientWidth;v.current?.toggleAttribute("data-overflow",b>1),a.style.setProperty("--ui-seg-fade-l",a.scrollLeft>1?"24px":"0px"),a.style.setProperty("--ui-seg-fade-r",a.scrollLeft<b-1?"24px":"0px")};(0,c.useLayoutEffect)(()=>{let a=x.current,b=w.current;if(!a||!b)return;let c=()=>{(()=>{let a=E(),b=a[0];if(!b||!x.current)return;let c=getComputedStyle(b),d=parseFloat(c.paddingLeft)+parseFloat(c.paddingRight),e=a.map(a=>a.firstElementChild.offsetWidth+d);j?(x.current.style.setProperty("--ui-seg-min",`${Math.max(...e)}px`),a.forEach(a=>a.style.width="")):a.forEach((a,b)=>a.style.width=`${e[b]}px`)})(),I(!1),J()};c();let d=requestAnimationFrame(()=>v.current?.setAttribute("data-ready","")),e=0,f=new ResizeObserver(()=>{cancelAnimationFrame(e),e=requestAnimationFrame(c)});return f.observe(b),f.observe(a),a.querySelectorAll(".ui-seg__opt, .ui-seg__content").forEach(a=>f.observe(a)),()=>{f.disconnect(),cancelAnimationFrame(e),cancelAnimationFrame(d)}},[p.length,j,r,q]),(0,c.useLayoutEffect)(()=>{if(C.current===u)return;let a=void 0===C.current;C.current=u,a||(A.current=!0,clearTimeout(B.current),B.current=window.setTimeout(()=>A.current=!1,440)),I(!a),(a=>{let b=w.current,c=x.current,d=c?.querySelector(":scope > .ui-seg__opt[data-active]");if(!b||!c||!d||b.scrollWidth<=b.clientWidth+1)return;let e=c.offsetLeft+d.offsetLeft-(b.clientWidth-d.offsetWidth)/2;b.scrollTo({left:Math.max(0,e),behavior:a?"smooth":"auto"})})(!a);let b=x.current;!a&&b&&b.contains(document.activeElement)&&E()[F]?.focus({preventScroll:!0})},[u]),(0,c.useEffect)(()=>()=>clearTimeout(B.current),[]);let K=a=>{let b=-1,c=1/0;return E().forEach((d,e)=>{let f=d.getBoundingClientRect(),g=a<f.left?f.left-a:a>f.right?a-f.right:0;g<c&&(c=g,b=e)}),p[b]},L=()=>{D.current=null,v.current?.removeAttribute("data-pressed")},M="tabs"===k;return(0,b.jsxs)("div",{ref:v,className:["ui-seg",o].filter(Boolean).join(" "),"data-size":q,"data-variant":r,"data-full":j||void 0,"data-disabled":l||void 0,children:[(0,b.jsx)("style",{href:"ui-segmented-control",precedence:"default",children:d}),(0,b.jsx)("div",{ref:w,className:"ui-seg__scroller",onScroll:J,children:(0,b.jsxs)("div",{ref:x,className:"ui-seg__track",role:M?"tablist":"radiogroup","aria-label":m,"aria-labelledby":n,"aria-disabled":l||void 0,"aria-orientation":M?"horizontal":void 0,onKeyDown:a=>{let b,c=p.filter(a=>!a.disabled);if(!c.length||l)return;let d=c.findIndex(a=>a.value===z.current);("radio"===k?["ArrowLeft","ArrowUp"]:["ArrowLeft"]).includes(a.key)?b=c[(d-1+c.length)%c.length]:("radio"===k?["ArrowRight","ArrowDown"]:["ArrowRight"]).includes(a.key)?b=c[(d+1)%c.length]:"Home"===a.key?b=c[0]:"End"===a.key&&(b=c[c.length-1]),b&&(a.preventDefault(),H(b.value),E()[p.indexOf(b)]?.focus())},onPointerDown:a=>{if(l||0!==a.button)return;let b=K(a.clientX);if(!b||b.disabled)return;let c="touch"===a.pointerType,d=!c||b.value===z.current;if(D.current={id:a.pointerId,touch:c,drag:d,x:a.clientX,moved:!1},d&&v.current?.setAttribute("data-pressed",""),!c){H(b.value);try{a.currentTarget.setPointerCapture(a.pointerId)}catch{}}},onPointerMove:a=>{let b=D.current;if(!b||b.id!==a.pointerId||!b.moved&&Math.abs(a.clientX-b.x)<(b.touch?8:3)||(b.moved=!0,!b.drag))return;let c=K(a.clientX);c&&!c.disabled&&H(c.value)},onPointerUp:a=>{let b=D.current;if(b&&b.id===a.pointerId){if(b.touch&&!b.moved){let b=K(a.clientX);b&&H(b.value)}L()}},onPointerCancel:L,onLostPointerCapture:L,children:[(0,b.jsx)("span",{ref:y,className:"ui-seg__pill","aria-hidden":"true"}),p.map((a,c)=>{let d,e=c===F,f=a.label??(a.icon?null:String(a.value)),g="number"==typeof(d=a.count)?Number.isFinite(d)?d.toLocaleString("en-US"):null:d;return(0,b.jsx)("button",{type:"button",className:"ui-seg__opt",role:M?"tab":"radio","aria-checked":M?void 0:e,"aria-selected":M?e:void 0,"aria-controls":M?a.controls:void 0,"aria-label":a.ariaLabel,"data-active":e||void 0,disabled:a.disabled||l,tabIndex:c===G?0:-1,onClick:()=>H(a.value),children:(0,b.jsxs)("span",{className:"ui-seg__content",children:[a.icon&&(0,b.jsx)("span",{className:"ui-seg__icon",onErrorCapture:a=>a.target.style.visibility="hidden",children:a.icon}),null!=f&&(0,b.jsxs)("span",{className:"ui-seg__label",dir:"auto",children:[(0,b.jsx)("span",{className:"ui-seg__text",children:f}),(0,b.jsx)("span",{className:"ui-seg__text ui-seg__text-bold","aria-hidden":"true",children:f})]}),null!=g&&""!==g&&(0,b.jsx)("span",{className:"ui-seg__count",children:g},String(g)),null!=a.badge&&(0,b.jsx)("span",{className:"ui-seg__badge",children:a.badge})]})},String(a.value))})]})})]})}])}]);})()