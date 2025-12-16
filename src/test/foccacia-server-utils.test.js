import { expect } from 'chai';
import sinon from 'sinon';
import utils from '../main/utils/foccacia-utils.mjs';

// Set environment before importing serverUtils so ADMIN_TOKEN is captured correctly
process.env.ADMIN_TOKEN = 'admin-secret';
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
      status: function(code) {
        this.statusCode = code;
        return this;
      },
      send: function(data) {
        this.sentData = data;
        return this;
      },
      json: function(data) {
        this.jsonData = data;
        return this;
      }
    };

    next = sinon.stub();
  });

  describe('adminAuthMiddleware', () => {
    it('should call next() with valid admin token', () => {
      const testReq = {
        headers: { authorization: 'Bearer admin-secret' },
        method: 'GET',
        url: '/test'
      };
      const testRes = {
        statusCode: 0,
        status: function(code) { this.statusCode = code; return this; },
        send: function(data) { return this; }
      };
      const testNext = sinon.stub();

      serverUtils.adminAuthMiddleware(testReq, testRes, testNext);

      expect(testNext.calledOnce).to.be.true;
      expect(testRes.statusCode).to.not.equal(401);
    });

    it('should return 401 with invalid admin token', () => {
      req.headers.authorization = 'Bearer wrong-token';

      serverUtils.adminAuthMiddleware(req, res, next);

      expect(res.statusCode).to.equal(401);
      expect(res.sentData).to.equal('Unauthorized');
      expect(next.called).to.be.false;
    });

    it('should return 401 when ADMIN_TOKEN does not match', () => {
      req.headers.authorization = 'Bearer any-token';

      serverUtils.adminAuthMiddleware(req, res, next);

      expect(res.statusCode).to.equal(401);
      expect(next.called).to.be.false;
    });

    it('should handle missing authorization header', () => {
      req.headers = {};

      serverUtils.adminAuthMiddleware(req, res, next);

      expect(res.statusCode).to.not.equal(0);
    });
  });

  describe('userAuthMiddleware', () => {
    it('should call next() with valid user token', async () => {
      req.headers.authorization = 'Bearer user-token';
      mockWebApi.authUser.resolves(true);

      await serverUtils.userAuthMiddleware(req, res, next);

      expect(mockWebApi.authUser.calledWith('user-token')).to.be.true;
      expect(next.calledOnce).to.be.true;
    });

    it('should call next() with admin token', async () => {
      const testReq = {
        headers: { authorization: 'Bearer admin-secret' },
        method: 'GET',
        url: '/test'
      };
      const testRes = {
        statusCode: 0,
        status: function(code) { this.statusCode = code; return this; },
        send: function(data) { return this; }
      };
      const testNext = sinon.stub();
      mockWebApi.authUser.resolves(false);

      await serverUtils.userAuthMiddleware(testReq, testRes, testNext);

      expect(testNext.calledOnce).to.be.true;
    });

    it('should return 401 with invalid token', async () => {
      req.headers.authorization = 'Bearer invalid-token';
      mockWebApi.authUser.resolves(false);

      await serverUtils.userAuthMiddleware(req, res, next);

      expect(res.statusCode).to.equal(401);
      expect(next.called).to.be.false;
    });

    it('should handle authentication errors', async () => {
      req.headers.authorization = 'Bearer error-token';
      mockWebApi.authUser.rejects(new Error('Database error'));

      await serverUtils.userAuthMiddleware(req, res, next);

      expect(res.statusCode).to.not.equal(0);
    });

    it('should handle missing authorization header', async () => {
      req.headers = {};

      await serverUtils.userAuthMiddleware(req, res, next);

      expect(res.statusCode).to.not.equal(0);
    });
  });

  describe('activateLoggingToFile', () => {
    let originalLogInfo;
    let originalLogWarning;
    let originalLogError;
    let originalLogCritical;

    beforeEach(() => {
      originalLogInfo = utils.logInfo;
      originalLogWarning = utils.logWarning;
      originalLogError = utils.logError;
      originalLogCritical = utils.logCritical;
    });

    afterEach(() => {
      utils.logInfo = originalLogInfo;
      utils.logWarning = originalLogWarning;
      utils.logError = originalLogError;
      utils.logCritical = originalLogCritical;
    });

    it('should wrap logging functions', () => {
      const testLogPath = '/tmp/test-foccacia.log';
      
      serverUtils.activateLoggingToFile(testLogPath);

      // Verify that logging functions have been wrapped
      expect(utils.logInfo).to.not.equal(originalLogInfo);
      expect(utils.logWarning).to.not.equal(originalLogWarning);
      expect(utils.logError).to.not.equal(originalLogError);
      expect(utils.logCritical).to.not.equal(originalLogCritical);
    });

    it('should still call original logging functions', () => {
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
