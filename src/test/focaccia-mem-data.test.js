import { expect } from "chai";
import { memData } from "../main/data/foccacia-mem-data.mjs";

describe("Foccacia mem-data (Full Test Suite)", () => {

    //
    // -------------- Reset do estado antes de cada teste --------------
    //
    beforeEach(() => {
        memData.getAllUsers().length = 0;
        memData.getGroups().length = 0;
    });

    //
    // ======================= USER MANAGEMENT ==========================
    //
    describe("User Management", () => {

        it("deve adicionar um user válido", () => {
            memData.addUser("rafa", "t1");
            expect(memData.getAllUsers()).to.have.length(1);
        });

        it("não deve adicionar um user duplicado", () => {
            memData.addUser("rafa", "t1");
            expect(() => memData.addUser("rafa", "t2"))
                .to.throw();
        });

        it("não deve aceitar token inválido", () => {
            expect(() => memData.addUser("joao", ""))
                .to.throw();
        });

        it("não deve aceitar username inválido", () => {
            expect(() => memData.addUser("", "t1"))
                .to.throw();
        });

        it("deve remover um user existente", () => {
            memData.addUser("maria", "t2");
            memData.deleteUser("maria", "t2");
            expect(memData.getAllUsers()).to.have.length(0);
        });

        it("não deve remover user inexistente", () => {
            expect(() => memData.deleteUser("ghost", "t1"))
                .to.throw();
        });

        it("não deve remover com token inválido", () => {
            memData.addUser("ana", "tok3");
            expect(() => memData.deleteUser("ana", ""))
                .to.throw();
        });

        it("não deve remover com token errado", () => {
            memData.addUser("luis", "t10");
            expect(() => memData.deleteUser("luis", "t11"))
                .to.throw();
        });

        it("checkUserToken deve validar token existente", () => {
            memData.addUser("ze", "t20");
            expect(memData.checkUserToken("t20")).to.be.true;
        });

        it("checkUserToken deve rejeitar token inexistente", () => {
            expect(memData.checkUserToken("nope")).to.be.false;
        });
    });

    //
    // ======================= GROUP MANAGEMENT ==========================
    //
    describe("Group Management", () => {

        it("deve criar um grupo válido", () => {
            memData.createGroup("tok", "G1", "desc", "league", 2024);
            expect(memData.getGroups()).to.have.length(1);
        });

        it("não deve criar grupo com nome inválido", () => {
            expect(() => memData.createGroup("tok", "", "desc", "league", 2024))
                .to.throw();
        });

        it("não deve criar grupo duplicado para o mesmo user", () => {
            memData.createGroup("tok", "G1", "desc", "league", 2024);
            expect(() => memData.createGroup("tok", "G1", "desc", "league", 2024))
                .to.throw();
        });

        it("deve apagar grupo existente", () => {
            memData.createGroup("t1", "G1", "desc", "league", 2024);
            memData.deleteGroup("t1", "G1");
            expect(memData.getGroups()).to.have.length(0);
        });

        it("não deve apagar grupo inexistente", () => {
            expect(() => memData.deleteGroup("tok", "ghost"))
                .to.throw();
        });

        it("não deve apagar com token errado", () => {
            memData.createGroup("t1", "G1", "desc", "league", 2024);
            expect(() => memData.deleteGroup("t2", "G1"))
                .to.throw();
        });

        it("deve editar um grupo (nome)", () => {
            memData.createGroup("t1", "G1", "desc", "league", 2024);
            memData.editGroup("t1", "G1", "G2", null);
            expect(memData.getGroups()[0].name).to.equal("G2");
        });

        it("deve editar um grupo (descrição)", () => {
            memData.createGroup("t1", "G1", "desc", "league", 2024);
            memData.editGroup("t1", "G1", null, "newdesc");
            expect(memData.getGroups()[0].description).to.equal("newdesc");
        });

        it("não deve editar grupo com token errado", () => {
            memData.createGroup("t1", "G1", "desc", "league", 2024);
            expect(() => memData.editGroup("t2", "G1", "X", null))
                .to.throw();
        });

        it("deve obter detalhes de um grupo", () => {
            memData.createGroup("t1", "G1", "desc", "league", 2024);
            const g = memData.getGroupDetails("t1", "G1");
            expect(g.name).to.equal("G1");
        });

        it("não deve obter detalhes com token errado", () => {
            memData.createGroup("t1", "G1", "desc", "league", 2024);
            expect(() => memData.getGroupDetails("t2", "G1"))
                .to.throw();
        });

        it("deve listar grupos de um token", () => {
            memData.createGroup("T1", "A", "d", "c", 2024);
            memData.createGroup("T1", "B", "d", "c", 2024);
            memData.createGroup("T2", "C", "d", "c", 2024);
            const res = memData.listAllGroups("T1");
            expect(res).to.have.length(2);
        });
    });

    //
    // ======================= PLAYER MANAGEMENT ==========================
    //
    describe("Player Management", () => {

        const validPlayer = {
            id: 7,
            name: "Rafa",
            teamId: 10,
            teamName: "Benfica",
            position: "Forward",
            nationality: "PT",
            age: 21
        };

        beforeEach(() => {
            memData.createGroup("t1", "G1", "desc", "league", 2024);
        });

        it("deve adicionar um jogador válido a um grupo", () => {
            memData.addPlayerToGroup("t1", "G1", validPlayer);
            expect(memData.getGroups()[0].players).to.have.length(1);
        });

        it("não deve adicionar jogador com id duplicado", () => {
            memData.addPlayerToGroup("t1", "G1", validPlayer);
            expect(() => memData.addPlayerToGroup("t1", "G1", validPlayer))
                .to.throw();
        });

        it("não deve adicionar jogador inválido", () => {
            const bad = { id: 0 };
            expect(() => memData.addPlayerToGroup("t1", "G1", bad))
                .to.throw();
        });

        it("não deve adicionar jogador com token errado", () => {
            expect(() => memData.addPlayerToGroup("bad", "G1", validPlayer))
                .to.throw();
        });

        it("não deve remover jogador inexistente", () => {
            expect(() => memData.removePlayerFromGroup("t1", "G1", 99))
                .to.throw();
        });

        it("deve remover jogador existente", () => {
            memData.addPlayerToGroup("t1", "G1", validPlayer);
            memData.removePlayerFromGroup("t1", "G1", 7);
            expect(memData.getGroups()[0].players).to.have.length(0);
        });

        it("não deve permitir mais de 11 jogadores", () => {
            for (let i = 1; i <= 11; i++) {
                memData.addPlayerToGroup("t1", "G1", { ...validPlayer, id: i });
            }
            expect(() => memData.addPlayerToGroup("t1", "G1", { ...validPlayer, id: 50 }))
                .to.throw();
        });
    });

    //
    // ======================= BUILDER TESTS ==========================
    //
    describe("Player Builder", () => {
        it("deve construir um jogador válido", () => {
            const p = memData.playerObjectBuilder(1, "Rafa", 10, "Benfica", "Forward", "PT", 21);
            expect(p).to.have.property("id", 1);
            expect(p).to.have.property("name", "Rafa");
        });

        it("não deve criar jogador com id inválido", () => {
            expect(() => memData.playerObjectBuilder(0, "Rafa", 10, "Benfica", "Forward", "PT", 21))
                .to.throw();
        });

        it("não deve criar jogador com nome vazio", () => {
            expect(() => memData.playerObjectBuilder(1, "", 10, "Benfica", "Forward", "PT", 21))
                .to.throw();
        });
    });
});

