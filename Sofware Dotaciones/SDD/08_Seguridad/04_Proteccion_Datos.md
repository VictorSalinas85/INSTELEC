# Protección de Datos & Encriptación: INSTELEC Dotación & EPP

## 🎯 Propósito

GDPR, encriptación, privacidad.

---

## 🔐 Encriptación de Datos Sensibles

**Campos encriptados en BD:**
- contraseña_hash (bcrypt rounds 10+)
- firma_digital (BLOB, no encriptado pero con SHA256 integridad)

**En tránsito:**
- HTTPS TLS 1.2+

**En reposo:**
- Backups: AES-256
- PDFs: permisos 0600

---

## 📋 GDPR Compliance

| Derecho | Implementación |
|---|---|
| Acceso | Download datos usuario (endpoint) |
| Olvido | Anonimizar después 7 años |
| Portabilidad | Export JSON |
| Consentimiento | Registrado auditoría |

---

## 🗑️ Retención de Datos

- Usuarios activos: indefinido
- Usuarios retirados: 7 años (luego anonimizar)
- Auditoría: 7 años (inmutable)
- PDFs: indefinido (legal)

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
