import {expect} from 'chai';
import sinon from 'sinon';
import fapi from '../main/Data/foccacia-fapi-data.mjs';
import memData, {__test__ as testData} from '../main/Data/foccacia-mem-data.mjs';
import servicesFunction from '../main/Services/foccacia-logic.mjs';
import webapiFunction from '../main/web/api/foccacia-routes.mjs';
import {getMock} from './utils/readJson.js';

describe('Foccacia Integration Tests', () => {
    let services;
    let webApi;
    let fetchStub;

    beforeEach(async () => {
        testData.users.length = 0;
        testData.groups.length = 0;
        services = await servicesFunction(memData);
        webApi = await webapiFunction(services);
        fetchStub = sinon.stub(global, 'fetch');
        fapi.clearCache();
    });

    afterEach(() => {
        testData.users.length = 0;
        testData.groups.length = 0;
        fetchStub.restore();
    });

    describe('Complete User Workflow', () => {
        it('should handle complete user lifecycle', async () => {
            const req = {body: {username: 'testuser', password: 'password123'}};
            const res = {
                statusCode: 0,
                jsonData: null,
                status: function (code) {
                    this.statusCode = code;
                    return this;
                },
                json: function (data) {
                    this.jsonData = data;
                    return this;
                }
            };

            // Create user
            await webApi.createUser(req, res);
            expect(res.statusCode).to.equal(201);
            expect(res.jsonData.username).to.equal('testuser');

            const token = res.jsonData.token;

            // Verify user exists
            const users = await services.getAllUsers();
            expect(users.length).to.be.greaterThan(0);
            expect(users.some(u => u.username === 'testuser')).to.be.true;

            // Delete user
            const deleteReq = {
                headers: {authorization: `Bearer ${token}`}
            };
            const deleteRes = {
                statusCode: 0,
                endCalled: false,
                status: function (code) {
                    this.statusCode = code;
                    return this;
                },
                end: function () {
                    this.endCalled = true;
                    return this;
                }
            };

            await webApi.deleteUser(deleteReq, deleteRes);
            expect(deleteRes.statusCode).to.equal(204);

            const usersAfter = await services.getAllUsers();
            expect(usersAfter.some(u => u.username === 'testuser')).to.be.false;
        });
    });

    describe('Complete Group Workflow', () => {
        it('should handle complete group lifecycle with players', async () => {
            fetchStub.resolves({
                ok: true,
                status: 200,
                json: async () => await getMock('./src/test/utils/mockaTeams.json')
            });

            // Create user
            memData.createUser('groupuser', 'token123', 'password');

            // Create group
            await services.createGroup('token123', 'My Team', 'Best team', 'PL', 2025);

            const groups = await services.listAllGroups('token123');
            expect(groups).to.have.length(1);
            const groupId = groups[0].id;

            // Add player to group
            await services.addPlayer('token123', groupId, 3189);

            let groupDetails = await services.getGroupDetails('token123', groupId);
            expect(groupDetails.players).to.have.length(1);

            // Edit group
            await services.editGroup('token123', groupId, 'Updated Team', 'Updated description');

            groupDetails = await services.getGroupDetails('token123', groupId);
            expect(groupDetails.name).to.equal('Updated Team');

            // Remove player
            await services.removePlayer('token123', groupId, 3189);

            groupDetails = await services.getGroupDetails('token123', groupId);
            expect(groupDetails.players).to.have.length(0);

            // Delete group
            await services.deleteGroup('token123', groupId);

            const groupsAfter = await services.listAllGroups('token123');
            expect(groupsAfter).to.have.length(0);
        });
    });

    describe('Multi-User Scenarios', () => {
        it('should isolate data between users', async () => {
            memData.createUser('user1', 'token1', 'password');
            memData.createUser('user2', 'token2', 'password');

            await services.createGroup('token1', 'User1 Group', 'desc', 'PL', 2025);
            await services.createGroup('token2', 'User2 Group', 'desc', 'PD', 2024);

            const user1Groups = await services.listAllGroups('token1');
            const user2Groups = await services.listAllGroups('token2');

            expect(user1Groups).to.have.length(1);
            expect(user2Groups).to.have.length(1);
            expect(user1Groups[0].name).to.equal('User1 Group');
            expect(user2Groups[0].name).to.equal('User2 Group');
        });

        it('should prevent cross-user access to groups', async () => {
            memData.createUser('owner', 'owner-token', 'password');
            memData.createUser('hacker', 'hacker-token', 'password');

            await services.createGroup('owner-token', 'Private Group', 'desc', 'PL', 2025);

            const ownerGroups = await services.listAllGroups('owner-token');
            const groupId = ownerGroups[0].id;

            // Hacker tries to access owner's group
            try {
                await services.getGroupDetails('hacker-token', groupId);
                expect.fail('Should not allow cross-user access');
            } catch (err) {
                expect(err.code).to.be.oneOf([403, 404]);
            }
        });
    });

    describe('Player Limit Enforcement', () => {
        it('should enforce 11 player limit per group', async () => {
            fetchStub.resolves({
                ok: true,
                status: 200,
                json: async () => await getMock('./src/test/utils/mockaTeams.json')
            });

            memData.createUser('user', 'token', 'password');
            await services.createGroup('token', 'Team', 'desc', 'PL', 2025);

            const groups = await services.listAllGroups('token');
            const groupId = groups[0].id;

            // Add 11 players (using playerObjectBuilder directly for speed)
            for (let i = 1; i <= 11; i++) {
                const player = memData.playerObjectBuilder(
                    i, `Player${i}`, 100, 'Team', 'Forward', 'PT', 25
                );
                memData.addPlayerToGroup('token', groupId, player);
            }

            // 12th player should fail
            const player12 = memData.playerObjectBuilder(
                12, 'Player12', 100, 'Team', 'Forward', 'PT', 25
            );

            try {
                memData.addPlayerToGroup('token', groupId, player12);
                expect.fail('Should not allow more than 11 players');
            } catch (err) {
                expect(err.code).to.equal(400);
            }
        });
    });

    describe('External API Integration', () => {
        it('should fetch and integrate external competition data', async () => {
            fetchStub.resolves({
                ok: true,
                status: 200,
                json: async () => await getMock('./src/test/utils/mockaCompetitions.json')
            });

            const competitions = await services.getCompetitions();

            expect(competitions).to.be.an('array');
            expect(competitions.length).to.be.greaterThan(0);
            expect(competitions[0]).to.have.property('code');
            expect(competitions[0]).to.have.property('name');
        });

        it('should fetch and integrate external team data', async () => {
            fetchStub.resolves({
                ok: true,
                status: 200,
                json: async () => await getMock('./src/test/utils/mockaTeams.json')
            });

            const teams = await services.getTeams('PL', 2025);

            expect(teams).to.be.an('array');
            expect(teams.length).to.be.greaterThan(0);
            expect(teams[0]).to.have.property('name');
            expect(teams[0]).to.have.property('players');
            expect(teams[0].players).to.be.an('array');
        });

        it('should handle API errors gracefully', async () => {
            fetchStub.resolves({
                ok: false,
                status: 500,
                json: async () => ({message: 'Server error'})
            });

            try {
                await services.getCompetitions();
                expect.fail('Should throw error');
            } catch (err) {
                expect(err.code).to.equal(500);
            }
        });
    });

    describe('Data Consistency', () => {
        it('should maintain data consistency after multiple operations', async () => {
            memData.createUser('consistent-user', 'c-token', 'password');

            // Create multiple groups
            await services.createGroup('c-token', 'Group1', 'desc', 'PL', 2025);
            await services.createGroup('c-token', 'Group2', 'desc', 'PD', 2024);
            await services.createGroup('c-token', 'Group3', 'desc', 'SA', 2023);

            let groups = await services.listAllGroups('c-token');
            expect(groups).to.have.length(3);

            // Delete middle group
            const middleGroupId = groups[1].id;
            await services.deleteGroup('c-token', middleGroupId);

            groups = await services.listAllGroups('c-token');
            expect(groups).to.have.length(2);
            expect(groups.find(g => g.id === middleGroupId)).to.be.undefined;
        });

        it('should handle concurrent-like operations', async () => {
            memData.createUser('concurrent-user', 'concurrent-token', 'password');

            // Simulate multiple rapid operations
            const promises = [];
            for (let i = 0; i < 5; i++) {
                promises.push(
                    services.createGroup('concurrent-token', `Group${i}`, 'desc', 'PL', 2025)
                );
            }

            await Promise.all(promises);

            const groups = await services.listAllGroups('concurrent-token');
            expect(groups).to.have.length(5);
        });
    });

    describe('Error Handling Flow', () => {
        it('should properly propagate errors through layers', async () => {
            try {
                await services.getGroupDetails('invalid-token', 999);
                expect.fail('Should throw error');
            } catch (err) {
                // Error should have proper structure from error layer
                expect(err).to.have.property('code');
                expect(err).to.have.property('message');
                expect(err).to.have.property('cause');
            }
        });

        it('should handle validation errors at service layer', async () => {
            try {
                await services.createGroup('token', '', 'desc', 'PL', 2025);
                expect.fail('Should throw validation error');
            } catch (err) {
                expect(err.code).to.equal(400);
                expect(err.message).to.include('Bad Request');
            }
        });
    });
});