//
// ======================= USER EDGE CASES ==========================
//
describe("User Management - casos adicionais", () => {

    beforeEach(() => {
        memData.getAllUsers().length = 0;
        memData.getGroups().length = 0;
    });

    it("não deve aceitar username não-string", () => {
        expect(() => memData.addUser(123, "t1")).to.throw();
        expect(() => memData.addUser({}, "t1")).to.throw();
    });

    it("não deve aceitar token não-string", () => {
        expect(() => memData.addUser("x", 123)).to.throw();
        expect(() => memData.addUser("x", null)).to.throw();
    });

    it("deleteUser deve falhar quando user existe mas token é válido mas diferente", () => {
        memData.addUser("andre", "aa");
        expect(() => memData.deleteUser("andre", "bb")).to.throw();
    });

    it("checkUserToken deve devolver false mesmo que o token seja substring de outro token", () => {
        memData.addUser("a", "tok123");
        expect(memData.checkUserToken("tok")).to.equal(false);
    });
});


//
// ======================= GROUP EDGE CASES ==========================
//
describe("Group Management - casos adicionais", () => {

    beforeEach(() => {
        memData.getAllUsers().length = 0;
        memData.getGroups().length = 0;
    });

    it("não deve criar grupo com descrição não-string", () => {
        expect(() => memData.createGroup("t", "A", 10, "liga", 2024)).to.throw();
    });

    it("não deve criar grupo com competição inválida", () => {
        expect(() => memData.createGroup("t", "A", "desc", "", 2024)).to.throw();
    });

    it("não deve criar grupo com ano inválido", () => {
        expect(() => memData.createGroup("t", "A", "desc", "liga", -5)).to.throw();
    });

    it("editGroup não deve aceitar newName vazio", () => {
        memData.createGroup("t", "A", "desc", "liga", 2024);
        expect(() => memData.editGroup("t", "A", "", null)).to.throw();
    });

    it("editGroup não deve aceitar descrição vazia", () => {
        memData.createGroup("t", "A", "desc", "liga", 2024);
        expect(() => memData.editGroup("t", "A", null, "")).to.throw();
    });

    it("getGroupDetails deve falhar se grupo não existir", () => {
        expect(() => memData.getGroupDetails("t", "X")).to.throw();
    });

    it("listAllGroups deve falhar com token vazio", () => {
        expect(() => memData.listAllGroups("")).to.throw();
    });

    it("validateGroupOwnership deve falhar se o índice for inválido", () => {
        memData.createGroup("t", "A", "desc", "liga", 2024);
        expect(() => memData.getGroupDetails("t", "B")).to.throw();
    });
});


