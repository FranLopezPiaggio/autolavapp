# language: es
Característica: Reservas por bahía
  El sistema asigna turnos a bahías según la categoría del servicio,
  evita solapamientos y controla la máquina de estados.

  Antecedentes:
    Dado 2 bahías "quick_wash" activas
    Y 1 bahía "detailing" activa
    Y el horario de atención es lunes a sábado de 8:00 a 19:00

  Regla: los slots libres se calculan por categoría y duración
    Dado un servicio "quick_wash" de 30 minutos
    Y un servicio "detailing" de 240 minutos
    Cuando consulto los slots del día
    Entonces los slots de "quick_wash" usan solo bahías "quick_wash" libres
    Y los slots de "detailing" usan solo la bahía "detailing" libre
    Y ningún slot termina después de las 19:00
    Y los domingos no hay slots

  Regla: no se solapan turnos en la misma bahía
    Dado un turno ocupando la bahía "Baya Q1" de 10:00 a 10:30
    Cuando creo un turno para el mismo horario
    Entonces se asigna automáticamente a la bahía "Baya Q2"
    Pero si "Baya Q2" también está ocupada en ese horario
    Entonces obtengo un error de conflicto

  Regla: los turnos cancelados liberan su slot
    Dado un turno "cancelado" de 10:00 a 10:30 en "Baya Q1"
    Cuando creo un turno para 10:00
    Entonces se asigna a "Baya Q1"

  Regla: la máquina de estados es estricta
    Dado un turno en estado "pendiente"
    Entonces puede pasar a "confirmado" o "cancelado"
    Pero no puede saltar a "entregado"
    Y desde "entregado" no puede cancelarse

  Regla: horario de atención
    Dado un horario de inicio 7:00
    Cuando intento crear un turno
    Entonces obtengo un error de validación
    Y lo mismo ocurre los domingos
