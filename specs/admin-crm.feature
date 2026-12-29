# language: es
Característica: Dashboard admin, recursos y CRM
  El operador gestiona la agenda del día, bloquea bahías y dispara avisos
  quedando todo registrado en messages y audit_log.

  Antecedentes:
    Dado un día con turnos en bahías "quick_wash" y "detailing"

  Regla: acciones en 1 toque sobre la agenda
    Dado un turno "pendiente"
    Cuando presiono "Confirmar"
    Entonces el turno pasa a "confirmado"
    Y se registra "appointment.transition" en audit_log
    Y los botones disponibles siguen la máquina de estados estricta

  Regla: bloqueo de bahías
    Dado un turno en "Baya Q1"
    Cuando bloqueo "Baya Q1"
    Entonces la bahía deja de ofrecer nuevos slots
    Y los turnos ya creados no se eliminan
    Y se registra "work_bay.block" en audit_log

  Regla: avisos al cliente
    Dado un turno listo para retirar de un cliente con teléfono
    Cuando presiono "Avisar"
    Entonces se interpola la plantilla "appointment_ready"
    Y se genera el enlace wa.me
    Y el aviso queda registrado en messages

  Regla: base de clientes y vehículos
    Dado clientes con uno o más vehículos
    Entonces el panel lista cada cliente con sus patentes y modelos

  Regla: KPIs del día
    Entonces se muestran totales por estado (pendientes, confirmados,
      en proceso, listos para retirar, entregados y cancelados)

  Escenario: Acceso simple con Neon Auth y guard del panel
    Dado que el usuario no tiene sesión
    Cuando abre "/admin"
    Entonces es redirigido a "/login"
    Y al ingresar con las credenciales de ADMIN_EMAIL/ADMIN_PASSWORD
    Entonces accede al panel con la estética motorsport + cuadernillo
    Y puede confirmar, iniciar, marcar listo, entregar y avisar por WhatsApp
    Y "Salir" cierra la sesión y redirige a "/"
