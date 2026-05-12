# Resumen ajuste — retiro de módulo independiente fuera del alcance MVP

| Atributo | Detalle |
|---|---|
| Documento | `14_Resumen_Ajuste_Retiro_Modulo_Equipos_Altura.md` |
| Fecha | 2026-04-28 |
| Estado | Incorporado al SDD |

---

## 1. Decisión

El MVP de INSTELEC Dotaciones y Seguridad no contemplará un módulo independiente adicional para entregas de elementos críticos.

El alcance funcional queda concentrado en cuatro módulos:

1. Inventario general.
2. Personal activo.
3. Entrega de dotación/EPP.
4. Consultas y documentos: consulta de entregas, actas de entrega y paz y salvo.

---

## 2. Cambios aplicados

- Se eliminó la pantalla separada que no hace parte del MVP.
- Se retiró el endpoint especializado que no hace parte del MVP.
- Se retiró el enum y campo de clasificación de tipo de entrega del DDL/Prisma.
- Se mantuvo la conciliación SDI en SIESA para las entregas de dotación/EPP.
- Se documentó la ruta funcional SIESA observada para salida SDI.

---

## 3. Ruta funcional SIESA mantenida

```text
Inventarios > Documentos > Transferencia en tránsito > Salidas... > Salida...
```

Esta ruta aplica para registrar o conciliar salidas SDI relacionadas con entregas de dotación/EPP.

---

## 4. Veredicto

El SDD queda más simple para frontend: cuatro módulos, sin pantallas duplicadas y sin flujos especializados que el negocio no desea contemplar en el MVP.
