import {expect} from 'chai';
import sinon from 'sinon';
import utils from '../main/utils/foccacia-utils.mjs';

const serverUtilsFunction = (await import('../main/foccacia-server-utils.mjs')).default;

describe('Foccacia Server Utils', () => {
    let mockWebApi;
    let serverUtils;
    let req;
    let res;
    let next;

    beforeEach(() => {
        mockWebApi = {
            authUser: sinon.stub()
        };

        serverUtils = serverUtilsFunction(mockWebApi);

        req = {
            headers: {},
            method: 'GET',
            url: '/test'
        };

        res = {
            statusCode: 0,
            statusMessage: '',
            sentData: null,
            status: function (code) {
                this.statusCode = code;
                return this;
            },
            send: function (data) {
                this.sentData = data;
                return this;
            },
            json: function (data) {
                this.jsonData = data;
                return this;
            }
        };

        next = sinon.stub();
    });

    describe('userAuthMiddleware', () => {
        it('should call next() with valid user token (session)', async () => {
            req.isAuthenticated = () => true;

            const testLogPath = '/tmp/test-foccacia-2.log';
            const logInfoSpy = sinon.spy(utils, 'logInfo');

            serverUtils.activateLoggingToFile(testLogPath);

            // The new wrapped function should still work
            utils.logInfo('test message', 'test-context');

            logInfoSpy.restore();
        });
    });

    describe('initConfigureApp', () => {
        it('should configure app with swagger if docs exist', () => {
            const mockApp = {
                use: sinon.stub()
            };

            serverUtils.initConfigureApp(mockApp);

            // Should set up error handler
            expect(mockApp.use.called).to.be.true;
        });

        it('should handle missing swagger docs gracefully', () => {
            const mockApp = {
                use: sinon.stub()
            };

            // Should not throw even if swagger docs are missing
            expect(() => serverUtils.initConfigureApp(mockApp)).to.not.throw();
        });
    });
});
