# Monitoreo & Alertas: INSTELEC Dotación & EPP

## 🎯 Propósito

Observabilidad, logs, alertas.

---

## 📊 Métricas

**Application:**
- Entregas/min
- Errores/min (< 1%)
- Tiempo respuesta API (< 2s)
- Stock crítico (alerta si > 5)

**Infrastructure:**
- CPU (< 80%)
- Memoria (< 85%)
- Disco (< 90%)
- BD conexiones (< 80 de 100)

---

## 🚨 Alertas

**Críticas:**
- Error BD
- Stock crítico
- Más de 3 intentos login fallidos
- Discrepancia transacciones

**Advertencias:**
- Performance lenta (> 3s)
- Uso memoria alta

---

## 📝 Logs

**Winston levels:**
- ERROR: Fallos
- WARN: Anomalías
- INFO: Acciones normales
- DEBUG: Desarrollo

**Retención:** 90 días en Kibana

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
