import { createSummaryRepo } from '@/data/summary';
import { summary } from '@/data/mock/summarySeed';

const jsonResponse = (body: unknown, status = 200) =>
  ({ ok: status < 400, status, json: async () => body }) as Response;

describe('summary repo', () => {
  it('returns seed data without a backend', async () => {
    await expect(createSummaryRepo('').summary('4F2A')).resolves.toEqual(summary);
  });

  it('fetches and validates from the backend', async () => {
    const fetchImpl = jest.fn(async () => jsonResponse(summary));
    const repo = createSummaryRepo('https://api.test', fetchImpl as unknown as typeof fetch);
    await expect(repo.summary('4F2A')).resolves.toEqual(summary);
    expect(fetchImpl).toHaveBeenCalledWith(
      'https://api.test/bracelets/4F2A/summary',
      expect.anything(),
    );
  });

  it('rejects a malformed response', async () => {
    const fetchImpl = async () => jsonResponse({ handIns: 'nine' });
    const repo = createSummaryRepo('https://api.test', fetchImpl as unknown as typeof fetch);
    await expect(repo.summary('4F2A')).rejects.toThrow();
  });
});
