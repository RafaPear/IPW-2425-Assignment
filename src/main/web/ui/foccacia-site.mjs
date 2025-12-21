import utils from "../../utils/foccacia-utils.mjs";

export default function webuiFunction(services) {

    function home(req, resp) {
        resp.render("index")
    }

    function getLogIn(req, resp) {
        resp.render("logIn/logIn")
    }

    async function postLogin(req, resp) {
        const username = req.body.username
        const token = req.body.token
        await services.authUser(token)
        resp.render("index")
    }

    function postLogout(req, resp) {
        req.logout(() => resp.redirect('/'))
    }

    function login(req, user) {
        console.log(user)
        return new Promise((resolve, reject) => {
            req.login(user, (error, result) => {
                if (error) reject(error)
                else resolve(result)
            })
        })
    }

    async function getCompetitions(req, resp) {
        const competitions = await services.getCompetitions()
        resp.render("competitions/getCompetitions", { competition: competitions })
    }

    async function getTeams(req, resp) {
        const teams = await services.getTeams(req.params.competitionCode, parseInt(req.query.season));
        resp.render("competitions/getTeams", { teams: teams })
    }

    async function listAllGroups(req, resp) {
        const groups = await services.listAllGroups(utils.parseAuthToken(req))
        resp.render("groups/listAllGroups", { groups: groups })
    }

    return {
        // Home
        home,

        // Login
        getLogIn,
        //postLogin,
        //postLogout,

        // Competitions
        getCompetitions,
        getTeams,

        // Users
        //createUser,
        //deleteUser,
        //getAllUsers,

        // Groups
        //createGroup,
        listAllGroups,
        //editGroup,
        //deleteGroup,
        //getGroupDetails,
        //addPlayer,
        //removePlayer,
    }
}
