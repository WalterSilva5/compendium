/**
 * Mesma origem por padrão: no Electron (e no PWA) a UI Angular é servida pelo
 * próprio NestJS, que também expõe `/api`. No dev, o proxy do Angular
 * (`proxy.conf.json`) encaminha `/api` para http://localhost:3000.
 */
export const API_BASE_URL = '/api';
