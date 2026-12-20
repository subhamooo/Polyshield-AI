export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export const STATUSES = ['open', 'investigating', 'resolved'];
export const SEVERITIES = ['low', 'medium', 'high', 'critical'];

function object(body, fields) {
  if (!body || typeof body !== 'object' || Array.isArray(body) ||
      Object.keys(body).some(key => !fields.includes(key))) {
    throw new HttpError(400, 'Invalid or unexpected fields.');
  }
}
function string(value, label, min, max) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) {
    throw new HttpError(400, label + ' must contain ' + min + '–' + max + ' characters.');
  }
  return value.trim();
}
function choice(value, label, options) {
  if (!options.includes(value)) throw new HttpError(400, 'Invalid ' + label + '.');
  return value;
}
export function credentials(body, register = false) {
  object(body, register ? ['name','email','password'] : ['email','password']);
  const email = string(body.email, 'Email', 3, 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Enter a valid email.');
  const password = body.password;
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    throw new HttpError(400, 'Password must contain 8–128 characters.');
  }
  return { email, password, ...(register ? {name: string(body.name,'Name',2,80)} : {}) };
}
export function caseFields(body, partial = false) {
  const fields = ['title','description','severity','status','scanReference'];
  object(body, fields);
  if (partial && Object.keys(body).length === 0) throw new HttpError(400, 'At least one field is required.');
  const out = {};
  if (!partial || 'title' in body) out.title = string(body.title,'Title',3,120);
  if (!partial || 'description' in body) out.description = string(body.description ?? '', 'Description',0,2000);
  if (!partial || 'severity' in body) out.severity = choice(body.severity ?? 'medium','severity',SEVERITIES);
  if (!partial || 'status' in body) out.status = choice(body.status ?? 'open','status',STATUSES);
  if (!partial || 'scanReference' in body) out.scanReference = string(body.scanReference ?? '', 'Scan reference',0,100);
  return out;
}
export function filters(query) {
  object(query, ['status','severity','q','page']);
  const out = {};
  if ('status' in query) out.status = choice(query.status,'status',STATUSES);
  if ('severity' in query) out.severity = choice(query.severity,'severity',SEVERITIES);
  if ('q' in query) out.q = string(query.q,'Search',0,100);
  if ('page' in query && (typeof query.page !== 'string' || !/^[1-9]\d{0,3}$/.test(query.page))) throw new HttpError(400,'Invalid page.');
  out.page = Number(query.page ?? 1);
  return out;
}
