import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { http } from './httpClient';
import { useAuthStore } from '@/core/auth/authStore';

// Replace the network with a fake adapter: each test decides what the "server" returns.
let lastConfig;
const respond = (status, data) => {
  http.defaults.adapter = async (config) => {
    lastConfig = config;
    const response = { data, status, statusText: '', headers: {}, config, request: {} };
    if (status >= 200 && status < 300) return response;
    const error = new Error(`Request failed with status code ${status}`);
    error.response = response;
    error.config = config;
    throw error;
  };
};
const networkDown = () => {
  http.defaults.adapter = async (config) => {
    const error = new Error('Network Error');
    error.config = config;
    throw error;
  };
};

const originalAdapter = http.defaults.adapter;

beforeEach(() => {
  useAuthStore.setState({ isAuthenticated: true, token: 'test-token', user: { name: 'Test' } });
});
afterEach(() => {
  http.defaults.adapter = originalAdapter;
});

describe('httpClient request', () => {
  it('sends the saved token as a Bearer header', async () => {
    respond(200, { resCode: 200, resData: [], resMessage: 'Success!' });
    await http.get('/api/x');
    expect(lastConfig.headers.Authorization).toBe('Bearer test-token');
  });
});

describe('httpClient success responses', () => {
  it('unwraps the {resCode, resData, resMessage} envelope', async () => {
    respond(200, { resCode: 200, resData: { data: [1, 2] }, resMessage: 'Success!' });
    const res = await http.get('/api/x');
    expect(res.data).toEqual({ data: [1, 2] });
    expect(res.message).toBe('Success!');
  });

  it('passes through responses without an envelope', async () => {
    respond(200, { hello: 'world' });
    const res = await http.get('/api/x');
    expect(res.data).toEqual({ hello: 'world' });
  });

  it('rejects when the envelope reports a failure, using its message', async () => {
    respond(200, { resCode: 400, resData: null, resMessage: 'Invalid user ID or password' });
    await expect(http.get('/api/x')).rejects.toMatchObject({ message: 'Invalid user ID or password', status: 400 });
  });
});

describe('httpClient error responses', () => {
  it('signs the user out on 401 and says the session expired', async () => {
    respond(401, '');
    await expect(http.get('/api/x')).rejects.toMatchObject({ message: 'Session expired. Please sign in again.', status: 401 });
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().token).toBeNull();
  });

  it('prefers the server message when one is sent', async () => {
    respond(500, { resCode: 500, resMessage: 'Feeder not found' });
    await expect(http.get('/api/x')).rejects.toMatchObject({ message: 'Feeder not found', status: 500 });
  });

  it.each([
    [500, 'There is a technical issue on the server (500).'],
    [502, 'The API server returned 502 Bad Gateway. Please try again in a moment.'],
    [504, 'The API server took too long to respond (504).'],
    [418, 'Request failed (418)'],
  ])('gives a readable message for HTTP %i', async (status, message) => {
    respond(status, {});
    await expect(http.get('/api/x')).rejects.toMatchObject({ message, status });
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });

  it('explains when the server cannot be reached', async () => {
    networkDown();
    await expect(http.get('/api/x')).rejects.toMatchObject({ message: 'Cannot reach the server. Check your connection.' });
  });
});
