import {expect} from 'chai';
import sinon from 'sinon';
import webapiFunction from '../main/web/api/foccacia-routes.mjs';

describe('Foccacia Routes', () => {
    let mockServices;
    let webApi;
    let req;
    let res;

    beforeEach(() => {
        mockServices = {
            getCompetitions: sinon.stub(),
            getTeams: sinon.stub(),
            createUser: sinon.stub(),
            deleteUser: sinon.stub(),
            createGroup: sinon.stub(),
            editGroup: sinon.stub(),
            listAllGroups: sinon.stub(),
            deleteGroup: sinon.stub(),
            getGroupDetails: sinon.stub(),
            addPlayer: sinon.stub(),
            removePlayer: sinon.stub(),
            authUser: sinon.stub()
        };

        webApi = webapiFunction(mockServices);

        req = {
            params: {},
            query: {},
            body: {},
            headers: {}
        };

        res = {
            statusCode: 0,
            jsonData: null,
            endCalled: false,
            status: function (code) {
                this.statusCode = code;
                return this;
            },
            json: function (data) {
                this.jsonData = data;
                return this;
            },
            end: function () {
                this.endCalled = true;
                return this;
            }
        };
    });

    describe('getCompetitions', () => {
        it('should return competitions list', async () => {
            const mockCompetitions = [
                {code: 'PL', name: 'Premier League'},
                {code: 'PD', name: 'La Liga'}
            ];
            mockServices.getCompetitions.resolves(mockCompetitions);

            await webApi.getCompetitions(req, res);

            expect(res.statusCode).to.equal(200);
            expect(res.jsonData).to.deep.equal(mockCompetitions);
        });
    });

    describe('getTeams', () => {
        it('should return teams for competition and season', async () => {
            req.params.competitionCode = 'PL';
            req.query.season = '2025';

            const mockTeams = [
                {name: 'Team A', players: []},
                {name: 'Team B', players: []}
            ];
            mockServices.getTeams.resolves(mockTeams);

            await webApi.getTeams(req, res);

            expect(mockServices.getTeams.calledWith('PL', 2025)).to.be.true;
            expect(res.statusCode).to.equal(200);
            expect(res.jsonData).to.deep.equal(mockTeams);
        });
    });

    describe('createUser', () => {
        it('should create user with generated token', async () => {
            req.body.username = 'testuser';
            req.body.password = 'testpassword';
            mockServices.createUser.resolves();

            await webApi.createUser(req, res);

            expect(res.statusCode).to.equal(201);
            expect(res.jsonData).to.have.property('username', 'testuser');
            expect(res.jsonData).to.have.property('token');
            expect(mockServices.createUser.calledOnce).to.be.true;
        });
    });

    describe('deleteUser', () => {
        it('should delete user with token', async () => {
            req.headers.authorization = 'Bearer testtoken';
            mockServices.deleteUser.resolves();

            await webApi.deleteUser(req, res);

            expect(mockServices.deleteUser.calledWith('testtoken')).to.be.true;
            expect(res.statusCode).to.equal(204);
            expect(res.endCalled).to.be.true;
        });
    });

    describe('getAllUsers', () => {
        it('is removed (admin functionality no longer supported)', () => {
            expect(webApi.getAllUsers).to.be.undefined;
        });
    });

    describe('createGroup', () => {
        it('should create group with valid data', async () => {
            req.headers.authorization = 'Bearer testtoken';
            req.body = {
                name: 'Test Group',
                description: 'Test Description',
                competition: 'PL',
                year: 2025
            };
            mockServices.createGroup.resolves();

            await webApi.createGroup(req, res);

            expect(mockServices.createGroup.calledWith(
                'testtoken',
                'Test Group',
                'Test Description',
                'PL',
                2025
            )).to.be.true;
            expect(res.statusCode).to.equal(201);
        });
    });

    describe('editGroup', () => {
        it('should edit group with valid data', async () => {
            req.headers.authorization = 'Bearer testtoken';
            req.params.groupId = '1';
            req.body = {
                name: 'Updated Name',
                description: 'Updated Description'
            };
            mockServices.editGroup.resolves();

            await webApi.editGroup(req, res);

            expect(mockServices.editGroup.calledWith(
                'testtoken',
                1,
                'Updated Name',
                'Updated Description'
            )).to.be.true;
            expect(res.statusCode).to.equal(200);
        });
    });

    describe('listAllGroups', () => {
        it('should list all groups for user', async () => {
            req.headers.authorization = 'Bearer testtoken';
            const mockGroups = [
                {id: 1, name: 'Group 1'},
                {id: 2, name: 'Group 2'}
            ];
            mockServices.listAllGroups.resolves(mockGroups);

            await webApi.listAllGroups(req, res);

            expect(mockServices.listAllGroups.calledWith('testtoken')).to.be.true;
            expect(res.statusCode).to.equal(200);
            expect(res.jsonData).to.deep.equal(mockGroups);
        });
    });

    describe('deleteGroup', () => {
        it('should delete group by id', async () => {
            req.headers.authorization = 'Bearer testtoken';
            req.params.groupId = '5';
            mockServices.deleteGroup.resolves();

            await webApi.deleteGroup(req, res);

            expect(mockServices.deleteGroup.calledWith('testtoken', 5)).to.be.true;
            expect(res.statusCode).to.equal(204);
            expect(res.endCalled).to.be.true;
        });
    });

    describe('getGroupDetails', () => {
        it('should get group details', async () => {
            req.headers.authorization = 'Bearer testtoken';
            req.params.groupId = '3';
            const mockGroup = {
                id: 3,
                name: 'Test Group',
                players: []
            };
            mockServices.getGroupDetails.resolves(mockGroup);

            await webApi.getGroupDetails(req, res);

            expect(mockServices.getGroupDetails.calledWith('testtoken', 3)).to.be.true;
            expect(res.statusCode).to.equal(200);
            expect(res.jsonData).to.deep.equal(mockGroup);
        });
    });

    describe('addPlayer', () => {
        it('should add player to group', async () => {
            req.headers.authorization = 'Bearer testtoken';
            req.params.groupId = '1';
            req.params.playerId = '100';
            mockServices.addPlayer.resolves();

            await webApi.addPlayer(req, res);

            expect(mockServices.addPlayer.calledWith('testtoken', 1, 100)).to.be.true;
            expect(res.statusCode).to.equal(200);
        });
    });

    describe('removePlayer', () => {
        it('should remove player from group', async () => {
            req.headers.authorization = 'Bearer testtoken';
            req.params.groupId = '1';
            req.params.playerId = '100';
            mockServices.removePlayer.resolves();

            await webApi.removePlayer(req, res);

            expect(mockServices.removePlayer.calledWith('testtoken', 1, 100)).to.be.true;
            expect(res.statusCode).to.equal(200);
        });
    });

    describe('authUser', () => {
        it('should authenticate user with valid token', async () => {
            mockServices.authUser.resolves(true);

            const result = await webApi.authUser('validtoken');

            expect(result).to.be.true;
            expect(mockServices.authUser.calledWith('validtoken')).to.be.true;
        });

        it('should return false for invalid token', async () => {
            mockServices.authUser.resolves(false);

            const result = await webApi.authUser('invalidtoken');

            expect(result).to.be.false;
        });
    });
});
