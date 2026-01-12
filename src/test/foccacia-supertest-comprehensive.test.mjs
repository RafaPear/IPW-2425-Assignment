import {expect} from 'chai';
import dotenv from 'dotenv';
import express from 'express';
import supertest from 'supertest';

import webapiFunction from '../main/web/api/foccacia-routes.mjs';
import servicesFunction from '../main/Services/foccacia-logic.mjs';
import loadDataLayer from '../main/data-bootstrap.mjs';
import error from '../main/error/foccacia-error.mjs';

dotenv.config({quiet: true});

describe('FOCCACIA API (supertest - input validation & auth)', function () {
    let app;
    let request;
    let services;
    let token;

    before(async function () {
        const {data} = await loadDataLayer('mem');
        services = await servicesFunction(data);

        app = express();
        app.use(express.json());

        const webApi = webapiFunction(services);

        // Register critical routes
        app.post('/api/users', error.wrap(webApi.createUser));
        app.get('/api/competitions', error.wrap(webApi.getCompetitions));
        app.get('/api/competitions/:competitionCode/teams', error.wrap(webApi.getTeams));
        app.post('/api/groups', error.wrap(webApi.createGroup));
        app.get('/api/groups', error.wrap(webApi.listAllGroups));

        request = supertest(app);

        // Create a user
        const res = await request
            .post('/api/users')
            .send({username: 'testuser', password: 'pw'});
        token = res.body.token;
    });

    describe('User Input Validation', function () {
        it('should reject duplicate username', async function () {
            await request
                .post('/api/users')
                .send({username: 'testuser', password: 'pw'})
                .expect(409);
        });

        it('should reject user creation with missing username', async function () {
            await request
                .post('/api/users')
                .send({password: 'pw'})
                .expect(400);
        });

        it('should reject user creation with missing password', async function () {
            await request
                .post('/api/users')
                .send({username: 'newuser'})
                .expect(400);
        });
    });

    describe('Group Input Validation', function () {
        it('should reject group with empty name', async function () {
            await request
                .post('/api/groups')
                .set('Authorization', 'Bearer ' + token)
                .send({
                    name: '',
                    description: 'Empty name',
                    competition: 'PL',
                    year: 2024
                })
                .expect(400);
        });

        it('should reject group with missing competition', async function () {
            await request
                .post('/api/groups')
                .set('Authorization', 'Bearer ' + token)
                .send({
                    name: 'Valid Name',
                    description: 'Valid description',
                    year: 2024
                })
                .expect(400);
        });

        it('should reject group with missing year', async function () {
            await request
                .post('/api/groups')
                .set('Authorization', 'Bearer ' + token)
                .send({
                    name: 'Valid Name',
                    description: 'Valid description',
                    competition: 'PL'
                })
                .expect(400);
        });
    });

    describe('Authentication & Authorization', function () {
        it('should reject group creation without Bearer token', async function () {
            await request
                .post('/api/groups')
                .send({
                    name: 'Unauth Group',
                    description: 'Should fail',
                    competition: 'PL',
                    year: 2024
                })
                .expect(401);
        });

        it('should reject group list without Bearer token', async function () {
            await request
                .get('/api/groups')
                .expect(401);
        });

        it('should allow competition listing without token (public)', async function () {
            const res = await request.get('/api/competitions');
            expect([200, 429]).to.include(res.status);
        });

        it('should allow team listing without token (public)', async function () {
            const res = await request.get('/api/competitions/PL/teams?season=2024');
            expect([200, 429]).to.include(res.status);
        });
    });

    describe('API Parameter Validation', function () {
        it('should reject getTeams with invalid season', async function () {
            await request
                .get('/api/competitions/PL/teams?season=abc')
                .expect(400);
        });

        it('should reject getTeams with missing season', async function () {
            await request
                .get('/api/competitions/PL/teams')
                .expect(400);
        });
    });
});

