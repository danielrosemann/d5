const JSON_CONTENT = 'application/json';
const JSON_ACCEPT = 'application/json, text/plain, */*';

async function readBody(response) {
  const text = await response.text();
  if (text === '') {
    return text;
  }
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function request(url, options) {
  const settings = { ...options };
  settings.headers = { Accept: JSON_ACCEPT, ...settings.headers };
  if (typeof settings.timeout === 'number') {
    settings.signal = AbortSignal.timeout(settings.timeout);
    delete settings.timeout;
  }
  let response;
  try {
    response = await fetch(url, settings);
  } catch (error) {
    throw new Error(`Request to ${url} failed: ${error.message}`);
  }
  const data = await readBody(response);
  if (!response.ok) {
    throw new Error(`Request failed with status code ${response.status}`);
  }
  return data;
}

async function getJson(url, options) {
  return request(url, { ...options, method: 'GET' });
}

async function postJson(url, body, options) {
  const settings = { ...options, method: 'POST' };
  settings.headers = { 'Content-Type': JSON_CONTENT, ...settings.headers };
  settings.body = JSON.stringify(body);
  return request(url, settings);
}

module.exports = { getJson, postJson };
