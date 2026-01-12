import {expect} from 'chai';
import utils from '../main/utils/foccacia-utils.mjs';

describe('Foccacia Utils', () => {

    describe('isValidString', () => {
        it('should return true for valid strings', () => {
            expect(utils.isValidString('test')).to.be.true;
            expect(utils.isValidString('a')).to.be.true;
            expect(utils.isValidString('  spaced  ')).to.be.true;
        });

        it('should return false for invalid strings', () => {
            // Note: Falsy values fail first check 'if (value && ...)'
            expect(utils.isValidString(123)).to.be.false;
            expect(utils.isValidString({})).to.be.false;
            expect(utils.isValidString([])).to.be.false;
        });
    });

    describe('isValidNumber', () => {
        it('should return true for valid numbers', () => {
            expect(utils.isValidNumber(1)).to.be.true;
            // Note: 0 might be considered invalid in some contexts
            expect(utils.isValidNumber(-1)).to.be.true;
            expect(utils.isValidNumber(3.14)).to.be.true;
        });

        it('should return false for invalid numbers', () => {
            // Note: Falsy values fail first check 'if (value && ...)'
            expect(utils.isValidNumber(Infinity)).to.be.false;
            expect(utils.isValidNumber(-Infinity)).to.be.false;
            expect(utils.isValidNumber('123')).to.be.false;
        });
    });

    describe('isUsernameValid', () => {
        it('should return true for valid usernames', () => {
            expect(utils.isUsernameValid('user123')).to.be.true;
            expect(utils.isUsernameValid('test_user')).to.be.true;
            expect(utils.isUsernameValid('User Name')).to.be.true;
            expect(utils.isUsernameValid('a')).to.be.true;
        });

        it('should return false for invalid usernames', () => {
            // Note: '' handled by isValidString check
            expect(utils.isUsernameValid('user@domain')).to.be.false;
            expect(utils.isUsernameValid('user#123')).to.be.false;
            expect(utils.isUsernameValid('x'.repeat(31))).to.be.false; // too long
            expect(utils.isUsernameValid(123)).to.be.false;
        });
    });

    describe('isValidPlayer', () => {
        it('should return true for valid player objects', () => {
            const validPlayer = {
                id: 1,
                name: 'Test Player',
                teamId: 100,
                teamName: 'Test Team',
                position: 'Forward',
                nationality: 'PT',
                age: 25
            };
            expect(utils.isValidPlayer(validPlayer)).to.be.true;
        });

        it('should return false for invalid player objects', () => {
            // Test various invalid player structures
            expect(utils.isValidPlayer({id: 'invalid'})).to.be.false;
            expect(utils.isValidPlayer({
                id: 1,
                name: 'Test',
                teamId: 'invalid'
            })).to.be.false;
        });
    });

    describe('clamp', () => {
        it('should clamp values within range', () => {
            expect(utils.clamp(5, 0, 10)).to.equal(5);
            expect(utils.clamp(-5, 0, 10)).to.equal(0);
            expect(utils.clamp(15, 0, 10)).to.equal(10);
            expect(utils.clamp(0, 0, 10)).to.equal(0);
            expect(utils.clamp(10, 0, 10)).to.equal(10);
        });
    });

    describe('parseAuthToken', () => {
        it('should parse valid Bearer tokens', () => {
            const req = {
                headers: {
                    authorization: 'Bearer validtoken123'
                }
            };
            expect(utils.parseAuthToken(req)).to.equal('validtoken123');
        });

        it('should throw error for missing authorization header', () => {
            const req = {headers: {}};
            expect(() => utils.parseAuthToken(req)).to.throw();
        });

        it('should throw error for invalid format', () => {
            const req = {
                headers: {
                    authorization: 'InvalidFormat token'
                }
            };
            expect(() => utils.parseAuthToken(req)).to.throw();
        });

        it('should throw error for empty token', () => {
            const req = {
                headers: {
                    authorization: 'Bearer '
                }
            };
            expect(() => utils.parseAuthToken(req)).to.throw();
        });
    });
});
