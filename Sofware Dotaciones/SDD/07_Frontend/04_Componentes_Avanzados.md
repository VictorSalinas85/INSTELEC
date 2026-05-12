# Componentes Avanzados: INSTELEC Dotación & EPP

## 🎯 Propósito

Componentes complejos (DataGrid, DatePicker, etc).

---

## 📊 TanStack Table

```javascript
import { useReactTable, getCoreRowModel } from '@tanstack/react-table';

const table = useReactTable({
  data: entregas,
  columns: [
    { accessorKey: 'numero', header: 'Acta' },
    { accessorKey: 'colaborador.nombre', header: 'Colaborador' },
    { accessorKey: 'fecha_creacion', header: 'Fecha' }
  ],
  getCoreRowModel: getCoreRowModel()
});
```

---

## 📅 React Datepicker

```javascript
<input type="date" onChange={e => setFecha(e.target.value)} />
```

---

## 🔄 Firma Canvas

```html
<canvas
  ref={canvasRef}
  width="300"
  height="150"
  onMouseDown={startDrawing}
  onMouseMove={draw}
  onMouseUp={stopDrawing}
/>
```

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
