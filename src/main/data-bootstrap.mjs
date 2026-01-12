import memData from "./Data/foccacia-mem-data.mjs";
import dbData from "./Data/foccacia-db-data.mjs";
import utils from "./utils/foccacia-utils.mjs";

// Shared index mappings for Elasticsearch backend
const INDEX_MAPPINGS = {
    users: {
        username: {type: "keyword"},
        token: {type: "keyword"},
        groupAmount: {type: "integer"},
    },
    groups: {
        token: {type: "keyword"},
        id: {type: "integer"},
        name: {type: "text"},
        description: {type: "text"},
        competition: {type: "keyword"},
        year: {type: "integer"},
        players: {type: "object", enabled: false},
    },
};

async function initializeElasticsearchIndices(dbHost) {
    for (const [index, properties] of Object.entries(INDEX_MAPPINGS)) {
        const checkResponse = await fetch(`${dbHost}/${index}`, {
            method: "HEAD",
            headers: {"Content-Type": "application/json"},
        });

        if (checkResponse.status === 404) {
            const createResponse = await fetch(`${dbHost}/${index}`, {
                method: "PUT",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({mappings: {properties}}),
            });

            if (!createResponse.ok) {
                throw new Error(`Failed to create index ${index}: ${await createResponse.text()}`);
            }
            utils.logInfo(`Created index: ${index}`, "initElasticsearch");
        } else if (checkResponse.ok) {
            utils.logInfo(`Index exists: ${index}`, "initElasticsearch");
        } else {
            throw new Error(`Unexpected status ${checkResponse.status} for index ${index}`);
        }
    }
}

export async function loadDataLayer(schemeInput) {
    const scheme = schemeInput || process.env.DATA;

    if (scheme !== "db") {
        if (scheme === "mem") {
            utils.logInfo("Using in-memory storage", "loadDataLayer");
        } else {
            utils.logWarning("Undefined data type in '.env'. Falling back to memData", "loadDataLayer");
        }
        return {data: memData, schemeUsed: "mem"};
    }

    try {
        const DB_HOST = process.env.DB_HOST;
        if (!DB_HOST) throw new Error("DB_HOST not defined");

        const healthResponse = await fetch(`${DB_HOST}/_cluster/health?wait_for_status=yellow&timeout=20s`, {
            headers: {"Content-Type": "application/json"},
        });

        if (!healthResponse.ok) {
            const body = await healthResponse.json();
            const message = body?.error ?? "Unknown Elasticsearch error";
            throw new Error(`Health check failed (${healthResponse.status}): ${message}`);
        }

        const healthData = await healthResponse.json();
        utils.logInfo(`Database connected - Status: ${healthData.status}`, "loadDataLayer");

        await initializeElasticsearchIndices(DB_HOST);
        utils.logInfo("Elasticsearch indices initialized", "loadDataLayer");
        return {data: dbData, schemeUsed: "db"};
    } catch (err) {
        utils.logWarning(`Database error: ${err.message}. Falling back to memData`, "loadDataLayer");
        return {data: memData, schemeUsed: "mem"};
    }
}

export default loadDataLayer;
