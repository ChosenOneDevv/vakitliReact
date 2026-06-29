import axios from 'axios';
import { classifyAxiosError } from '../src/api/aladhan';

describe('classifyAxiosError', () => {
  it('classifies timeout (ECONNABORTED) correctly', () => {
    const err = new axios.AxiosError('timeout', 'ECONNABORTED');
    expect(classifyAxiosError(err)).toEqual({ code: 'timeout', message: 'timeout' });
  });

  it('classifies network error (no response) correctly', () => {
    const err = new axios.AxiosError('Network Error');
    expect(classifyAxiosError(err)).toEqual({ code: 'network', message: 'Network Error' });
  });

  it('classifies 500 server error correctly', () => {
    const err = new axios.AxiosError('Server Error', undefined, undefined, undefined, {
      status: 500,
      data: {},
      headers: {},
      config: {} as any,
      statusText: 'Internal Server Error',
    });
    expect(classifyAxiosError(err).code).toBe('server');
  });

  it('classifies 404 as unknown', () => {
    const err = new axios.AxiosError('Not Found', undefined, undefined, undefined, {
      status: 404,
      data: {},
      headers: {},
      config: {} as any,
      statusText: 'Not Found',
    });
    expect(classifyAxiosError(err).code).toBe('unknown');
  });

  it('classifies plain Error as unknown', () => {
    const err = new Error('something broke');
    expect(classifyAxiosError(err)).toEqual({ code: 'unknown', message: 'something broke' });
  });
});
