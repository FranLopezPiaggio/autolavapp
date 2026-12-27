# language: es
Característica: La nota del taller — navbar mini, pasos y reserva con estados
  Como cliente
  Quiero recorrer los slots, guardar un servicio y sumar extras
  Para completar día, horario y datos en una nota expandible sin formularios largos

  Escenario: Guardar servicio y extras desde un slot (máximo 3 opciones)
    Dado que el usuario toca un slot de Lavado o Detailing
    Entonces ve 1 servicio principal con "Guardar servicio" y hasta 2 extras
    Cuando toca "Guardar servicio" o un extra
    Entonces aparece la mini nota en el navbar arriba a la derecha con el contador de ítems

  Escenario: Nota expandible con pasos y botón de cerrar
    Dado que la mini nota del navbar tiene ítems
    Cuando el usuario la toca
    Entonces se expande una hoja de cuadernillo con botón "×" en la esquina superior derecha
    Y ofrece 3 pasos: 1 Servicios (con hasta 3 extras), 2 Día y hora, 3 Datos
    Y cada grupo muestra como máximo 3 opciones con paginación "Siguientes"/"Más horarios"
    Y al tocar "×" se cierra el panel y la mini nota sigue accesible

  Escenario: Persistencia y máquina de estados
    Dado una nota con ítems (estado "conItems")
    Cuando recarga la página o navega entre rutas públicas
    Entonces la nota conserva sus ítems y bahía desde localStorage
    Y al elegir día y horario pasa a estado "conHorario"
    Y al firmar la reserva pasa a "confirmada", la mini nota desaparece y se muestran los turnos creados

  Escenario: Turnos encadenados con persistencia real
    Dado dos servicios en la misma bahía
    Cuando firma la reserva en el paso 3 (solo patente y teléfono)
    Entonces se crean 2 turnos "pendiente" encadenados con 15 min de separación
    Y quedan registrados en audit_log y visibles en /admin y /mi-vehiculo

  Escenario: Bahía distinta
    Dado una nota con servicios de una bahía
    Cuando agrega un servicio de otra bahía
    Entonces la nota se reinicia con el nuevo servicio y la nueva bahía
