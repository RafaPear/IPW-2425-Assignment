import dotenv from "dotenv";
import loadDataLayer from "../data-bootstrap.mjs";
import servicesFunction from "../Services/foccacia-logic.mjs";
import utils from "../utils/foccacia-utils.mjs";

dotenv.config({quiet: true});

async function main() {
    const username = process.env.SEED_USERNAME || "demo";
    const password = process.env.SEED_PASSWORD || "demo";
    const token = process.env.SEED_TOKEN || "demo-token";
    const groupName = process.env.SEED_GROUP || "Demo Group";
    const groupDescription = process.env.SEED_GROUP_DESC || "Sample data for evaluation";

    const {data, schemeUsed} = await loadDataLayer(process.env.DATA);
    const services = await servicesFunction(data);

    utils.logInfo(`Using data scheme: ${schemeUsed}`, "create-demo-data");

    const exists = data.checkUserToken && await data.checkUserToken(token);
    if (exists) {
        utils.logInfo(`User with token already exists; skipping creation`, "create-demo-data");
        return;
    }

    await services.createUser(username, token, password);
    await services.createGroup(token, groupName, groupDescription, "PL", 2024);

    // Retrieve the created group id
    const groups = await services.listAllGroups(token);
    const groupId = groups?.[0]?.id;
    if (!groupId) {
        utils.logWarning(`Could not determine group id for seeding players`, "create-demo-data");
        return;
    }

    // Seed a few sample players without calling the external API
    const samplePlayers = [
        data.playerObjectBuilder(900001, "Alex Keeper", 10001, "North FC", "Goalkeeper", "PT", 27),
        data.playerObjectBuilder(900002, "Bruno Back", 10002, "South United", "Defender", "ES", 25),
        data.playerObjectBuilder(900003, "Carlos Mid", 10003, "East City", "Midfielder", "BR", 24),
        data.playerObjectBuilder(900004, "Dinis Forward", 10004, "West Town", "Forward", "PT", 23),
    ];

    for (const player of samplePlayers) {
        try {
            await data.addPlayerToGroup(token, groupId, player);
        } catch (err) {
            utils.logWarning(`Could not add player ${player.id}: ${err.message}`, "create-demo-data");
        }
    }

    utils.logInfo(`Seed data ready. Username: '${username}', Password: '${password}', Token: '${token}', Group ID: ${groupId}`, "create-demo-data");
}

main().catch((err) => {
    utils.logCritical(`Seeding failed: ${err.message}`, "create-demo-data");
    process.exit(1);
});
