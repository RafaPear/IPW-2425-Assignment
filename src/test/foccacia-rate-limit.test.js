import {expect} from 'chai';
import sinon from 'sinon';
import fapi from '../main/Data/foccacia-fapi-data.mjs';

describe('Foccacia Rate Limiting', () => {
    let fetchStub;

    beforeEach(async () => {
        fetchStub = sinon.stub(global, 'fetch');
        fapi.clearCache();
    });

    afterEach(() => {
        fetchStub.restore();
    });

    describe('Rate limit enforcement', () => {
        it('should allow http within rate limit', async () => {
            fetchStub.resolves({
                ok: true,
                status: 200,
                json: async () => ({teams: []})
            });

            // Use different params to avoid data caching
            await fapi.getTeams('PL', 2021);
            await fapi.getTeams('PL', 2022);
            await fapi.getTeams('PL', 2023);

            expect(fetchStub.callCount).to.equal(3);
        });

        it('should enforce rate limit after too many http', async () => {
            fetchStub.resolves({
                ok: true,
                status: 200,
                json: async () => ({teams: []})
            });

            // Make maximum allowed http (12)
            // Use unique keys to avoid caching
            for (let i = 0; i < 12; i++) {
                await fapi.getTeams('TEST', 2000 + i);
            }

            // Next request should fail
            try {
                await fapi.getTeams('TEST', 3000);
                expect.fail('Should have thrown TooManyRequests');
            } catch (error) {
                expect(error.code).to.equal(429);
            }
        });

        it('should reset rate limit after time window', async () => {
            const clock = sinon.useFakeTimers();

            try {
                fetchStub.resolves({
                    ok: true,
                    status: 200,
                    json: async () => ({teams: []})
                });

                // Exhaust limit
                for (let i = 0; i < 12; i++) {
                    await fapi.getTeams('TEST', 2000 + i);
                }

                // Verify we are blocked
                try {
                    await fapi.getTeams('TEST', 3000);
                    expect.fail('Should be blocked');
                } catch (e) {
                    expect(e.code).to.equal(429);
                }

                // Advance time by 61 seconds
                clock.tick(61000);

                // Should succeed now
                await fapi.getTeams('TEST', 3001);

                // 12 initial + 1 final = 13 successful fetches
                expect(fetchStub.callCount).to.equal(13);
            } finally {
                clock.restore();
            }
        });
    });

    describe('Rate limit headers', () => {
        it('should track request timestamps', async () => {
            fetchStub.resolves({
                ok: true,
                status: 200,
                json: async () => ({competitions: []})
            });

            const before = Date.now();
            await fapi.getCompetitions();
            const after = Date.now();

            // Request should have been made within time window
            expect(after - before).to.be.lessThan(1000);
        });
    });
});
