# Glosario del Dominio: INSTELEC Dotación & EPP

## 🎯 Propósito

Este documento define el **lenguaje ubicuo** compartido por todo el equipo (negocio + técnica). Estos términos aparecerán en documentación, código, base de datos y conversaciones para asegurar ausencia de ambigüedad.

**Principio DDD:** "El modelo conceptual debe ser expresado en el lenguaje del negocio, no en jerga técnica."

---

## 📚 Términos Centrales del Dominio

### Colaborador

**Definición:** Persona empleada por INSTELEC S.A.S. que recibe elementos de dotación, EPP y/o herramientas.

**Sinónimos Permitidos:** Empleado, Trabajador, Usuario Final

**Sinónimos No Permitidos:** ❌ Personal, Recurso Humano, Staff

**Atributos Clave:**
- Identificación (Cédula, Pasaporte)
- Nombre completo
- Email corporativo
- Número de teléfono
- Cargo actual
- Área asignada
- Centro de costo
- Talla de ropa (S, M, L, XL, XXL)
- Estado (Activo, Inactivo, Retirado)

**Ejemplos:**
- "Juan Pérez es un colaborador del área de Instalación."
- "La empresa tiene 350 colaboradores activos."

**Relaciones:**
- Pertenece a un Cargo
- Pertenece a un Área
- Pertenece a un Centro de Costo
- Puede recibir Entregas
- Puede hacer Devoluciones
- Debe tener Paz y Salvo al retirarse

---

### Dotación

**Definición:** Conjunto de prendas y artículos de vestuario corporativos asignados a colaboradores según su cargo y ámbito de trabajo. No ofrece protección específica contra riesgos.

**Sinónimos Permitidos:** Uniformes, Atuendos, Vestuario Corporativo

**Sinónimos No Permitidos:** ❌ Ropa, Prendas, Vestiduario

**Ejemplos de Dotación:**
- Camisas azules con logo INSTELEC
- Pantalones para campo
- Botas de trabajo (no de seguridad)
- Chaleco corporativo

**Diferenciación:**
- **Dotación ≠ EPP:** Dotación es imagen corporativa; EPP es protección
- **Dotación ≠ Herramienta:** Dotación es vestuario; Herramienta es equipo

**Atributos:**
- Código SKU
- Descripción
- Tallas disponibles
- Stock actual
- Stock mínimo
- Precio unitario
- Categoría (Camisas, Pantalones, Calzado, etc.)

---

### EPP (Equipo de Protección Personal)

**Definición:** Equipo obligatorio que protege al colaborador contra riesgos específicos en el trabajo, según normativa SST (Seguridad y Salud en el Trabajo).

**Sinónimos Permitidos:** Equipo de Protección, Protección Personal, Elemento de Seguridad

**Sinónimos No Permitidos:** ❌ Dotación de seguridad, Equipo defensivo

**Ejemplos de EPP:**
- Casco de seguridad
- Chaleco reflectivo (seguridad)
- Guantes de nitrilo
- Gafas de protección
- Arnés de seguridad
- Protector auditivo
- Respirador N95

**Atributos:**
- Código EPP
- Descripción
- Riesgo que protege (Caídas, Químicos, Ruido, etc.)
- Fecha de vencimiento
- Stock actual
- Stock mínimo
- Certificación (ANSI, CONPES, etc.)

**Relaciones:**
- Asociado a Riesgos ocupacionales
- Requiere capacitación previa
- Tiene vida útil limitada

---

### Herramienta

**Definición:** Equipos y elementos funcionales entregados a colaboradores para la ejecución de sus tareas operativas.

**Sinónimos Permitidos:** Equipos, Elementos de trabajo

**Sinónimos No Permitidos:** ❌ Dispositivos, Máquinas

**Ejemplos:**
- Destornillador
- Multímetro
- Taladro inalámbrico
- Escalera portátil
- Cinturones de herramientas

**Diferenciación:**
- **Herramienta vs. Activo:** Herramientas son fungibles/consumibles; Activos son duraderos y depreciables

**Atributos:**
- Código de herramienta
- Descripción
- Tipo (Manual, Eléctrica, Medición)
- Stock disponible
- Condición requerida

---

### Activo

**Definición:** Bien duradero de valor significativo propiedad de INSTELEC, asignado a colaboradores para uso en sus labores, sujeto a depreciación y control financiero.

**Sinónimos Permitidos:** Bienes, Equipos corporativos

**Sinónimos No Permitidos:** ❌ Propiedades, Inventario general

**Ejemplos:**
- Laptop corporativa
- Tablet asignada
- Cámara termográfica
- Equipo de medición especializado

