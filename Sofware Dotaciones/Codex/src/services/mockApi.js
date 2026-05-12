import { mockInventario } from '../data/mockInventario';
import { mockColaboradores } from '../data/mockColaboradores';
import { mockEntregas } from '../data/mockEntregas';
import { mockDocumentos } from '../data/mockDocumentos';
import { siesaConnections } from '../data/mockSiesaConfig';

const delay = (data) => new Promise((resolve) => window.setTimeout(() => resolve({ ok: true, data }), 150));

export const mockApi = {
  login: ({ correo }) =>
    delay({
      token: 'mock-jwt-instelec',
      usuario: { id: 1, correo, nombre: 'Usuario Administrador', roles: ['administrador'] },
    }),
  getInventario: () => delay(mockInventario),
  getColaboradores: () => delay(mockColaboradores),
  getEntregas: () => delay(mockEntregas),
  getDocumentos: () => delay(mockDocumentos),
  getSiesaConnections: () => delay(siesaConnections),
};
