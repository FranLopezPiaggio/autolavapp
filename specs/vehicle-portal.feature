# language: es
Característica: Portal del vehículo
  El cliente consulta el estado de su vehículo y su historial por patente.

  Regla: búsqueda de historial por patente
    Dado un cliente "Juan Pérez" con el vehículo patente "AA123BC"
    Y 2 turnos de ese vehículo con servicios distintos
    Cuando consulto el historial por patente "aa123bc" en minúsculas
    Entonces obtengo los 2 turnos ordenados del más reciente al más antiguo
    Y cada turno incluye el nombre del servicio y su estado
    Y la patente se normaliza a mayúsculas

  Regla: patente desconocida
    Cuando consulto el historial de la patente "ZZ999ZZ"
    Entonces obtengo un error "no encontrado"

  Regla: alta de vehículo por patente
    Dado un cliente registrado
    Cuando cargo el vehículo con patente "aa123bc"
    Entonces la patente se guarda normalizada en mayúsculas
    Y si el vehículo ya existe, se reutiliza sin duplicar
    Y si llega un clientId distinto, el vehículo se reasigna a ese cliente
