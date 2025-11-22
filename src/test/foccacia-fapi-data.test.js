import fs from "fs/promises";  // <--- importante!
import sinon from "sinon";
import { expect } from "chai";
import { fapi } from "../main/Data/foccacia-fapi-data.mjs";

async function getMockCompetitions() {
    const fileName = './src/test/mockaCompetitions.json'
    try {
        const competitions = await fs.readFile(fileName, 'utf-8');
        return JSON.parse(competitions);
    } catch (error) {
        console.error('Error reading JSON file:', fileName, error);
        return null;
    }
}

describe("Foccacia fapi-data", () => {
    let fetchStub;

    beforeEach(() => {
        fetchStub = sinon.stub(global, "fetch");
    });

    afterEach(() => {
        fetchStub.restore();
    });

    describe("getCompetitions", () => {
        it("gets competitions successfully", async () => {
            fetchStub.resolves({
                ok: true,
                status: 200,
                json: async () => await getMockCompetitions(),
            });

            const expectedResult = [
                { code: 'ACL', name: 'AFC Champions League' },
                { code: 'QCAF', name: 'WC Qualification CAF' },
                { code: 'AC', name: 'Africa Cup' }
            ]
            const competitions = await fapi.getCompetitions();

            expect(competitions).to.deep.equal(expectedResult);
        });

        it("error when getCompetitions receives error response", async () => {
            fetchStub.resolves({
                ok: false,
                status: 401,
                json: async () => ({ message: "Invalid API key" }),
            });

            try {
                await fapi.getCompetitions();
            } catch (err) {
                expect(err.code).to.equal(401);
                expect(err.message).to.equal("Error fetching competitions");
                expect(err.cause).to.equal("Invalid API key");
                expect(err.method).to.equal("fapi.getCompetitions");
            }
        });

        it("when getCompetitions receives empty competitions, returns empty array", async () => {
            fetchStub.resolves({
                ok: true,
                status: 200,
                json: async () => ({ competitions: [] }),
            });
            const competitions = await fapi.getCompetitions();
            expect(competitions).to.deep.equal([]);
        });
    });
});
