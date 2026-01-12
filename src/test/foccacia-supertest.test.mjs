import {expect} from 'chai';
import dotenv from 'dotenv';
import express from 'express';
import supertest from 'supertest';

import webapiFunction from '../main/web/api/foccacia-routes.mjs';
import servicesFunction from '../main/Services/foccacia-logic.mjs';
import loadDataLayer from '../main/data-bootstrap.mjs';

dotenv.config({quiet: true});

describe('FOCCACIA API (supertest, optional)', function () {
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

        app.get('/api/competitions', async (req, res) => webApi.getCompetitions(req, res));
        app.get('/api/competitions/:competitionCode/teams', async (req, res) => webApi.getTeams(req, res));
        app.post('/api/users', async (req, res) => webApi.createUser(req, res));
        app.post('/api/groups', async (req, res) => webApi.createGroup(req, res));
        app.get('/api/groups', async (req, res) => webApi.listAllGroups(req, res));
        app.delete('/api/groups/:groupId', async (req, res) => webApi.deleteGroup(req, res));

        request = supertest(app);
    });

    it('should create a user and return token', async function () {
        const res = await request
            .post('/api/users')
            .send({username: 'supertest-user', password: 'pw'})
            .expect(201);

        expect(res.body).to.have.property('username', 'supertest-user');
        expect(res.body).to.have.property('token');
        token = res.body.token;
    });

    it('should list competitions', async function () {
        await request.get('/api/competitions').expect(200);
    });

    it('should create and then delete a group', async function () {
        await request
            .post('/api/groups')
            .set('Authorization', 'Bearer ' + token)
            .send({name: 'G1', description: 'D', competition: 'PL', year: 2024})
            .expect(201);

        const list = await request
            .get('/api/groups')
            .set('Authorization', 'Bearer ' + token)
            .expect(200);

        expect(list.body).to.be.an('array');
        expect(list.body.length).to.be.greaterThan(0);
        const id = list.body[0].id;

        await request
            .delete('/api/groups/' + id)
            .set('Authorization', 'Bearer ' + token)
            .expect(204);
    });
});

