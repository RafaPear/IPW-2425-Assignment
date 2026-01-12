import dotenv from 'dotenv';
import express from 'express';
import supertest from 'supertest';

import webapiFunction from '../main/web/api/foccacia-routes.mjs';
import servicesFunction from '../main/Services/foccacia-logic.mjs';
import loadDataLayer from '../main/data-bootstrap.mjs';
import error from '../main/error/foccacia-error.mjs';

dotenv.config({quiet: true});

describe('FOCCACIA API (supertest optional - more cases)', function () {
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

        // Register routes using project's error wrapper to capture thrown errors
        app.get('/api/competitions/:competitionCode/teams', error.wrap(webApi.getTeams));
        app.post('/api/users', error.wrap(webApi.createUser));
        app.post('/api/groups', error.wrap(webApi.createGroup));
        app.put('/api/groups/:groupId', error.wrap(webApi.editGroup));
        app.get('/api/groups', error.wrap(webApi.listAllGroups));
        app.delete('/api/groups/:groupId', error.wrap(webApi.deleteGroup));

        request = supertest(app);

        // create a user and capture token for the suite
        const res = await request
            .post('/api/users')
            .send({username: 'supertest-more', password: 'pw'})
            .expect(201);
        token = res.body.token;
    });

    it('getTeams should fail with 400 when season is missing', async function () {
        await request
            .get('/api/competitions/PL/teams')
            .expect(400);
    });

    it('createGroup should fail with 400 when required fields are missing', async function () {
        await request
            .post('/api/groups')
            .set('Authorization', 'Bearer ' + token)
            .send({name: 'X'})
            .expect(400);
    });

    it('editGroup should return 400 for invalid group id', async function () {
        await request
            .put('/api/groups/abc')
            .set('Authorization', 'Bearer ' + token)
            .send({name: 'N', description: 'D'})
            .expect(400);
    });

    it('deleteGroup should return 404 for non-existent group', async function () {
        await request
            .delete('/api/groups/9999')
            .set('Authorization', 'Bearer ' + token)
            .expect(404);
    });
});

