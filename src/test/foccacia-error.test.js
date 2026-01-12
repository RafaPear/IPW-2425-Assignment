import {expect} from 'chai';
import {__test__, errorSheet} from '../main/error/foccacia-error.mjs';

describe('Foccacia Error', () => {

    describe('Error Factory Functions', () => {
        it('should create BadRequest error', () => {
            try {
                errorSheet.BadRequest('Invalid input', 'testMethod');
                expect.fail('Should have thrown error');
            } catch (err) {
                expect(err.code).to.equal(400);
                expect(err.message).to.equal('Bad Request');
                expect(err.cause).to.equal('Invalid input');
                expect(err.method).to.equal('testMethod');
            }
        });

        it('should create Unauthorized error', () => {
            try {
                errorSheet.Unauthorized('Invalid token', 'authMethod');
                expect.fail('Should have thrown error');
            } catch (err) {
                expect(err.code).to.equal(401);
                expect(err.message).to.equal('Unauthorized');
            }
        });

        it('should create Forbidden error', () => {
            try {
                errorSheet.Forbidden('Access denied', 'authMethod');
                expect.fail('Should have thrown error');
            } catch (err) {
                expect(err.code).to.equal(403);
                expect(err.message).to.equal('Forbidden');
            }
        });

        it('should create NotFound error', () => {
            try {
                errorSheet.NotFound('Resource not found', 'getMethod');
                expect.fail('Should have thrown error');
            } catch (err) {
                expect(err.code).to.equal(404);
                expect(err.message).to.equal('Not Found');
            }
        });

        it('should create Conflict error', () => {
            try {
                errorSheet.Conflict('Resource already exists', 'createMethod');
                expect.fail('Should have thrown error');
            } catch (err) {
                expect(err.code).to.equal(409);
                expect(err.message).to.equal('Conflict');
            }
        });

        it('should create TooManyRequests error', () => {
            try {
                errorSheet.TooManyRequests('Rate limit exceeded', 'apiMethod');
                expect.fail('Should have thrown error');
            } catch (err) {
                expect(err.code).to.equal(429);
                expect(err.message).to.equal('Too Many Requests');
            }
        });

        it('should create InternalServerError', () => {
            try {
                errorSheet.InternalServerError('Server crashed', 'serverMethod');
                expect.fail('Should have thrown error');
            } catch (err) {
                expect(err.code).to.equal(500);
                expect(err.message).to.equal('Internal Server Error');
            }
        });

        it('should create NotImplemented error', () => {
            try {
                errorSheet.NotImplemented('Feature not ready', 'futureMethod');
                expect.fail('Should have thrown error');
            } catch (err) {
                expect(err.code).to.equal(501);
                expect(err.message).to.equal('Not Implemented');
            }
        });
    });

    describe('isValidError', () => {
        it('should validate correct error objects', () => {
            const validError = {
                code: 400,
                message: 'Bad Request',
                cause: 'Invalid input',
                method: 'testMethod'
            };
            expect(__test__.isValidError(validError)).to.be.true;
        });

        it('should reject invalid error objects', () => {
            // Note: null check might pass 'if (error && ...)'
            expect(__test__.isValidError({})).to.be.false;
            expect(__test__.isValidError({code: '400'})).to.be.false;
            expect(__test__.isValidError({code: 400})).to.be.false;
            expect(__test__.isValidError({message: 'error'})).to.be.false;
        });
    });

    describe('ErrorMap', () => {
        it('should map valid error to response', () => {
            const res = {
                status: function (code) {
                    this.statusCode = code;
                    return this;
                },
                json: function (data) {
                    this.jsonData = data;
                    return this;
                }
            };

            const error = {
                code: 400,
                message: 'Bad Request',
                cause: 'Invalid data'
            };

            errorSheet.ErrorMap(error, res);
            expect(res.statusCode).to.equal(400);
            expect(res.jsonData.error).to.equal('Bad Request');
            expect(res.jsonData.cause).to.equal('Invalid data');
        });

        it('should use fallback error for invalid errors', () => {
            const res = {
                status: function (code) {
                    this.statusCode = code;
                    return this;
                },
                json: function (data) {
                    this.jsonData = data;
                    return this;
                }
            };

            errorSheet.ErrorMap(null, res);
            expect(res.statusCode).to.equal(500);
            expect(res.jsonData.error).to.equal('Internal Server Error');
        });
    });

    describe('wrap', () => {
        it('should wrap async handler and catch errors', async () => {
            const handler = async (_req, _res) => {
                errorSheet.BadRequest('Test error', 'testHandler');
            };

            const wrappedHandler = errorSheet.wrap(handler);

            const req = {method: 'GET', url: '/test'};
            const res = {
                status: function (code) {
                    this.statusCode = code;
                    return this;
                },
                json: function (data) {
                    this.jsonData = data;
                    return this;
                }
            };

            await wrappedHandler(req, res);

            expect(res.statusCode).to.equal(400);
            expect(res.jsonData.error).to.equal('Bad Request');
        });

        it('should handle successful http', async () => {
            const handler = async (req, res) => {
                res.status(200).json({success: true});
            };

            const wrappedHandler = errorSheet.wrap(handler);

            const req = {method: 'GET', url: '/test'};
            const res = {
                status: function (code) {
                    this.statusCode = code;
                    return this;
                },
                json: function (data) {
                    this.jsonData = data;
                    return this;
                }
            };

            await wrappedHandler(req, res);

            expect(res.statusCode).to.equal(200);
            expect(res.jsonData.success).to.be.true;
        });
    });
});
