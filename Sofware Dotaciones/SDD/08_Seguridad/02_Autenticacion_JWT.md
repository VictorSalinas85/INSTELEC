# Autenticación & JWT: INSTELEC Dotación & EPP

## 🎯 Propósito

Detalle de seguridad en autenticación.

---

## 📋 Flujo JWT

```
1. Login
   POST /auth/login {email, password}
   ↓
2. Backend valida
   Hash bcrypt: password → coincide?
   ↓
3. Genera tokens
   accessToken: JWT {sub: usuario_id, rol, exp: 15min}
   refreshToken: {sub: usuario_id, exp: 7días}
   ↓
4. Responde
   { accessToken, refreshToken }
   
5. Frontend almacena
   accessToken → localStorage
   refreshToken → httpOnly cookie (no accesible JS)
```

---

## 🔄 Refresh Token Flow

```
1. Access Token expirado
   API responde 401
   ↓
2. Frontend intenta refresh
   POST /auth/refresh {refreshToken}
   ↓
3. Backend valida refreshToken
   ¿Existe en BD? ¿No está revocado?
   ↓
4. Genera nuevo accessToken
   Response: { accessToken }
   ↓
5. Retry request original
   Reintenta con nuevo token
```

---

## 🛡️ Estrategia Tokens

| Token | Almacenamiento | Expiración | Riesgo |
|---|---|---|---|
| Access | localStorage | 15 min | XSS (medio) |
| Refresh | httpOnly cookie | 7 días | CSRF (bajo) |

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
