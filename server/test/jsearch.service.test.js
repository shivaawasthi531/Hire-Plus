const test = require('node:test');
const assert = require('node:assert/strict');
const {
  fetchJSearch,
  normalizeResponse,
  searchJSearch
} = require('../src/services/jsearch.service');

const sampleJob = {
  job_id: 'sample-1',
  job_title: 'Software Engineer',
  employer_name: 'Example Co',
  job_city: 'Pune',
  job_country: 'India',
  job_publisher: 'Example Board',
  job_description: 'Build software.',
  job_apply_link: 'https://jobs.example/apply',
  job_employment_type: 'FULLTIME',
  job_is_remote: false,
  job_min_salary: 10,
  job_max_salary: 20,
  job_salary_currency: 'INR',
  job_salary_period: 'YEAR'
};

test('normalizes JSearch listings and rejects unsafe application links', () => {
  const [job] = normalizeResponse({ data: [sampleJob, { job_apply_link: 'javascript:alert(1)' }] });

  assert.equal(job.title, 'Software Engineer');
  assert.equal(job.company, 'Example Co');
  assert.equal(job.location, 'Pune, India');
  assert.equal(job.applyUrl, 'https://jobs.example/apply');
  assert.match(job.salary, /INR/);
  assert.equal(normalizeResponse({ data: [{ job_apply_link: 'javascript:alert(1)' }] })[0].applyUrl, '');
  const [nestedJob] = normalizeResponse({ data: { jobs: [sampleJob] } });
  assert.equal(nestedJob.title, 'Software Engineer');
  assert.throws(() => normalizeResponse({ results: [] }), { statusCode: 502 });
});

test('calls the JSearch endpoint with profile search terms and server-side credentials', async () => {
  process.env.RAPIDAPI_KEY = 'unit-test-key-not-a-real-credential';
  let requestUrl;
  let requestOptions;

  const jobs = await fetchJSearch(
    { query: 'Software Engineer Computer Science jobs', location: 'Pune, India' },
    async (url, options) => {
      requestUrl = new URL(url);
      requestOptions = options;
      return { ok: true, status: 200, json: async () => ({ data: [sampleJob] }) };
    }
  );

  assert.equal(requestUrl.hostname, 'jsearch.p.rapidapi.com');
  assert.equal(requestUrl.pathname, '/search');
  assert.equal(requestUrl.searchParams.get('query'), 'Software Engineer Computer Science jobs');
  assert.equal(requestUrl.searchParams.get('location'), 'Pune, India');
  assert.equal(requestUrl.searchParams.get('num_pages'), '1');
  assert.equal(requestOptions.method, 'GET');
  assert.equal(requestOptions.headers.Accept, 'application/json');
  assert.equal(requestOptions.headers['X-RapidAPI-Key'], 'unit-test-key-not-a-real-credential');
  assert.equal(requestOptions.headers['X-RapidAPI-Host'], 'jsearch.p.rapidapi.com');
  assert.equal(jobs.length, 1);
});

test('reports configuration and provider rate-limit failures without fallback data', async () => {
  const originalKey = process.env.RAPIDAPI_KEY;
  try {
    process.env.RAPIDAPI_KEY = '';
    await assert.rejects(
      () => fetchJSearch({ query: 'Engineer' }, async () => {
        throw new Error('Fetch must not run without an API key');
      }),
      { statusCode: 503 }
    );

    process.env.RAPIDAPI_KEY = 'unit-test-key-not-a-real-credential';
    await assert.rejects(
      () => fetchJSearch({ query: 'Engineer' }, async () => ({ ok: false, status: 429 })),
      { statusCode: 429 }
    );
    await assert.rejects(
      () => fetchJSearch({ query: 'Engineer' }, async () => ({ ok: false, status: 404 })),
      (error) => error.statusCode === 502
        && error.publicMessage.includes('RapidAPI subscription is for JSearch')
        && error.publicMessage.includes('jsearch.p.rapidapi.com')
    );
  } finally {
    if (originalKey === undefined) {
      delete process.env.RAPIDAPI_KEY;
    } else {
      process.env.RAPIDAPI_KEY = originalKey;
    }
  }
});

test('coalesces concurrent identical searches', async () => {
  const originalFetch = global.fetch;
  let calls = 0;
  global.fetch = async () => {
    calls += 1;
    return { ok: true, status: 200, json: async () => ({ data: [sampleJob] }) };
  };

  try {
    const query = `cache-test-${Date.now()}`;
    const [first, second] = await Promise.all([
      searchJSearch({ query }),
      searchJSearch({ query })
    ]);

    assert.equal(first.length, 1);
    assert.equal(second.length, 1);
    assert.equal(calls, 1);
  } finally {
    global.fetch = originalFetch;
  }
});
