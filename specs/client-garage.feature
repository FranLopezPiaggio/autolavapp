# language: es
Característica: Mi Garaje — patente simulada y vista previa 2D lista para 3D
  El cliente registra su vehículo con carrocería, color y patente normalizada.

  Antecedentes:
    Dado el teléfono "+5491100001234" de "Ana López"

  Regla: normalización y formato de patente
    Dado el ingreso "ab 123 cd"
    Cuando normalizo la patente
    Entonces se guarda como "AB123CD"
    Y el formato detectado es "mercosur"
    Pero si ingreso "ABC123" el formato es "legacy"
    Y si no coincide con ninguno, el formato es "custom"

  Regla: registro de cliente con vehículo en un solo paso
    Cuando guardo patente "ab 123 cd", color "#EE1C25" y carrocería "sedan"
    Entonces se crea o reutiliza el cliente por teléfono
    Y se crea o actualiza el vehículo por patente única
    Y se guardan color_hex y body_type para la vista previa
    Y la acción queda registrada en audit_log

  Regla: vista previa 2D preparada para 3D
    Dado un vehículo con body_type y color_hex
    Entonces <VehiclePreview /> dibuja la silueta pintada en color_hex
    Y muestra la chapa simulada con la patente real
    Y si más adelante existe model_3d_key, el mismo componente podrá
      reemplazar su interior por un modelo 3D sin cambiar su contrato

  Regla: validación
    Dado un colorHex inválido o body_type desconocido
    Cuando intento guardar
    Entonces obtengo un error de validación Zod