**Diferenciación:**
- **Activo vs. Herramienta:** Activos se deprecian; Herramientas no
- **Activo vs. Dotación:** Activos tienen valor >$5M COP; Dotación no

**Atributos:**
- Código único
- Descripción
- Fabricante y modelo
- Número de serie
- Valor original
- Vida útil esperada
- Depreciación acumulada
- Ubicación actual

---

### Inventario

**Definición:** Registro centralizado de la cantidad disponible de Elementos (Dotación, EPP, Herramientas, Activos) almacenados en Bodegas.

**Sinónimos Permitidos:** Stock, Existencias, Disponibilidad

**Sinónimos No Permitidos:** ❌ Almacén (lugar), Depósito

**Composición:**
- Cantidad disponible
- Cantidad en tránsito (entregas no confirmadas)
- Cantidad retirada (en poder de colaboradores)
- Cantidad en reparación
- Cantidad dañada

**Invariantes (Reglas):**
- `Disponible + En_Transito + Retirado = Total`
- `Total >= 0`
- `Disponible >= Stock_Minimo` (ideal)

---

### Bodega

**Definición:** Ubicación física de almacenamiento centralizado de Elementos, gestionada por un responsable (Bodeguero).

**Sinónimos Permitidos:** Almacén, Centro de acopio, Depósito

**Sinónimos No Permitidos:** ❌ Bodega de datos, Bodega digital

**Ejemplos:**
- Bodega Central (Bogotá)
- Bodega Cali (Sucursal)
- Bodega de Ropería

**Atributos:**
- Código
- Nombre
- Ubicación geográfica
- Responsable (Bodeguero)
- Horario de atención
- Capacidad máxima

**Relaciones:**
- Contiene Inventario de múltiples Elementos
- Responsable es un Colaborador
- Puede transferir elementos a otra Bodega

---

### Entrega

**Definición:** Transacción comercial y legal en la cual un Bodeguero transfiere elementos de Bodega a un Colaborador, generando obligación de devolución o consumo.

**Sinónimos Permitidos:** Asignación, Distribución

**Sinónimos No Permitidos:** ❌ Venta, Compra, Préstamo

**Atributos Clave:**
- Identificador único
- Bodega de origen
- Colaborador receptor
- Fecha y hora
- Elementos entregados (cantidad, código)
- Bodeguero que realizó entrega
- Firma digital del receptor
- Estado (Pendiente, Completada, Anulada)

**Invariantes:**
- La cantidad entregada ≤ Stock disponible
- Solo Bodeguero o Admin puede crear
- No puede ser eliminada (solo anulada)
- Genera Acta de Entrega

---

### Devolución

**Definición:** Retorno de Elementos previamente entregados desde un Colaborador a una Bodega, por fin de necesidad, cambio de talla, daño u otro motivo.

**Sinónimos Permitidos:** Retorno, Reembolso

**Sinónimos No Permitidos:** ❌ Reenvío, Devolución de compra

**Motivos Comunes:**
- Talla incorrecta
- Cambio de cargo
- Fin de proyecto
- Elemento dañado
- Cambio de política

**Atributos:**
- Identificador único
- Colaborador que devuelve
- Elementos devueltos (cantidad, código)
- Cantidad devuelta (puede ser parcial)
- Motivo
- Fecha y hora
- Estado del elemento (Íntegro, Dañado, Vencido)
- Bodeguero que recibe

**Invariantes:**
- Cantidad devuelta ≤ Cantidad entregada original
- No puede devolver más de lo que se entregó

---

### Acta de Entrega

**Definición:** Documento oficial en formato PDF que formaliza una Entrega, firmado digitalmente por el receptor como prueba de recepción, para cumplimiento legal y auditoría.

**Sinónimos Permitidos:** Comprobante de entrega, Recibo de entrega

**Sinónimos No Permitidos:** ❌ Recibo, Factura

**Contenido Obligatorio:**
- Empresa (INSTELEC S.A.S.)
- Fecha y hora de entrega
- Bodega de origen
- Bodeguero que entrega
- Datos del Colaborador (Nombre, Cédula, Cargo)
- Elementos entregados (Código, Descripción, Cantidad, Talla)
- Firma digital del colaborador
- QR de trazabilidad
- Número de acta (secuencial)

**Ciclo de Vida:**
- Generada automáticamente después de Entrega
- Disponible para descarga inmediata
- Imprimible
- Almacenada en servidor para auditoría

---

### Firma Digital

**Definición:** Captura electrónica de la firma manuscrita del Colaborador en tableta o pantalla táctil, registrada como imagen vectorial o raster, vinculada a la Entrega.

