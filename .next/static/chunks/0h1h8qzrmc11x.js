(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,60392,a=>{var b=a.i(43476),c=a.i(71645),d=a.i(67688),e=a.i(3406),f=a.i(87486),g=a.i(12505),h=a.i(95187);let i=(0,h.createServerReference)("40199121774a8b8acd661aa032cb794fdfed126c21",h.callServer,void 0,h.findSourceMapURL,"getVehiclePortalAction"),j={pendiente:"warning",confirmado:"info",en_proceso:"info",listo_para_retirar:"success",entregado:"neutral",cancelado:"danger"};a.s(["VehiclePortal",0,function({initialPlate:a=""}){let[h,k]=(0,c.useState)(a),[l,m]=(0,c.useState)(!1),[n,o]=(0,c.useState)(null);return(0,b.jsxs)("div",{className:"mx-auto max-w-4xl px-4 py-10",children:[(0,b.jsx)(f.Badge,{tone:"warning",dot:!0,children:"Portal del vehículo"}),(0,b.jsx)("h1",{className:"racing-title mt-4 text-3xl sm:text-5xl",children:"Mi vehículo"}),(0,b.jsx)("p",{className:"mt-3 text-sm text-[#A1A1AA]",children:"Consultá el estado actual, historial de turnos y avisos por patente."}),(0,b.jsxs)("form",{className:"racing-card mt-8 flex flex-col gap-4 p-5 sm:flex-row sm:items-end",onSubmit:a=>{a.preventDefault(),async function(){m(!0),o(await i(h.trim())),m(!1)}()},children:[(0,b.jsx)("div",{className:"flex-1",children:(0,b.jsx)(e.f,{label:"Patente / Dominio",value:h,onChange:a=>k(a.target.value.toUpperCase()),placeholder:"AA123BC",maxLength:10,required:!0,size:"lg"})}),(0,b.jsx)(d.f,{type:"submit",size:"lg",loading:l,children:"Consultar"})]}),n&&!n.success&&(0,b.jsx)("div",{className:"t-input is-error is-shaking mt-6 rounded-lg border border-[var(--site-primary)] bg-[var(--site-primary)]/10 p-4 text-sm",children:(0,b.jsx)("p",{className:"t-error-msg",children:n.error})}),n?.success&&(0,b.jsxs)("div",{className:"mt-8 space-y-6",children:[(0,b.jsxs)("div",{className:"racing-card flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-[var(--site-accent)] p-5",children:[(0,b.jsxs)("div",{children:[(0,b.jsx)("span",{className:"text-xs uppercase tracking-widest text-[#A1A1AA]",children:"Vehículo"}),(0,b.jsx)("p",{className:"racing-title text-2xl",children:n.data.plate}),(0,b.jsx)("p",{className:"text-sm text-[#A1A1AA]",children:[n.data.brand,n.data.model].filter(Boolean).join(" ")})]}),n.data.appointments[0]&&(0,b.jsx)(f.Badge,{tone:j[n.data.appointments[0].status]??"neutral",live:!0,dot:!0,children:n.data.appointments[0].status.replaceAll("_"," ")})]}),(0,b.jsxs)("section",{children:[(0,b.jsx)("h2",{className:"racing-title text-xl",children:"Historial de turnos"}),0===n.data.appointments.length?(0,b.jsx)(g.f,{className:"mt-4",title:"Sin turnos",text:"Este vehículo todavía no tiene reservas registradas."}):(0,b.jsx)("div",{className:"mt-4 space-y-2",children:n.data.appointments.map(a=>(0,b.jsxs)("div",{className:"racing-card flex flex-wrap items-center justify-between gap-3 p-4",children:[(0,b.jsxs)("div",{children:[(0,b.jsx)("p",{className:"font-bold",children:a.serviceName}),(0,b.jsx)("p",{className:"text-xs text-[#A1A1AA]",children:new Date(a.startsAt).toLocaleString("es-AR",{dateStyle:"medium",timeStyle:"short"})})]}),(0,b.jsx)(f.Badge,{tone:j[a.status]??"neutral",children:a.status.replaceAll("_"," ")})]},a.id))})]}),n.data.notices.length>0&&(0,b.jsxs)("section",{children:[(0,b.jsx)("h2",{className:"racing-title text-xl",children:"Avisos"}),(0,b.jsx)("div",{className:"mt-4 space-y-2",children:n.data.notices.map((a,c)=>(0,b.jsx)("p",{className:"racing-card p-4 text-sm text-[#D4D4D8]",children:a},`${c}-${a}`))})]})]})]})}],60392)},87486,a=>{var b=a.i(43476),c=a.i(71645);let d=["neutral","info","success","warning","danger","purple"];function e({icon:a}){return Array.isArray(a)&&a.length>0&&a.every(a=>Array.isArray(a)&&"string"==typeof a[0])?(0,b.jsx)("svg",{viewBox:"0 0 24 24",fill:"none",focusable:"false",children:a.map(([a,{key:b,...d}],e)=>(0,c.createElement)(a,{...d,key:String(b??e),..."strokeWidth"in d?{strokeWidth:f}:null}))}):(0,b.jsx)(b.Fragment,{children:a})}let f=2,g=`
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
`;a.s(["Badge",0,function({tone:a="neutral",size:c="sm",dot:f,live:h,icon:i,count:j,max:k=99,className:l,children:m,...n}){var o,p;let q,r,s,t=d.includes(a)?a:"neutral",u="number"==typeof j&&Number.isFinite(j),v=u?null:h||f?"dot":null!=i&&!1!==i?"icon":null;return u||v||null!=m&&!1!==m&&""!==m?(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("style",{href:"ui-badge",precedence:"default",children:g}),(0,b.jsxs)("span",{className:["ui-bdg",l].filter(Boolean).join(" "),"data-tone":t,"data-size":"md"===c?"md":"sm","data-count":u?"":void 0,"data-lead":v??void 0,...n,children:["dot"===v&&(0,b.jsx)("span",{className:"ui-bdg__dot","data-live":h?"":void 0,"aria-hidden":"true"}),"icon"===v&&(0,b.jsx)("span",{className:"ui-bdg__icon","aria-hidden":"true",children:(0,b.jsx)(e,{icon:i})}),u?(o=j,p=k,q=Math.max(0,Math.floor(o)),r=Math.max(0,Math.floor(Number.isFinite(p)?p:99)),s=a=>new Intl.NumberFormat().format(a),q>r?`${s(r)}+`:s(q)):(0,b.jsx)("span",{className:"ui-bdg__label",children:m})]})]}):null}])},12505,a=>{var b=a.i(43476),c=a.i(71645);function d({icon:a}){return Array.isArray(a)&&a.length>0&&a.every(a=>Array.isArray(a)&&"string"==typeof a[0])?(0,b.jsx)("svg",{viewBox:"0 0 24 24",fill:"none",focusable:"false",children:a.map(([a,{key:b,...d}],f)=>(0,c.createElement)(a,{...d,key:String(b??f),..."strokeWidth"in d?{strokeWidth:e}:null}))}):(0,b.jsx)(b.Fragment,{children:a})}let e=1.75,f={stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"1.5"},g=[["path",{d:"M8 17H16",...f}],["path",{d:"M8 13H12",...f}],["path",{d:"M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5M20 10.6569V14C20 17.7712 20 19.6569 18.8284 20.8284C17.6569 22 15.7712 22 12 22C8.22876 22 6.34315 22 5.17157 20.8284C4 19.6569 4 17.7712 4 14V9.45584C4 6.21082 4 4.58831 4.88607 3.48933C5.06508 3.26731 5.26731 3.06508 5.48933 2.88607C6.58831 2 8.21082 2 11.4558 2C12.1614 2 12.5141 2 12.8372 2.11401C12.9044 2.13772 12.9702 2.165 13.0345 2.19575C13.3436 2.34355 13.593 2.593 14.0919 3.09188L18.8284 7.82843C19.4065 8.40649 19.6955 8.69552 19.8478 9.06306C20 9.4306 20 9.83935 20 10.6569Z",...f}]],h=`
/* Colors as variables – override them on .ui-est (see Theming in the docs) */
.ui-est {
  --ui-est-title: var(--aui-ink, #171717);
  --ui-est-text: var(--aui-muted, #737373);
  --ui-est-icon: var(--aui-muted, #737373);
  --ui-est-tile: var(--aui-surface, #ffffff);
  --ui-est-tile-line: var(--aui-border, #e5e5e5);
  --ui-est-tile-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
  --ui-est-frame: #fafafa;
  --ui-est-line: var(--aui-border, #e5e5e5);

  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
  min-width: 0;
  padding: 48px 24px 52px;
  border: 1px dashed var(--ui-est-line);
  border-radius: calc(var(--aui-radius, 12px) + 4px);
  background: var(--ui-est-frame);
  font-family: var(--aui-font, "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
  font-size: 14px;
  line-height: 21px;
  letter-spacing: -0.01em;
  text-align: center;
  -webkit-font-smoothing: antialiased;
}
/* bare: no frame – the panel or page around it is the frame */
.ui-est[data-bare] {
  padding: 0;
  border: 0;
  background: none;
}
/* tall: fills its parent's height, the content in the middle */
.ui-est[data-tall] {
  justify-content: center;
  min-height: 100%;
}

/* The icon on a small white card */
.ui-est__icon {
  display: grid;
  place-items: center;
  flex: none;
  box-sizing: border-box;
  width: 44px;
  height: 44px;
  border: 1px solid var(--ui-est-tile-line);
  border-radius: 12px;
  background: var(--ui-est-tile);
  box-shadow: var(--ui-est-tile-shadow);
  color: var(--ui-est-icon);
}
.ui-est__icon > svg,
.ui-est__icon > img {
  display: block;
  width: 20px;
  height: 20px;
}
.ui-est__title {
  max-width: 100%;
  margin: 0;
  font-weight: 500;
  color: var(--ui-est-title);
  overflow-wrap: anywhere;
}
.ui-est__icon + .ui-est__title { margin-top: 16px; }
.ui-est__text {
  max-width: 430px;
  margin: 4px 0 0;
  font-size: 13.5px;
  line-height: 20px;
  color: var(--ui-est-text);
  text-wrap: balance;
  overflow-wrap: anywhere;
}
.ui-est__action {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 20px;
}

/* Small screens: a tighter frame */
@media (max-width: 560px) {
  .ui-est:not([data-bare]) {
    padding: 36px 18px 40px;
  }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .ui-est {
  --ui-est-title: var(--aui-ink, #ededed);
  --ui-est-text: var(--aui-muted, #8f8f8f);
  --ui-est-icon: var(--aui-muted, #8f8f8f);
  --ui-est-tile: var(--aui-surface, #232326);
  --ui-est-tile-line: var(--aui-border, rgba(255, 255, 255, 0.1));
  --ui-est-tile-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
  --ui-est-frame: rgba(255, 255, 255, 0.02);
  --ui-est-line: var(--aui-border, rgba(255, 255, 255, 0.12));
}
`;a.s(["f",0,function({title:a,text:c,action:e,icon:f=g,bare:i,tall:j,className:k,...l}){return(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("style",{href:"ui-empty-state",precedence:"default",children:h}),(0,b.jsxs)("div",{className:["ui-est",k].filter(Boolean).join(" "),"data-bare":i||void 0,"data-tall":j||void 0,...l,children:[null!=f&&!1!==f&&(0,b.jsx)("span",{className:"ui-est__icon","aria-hidden":"true",children:(0,b.jsx)(d,{icon:f})}),(0,b.jsx)("p",{className:"ui-est__title",children:a}),null!=c&&!1!==c&&(0,b.jsx)("p",{className:"ui-est__text",children:c}),null!=e&&!1!==e&&(0,b.jsx)("div",{className:"ui-est__action",children:e})]})]})}])}]);})()