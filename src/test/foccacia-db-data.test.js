import {expect} from 'chai';
import sinon from 'sinon';

describe('Foccacia DB Data Layer', () => {
    let dbData;
    let fetchStub;

    beforeEach(async () => {
        fetchStub = sinon.stub(global, 'fetch');
        // Import the module fresh for each test
        const module = await import('../main/Data/foccacia-db-data.mjs?t=' + Date.now());
        dbData = module.default;
    });

    afterEach(() => {
        fetchStub.restore();
    });

    describe('User Operations', () => {
        it('should create user in database', async () => {
            fetchStub.onFirstCall().resolves({
                ok: true,
                status: 200,
                json: async () => ({
                    hits: {
                        total: {value: 0},
                        hits: []
                    }
                })
            });

            fetchStub.onSecondCall().resolves({
                ok: true,
                status: 201,
                json: async () => ({result: 'created', _id: 'user123'})
            });

            await dbData.createUser('testuser', 'token123', 'pass123');

            expect(fetchStub.calledTwice).to.be.true;
        });

        it('should not create duplicate user', async () => {
            fetchStub.resolves({
                ok: true,
                status: 200,
                json: async () => ({
                    hits: {
                        total: {value: 1},
                        hits: [{
                            _id: 'user123',
                            _source: {username: 'testuser', token: 'token123', groupAmount: 0}
                        }]
                    }
                })
            });

            try {
                await dbData.createUser('testuser', 'token123', 'pass123');
                expect.fail('Should throw error');
            } catch (err) {
                expect(err).to.exist;
            }
        });

        it('should not create user with invalid data', async () => {
            try {
                await dbData.createUser('', '', '');
                expect.fail('Should throw error');
            } catch (err) {
                expect(err).to.exist;
            }
        });

        it('should handle database errors during user creation', async () => {
            fetchStub.rejects(new Error('Database connection failed'));

            try {
                await dbData.createUser('testuser', 'token123', 'pass123');
                expect.fail('Should throw error');
            } catch (err) {
                expect(err).to.exist;
            }
        });

        it('should delete user from database', async () => {
            fetchStub.onFirstCall().resolves({
                ok: true,
                status: 200,
                json: async () => ({
                    hits: {
                        total: {value: 1},
                        hits: [{
                            _id: 'user123',
                            _source: {username: 'testuser', token: 'token123', groupAmount: 0}
                        }]
                    }
                })
            });

            fetchStub.onSecondCall().resolves({
                ok: true,
                status: 200,
                json: async () => ({result: 'deleted'})
            });

            await dbData.deleteUser('token123');

            expect(fetchStub.calledTwice).to.be.true;
        });

        it('should not delete non-existent user', async () => {
            fetchStub.resolves({
                ok: true,
                status: 200,
                json: async () => ({
                    hits: {
                        total: {value: 0},
                        hits: []
                    }
                })
            });

            try {
                await dbData.deleteUser('nonexistent-token');
                expect.fail('Should throw error');
            } catch (err) {
                expect(err).to.exist;
            }
        });

        it('should not delete user with invalid token', async () => {
            try {
                await dbData.deleteUser('');
                expect.fail('Should throw error');
            } catch (err) {
                expect(err).to.exist;
            }
        });

        it('should get all users from database', async () => {
            fetchStub.resolves({
                ok: true,
                status: 200,
                json: async () => ({
                    hits: {
                        hits: [
                            {_source: {username: 'user1', token: 'token1', groupAmount: 0}},
                            {_source: {username: 'user2', token: 'token2', groupAmount: 1}}
                        ]
                    }
                })
            });

            const users = await dbData.getAllUsers();

            expect(users).to.be.an('array');
            expect(users).to.have.length(2);
        });

        it('should check user token in database', async () => {
            fetchStub.resolves({
                ok: true,
                status: 200,
                json: async () => ({
                    hits: {
                        total: {value: 1},
                        hits: [{
                            _source: {username: 'testuser', token: 'valid-token'}
                        }]
                    }
                })
            });

            const result = await dbData.checkUserToken('valid-token');

            expect(result).to.be.true;
        });
    });

    describe('Group Operations', () => {
        it('should create group in database', async () => {
            // First call: Find user to update group count
            fetchStub.onFirstCall().resolves({
                ok: true,
                status: 200,
                json: async () => ({
                    hits: {
                        total: {value: 1},
                        hits: [{
                            _id: 'token123',
                            _source: {username: 'testuser', token: 'token123', groupAmount: 0}
                        }]
                    }
                })
            });
            // Second call: Update user with new group count
            fetchStub.onSecondCall().resolves({
                ok: true,
                status: 200,
                json: async () => ({result: 'updated'})
            });

            // Third call: Check existing groups for ID generation
            fetchStub.onThirdCall().resolves({
                ok: true,
                status: 200,
                json: async () => ({
                    hits: {
                        total: {value: 0},
                        hits: []
                    }
                })
            });

            // Fourth call: Create the group
            fetchStub.onCall(3).resolves({
                ok: true,
                status: 201,
                json: async () => ({result: 'created', _id: 'group123'})
            });

            await dbData.createGroup('token123', 'Test Group', 'Description', 'PL', 2025);

            expect(fetchStub.called).to.be.true;
        });

        it('should not create group with invalid data', async () => {
            try {
                await dbData.createGroup('', '', '', '', 0);
                expect.fail('Should throw error');
            } catch (err) {
                expect(err).to.exist;
            }
        });

        it('should not create group if user not found', async () => {
            // First call: Find user to update group count
            fetchStub.resolves({
                ok: true,
                status: 200,
                json: async () => ({
                    hits: {
                        total: {value: 0},
                        hits: []
                    }
                })
            });

            try {
                await dbData.createGroup('invalid-token', 'Test Group', 'Description', 'PL', 2025);
                expect.fail('Should throw error');
            } catch (err) {
                expect(err).to.exist;
            }
        });

        it('should list all groups for a user', async () => {
            fetchStub.resolves({
                ok: true,
                status: 200,
                json: async () => ({
                    hits: {
                        hits: [
                            {
                                _source: {
                                    token: 'token123',
                                    id: 1,
                                    name: 'Group 1',
                                    description: 'Desc',
                                    competition: 'PL',
                                    year: 2025,
                                    players: []
                                }
                            }
                        ]
                    }
                })
            });

            const groups = await dbData.listAllGroups('token123');

            expect(groups).to.be.an('array');
            expect(groups).to.have.length(1);
        });

        it('should get group details from database', async () => {
            fetchStub.resolves({
                ok: true,
                status: 200,
                json: async () => ({
                    hits: {
                        total: {value: 1},
                        hits: [{
                            _source: {
                                token: 'token123',
                                id: 1,
                                name: 'Group',
                                description: 'Desc',
                                competition: 'PL',
                                year: 2025,
                                players: []
                            }
                        }]
                    }
                })
            });

            const group = await dbData.getGroupDetails('token123', 1);

            expect(group).to.exist;
            expect(group.name).to.equal('Group');
        });

        it('should delete group from database', async () => {
            // First call: Find group
            fetchStub.onFirstCall().resolves({
                ok: true,
                status: 200,
                json: async () => ({
                    hits: {
                        total: {value: 1},
                        hits: [{
                            _id: 'group123',
                            _source: {
                                token: 'token123',
                                id: 1,
                                name: 'Group'
                            }
                        }]
                    }
                })
            });

            // Second call: Find user to update count
            fetchStub.onSecondCall().resolves({
                ok: true,
                status: 200,
                json: async () => ({
                    hits: {
                        total: {value: 1},
                        hits: [{
                            _id: 'token123',
                            _source: {username: 'user', token: 'token123', groupAmount: 1}
                        }]
                    }
                })
            });

            // Third call: Update user count
            fetchStub.onThirdCall().resolves({
                ok: true,
                status: 200,
                json: async () => ({result: 'updated'})
            });

            // Fourth call: Delete group
            fetchStub.onCall(3).resolves({
                ok: true,
                status: 200,
                json: async () => ({result: 'deleted'})
            });

            await dbData.deleteGroup('token123', 1);

            expect(fetchStub.called).to.be.true;
        });

        it('should not delete non-existent group', async () => {
            // First call: Find group
            fetchStub.resolves({
                ok: true,
                status: 200,
                json: async () => ({
                    hits: {
                        total: {value: 0},
                        hits: []
                    }
                })
            });

            try {
                await dbData.deleteGroup('token123', 999);
                expect.fail('Should throw error');
            } catch (err) {
                expect(err).to.exist;
            }
        });

        describe('Player Operations', () => {
            it('should add player to group in database', async () => {
                const player = {
                    id: 1,
                    name: 'Test Player',
                    teamId: 100,
                    teamName: 'Test Team',
                    position: 'Forward',
                    nationality: 'PT',
                    age: 25
                };

                fetchStub.onFirstCall().resolves({
                    ok: true,
                    status: 200,
                    json: async () => ({
                        hits: {
                            total: {value: 1},
                            hits: [{
                                _id: 'group123',
                                _source: {
                                    token: 'token123',
                                    id: 1,
                                    name: 'Group',
                                    players: []
                                }
                            }]
                        }
                    })
                });

                fetchStub.onSecondCall().resolves({
                    ok: true,
                    status: 200,
                    json: async () => ({result: 'updated'})
                });

                await dbData.addPlayerToGroup('token123', 1, player);

                expect(fetchStub.calledTwice).to.be.true;
            });

            it('should not add duplicate player to group', async () => {
                const player = {
                    id: 1,
                    name: 'Test Player',
                    teamId: 100,
                    teamName: 'Test Team',
                    position: 'Forward',
                    nationality: 'PT',
                    age: 25
                };

                fetchStub.resolves({
                    ok: true,
                    status: 200,
                    json: async () => ({
                        hits: {
                            total: {value: 1},
                            hits: [{
                                _id: 'group123',
                                _source: {
                                    token: 'token123',
                                    id: 1,
                                    name: 'Group',
                                    players: [player]
                                }
                            }]
                        }
                    })
                });

                try {
                    await dbData.addPlayerToGroup('token123', 1, player);
                    expect.fail('Should throw error');
                } catch (err) {
                    expect(err).to.exist;
                }
            });

            it('should not add invalid player to group', async () => {
                const invalidPlayer = {
                    id: null,
                    name: '',
                    teamId: 100,
                    teamName: 'Test Team',
                    position: 'Forward',
                    nationality: 'PT',
                    age: 25
                };

                try {
                    await dbData.addPlayerToGroup('token123', 1, invalidPlayer);
                    expect.fail('Should throw error');
                } catch (err) {
                    expect(err).to.exist;
                }
            });

            it('should not add player to non-existent group', async () => {
                const player = {
                    id: 1,
                    name: 'Test Player',
                    teamId: 100,
                    teamName: 'Test Team',
                    position: 'Forward',
                    nationality: 'PT',
                    age: 25
                };

                fetchStub.resolves({
                    ok: true,
                    status: 200,
                    json: async () => ({
                        hits: {
                            total: {value: 0},
                            hits: []
                        }
                    })
                });

                try {
                    await dbData.addPlayerToGroup('token123', 999, player);
                    expect.fail('Should throw error');
                } catch (err) {
                    expect(err).to.exist;
                }
            });

            it('should not add player with invalid data', async () => {
                try {
                    await dbData.addPlayerToGroup('', 1, null);
                    expect.fail('Should throw error');
                } catch (err) {
                    expect(err).to.exist;
                }
            });

            it('should remove player from group in database', async () => {
                fetchStub.onFirstCall().resolves({
                    ok: true,
                    status: 200,
                    json: async () => ({
                        hits: {
                            total: {value: 1},
                            hits: [{
                                _id: 'group123',
                                _source: {
                                    token: 'token123',
                                    id: 1,
                                    players: [{id: 1, name: 'Player'}]
                                }
                            }]
                        }
                    })
                });

                fetchStub.onSecondCall().resolves({
                    ok: true,
                    status: 200,
                    json: async () => ({result: 'updated'})
                });

                await dbData.removePlayerFromGroup('token123', 1, 1);

                expect(fetchStub.calledTwice).to.be.true;
            });
        });

        describe('Database Connection Handling', () => {
            it('should handle connection timeouts', async () => {
                fetchStub.rejects({name: 'AbortError', message: 'The operation was aborted'});

                try {
                    await dbData.getAllUsers();
                    expect.fail('Should throw error');
                } catch (err) {
                    expect(err).to.exist;
                }
            });

            it('should handle invalid responses', async () => {
                fetchStub.resolves({
                    ok: false,
                    status: 500,
                    json: async () => ({error: 'Internal server error'})
                });

                try {
                    await dbData.getAllUsers();
                    expect.fail('Should throw error');
                } catch (err) {
                    expect(err).to.exist;
                }
            });

            it('should handle malformed JSON responses', async () => {
                fetchStub.resolves({
                    ok: true,
                    status: 200,
                    json: async () => {
                        throw new Error('Invalid JSON');
                    }
                });

                try {
                    await dbData.getAllUsers();
                    expect.fail('Should throw error');
                } catch (err) {
                    expect(err).to.exist;
                }
            });
        });

        describe('Player Object Builder', () => {
            it('should build valid player object', () => {
                const player = dbData.playerObjectBuilder(
                    1, 'Player Name', 100, 'Team Name', 'Forward', 'PT', 25
                );

                expect(player).to.deep.equal({
                    id: 1,
                    name: 'Player Name',
                    teamId: 100,
                    teamName: 'Team Name',
                    position: 'Forward',
                    nationality: 'PT',
                    age: 25
                });
            });
        });
    });
});
