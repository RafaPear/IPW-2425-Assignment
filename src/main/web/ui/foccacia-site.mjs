export default function webuiFunction(services) {
    function home(req, resp) {
        resp.render("index")
    }

    function logIn(req, resp) {
        resp.render("logIn/logIn")
    }

    async function getCompetitions(req, resp) {
        const competitions = await services.getCompetitions()
        resp.render("competitions/getCompetitions", {competition: competitions})
    }

    async function getTeams(req, resp) {
        const teams = await services.getTeams()
        resp.render("competitions/getTeams", teams)
    }

    async function listAllGroups(req, resp) {
        const groups = await services.listAllGroups()
    }

    return {
        home,
        logIn,
        getCompetitions,
        getTeams,
        //createUser,
        //deleteUser,
        //getAllUsers,
        //createGroup,
        //editGroup,
        //listAllGroups,
        //deleteGroup,
        //getGroupDetails,
        //addPlayer,
        //removePlayer,
    }
}