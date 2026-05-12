# Comandos de ejecucion

## Instalar dependencias

```bash
npm install
```

En Windows, si PowerShell bloquea `npm.ps1`, usar:

```bash
npm.cmd install
```

## Ejecutar desarrollo

```bash
npm run dev
```

o:

```bash
npm.cmd run dev
```

Abrir:

```text
http://localhost:5173/login
```

## Compilar

```bash
npm run build
```

o:

```bash
npm.cmd run build
```

## Observaciones

Ejecutar preferiblemente desde `C:\Proyectos\instelec-dotaciones`, fuera de OneDrive, para evitar bloqueos de `esbuild` por rutas sincronizadas.

## Resultado esperado

Debe mostrarse el login visual de INSTELEC y permitir navegar por Dashboard, Inventario general, Personal activo, Entrega de dotacion/EPP, Consultas y documentos y Configuracion SIESA para rol administrador.
