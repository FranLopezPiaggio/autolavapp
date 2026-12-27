# language: es
Característica: Mensajería y plantillas editables
  El sistema interpola plantillas con variables y registra cada aviso en messages.

  Regla: variables permitidas
    Las variables disponibles son {nombre}, {vehiculo}, {patente}, {servicio}, {hora}
    Dado un cuerpo de plantilla con una variable no permitida
    Cuando guardo la plantilla
    Entonces obtengo un error de validación
    Pero si todas las variables son válidas, la plantilla se guarda

  Regla: envío de aviso con enlace wa.me
    Dado el turno de "Juan Pérez" con vehículo "Toyota Corolla", patente "AA123BC",
      servicio "Lavado Completo" y horario "10:00"
    Cuando envío el aviso "booking_confirmed" por WhatsApp
    Entonces el mensaje interpola todas las variables
    Y se genera un enlace "https://wa.me/<numero>?text=<mensaje codificado>"
    Y el aviso queda registrado en la tabla "messages" con estado "pendiente"
    Y se registra la acción en audit_log

  Regla: variables faltantes
    Dado una plantilla que requiere {nombre} y {patente}
    Cuando envío sin proporcionar {patente}
    Entonces obtengo un error de validación
    Y no se registra ningún mensaje
