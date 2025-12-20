export default function webuiFunction(services) {
    function home(req, resp) {
        resp.render("home")
    }

    function logIn(req, resp) {
        resp.render("logIn")
    }

    async function getCompetitions(req, resp) {
        const competitions = await services.getCompetitions()
        resp.render("competitions/getCompetitions", { competition: competitions })
    }

    async function getTeams(req, resp) {
        const teams = await services.getTeams()
        resp.render("getTeams", { team: teams })
    }

    return {
        home,
        logIn,
        getCompetitions,
        getTeams,
        // createUser,
        // deleteUser,
        // getAllUsers,
        // createGroup,
        // editGroup,
        // listAllGroups,
        // deleteGroup,
        // getGroupDetails,
        // addPlayer,
        // removePlayer,
    }
}