**Sinónimos Permitidos:** Firma electrónica, Captura de firma

**Sinónimos No Permitidos:** ❌ Firma certificada (diferente), Rúbrica

**Atributos:**
- Imagen (SVG o PNG)
- Timestamp de captura
- Colaborador que firmó
- Clave de validación

**Validaciones:**
- No puede estar vacía
- Debe ser capturada antes de confirmar Entrega
- Almacenada de forma inmutable

**Nota:** MVP v2 es captura digital no-repudiable; v2.1 será certificado digital legalmente vinculante.

---

### Paz y Salvo

**Definición:** Documento oficial que certifica que un Colaborador que se retira no adeuda elementos de Dotación, EPP, Herramientas o Activos a la empresa.

**Sinónimos Permitidos:** Certificado de liquidación, Comprobante de no adecuamiento

**Sinónimos No Permitidos:** ❌ Finiquito (es otro concepto), Carta de liberación

**Componentes:**
- Datos del Colaborador
- Listado de entregas pasadas
- Listado de devoluciones
- Confirmación de cero adeudos
- Firma digital de Administrador
- Firma digital del Colaborador
- Fecha de emisión

**Requerimientos:**
- Solo puede generarse si NO hay elementos sin devolver
- Sistema no permite marcar retirado sin Paz y Salvo
- Es requisito para liquidación de nómina

**Invariante:** `Suma(Entregas) = Suma(Devoluciones) + Suma(En_Poder) = 0`

---

### Cargo

**Definición:** Posición laboral dentro de la estructura organizacional que define responsabilidades, permisos y kit de elementos por defecto.

**Sinónimos Permitidos:** Puesto, Posición, Rol laboral

**Sinónimos No Permitidos:** ❌ Profesión, Especialidad

**Ejemplos:**
- Técnico Instalador
- Ingeniero de Proyectos
- Supervisor de Obra
- Asistente Administrativo

**Atributos:**
- Código
- Nombre
- Descripción
- Área asignada
- Nivel jerárquico
- Kit de dotación por defecto (v2.1)

**Relaciones:**
- Muchos Colaboradores pueden tener mismo Cargo
- Asociado a un Área

---

### Área

**Definición:** Departamento u unidad funcional de la empresa que agrupa Cargos y Colaboradores relacionados.

**Sinónimos Permitidos:** Departamento, Sección, División

**Sinónimos No Permitidos:** ❌ Equipo (muy genérico), Grupo

**Ejemplos:**
- Área de Instalaciones
- Área Administrativa
- Área de Seguridad
- Área de Proyectos

**Atributos:**
- Código
- Nombre
- Descripción
- Jefe de Área

---

### Centro de Costo

**Definición:** Unidad contable que agrupa gastos y activos para fines presupuestarios, financieros y de análisis costo-beneficio.

**Sinónimos Permitidos:** Código de costo, Centro de gasto

**Sinónimos No Permitidos:** ❌ Proyecto (diferente concepto)

**Ejemplos:**
- CC-0001 (Administración)
- CC-0002 (Obra A - Cliente X)
- CC-0003 (Mantenimiento)

**Atributos:**
- Código (formato específico)
- Nombre
- Presupuesto anual
- Responsable

**Relaciones:**
- Colaboradores asignados a Centro de Costo
- Entregas contabilizadas por Centro de Costo
- Útil para reportes financieros

---

### Proyecto

**Definición:** Iniciativa temporal con objetivo específico, que agrupa recursos, actividades y equipos para entregar valor.

**Sinónimos Permitidos:** Contrato, Enganche, Iniciativa

**Sinónimos No Permitidos:** ❌ Obra (término de construcción), Centro de costo (diferente)

**Atributos:**
- Código único
- Nombre
- Descripción
- Cliente
- Fecha inicio / Fecha fin
- Ubicación geográfica
- Presupuesto
- Estado (Planeación, Ejecución, Cierre)

**Relaciones:**
- Múltiples Colaboradores asignados
- Asociado a Centro de Costo
- Genera entregas específicas

---

### Stock Mínimo

**Definición:** Nivel crítico de inventario por debajo del cual el sistema emite alerta de reposición requerida.

**Sinónimos Permitidos:** Inventario mínimo, Punto de reorden

**Sinónimos No Permitidos:** ❌ Limite bajo, Cantidad mínima

**Atributos:**
- Elemento
- Bodega
- Cantidad mínima
- Nivel de alerta (warning, critical)
- Responsable de reposición

**Lógica:**
```
SI Inventario_Disponible <= Stock_Minimo ENTONCES
   GENERAR Alerta_Reposicion
   NOTIFICAR Compras
FIN SI
```

