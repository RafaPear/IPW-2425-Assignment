import utils from "../../utils/foccacia-utils.mjs";

export default function webuiFunction(services) {

    function home(req, resp) {
        resp.render("index")
    }

    function createUserPage(req, resp) {
        resp.render("users/createUser")
    }

    async function createUser(req, resp) {
        const token = crypto.randomUUID()
        await services.createUser(req.body.username, token)
        resp.render("users/createdUser", {token: token})
    }

    function getLogIn(req, resp) {
        resp.render("users/logIn")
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

  async function getCompetitions(req, resp) {
    const competitions = await services.getCompetitions()
    resp.render("competitions/getCompetitions", { competition: competitions })
  }

    async function getTeams(req, resp) {
        const teams = await services.getTeams(req.params.competitionCode, parseInt(req.query.season));
        resp.render("competitions/getTeams", { teams: teams })
    }

    async function listAllGroups(req, resp) {
        //req.headers.authorization = 
        //const groups = await services.listAllGroups(utils.parseAuthToken(req))
        resp.render("groups/groupsList", {groups: groups})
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
        createUserPage,
        createUser,
        //deleteUser,
        //getAllUsers,

        // Groups
        listAllGroups,
        //createGroup,
        //editGroup,
        //deleteGroup,
        //getGroupDetails,
        //addPlayer,
        //removePlayer,
    }
}
