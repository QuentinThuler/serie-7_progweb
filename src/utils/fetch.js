/** An HTTP error with an optional API-specific error code. */
export class HttpError extends Error {
  /**
   * @param {Response} response - The failed HTTP response.
   * @param {{error?: {message?: string, code?: string}} | null} data - The error payload.
   */
  constructor(response, data) {
    super(data?.error?.message || `HTTP error ${response.status}`);
    this.name = 'HttpError';
    this.status = response.status;
    this.code = data?.error?.code;
  }
}

/**
 * Check the HTTP status and parse the JSON response.
 * @param {Response} response - The HTTP response.
 * @returns {Promise<*>} The parsed response body.
 * @throws {HttpError} If the HTTP status indicates a failure.
 */
async function readJson(response) {
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new HttpError(response, data);
  }
  return response.json();
}

/**
 * Fetch a JSON resource.
 * @param {string} url - The resource URL.
 * @returns {Promise<*>} The parsed JSON data.
 */
export async function loadJson(url) {
  const response = await fetch(url);
  return readJson(response);
}

/**
 * Fetch JSON resources in parallel, preserving the order of the URLs.
 * @param {string[]} urls - The resource URLs.
 * @returns {Promise<Array<*>>} The parsed JSON data for each URL.
 */
export function loadJsonUrls(urls) {
  return Promise.all(urls.map(loadJson));
}

/**
 * Serialize data as JSON, send it with POST and parse the JSON response.
 * @param {string} url - The endpoint URL.
 * @param {*} data - A JSON-serializable value.
 * @returns {Promise<*>} The parsed JSON response.
 */
export async function postJson(url, data) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return readJson(response);
}
