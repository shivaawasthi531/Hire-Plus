const CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_CACHE_ENTRIES = 100;
const cache = new Map();
const inFlight = new Map();

function getApiHost() {
  return (process.env.RAPIDAPI_HOST || 'jsearch.p.rapidapi.com')
    .trim()
    .replace(/^["']|["']$/g, '')
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '');
}

function getSearchPath() {
  const path = (process.env.RAPIDAPI_SEARCH_PATH || '/search-v2').trim();
  return path.startsWith('/') ? path : `/${path}`;
}

function providerError(statusCode, publicMessage) {
  const error = new Error(publicMessage);
  error.statusCode = statusCode;
  error.publicMessage = publicMessage;
  return error;
}

function normalizeJob(job) {
  const applyUrl = typeof job.job_apply_link === 'string'
    ? job.job_apply_link
    : '';
  let safeApplyUrl = '';
  try {
    const parsedUrl = new URL(applyUrl);
    if (parsedUrl.protocol === 'https:') {
      safeApplyUrl = parsedUrl.toString();
    }
  } catch (error) {
    if (error.code !== 'ERR_INVALID_URL') {
      throw error;
    }
  }

  const location = [
    job.job_city,
    job.job_state,
    job.job_country
  ].filter(Boolean).join(', ');
  const salaryParts = [job.job_min_salary, job.job_max_salary]
    .filter((amount) => Number.isFinite(Number(amount)))
    .map((amount) => Number(amount).toLocaleString());
  const salary = salaryParts.length
    ? `${salaryParts.join(' - ')}${job.job_salary_currency ? ` ${job.job_salary_currency}` : ''}${job.job_salary_period ? ` / ${job.job_salary_period}` : ''}`
    : '';

  return {
    id: job.job_id || safeApplyUrl || `${job.employer_name || 'job'}-${job.job_title || 'listing'}`,
    title: job.job_title || 'Untitled position',
    company: job.employer_name || 'Company not listed',
    location: location || (job.job_is_remote ? 'Remote' : 'Location not listed'),
    type: job.job_employment_type || '',
    publisher: job.job_publisher || 'Web search',
    description: typeof job.job_description === 'string'
      ? job.job_description.slice(0, 1200)
      : '',
    applyUrl: safeApplyUrl,
    postedAt: job.job_posted_at_datetime_utc || job.job_posted_at_timestamp || null,
    isRemote: Boolean(job.job_is_remote),
    salary
  };
}

function normalizeResponse(payload) {
  const jobs = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload?.data?.jobs)
      ? payload.data.jobs
      : null;
  if (!jobs) {
    throw providerError(502, 'The job search provider returned an unexpected response.');
  }
  return jobs.map(normalizeJob);
}

async function fetchJSearch({ query, location }, fetchImpl = global.fetch) {
  const apiKey = (process.env.RAPIDAPI_KEY || '').trim();
  const API_HOST = getApiHost();
  if (!apiKey) {
    throw providerError(503, 'External job search is not configured. Set RAPIDAPI_KEY on the server.');
  }
  if (typeof fetchImpl !== 'function') {
    throw new Error('Fetch is unavailable; use Node.js 18 or newer.');
  }

  const url = new URL(`https://${API_HOST}${getSearchPath()}`);
  url.searchParams.set('query', query);
  url.searchParams.set('num_pages', '1');
  if (location) {
    url.searchParams.set('location', location);
  }
  url.searchParams.set('country', (process.env.RAPIDAPI_COUNTRY || 'in').trim());
  url.searchParams.set('language', 'en');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  let response;
  try {
    response = await fetchImpl(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'X-RapidAPI-Key': apiKey,
        'X-RapidAPI-Host': API_HOST
      },
      signal: controller.signal
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw providerError(504, 'The job search provider timed out. Please try again.');
    }
    throw providerError(502, 'The job search provider could not be reached. Please try again.');
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    console.error('[JSearch]', response.status, url.origin + url.pathname, errorBody.slice(0, 300));

    if (response.status === 429) {
      throw providerError(429, 'The job search provider rate limit was reached. Please try again later.');
    }
    if (response.status === 401 || response.status === 403) {
      throw providerError(503, 'The job search API key or RapidAPI subscription needs attention.');
    }
    if (response.status === 400) {
      throw providerError(502, 'JSearch rejected the search parameters (HTTP 400). Check the role and location, then retry.');
    }
    if (response.status === 404) {
      throw providerError(
        502,
        'JSearch returned HTTP 404. Check RAPIDAPI_HOST (jsearch.p.rapidapi.com) and RAPIDAPI_SEARCH_PATH (/search-v2).'
      );
    }
    throw providerError(502, `JSearch returned HTTP ${response.status}. Please try again later.`);
  }

  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    if (error.name === 'SyntaxError') {
      throw providerError(502, 'The job search provider returned invalid JSON.');
    }
    throw error;
  }

  return normalizeResponse(payload);
}

async function searchJSearch({ query, location = '' }) {
  const normalizedQuery = query.trim().replace(/\s+/g, ' ');
  const normalizedLocation = location.trim().replace(/\s+/g, ' ');
  const cacheKey = `${normalizedQuery.toLowerCase()}|${normalizedLocation.toLowerCase()}`;
  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.jobs;
  }
  if (inFlight.has(cacheKey)) {
    return inFlight.get(cacheKey);
  }

  const request = fetchJSearch({
    query: normalizedQuery,
    location: normalizedLocation
  }).then((jobs) => {
    cache.set(cacheKey, { jobs, expiresAt: Date.now() + CACHE_TTL_MS });
    if (cache.size > MAX_CACHE_ENTRIES) {
      cache.delete(cache.keys().next().value);
    }
    return jobs;
  }).finally(() => {
    inFlight.delete(cacheKey);
  });

  inFlight.set(cacheKey, request);
  return request;
}

module.exports = { fetchJSearch, normalizeResponse, searchJSearch };