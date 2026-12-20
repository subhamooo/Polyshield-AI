const base = '/api/mern';
export async function request(endpoint, {token, method = 'GET', body, signal} = {}) {
  const response = await fetch(base + endpoint, {
    method, signal,
    headers: {...(body !== undefined ? {'Content-Type':'application/json'} : {}), ...(token ? {Authorization:'Bearer ' + token} : {})},
    ...(body !== undefined ? {body:JSON.stringify(body)} : {})
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'Request failed (' + response.status + ').');
    error.status = response.status;
    throw error;
  }
  return data;
}
