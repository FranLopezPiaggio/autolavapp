# language: es
Característica: La nota del taller — servicios en cuadernillo y reserva con estados
  Como cliente
  Quiero tocar los servicios que deseo en una hoja de cuadernillo
  Para armar mi nota, elegir día/horario al final y firmar la reserva sin formularios largos

  Escenario: Agregar servicios desde el slot o desde /servicios
    Dado que el usuario abre un slot de Lavado o Detailing, o "/servicios"
    Cuando toca "+ Agregar" en dos servicios
    Entonces aparece la mini nota flotante con ambos ítems, duración total y precio estimado
    Y el botón pasa a "✓ Agregado" (un segundo toque lo quita)

  Escenario: Persistencia de la nota y máquina de estados
    Dado una nota con ítems (estado "conItems")
    Cuando recarga la página o navega entre rutas públicas
    Entonces la nota conserva sus ítems y bahía desde localStorage
    Y al elegir día y horario pasa a estado "conHorario"
    Y al firmar la reserva pasa a "confirmada" y se vacía

  Escenario: Modal final de la nota
    Cuando el usuario presiona "Firmar reserva"
    Entonces se abre una hoja de cuadernillo con los ítems en manuscrita
    Y chips de día y horario real de la bahía para la duración total
    Y solo dos campos: patente y teléfono
    Y un único CTA "Firmar y reservar"

  Escenario: Turnos encadenados con persistencia real
    Dado dos servicios de 30 minutos cada uno en la misma bahía
    Cuando firma la reserva
    Entonces se crean 2 turnos "pendiente" en la misma bahía,
      el segundo comenzando 15 minutos después de que termine el primero
    Y quedan registrados en audit_log y visibles en /admin y /mi-vehiculo

  Escenario: Bahía distinta
    Dado una nota con servicios de una bahía
    Cuando agrega un servicio de otra bahía
    Entonces la nota se reinicia con el nuevo servicio y la nueva bahía
