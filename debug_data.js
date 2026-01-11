
// const fetch = require('node-fetch');
// In recent node, fetch is global.

const API_KEY = '3d5efdfacab443faac5fa34109067862';

async function test() {
    try {
        const response = await fetch('https://api.football-data.org/v4/competitions/PL/teams?season=2023', {
            headers: { 'X-Auth-Token': API_KEY }
        });
        const data = await response.json();
        
        if (data.teams && data.teams.length > 0) {
            const team = data.teams[0];
            console.log('--- TEAM KEY CHECK ---');
            console.log('Keys:', Object.keys(team));
            console.log('Name:', team.name);
            console.log('Crest:', team.crest);
            console.log('CrestUrl:', team.crestUrl); // Check legacy
            console.log('Squad:', team.squad ? `Array(${team.squad.length})` : 'undefined');
            if (team.squad && team.squad.length > 0) {
                 console.log('First Player:', team.squad[0]);
            }
        } else {
            console.log('No teams found or error', data);
        }
    } catch (e) {
        console.error(e);
    }
}

test();
