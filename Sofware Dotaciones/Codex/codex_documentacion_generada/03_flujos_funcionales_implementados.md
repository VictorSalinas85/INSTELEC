# Flujos funcionales implementados

## Inventario general

El usuario consulta snapshot operativo sincronizado desde SIESA, filtra por CO, tipo, bodega, referencia, talla y estado. La disponibilidad operativa se calcula como cantidad disponible SIESA menos pendiente salida SIESA. No existe edicion manual de stock.

## Personal activo

El usuario consulta colaboradores activos sincronizados desde SIESA Nomina / Personal. La UI muestra empleado, documento, cargo, CO, centro costo, proyecto, unidad, grupo y tallas.

## Entrega de dotacion/EPP

El usuario selecciona colaborador, agrega items, valida disponibilidad operativa, confirma entrega con `pendiente_siesa`, registra SDI simulada, marca `pendiente_aprobacion_siesa`, genera acta, envia o registra firma y solo concilia por accion explicita.

## Consultas y documentos

Permite filtrar entregas, actas y paz y salvo por entrega, colaborador, empleado SIESA, CO, SDI, estado SIESA, estado documento/firma, fechas y tipo documento.

## Configuracion SIESA

Pantalla administrativa con dos conexiones: SIESA Nomina / Personal y SIESA Comercial / Inventarios. Comercial muestra doble autenticacion: Log on inicial y seguridad interna SIESA.

## Flujo paralelo App <-> SIESA

Entrega app -> salida SDI en SIESA pendiente aprobacion -> acta en app -> firma digital/manual -> soporte para aprobar SIESA -> aprobacion/registro SDI -> conciliacion final en app.

## Acta y firma digital

La app permite generar acta aunque la SDI este pendiente de aprobacion. La firma puede quedar pendiente, firmada digitalmente, firmada manualmente o rechazada.
