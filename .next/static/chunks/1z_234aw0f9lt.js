(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,23450,a=>{var b=a.i(43476),c=a.i(71645),d=a.i(22016),e=a.i(67688),f=a.i(87486),g=a.i(5455);function h({label:a,description:d,placement:e="start",size:f="md",className:g,id:j,disabled:k,ref:l,"aria-describedby":m,...n}){let o=(0,c.useId)(),p=j??`${o}-input`,q=`${o}-desc`;return(0,b.jsxs)("div",{className:["ui-sw",g].filter(Boolean).join(" "),"data-placement":"end"===e?"end":"start","data-size":"sm"===f?"sm":"md","data-disabled":k||void 0,children:[(0,b.jsx)("style",{href:"ui-switch",precedence:"default",children:i}),(0,b.jsxs)("label",{className:"ui-sw__row",htmlFor:p,children:[(0,b.jsxs)("span",{className:"ui-sw__control",children:[(0,b.jsx)("input",{...n,ref:l,id:p,type:"checkbox",role:"switch",className:"ui-sw__input",disabled:k,"aria-describedby":[m,d?q:null].filter(Boolean).join(" ")||void 0}),(0,b.jsx)("span",{className:"ui-sw__track","aria-hidden":"true",children:(0,b.jsx)("span",{className:"ui-sw__thumb"})})]}),(null!=a||null!=d)&&(0,b.jsxs)("span",{className:"ui-sw__text",children:[null!=a&&(0,b.jsx)("span",{className:"ui-sw__label",children:a}),null!=d&&(0,b.jsx)("span",{className:"ui-sw__desc",id:q,children:d})]})]})]})}let i=`
/* Colors and motion as variables – override them on .ui-sw (see Theming in the docs) */
.ui-sw {
  --ui-sw-ink: var(--aui-ink, #171717);
  --ui-sw-subtle: var(--aui-muted, #8f8f8f);
  --ui-sw-off: #e2e2e2;
  --ui-sw-off-hover: #d4d4d8;
  --ui-sw-on: var(--aui-primary, #171717);
  --ui-sw-on-hover: #2e2e2e;
  --ui-sw-thumb: #ffffff;
  --ui-sw-thumb-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  --ui-sw-focus: var(--aui-focus, rgba(0, 96, 226, 0.7));
  --ui-sw-ease: cubic-bezier(0.22, 1, 0.36, 1);

  /* The track: --w \xd7 --h, the thumb --h minus 4px */
  --w: 32px;
  --h: 20px;

  min-width: 0;
  font-family: var(--aui-font, "Inter", "InterVariable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
  font-size: 13.5px;
  line-height: 20px;
  color: var(--ui-sw-ink);
  -webkit-font-smoothing: antialiased;
}
.ui-sw[data-size="sm"] { --w: 26px; --h: 16px; }

.ui-sw__row { display: flex; align-items: flex-start; gap: 10px; min-width: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; }
/* At the end: the text first, the switch on the far right */
.ui-sw[data-placement="end"] .ui-sw__row { flex-direction: row-reverse; justify-content: space-between; gap: 16px; }
.ui-sw[data-disabled] .ui-sw__row { cursor: not-allowed; opacity: 0.5; }

/* The switch sits on the first line of the label, centered on it */
.ui-sw__control { position: relative; display: grid; flex: none; place-items: center; height: max(var(--h), 20px); }
.ui-sw__input { position: absolute; inset: -6px; width: calc(100% + 12px); height: calc(100% + 12px); margin: 0; opacity: 0; cursor: inherit; }
.ui-sw__track {
  position: relative;
  display: block;
  width: var(--w);
  height: var(--h);
  border-radius: 999px;
  background: var(--ui-sw-off);
  pointer-events: none;
  transition: background-color 200ms ease;
}
.ui-sw__thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: calc(var(--h) - 4px);
  height: calc(var(--h) - 4px);
  border-radius: 999px;
  background: var(--ui-sw-thumb);
  box-shadow: var(--ui-sw-thumb-shadow);
  transition: transform 260ms var(--ui-sw-ease), width 160ms var(--ui-sw-ease);
}
.ui-sw__row:hover .ui-sw__input:not(:disabled):not(:checked) + .ui-sw__track { background: var(--ui-sw-off-hover); }
.ui-sw__input:checked + .ui-sw__track { background: var(--ui-sw-on); }
.ui-sw__row:hover .ui-sw__input:not(:disabled):checked + .ui-sw__track { background: var(--ui-sw-on-hover); }
.ui-sw__input:checked + .ui-sw__track .ui-sw__thumb { transform: translateX(calc(var(--w) - var(--h))); }
/* Pressed: the thumb stretches toward where it's going */
.ui-sw__input:active:not(:disabled) + .ui-sw__track .ui-sw__thumb { width: calc(var(--h) + 1px); }
.ui-sw__input:active:not(:disabled):checked + .ui-sw__track .ui-sw__thumb { transform: translateX(calc(var(--w) - var(--h) - 5px)); }
.ui-sw__input:focus-visible + .ui-sw__track { outline: 2px solid var(--ui-sw-focus); outline-offset: 2px; }

.ui-sw__text { display: grid; flex: 1; min-width: 0; }
.ui-sw__label { color: var(--ui-sw-ink); overflow-wrap: anywhere; }
.ui-sw__desc { font-size: 12.5px; line-height: 17px; color: var(--ui-sw-subtle); overflow-wrap: anywhere; }

/* Touch screens: a bigger switch and 15px text */
@media (pointer: coarse) {
  .ui-sw { --w: 40px; --h: 24px; font-size: 15px; line-height: 22px; }
  .ui-sw[data-size="sm"] { --w: 34px; --h: 20px; }
  .ui-sw__control { height: max(var(--h), 22px); }
}

@media (prefers-reduced-motion: reduce) {
  .ui-sw__track, .ui-sw__thumb { transition-duration: 1ms; }
}

/* Dark mode: follows a .dark class or data-theme="dark" on any ancestor, e.g. <html> */
:where(.dark, [data-theme="dark"]) .ui-sw {
  --ui-sw-ink: var(--aui-ink, #ededed);
  --ui-sw-subtle: var(--aui-muted, #8b8b92);
  --ui-sw-off: #3a3a3f;
  --ui-sw-off-hover: #46464c;
  --ui-sw-on: var(--aui-primary, #ededed);
  --ui-sw-on-hover: #d4d4d8;
  --ui-sw-thumb: #ffffff;
  --ui-sw-focus: var(--aui-focus, rgba(77, 141, 255, 0.8));
}
:where(.dark, [data-theme="dark"]) .ui-sw__input:checked + .ui-sw__track .ui-sw__thumb { background: #161618; box-shadow: none; }
`;var j=a.i(3406),k=a.i(12505),l=a.i(95187);let m=(0,l.createServerReference)("40856ead1fb572b938c423a2894cacc3118cf74673",l.callServer,void 0,l.findSourceMapURL,"sendNoticeAction"),n=(0,l.createServerReference)("4026e89dbb04700bbb84085bb757ab857b28386e55",l.callServer,void 0,l.findSourceMapURL,"setBayBlockedAction"),o=(0,l.createServerReference)("40cf2beed710d12c24c1fa61074271a230fa9a281e",l.callServer,void 0,l.findSourceMapURL,"transitionStatusAction"),p=(0,l.createServerReference)("40b8d9de64f7d31e3f0cb7c07ec2b5851aef335b22",l.callServer,void 0,l.findSourceMapURL,"updateTemplateAction"),q={pendiente:"warning",confirmado:"info",en_proceso:"info",listo_para_retirar:"success",entregado:"neutral",cancelado:"danger"},r={pendiente:{label:"Confirmar",to:"confirmado"},confirmado:{label:"Iniciar",to:"en_proceso"},en_proceso:{label:"Listo para retirar",to:"listo_para_retirar"},listo_para_retirar:{label:"Entregado",to:"entregado"}},s=Array.from({length:22},(a,b)=>8+.5*b);function t(a){return new Date(a).toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit"})}a.s(["AdminDashboard",0,function({data:a}){let[i,l]=(0,c.useState)("agenda"),[u,v]=(0,c.useState)(null),[w,x]=(0,c.useState)(null),[y,z]=(0,c.useState)(a.templates[0]?.key??"booking_confirmed"),[A,B]=(0,c.useState)(a.templates[0]?.body??""),[C,D]=(0,c.useTransition)();function E(a,b){D(async()=>{let c=await a();v(c.success?{kind:"ok",text:b}:{kind:"error",text:c.error??"Error"})})}return(0,b.jsxs)("div",{className:"mx-auto max-w-6xl px-4 py-10",children:[(0,b.jsxs)("div",{className:"flex flex-wrap items-end justify-between gap-4",children:[(0,b.jsxs)("div",{children:[(0,b.jsxs)(f.Badge,{tone:"danger",dot:!0,children:["Operación · ",a.day]}),(0,b.jsx)("h1",{className:"racing-title mt-3 text-3xl sm:text-5xl",children:"Dashboard Admin"})]}),(0,b.jsxs)("div",{className:"flex flex-wrap gap-2",children:[(0,b.jsxs)("span",{className:"racing-card px-3 py-2 text-xs font-bold uppercase",children:["Turnos ",(0,b.jsx)("b",{className:"bay-number ml-1",children:a.kpis.total})]}),(0,b.jsxs)("span",{className:"racing-card px-3 py-2 text-xs font-bold uppercase",children:["En proceso ",(0,b.jsx)("b",{className:"bay-number ml-1",children:a.kpis.enProceso})]}),(0,b.jsxs)("span",{className:"racing-card px-3 py-2 text-xs font-bold uppercase",children:["Listos ",(0,b.jsx)("b",{className:"bay-number ml-1",children:a.kpis.listos})]})]})]}),(0,b.jsx)("div",{className:"mt-8",children:(0,b.jsx)(g.f,{"aria-label":"Secciones del dashboard",kind:"tabs",value:i,onChange:l,options:[{value:"agenda",label:"Agenda",controls:"panel-agenda"},{value:"bahias",label:"Bahías",controls:"panel-bahias"},{value:"crm",label:"CRM",controls:"panel-crm"},{value:"avisos",label:"Avisos",controls:"panel-avisos"}]})}),"agenda"===i&&(0,b.jsx)("section",{id:"panel-agenda",className:"mt-6 space-y-3",children:0===a.agenda.length?(0,b.jsx)(k.f,{title:"Agenda vacía",text:"No hay turnos para este día.",action:(0,b.jsx)(d.default,{href:"/reservar",className:"btn-racing btn-racing--primary",children:"Crear reserva"})}):a.agenda.map(a=>{let c=r[a.status];return(0,b.jsxs)("article",{className:"racing-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between",children:[(0,b.jsxs)("div",{className:"flex items-start gap-4",children:[(0,b.jsx)("span",{className:"bay-number text-2xl",children:t(a.startsAt)}),(0,b.jsxs)("div",{children:[(0,b.jsxs)("p",{className:"font-bold",children:[a.serviceName," · ",a.plate]}),(0,b.jsxs)("p",{className:"text-xs text-[#A1A1AA]",children:[a.clientName," · ",a.bayName," · ",a.vehicleLabel]})]})]}),(0,b.jsxs)("div",{className:"flex flex-wrap items-center gap-2",children:[(0,b.jsx)(f.Badge,{tone:q[a.status],live:"en_proceso"===a.status,dot:!0,children:a.status.replaceAll("_"," ")}),c&&(0,b.jsx)(e.f,{size:"lg",loading:C,onClick:()=>E(()=>o({appointmentId:a.id,to:c.to}),`Turno ${a.plate} → ${c.label}`),children:c.label}),(0,b.jsx)(e.f,{variant:"ghost",size:"lg",loading:C,onClick:()=>{E(async()=>{let b=await m({templateKey:"listo_para_retirar"===a.status?"appointment_ready":"booking_confirmed",recipient:a.phone,channel:"whatsapp",clientId:a.clientId,appointmentId:a.id,variables:{"{nombre}":a.clientName,"{vehiculo}":a.vehicleLabel||"Vehículo","{patente}":a.plate,"{servicio}":a.serviceName,"{hora}":t(a.startsAt)}});return b.success?x(b.data.link??null):x(null),b},`Aviso registrado en messages para ${a.plate}`)},children:"Avisar"})]})]},a.id)})}),"bahias"===i&&(0,b.jsx)("section",{id:"panel-bahias",className:"mt-6 grid gap-4 md:grid-cols-3",children:a.bays.map((c,d)=>{let e=a.agenda.filter(a=>a.bayId===c.id);return(0,b.jsxs)("div",{className:"racing-card p-5",children:[(0,b.jsxs)("div",{className:"flex items-start justify-between gap-2",children:[(0,b.jsxs)("div",{children:[(0,b.jsxs)("span",{className:"bay-number text-xs",children:["BAHÍA 0",d+1]}),(0,b.jsx)("h2",{className:"racing-title text-xl",children:c.name}),(0,b.jsx)("p",{className:"text-xs uppercase tracking-wider text-[#A1A1AA]",children:c.category.replaceAll("_"," ")})]}),(0,b.jsx)(h,{"aria-label":`Bloquear ${c.name}`,checked:!c.blocked,onChange:a=>E(()=>n({bayId:c.id,blocked:!a.target.checked}),`${c.name} ${a.target.checked?"liberada":"bloqueada"}`)})]}),(0,b.jsx)(f.Badge,{tone:c.blocked?"danger":"success",dot:!0,className:"mt-3",children:c.blocked?"Bloqueada":"Disponible"}),(0,b.jsx)("div",{className:"mt-4 grid grid-cols-4 gap-1","aria-label":`Disponibilidad de ${c.name}`,children:s.map(a=>{let d=e.some(b=>{let c=new Date(b.startsAt),d=new Date(b.endsAt);return c.getHours()+c.getMinutes()/60<=a&&a<d.getHours()+d.getMinutes()/60});return(0,b.jsx)("span",{title:`${String(Math.floor(a)).padStart(2,"0")}:${a%1?"30":"00"}`,className:`h-4 rounded-sm ${d?"bg-[var(--site-primary)]":c.blocked?"bg-[#2A2A2E]":"bg-[var(--site-accent)]/30"}`},a)})}),(0,b.jsxs)("p",{className:"mt-3 text-xs text-[#A1A1AA]",children:[e.length," turnos en el día"]})]},c.id)})}),"crm"===i&&(0,b.jsx)("section",{id:"panel-crm",className:"mt-6 space-y-3",children:a.clients.map(a=>(0,b.jsxs)("div",{className:"racing-card p-4",children:[(0,b.jsxs)("div",{className:"flex flex-wrap items-center justify-between gap-2",children:[(0,b.jsx)("p",{className:"font-bold",children:a.fullName}),(0,b.jsx)("span",{className:"text-xs text-[#A1A1AA]",children:a.phone})]}),(0,b.jsx)("div",{className:"mt-3 flex flex-wrap gap-2",children:a.vehicles.map(a=>(0,b.jsxs)(f.Badge,{tone:"neutral",children:[a.plate," ",a.brand??""," ",a.model??""]},a.id))})]},a.id))}),"avisos"===i&&(0,b.jsxs)("section",{id:"panel-avisos",className:"mt-6 grid gap-4 lg:grid-cols-2",children:[(0,b.jsxs)("div",{className:"racing-card p-5",children:[(0,b.jsx)("h2",{className:"racing-title text-xl",children:"Plantillas editables"}),(0,b.jsx)("div",{className:"mt-4 flex flex-wrap gap-2",children:a.templates.map(a=>(0,b.jsx)("button",{type:"button",onClick:()=>{z(a.key),B(a.body)},className:`t-press min-h-11 rounded-lg border px-3 text-xs font-bold ${y===a.key?"border-[var(--site-primary)] bg-[var(--site-primary)]/10":"border-[#2A2A2E]"}`,children:a.name},a.key))}),(0,b.jsx)("div",{className:"mt-4",children:(0,b.jsx)(j.f,{label:`Cuerpo \xb7 ${y}`,value:A,onChange:a=>B(a.target.value),size:"lg"})}),(0,b.jsx)(e.f,{className:"mt-4",size:"lg",loading:C,onClick:()=>{let b=a.templates.find(a=>a.key===y);E(()=>p({key:y,name:b?.name??y,body:A}),"Plantilla guardada")},children:"Guardar plantilla"}),w&&(0,b.jsx)("a",{href:w,target:"_blank",rel:"noreferrer",className:"btn-racing btn-racing--signal mt-4",children:"Abrir último aviso en WhatsApp"})]}),(0,b.jsxs)("div",{className:"racing-card p-5",children:[(0,b.jsx)("h2",{className:"racing-title text-xl",children:"Avisos registrados (messages)"}),(0,b.jsx)("div",{className:"mt-4 max-h-96 space-y-2 overflow-y-auto",children:0===a.messages.length?(0,b.jsx)("p",{className:"text-sm text-[#A1A1AA]",children:"Todavía no se registraron avisos hoy."}):a.messages.map(a=>(0,b.jsxs)("div",{className:"rounded-lg border border-[#2A2A2E] p-3 text-sm",children:[(0,b.jsxs)("div",{className:"flex items-center justify-between gap-2",children:[(0,b.jsx)(f.Badge,{tone:"enviado"===a.status?"success":"warning",children:a.status}),(0,b.jsxs)("span",{className:"text-xs text-[#A1A1AA]",children:[a.channel," · ",a.recipient]})]}),(0,b.jsx)("p",{className:"mt-2 text-[#D4D4D8]",children:a.body})]},a.id))})]})]}),u&&(0,b.jsx)("div",{className:`t-toast is-open fixed bottom-5 right-5 z-50 max-w-sm rounded-lg border p-4 text-sm shadow-xl ${"ok"===u.kind?"border-[var(--site-success)] bg-[#141416]":"border-[var(--site-primary)] bg-[#141416]"}`,children:u.text})]})}],23450)},87486,a=>{var b=a.i(43476),c=a.i(71645);let d=["neutral","info","success","warning","danger","purple"];function e({icon:a}){return Array.isArray(a)&&a.length>0&&a.every(a=>Array.isArray(a)&&"string"==typeof a[0])?(0,b.jsx)("svg",{viewBox:"0 0 24 24",fill:"none",focusable:"false",children:a.map(([a,{key:b,...d}],e)=>(0,c.createElement)(a,{...d,key:String(b??e),..."strokeWidth"in d?{strokeWidth:f}:null}))}):(0,b.jsx)(b.Fragment,{children:a})}let f=2,g=`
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
`;a.s(["f",0,function({title:a,text:c,action:e,icon:f=g,bare:i,tall:j,className:k,...l}){return(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("style",{href:"ui-empty-state",precedence:"default",children:h}),(0,b.jsxs)("div",{className:["ui-est",k].filter(Boolean).join(" "),"data-bare":i||void 0,"data-tall":j||void 0,...l,children:[null!=f&&!1!==f&&(0,b.jsx)("span",{className:"ui-est__icon","aria-hidden":"true",children:(0,b.jsx)(d,{icon:f})}),(0,b.jsx)("p",{className:"ui-est__title",children:a}),null!=c&&!1!==c&&(0,b.jsx)("p",{className:"ui-est__text",children:c}),null!=e&&!1!==e&&(0,b.jsx)("div",{className:"ui-est__action",children:e})]})]})}])},5455,a=>{var b=a.i(43476),c=a.i(71645);let d=`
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