//
// ======================= PLAYER EDGE CASES ==========================
//
describe("Player Management - casos adicionais", () => {

    const basePlayer = {
        id: 10,
        name: "Rui",
        teamId: 100,
        teamName: "Porto",
        position: "Defender",
        nationality: "PT",
        age: 22
    };

    beforeEach(() => {
        memData.getAllUsers().length = 0;
        memData.getGroups().length = 0;
        memData.createGroup("t", "G", "desc", "liga", 2024);
    });

    it("não deve adicionar jogador a grupo inexistente", () => {
        expect(() => memData.addPlayerToGroup("t", "XXX", basePlayer)).to.throw();
    });

    it("não deve remover jogador com token errado", () => {
        memData.addPlayerToGroup("t", "G", basePlayer);
        expect(() => memData.removePlayerFromGroup("BAD", "G", 10)).to.throw();
    });

    it("não deve aceitar jogador com propriedades erradas (tipos incorrectos)", () => {
        expect(() => memData.addPlayerToGroup("t", "G", { ...basePlayer, name: 123 }))
            .to.throw();
        expect(() => memData.addPlayerToGroup("t", "G", { ...basePlayer, position: {} }))
            .to.throw();
        expect(() => memData.addPlayerToGroup("t", "G", { ...basePlayer, age: "abc" }))
            .to.throw();
    });

    it("não deve remover jogador se o ID existir mas pertence a outro grupo", () => {
        memData.createGroup("t", "G2", "desc", "liga", 2024);
        memData.addPlayerToGroup("t", "G2", basePlayer);
        expect(() => memData.removePlayerFromGroup("t", "G", 10)).to.throw();
    });

    it("adicionar jogador deve falhar se utils.isValidPlayer devolver false", () => {
        const stub = sinon.stub(utils, "isValidPlayer").returns(false);

        expect(() => memData.addPlayerToGroup("t", "G", basePlayer)).to.throw();

        stub.restore();
    });

    it("validatePlayerIdInGroup deve detectar conflito de id mesmo que o jogador tenha nome diferente", () => {
        memData.addPlayerToGroup("t", "G", basePlayer);
        expect(() => memData.addPlayerToGroup("t", "G", { ...basePlayer, name: "Novo" }))
            .to.throw();
    });
});


//
// ======================= BUILDER EDGE CASES ==========================
//
describe("Player Builder - casos adicionais", () => {

    const validBuilderArgs = [1, "A", 2, "Team", "Pos", "PT", 20];

    it("não deve aceitar teamId inválido", () => {
        expect(() => memData.playerObjectBuilder(1, "A", 0, "Team", "Pos", "PT", 20))
            .to.throw();
    });

    it("não deve aceitar teamName vazio", () => {
        expect(() => memData.playerObjectBuilder(1, "A", 2, "", "Pos", "PT", 20))
            .to.throw();
    });

    it("não deve aceitar nationality inválida", () => {
        expect(() => memData.playerObjectBuilder(1, "A", 2, "Team", "Pos", "", 20))
            .to.throw();
    });

    it("não deve aceitar idade inválida", () => {
        expect(() => memData.playerObjectBuilder(1, "A", 2, "Team", "Pos", "PT", 0))
            .to.throw();
    });

    it("builder deve ser puro e não modificar objectos externos", () => {
        const args = [...validBuilderArgs];
        memData.playerObjectBuilder(...args);
        expect(args).to.deep.equal(validBuilderArgs);
    });
});


//
// ======================= INTEGRAÇÃO (END-TO-END) ==========================
//
describe("Integração total (users + groups + players)", () => {

    beforeEach(() => {
        memData.getAllUsers().length = 0;
        memData.getGroups().length = 0;
    });

    it("user cria grupo, adiciona jogador, edita grupo e remove jogador", () => {
        memData.addUser("rafa", "t1");

        memData.createGroup("t1", "G1", "d", "liga", 2024);

        const p = memData.playerObjectBuilder(10, "X", 2, "Team", "Mid", "PT", 20);

        memData.addPlayerToGroup("t1", "G1", p);

        expect(memData.getGroups()[0].players).to.have.length(1);

        memData.editGroup("t1", "G1", "G2", "nova");

        expect(memData.getGroups()[0].name).to.equal("G2");

        memData.removePlayerFromGroup("t1", "G2", 10);

        expect(memData.getGroups()[0].players).to.have.length(0);
    });

    it("user A não pode aceder nem modificar grupos de user B", () => {
        memData.addUser("a", "ta");
        memData.addUser("b", "tb");

        memData.createGroup("ta", "GA", "d", "liga", 2024);

        expect(() => memData.getGroupDetails("tb", "GA")).to.throw();
        expect(() => memData.addPlayerToGroup("tb", "GA", { id: 1 })).to.throw();
        expect(() => memData.deleteGroup("tb", "GA")).to.throw();
    });
});

