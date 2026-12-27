module.exports=[64408,a=>{"use strict";var b=a.i(87924),c=a.i(72131),d=a.i(38246),e=a.i(83900),f=a.i(86304),g=a.i(87410);function h({label:a,description:d,placement:e="start",size:f="md",className:g,id:j,disabled:k,ref:l,"aria-describedby":m,...n}){let o=(0,c.useId)(),p=j??`${o}-input`,q=`${o}-desc`;return(0,b.jsxs)("div",{className:["ui-sw",g].filter(Boolean).join(" "),"data-placement":"end"===e?"end":"start","data-size":"sm"===f?"sm":"md","data-disabled":k||void 0,children:[(0,b.jsx)("style",{href:"ui-switch",precedence:"default",children:i}),(0,b.jsxs)("label",{className:"ui-sw__row",htmlFor:p,children:[(0,b.jsxs)("span",{className:"ui-sw__control",children:[(0,b.jsx)("input",{...n,ref:l,id:p,type:"checkbox",role:"switch",className:"ui-sw__input",disabled:k,"aria-describedby":[m,d?q:null].filter(Boolean).join(" ")||void 0}),(0,b.jsx)("span",{className:"ui-sw__track","aria-hidden":"true",children:(0,b.jsx)("span",{className:"ui-sw__thumb"})})]}),(null!=a||null!=d)&&(0,b.jsxs)("span",{className:"ui-sw__text",children:[null!=a&&(0,b.jsx)("span",{className:"ui-sw__label",children:a}),null!=d&&(0,b.jsx)("span",{className:"ui-sw__desc",id:q,children:d})]})]})]})}let i=`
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
`;var j=a.i(75384),k=a.i(79834),l=a.i(5050);let m=(0,l.createServerReference)("40856ead1fb572b938c423a2894cacc3118cf74673",l.callServer,void 0,l.findSourceMapURL,"sendNoticeAction"),n=(0,l.createServerReference)("4026e89dbb04700bbb84085bb757ab857b28386e55",l.callServer,void 0,l.findSourceMapURL,"setBayBlockedAction"),o=(0,l.createServerReference)("40cf2beed710d12c24c1fa61074271a230fa9a281e",l.callServer,void 0,l.findSourceMapURL,"transitionStatusAction"),p=(0,l.createServerReference)("40b8d9de64f7d31e3f0cb7c07ec2b5851aef335b22",l.callServer,void 0,l.findSourceMapURL,"updateTemplateAction"),q={pendiente:"warning",confirmado:"info",en_proceso:"info",listo_para_retirar:"success",entregado:"neutral",cancelado:"danger"},r={pendiente:{label:"Confirmar",to:"confirmado"},confirmado:{label:"Iniciar",to:"en_proceso"},en_proceso:{label:"Listo para retirar",to:"listo_para_retirar"},listo_para_retirar:{label:"Entregado",to:"entregado"}},s=Array.from({length:22},(a,b)=>8+.5*b);function t(a){return new Date(a).toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit"})}a.s(["AdminDashboard",0,function({data:a}){let[i,l]=(0,c.useState)("agenda"),[u,v]=(0,c.useState)(null),[w,x]=(0,c.useState)(null),[y,z]=(0,c.useState)(a.templates[0]?.key??"booking_confirmed"),[A,B]=(0,c.useState)(a.templates[0]?.body??""),[C,D]=(0,c.useTransition)();function E(a,b){D(async()=>{let c=await a();v(c.success?{kind:"ok",text:b}:{kind:"error",text:c.error??"Error"})})}return(0,b.jsxs)("div",{className:"mx-auto max-w-6xl px-4 py-10",children:[(0,b.jsxs)("div",{className:"flex flex-wrap items-end justify-between gap-4",children:[(0,b.jsxs)("div",{children:[(0,b.jsxs)(f.Badge,{tone:"danger",dot:!0,children:["Operación · ",a.day]}),(0,b.jsx)("h1",{className:"racing-title mt-3 text-3xl sm:text-5xl",children:"Dashboard Admin"})]}),(0,b.jsxs)("div",{className:"flex flex-wrap gap-2",children:[(0,b.jsxs)("span",{className:"racing-card px-3 py-2 text-xs font-bold uppercase",children:["Turnos ",(0,b.jsx)("b",{className:"bay-number ml-1",children:a.kpis.total})]}),(0,b.jsxs)("span",{className:"racing-card px-3 py-2 text-xs font-bold uppercase",children:["En proceso ",(0,b.jsx)("b",{className:"bay-number ml-1",children:a.kpis.enProceso})]}),(0,b.jsxs)("span",{className:"racing-card px-3 py-2 text-xs font-bold uppercase",children:["Listos ",(0,b.jsx)("b",{className:"bay-number ml-1",children:a.kpis.listos})]})]})]}),(0,b.jsx)("div",{className:"mt-8",children:(0,b.jsx)(g.f,{"aria-label":"Secciones del dashboard",kind:"tabs",value:i,onChange:l,options:[{value:"agenda",label:"Agenda",controls:"panel-agenda"},{value:"bahias",label:"Bahías",controls:"panel-bahias"},{value:"crm",label:"CRM",controls:"panel-crm"},{value:"avisos",label:"Avisos",controls:"panel-avisos"}]})}),"agenda"===i&&(0,b.jsx)("section",{id:"panel-agenda",className:"mt-6 space-y-3",children:0===a.agenda.length?(0,b.jsx)(k.f,{title:"Agenda vacía",text:"No hay turnos para este día.",action:(0,b.jsx)(d.default,{href:"/reservar",className:"btn-racing btn-racing--primary",children:"Crear reserva"})}):a.agenda.map(a=>{let c=r[a.status];return(0,b.jsxs)("article",{className:"racing-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between",children:[(0,b.jsxs)("div",{className:"flex items-start gap-4",children:[(0,b.jsx)("span",{className:"bay-number text-2xl",children:t(a.startsAt)}),(0,b.jsxs)("div",{children:[(0,b.jsxs)("p",{className:"font-bold",children:[a.serviceName," · ",a.plate]}),(0,b.jsxs)("p",{className:"text-xs text-[#A1A1AA]",children:[a.clientName," · ",a.bayName," · ",a.vehicleLabel]})]})]}),(0,b.jsxs)("div",{className:"flex flex-wrap items-center gap-2",children:[(0,b.jsx)(f.Badge,{tone:q[a.status],live:"en_proceso"===a.status,dot:!0,children:a.status.replaceAll("_"," ")}),c&&(0,b.jsx)(e.f,{size:"lg",loading:C,onClick:()=>E(()=>o({appointmentId:a.id,to:c.to}),`Turno ${a.plate} → ${c.label}`),children:c.label}),(0,b.jsx)(e.f,{variant:"ghost",size:"lg",loading:C,onClick:()=>{E(async()=>{let b=await m({templateKey:"listo_para_retirar"===a.status?"appointment_ready":"booking_confirmed",recipient:a.phone,channel:"whatsapp",clientId:a.clientId,appointmentId:a.id,variables:{"{nombre}":a.clientName,"{vehiculo}":a.vehicleLabel||"Vehículo","{patente}":a.plate,"{servicio}":a.serviceName,"{hora}":t(a.startsAt)}});return b.success?x(b.data.link??null):x(null),b},`Aviso registrado en messages para ${a.plate}`)},children:"Avisar"})]})]},a.id)})}),"bahias"===i&&(0,b.jsx)("section",{id:"panel-bahias",className:"mt-6 grid gap-4 md:grid-cols-3",children:a.bays.map((c,d)=>{let e=a.agenda.filter(a=>a.bayId===c.id);return(0,b.jsxs)("div",{className:"racing-card p-5",children:[(0,b.jsxs)("div",{className:"flex items-start justify-between gap-2",children:[(0,b.jsxs)("div",{children:[(0,b.jsxs)("span",{className:"bay-number text-xs",children:["BAHÍA 0",d+1]}),(0,b.jsx)("h2",{className:"racing-title text-xl",children:c.name}),(0,b.jsx)("p",{className:"text-xs uppercase tracking-wider text-[#A1A1AA]",children:c.category.replaceAll("_"," ")})]}),(0,b.jsx)(h,{"aria-label":`Bloquear ${c.name}`,checked:!c.blocked,onChange:a=>E(()=>n({bayId:c.id,blocked:!a.target.checked}),`${c.name} ${a.target.checked?"liberada":"bloqueada"}`)})]}),(0,b.jsx)(f.Badge,{tone:c.blocked?"danger":"success",dot:!0,className:"mt-3",children:c.blocked?"Bloqueada":"Disponible"}),(0,b.jsx)("div",{className:"mt-4 grid grid-cols-4 gap-1","aria-label":`Disponibilidad de ${c.name}`,children:s.map(a=>{let d=e.some(b=>{let c=new Date(b.startsAt),d=new Date(b.endsAt);return c.getHours()+c.getMinutes()/60<=a&&a<d.getHours()+d.getMinutes()/60});return(0,b.jsx)("span",{title:`${String(Math.floor(a)).padStart(2,"0")}:${a%1?"30":"00"}`,className:`h-4 rounded-sm ${d?"bg-[var(--site-primary)]":c.blocked?"bg-[#2A2A2E]":"bg-[var(--site-accent)]/30"}`},a)})}),(0,b.jsxs)("p",{className:"mt-3 text-xs text-[#A1A1AA]",children:[e.length," turnos en el día"]})]},c.id)})}),"crm"===i&&(0,b.jsx)("section",{id:"panel-crm",className:"mt-6 space-y-3",children:a.clients.map(a=>(0,b.jsxs)("div",{className:"racing-card p-4",children:[(0,b.jsxs)("div",{className:"flex flex-wrap items-center justify-between gap-2",children:[(0,b.jsx)("p",{className:"font-bold",children:a.fullName}),(0,b.jsx)("span",{className:"text-xs text-[#A1A1AA]",children:a.phone})]}),(0,b.jsx)("div",{className:"mt-3 flex flex-wrap gap-2",children:a.vehicles.map(a=>(0,b.jsxs)(f.Badge,{tone:"neutral",children:[a.plate," ",a.brand??""," ",a.model??""]},a.id))})]},a.id))}),"avisos"===i&&(0,b.jsxs)("section",{id:"panel-avisos",className:"mt-6 grid gap-4 lg:grid-cols-2",children:[(0,b.jsxs)("div",{className:"racing-card p-5",children:[(0,b.jsx)("h2",{className:"racing-title text-xl",children:"Plantillas editables"}),(0,b.jsx)("div",{className:"mt-4 flex flex-wrap gap-2",children:a.templates.map(a=>(0,b.jsx)("button",{type:"button",onClick:()=>{z(a.key),B(a.body)},className:`t-press min-h-11 rounded-lg border px-3 text-xs font-bold ${y===a.key?"border-[var(--site-primary)] bg-[var(--site-primary)]/10":"border-[#2A2A2E]"}`,children:a.name},a.key))}),(0,b.jsx)("div",{className:"mt-4",children:(0,b.jsx)(j.f,{label:`Cuerpo \xb7 ${y}`,value:A,onChange:a=>B(a.target.value),size:"lg"})}),(0,b.jsx)(e.f,{className:"mt-4",size:"lg",loading:C,onClick:()=>{let b=a.templates.find(a=>a.key===y);E(()=>p({key:y,name:b?.name??y,body:A}),"Plantilla guardada")},children:"Guardar plantilla"}),w&&(0,b.jsx)("a",{href:w,target:"_blank",rel:"noreferrer",className:"btn-racing btn-racing--signal mt-4",children:"Abrir último aviso en WhatsApp"})]}),(0,b.jsxs)("div",{className:"racing-card p-5",children:[(0,b.jsx)("h2",{className:"racing-title text-xl",children:"Avisos registrados (messages)"}),(0,b.jsx)("div",{className:"mt-4 max-h-96 space-y-2 overflow-y-auto",children:0===a.messages.length?(0,b.jsx)("p",{className:"text-sm text-[#A1A1AA]",children:"Todavía no se registraron avisos hoy."}):a.messages.map(a=>(0,b.jsxs)("div",{className:"rounded-lg border border-[#2A2A2E] p-3 text-sm",children:[(0,b.jsxs)("div",{className:"flex items-center justify-between gap-2",children:[(0,b.jsx)(f.Badge,{tone:"enviado"===a.status?"success":"warning",children:a.status}),(0,b.jsxs)("span",{className:"text-xs text-[#A1A1AA]",children:[a.channel," · ",a.recipient]})]}),(0,b.jsx)("p",{className:"mt-2 text-[#D4D4D8]",children:a.body})]},a.id))})]})]}),u&&(0,b.jsx)("div",{className:`t-toast is-open fixed bottom-5 right-5 z-50 max-w-sm rounded-lg border p-4 text-sm shadow-xl ${"ok"===u.kind?"border-[var(--site-success)] bg-[#141416]":"border-[var(--site-primary)] bg-[#141416]"}`,children:u.text})]})}],64408)}];

//# sourceMappingURL=src_components_modules_admin_AdminDashboard_tsx_180uecis7ywxf._.js.map