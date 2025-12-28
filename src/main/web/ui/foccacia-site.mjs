import utils from "../../utils/foccacia-utils.mjs";

export default function webuiFunction(services) {

  function home(req, resp) {
    resp.render("index")
  }
  
  function getLogIn(req, resp) {
    resp.render("users/logIn")
  }
  
  async function createUser(req, resp) {
    const token = crypto.randomUUID()
    await services.createUser(req.body.username, token)
    resp.status(201).json({ username: req.body.username, token });
  }

  async function postLogIn(req, resp) {
    const username = req.body.username;
    const token = req.body.token;
    try {
        await services.authUser(token);
        // 2. SET THE COOKIE (The "Sticker")
        resp.cookie('username', req.user.username, { httpOnly: false, secure: false });
        resp.cookie('token', req.user.token, { httpOnly: true, secure: false });
        resp.redirect('/');

    } catch (err) {
        // If auth fails, show the login page again with an error
        resp.render("users/logIn", { error: "Invalid Token or Username" });
    }
  }

  function postLogOut(req, resp) {
    req.logout(() => {
      resp.clearCookie('username');
      resp.clearCookie('token');
      resp.redirect('/');
    });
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
    resp.render("groups/groupsList", { groups: groups })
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
