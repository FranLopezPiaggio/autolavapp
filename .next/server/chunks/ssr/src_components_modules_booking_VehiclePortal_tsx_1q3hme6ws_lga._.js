module.exports=[42044,a=>{"use strict";var b=a.i(87924),c=a.i(72131),d=a.i(83900),e=a.i(75384),f=a.i(86304);function g({title:a,text:c,action:d,icon:e=k,bare:f,tall:i,className:j,...m}){return(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("style",{href:"ui-empty-state",precedence:"default",children:l}),(0,b.jsxs)("div",{className:["ui-est",j].filter(Boolean).join(" "),"data-bare":f||void 0,"data-tall":i||void 0,...m,children:[null!=e&&!1!==e&&(0,b.jsx)("span",{className:"ui-est__icon","aria-hidden":"true",children:(0,b.jsx)(h,{icon:e})}),(0,b.jsx)("p",{className:"ui-est__title",children:a}),null!=c&&!1!==c&&(0,b.jsx)("p",{className:"ui-est__text",children:c}),null!=d&&!1!==d&&(0,b.jsx)("div",{className:"ui-est__action",children:d})]})]})}function h({icon:a}){return Array.isArray(a)&&a.length>0&&a.every(a=>Array.isArray(a)&&"string"==typeof a[0])?(0,b.jsx)("svg",{viewBox:"0 0 24 24",fill:"none",focusable:"false",children:a.map(([a,{key:b,...d}],e)=>(0,c.createElement)(a,{...d,key:String(b??e),..."strokeWidth"in d?{strokeWidth:i}:null}))}):(0,b.jsx)(b.Fragment,{children:a})}let i=1.75,j={stroke:"currentColor",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"1.5"},k=[["path",{d:"M8 17H16",...j}],["path",{d:"M8 13H12",...j}],["path",{d:"M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5M20 10.6569V14C20 17.7712 20 19.6569 18.8284 20.8284C17.6569 22 15.7712 22 12 22C8.22876 22 6.34315 22 5.17157 20.8284C4 19.6569 4 17.7712 4 14V9.45584C4 6.21082 4 4.58831 4.88607 3.48933C5.06508 3.26731 5.26731 3.06508 5.48933 2.88607C6.58831 2 8.21082 2 11.4558 2C12.1614 2 12.5141 2 12.8372 2.11401C12.9044 2.13772 12.9702 2.165 13.0345 2.19575C13.3436 2.34355 13.593 2.593 14.0919 3.09188L18.8284 7.82843C19.4065 8.40649 19.6955 8.69552 19.8478 9.06306C20 9.4306 20 9.83935 20 10.6569Z",...j}]],l=`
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
`;var m=a.i(5050);let n=(0,m.createServerReference)("40199121774a8b8acd661aa032cb794fdfed126c21",m.callServer,void 0,m.findSourceMapURL,"getVehiclePortalAction"),o={pendiente:"warning",confirmado:"info",en_proceso:"info",listo_para_retirar:"success",entregado:"neutral",cancelado:"danger"};a.s(["VehiclePortal",0,function({initialPlate:a=""}){let[h,i]=(0,c.useState)(a),[j,k]=(0,c.useState)(!1),[l,m]=(0,c.useState)(null);return(0,b.jsxs)("div",{className:"mx-auto max-w-4xl px-4 py-10",children:[(0,b.jsx)(f.Badge,{tone:"warning",dot:!0,children:"Portal del vehículo"}),(0,b.jsx)("h1",{className:"racing-title mt-4 text-3xl sm:text-5xl",children:"Mi vehículo"}),(0,b.jsx)("p",{className:"mt-3 text-sm text-[#A1A1AA]",children:"Consultá el estado actual, historial de turnos y avisos por patente."}),(0,b.jsxs)("form",{className:"racing-card mt-8 flex flex-col gap-4 p-5 sm:flex-row sm:items-end",onSubmit:a=>{a.preventDefault(),async function(){k(!0),m(await n(h.trim())),k(!1)}()},children:[(0,b.jsx)("div",{className:"flex-1",children:(0,b.jsx)(e.f,{label:"Patente / Dominio",value:h,onChange:a=>i(a.target.value.toUpperCase()),placeholder:"AA123BC",maxLength:10,required:!0,size:"lg"})}),(0,b.jsx)(d.f,{type:"submit",size:"lg",loading:j,children:"Consultar"})]}),l&&!l.success&&(0,b.jsx)("div",{className:"t-input is-error is-shaking mt-6 rounded-lg border border-[var(--site-primary)] bg-[var(--site-primary)]/10 p-4 text-sm",children:(0,b.jsx)("p",{className:"t-error-msg",children:l.error})}),l?.success&&(0,b.jsxs)("div",{className:"mt-8 space-y-6",children:[(0,b.jsxs)("div",{className:"racing-card flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-[var(--site-accent)] p-5",children:[(0,b.jsxs)("div",{children:[(0,b.jsx)("span",{className:"text-xs uppercase tracking-widest text-[#A1A1AA]",children:"Vehículo"}),(0,b.jsx)("p",{className:"racing-title text-2xl",children:l.data.plate}),(0,b.jsx)("p",{className:"text-sm text-[#A1A1AA]",children:[l.data.brand,l.data.model].filter(Boolean).join(" ")})]}),l.data.appointments[0]&&(0,b.jsx)(f.Badge,{tone:o[l.data.appointments[0].status]??"neutral",live:!0,dot:!0,children:l.data.appointments[0].status.replaceAll("_"," ")})]}),(0,b.jsxs)("section",{children:[(0,b.jsx)("h2",{className:"racing-title text-xl",children:"Historial de turnos"}),0===l.data.appointments.length?(0,b.jsx)(g,{className:"mt-4",title:"Sin turnos",text:"Este vehículo todavía no tiene reservas registradas."}):(0,b.jsx)("div",{className:"mt-4 space-y-2",children:l.data.appointments.map(a=>(0,b.jsxs)("div",{className:"racing-card flex flex-wrap items-center justify-between gap-3 p-4",children:[(0,b.jsxs)("div",{children:[(0,b.jsx)("p",{className:"font-bold",children:a.serviceName}),(0,b.jsx)("p",{className:"text-xs text-[#A1A1AA]",children:new Date(a.startsAt).toLocaleString("es-AR",{dateStyle:"medium",timeStyle:"short"})})]}),(0,b.jsx)(f.Badge,{tone:o[a.status]??"neutral",children:a.status.replaceAll("_"," ")})]},a.id))})]}),l.data.notices.length>0&&(0,b.jsxs)("section",{children:[(0,b.jsx)("h2",{className:"racing-title text-xl",children:"Avisos"}),(0,b.jsx)("div",{className:"mt-4 space-y-2",children:l.data.notices.map((a,c)=>(0,b.jsx)("p",{className:"racing-card p-4 text-sm text-[#D4D4D8]",children:a},`${c}-${a}`))})]})]})]})}],42044)}];

//# sourceMappingURL=src_components_modules_booking_VehiclePortal_tsx_1q3hme6ws_lga._.js.map