---

### Talla

**Definición:** Medida estándar de ropa y elementos ajustables, clasificada en escala uniforme (S, M, L, XL, XXL) o métrica específica.

**Sinónimos Permitidos:** Tamaño, Medida

**Sinónimos No Permitidos:** ❌ Tipo (ambiguo)

**Escala Estándar:**
- XS / S / M / L / XL / XXL
- Específicas: 36, 38, 40, 42 (pantalones)

**Atributos:**
- Código
- Nombre
- Descripción
- Elemento para el cual es válida

---

### Categoría de Elemento

**Definición:** Clasificación jerárquica que agrupa elementos similares para facilitar búsqueda, reporte y gestión.

**Sinónimos Permitidos:** Tipo, Familia

**Ejemplos:**
- Camisas (Categoría) → Camisas azules, Camisas manga larga
- Calzado (Categoría) → Botas de seguridad, Zapatos

**Atributos:**
- Código
- Nombre
- Descripción
- Tipo padre (si es subcategoría)

---

### Movimiento de Inventario

**Definición:** Registro de cada cambio en la cantidad de un Elemento en una Bodega, incluyendo Entregas, Devoluciones, Compras y Ajustes.

**Sinónimos Permitidos:** Transacción de inventario, Evento de stock

**Tipos:**
- Entrada (Compra, Devolución, Ajuste positivo)
- Salida (Entrega, Ajuste negativo)
- Transferencia

**Atributos:**
- Fecha y hora
- Tipo de movimiento
- Elemento
- Cantidad
- Bodega origen / destino
- Usuario responsable
- Referencia (Entrega ID, Compra ID, etc.)

---

### Usuario

**Definición:** Persona que tiene acceso al sistema INSTELEC Dotación & EPP con credenciales autenticadas y permisos asignados.

**Sinónimos Permitidos:** Cuenta, Credencial

**Sinónimos No Permitidos:** ❌ Personal, Empleado (no todos los empleados son usuarios)

**Atributos:**
- Email único
- Contraseña (hasheada)
- Nombre completo
- Rol asignado
- Estado (Activo, Suspendido)
- Último login

**Roles Posibles:**
- Admin (Control total)
- Bodeguero (Entregas, Devoluciones, Inventario)
- Supervisor (Reportes, Validación)
- Visualizador (Solo consulta)

---

### Rol

**Definición:** Conjunto predefinido de permisos que determina qué acciones puede ejecutar un Usuario en el sistema.

**Sinónimos Permitidos:** Perfil, Grupo de permisos

**Sinónimos No Permitidos:** ❌ Puesto laboral, Cargo

**Roles MVP:**
- **Admin:** Acceso total al sistema
- **Bodeguero:** Gestióndeentregas, devoluciones, consultas de inventario
- **Visualizador:** Solo lectura de reportes y entregas

---

## 🔗 Matriz de Relaciones

```
┌─────────────────────────────────────────────────────────┐
│  COLABORADOR                                            │
│  - Recibe: Entregas                                     │
│  - Devuelve: Devoluciones                              │
│  - Pertenece a: Cargo, Área, Centro de Costo           │
│  - Requiere: Paz y Salvo al retirarse                  │
└─────────────────────────────────────────────────────────┘
        │
        ├─► CARGO ◄─── AREA
        │       │
        │       └─► ENTREGA ◄─── BODEGA
        │             │
        │             ├─► ELEMENTO (Dotación/EPP/Herramienta)
        │             ├─► ACTA DE ENTREGA
        │             └─► FIRMA DIGITAL
        │
        ├─► DEVOLUCIÓN ◄─── ELEMENTO
        │
        ├─► CENTRO DE COSTO
        │
        └─► PAZ Y SALVO
```

---

## ✅ Validación del Lenguaje Ubicuo

Antes de usar un término nuevo:

- ¿Está en este glosario?
- ¿Tiene sinónimos claramente definidos?
- ¿Ha sido consensuado con el negocio?
- ¿Se usa consistentemente en código?

**Violaciones Frecuentes a Evitar:**
- ❌ Usar "Recurso" para Colaborador
- ❌ Usar "Inventory" en español en código
- ❌ Mezclar "Dotación" con "EPP"
- ❌ Llamar "Bodega de datos" a la BD

---

## 📋 Referencias

- [Entidades Principales](02_Entidades_Principales.md)
- [Agregados DDD](03_Agregados_DDD.md)
- [Reglas de Negocio](06_Reglas_de_Negocio.md)

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0  
**Estado:** 🟡 En Revisión
