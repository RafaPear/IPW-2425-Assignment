import crypto from 'node:crypto';
import utils from "../../utils/foccacia-utils.mjs";

export default function webuiFunction(services) {

    /**
     * Renders the home page.
     * @param {Object} req
     * @param {Object} resp
     */
    function home(req, resp) {
        resp.render("index")
    }

    /**
     * Renders the login page.
     * @param {Object} req
     * @param {Object} resp
     */
    function getLogIn(req, resp) {
        resp.render("users/logIn")
    }

    /**
     * Handles user creation.
     * @param {Object} req
     * @param {Object} resp
     */
    async function createUser(req, resp) {
        try {
            const {username, password, confirmPassword} = req.body;

            if (!username || username.trim() === '') {
                return resp.status(400).json({error: 'Username is required'});
            }
            if (!password || password === '') {
                return resp.status(400).json({error: 'Password is required'});
            }
            if (password !== confirmPassword) {
                return resp.status(400).json({error: 'Passwords do not match'});
            }

            const token = crypto.randomUUID();
            await services.createUser(username, token, password);
            // We don't need to return token to user anymore since they use password
            resp.status(201).json({username: username, message: "User created successfully"});
        } catch (err) {
            const errorMsg = err.cause || err.message || '';
            if (err.message === 'Conflict' || errorMsg.includes('exists') || errorMsg.includes('409')) {
                return resp.status(409).json({error: 'Username already exists'});
            }
            return resp.status(400).json({error: err.cause || err.message || 'Failed to create user'});
        }
    }

    /**
     * Handles user login authentication.
     * @param {Object} req
     * @param {Object} resp
     */
    async function postLogIn(req, resp) {
        // If passport authenticated successfully, req.user will be populated
        if (req.user) {
            // Only set token cookie as requested
            resp.cookie('token', req.user.token, {httpOnly: true, secure: false});
            return resp.redirect('/');
        }

        const {username, password} = req.body;
        try {
            const user = await services.verifyUser(username, password);
            if (!user) {
                throw new Error("Invalid credentials");
            }

            // Only set token cookie as requested
            resp.cookie('token', user.token, {httpOnly: true, secure: false});
            resp.redirect('/');
        } catch (err) {
            // If auth fails, show the login page again with an error
            resp.render("users/logIn", {error: "Invalid Username or Password"});
        }
    }

    /**
     * Handles user logout.
     * @param {Object} req
     * @param {Object} resp
     */
    function postLogOut(req, resp) {
        req.logout(() => {
            resp.clearCookie('username');
            resp.clearCookie('token');
            resp.redirect('/');
        });
    }

    /**
     * Renders the user profile page.
     * @param {Object} req
     * @param {Object} resp
     */
    async function getProfile(req, resp) {
        const token = req.user ? req.user.token : req.cookies.token;
        if (!token) return resp.redirect("/logIn");

        try {
            const groups = await services.listAllGroups(token);
            const username = (req.user && req.user.username) || req.cookies.username || "User";
            resp.render("users/profile", {user: {username}, groups: groups});
        } catch (err) {
            resp.status(500).send(err.message);
        }
    }

    /**
     * Handles password update.
     * @param {Object} req
     * @param {Object} resp
     */
    async function postUpdatePassword(req, resp) {
        const token = req.user ? req.user.token : req.cookies.token;
        if (!token) return resp.redirect("/logIn");

        const {oldPassword, newPassword, confirmNewPassword} = req.body;
        const username = (req.user && req.user.username) || req.cookies.username || "User";

        const renderProfile = async (ctx) => {
            try {
                const groups = await services.listAllGroups(token);
                resp.render("users/profile", {user: {username}, groups, ...ctx});
            } catch (e) {
                resp.status(500).send(e.message);
            }
        };

        if (!newPassword || !confirmNewPassword || !oldPassword) {
            return renderProfile({error: "All fields are required"});
        }

        if (newPassword !== confirmNewPassword) {
            return renderProfile({error: "New passwords do not match"});
        }

        try {
            await services.updatePassword(token, oldPassword, newPassword);
            return renderProfile({success: "Password updated successfully"});
        } catch (err) {
            return renderProfile({error: err.cause || err.message});
        }
    }

    const getAvailableYears = () => {
        const currentYear = new Date().getFullYear();
        return [currentYear - 3, currentYear - 2, currentYear - 1, currentYear];
    };

    /**
     * Renders the competitions list.
     * @param {Object} req
     * @param {Object} resp
     */
    async function getCompetitions(req, resp) {
        const availableYears = getAvailableYears();
        const currentYear = availableYears[availableYears.length - 1];
        const season = req.query.season ? parseInt(req.query.season) : currentYear;

        try {
            const competitions = await services.getCompetitions()
            resp.render("competitions/getCompetitions", {
                competition: competitions,
                availableYears: availableYears,
                currentSeason: season
            })
        } catch (err) {
            resp.render("competitions/getCompetitions", {
                competition: [],
                availableYears: availableYears,
                currentSeason: season,
                error: err.cause || err.message || "Failed to load competitions."
            })
        }
    }

    /**
     * Renders the teams for a selected competition.
     * @param {Object} req
     * @param {Object} resp
     */
    async function getTeams(req, resp) {
        const competitions = await services.getCompetitions();
        const availableYears = getAvailableYears();
        const season = req.query.season ? parseInt(req.query.season) : availableYears[availableYears.length - 1];

        try {
            const teams = await services.getTeams(req.params.competitionCode, season);
            resp.render("competitions/getTeams", {
                teams: teams,
                currentCompetition: req.params.competitionCode,
                currentSeason: season,
                competitions: competitions,
                availableYears: availableYears
            })
        } catch (err) {
            resp.render("competitions/getTeams", {
                teams: [],
                currentCompetition: req.params.competitionCode,
                currentSeason: season,
                competitions: competitions,
                availableYears: availableYears,
                error: err.cause || err.message || "Failed to load teams for this season."
            })
        }
    }

    /**
     * Renders the team details page.
     * @param {Object} req
     * @param {Object} resp
     */
    async function getTeam(req, resp) {
        const competitionId = req.params.competitionCode;
        const teamId = req.params.teamId;
        const season = req.query.season;

        try {
            const team = await services.getTeam(teamId);
            resp.render("competitions/getTeam", {
                team: team,
                currentCompetition: competitionId,
                currentSeason: season
            });
        } catch (err) {
            resp.render("competitions/getTeam", {
                error: err.message,
                currentCompetition: competitionId,
                currentSeason: season
            });
        }
    }

    /**
     * Lists all groups for the logged-in user.
     * @param {Object} req
     * @param {Object} resp
     */
    async function listAllGroups(req, resp) {
        const groups = await services.listAllGroups(req.user.token)
        resp.render("groups/groupsList", {groups: groups})
    }

    /**
     * Renders the group creation form.
     * @param {Object} req
     * @param {Object} resp
     */
    async function getCreateGroup(req, resp) {
        const competitions = await services.getCompetitions();
        const availableYears = getAvailableYears();
        resp.render("groups/createGroup", {competitions, availableYears})
    }

    /**
     * Handles group creation.
     * @param {Object} req
     * @param {Object} resp
     */
    async function createGroup(req, resp) {
        const {name, description, competition, year} = req.body;
        await services.createGroup(req.user.token, name, description, competition, parseInt(year));
        resp.redirect('/groups');
    }

    /**
     * Renders group details.
     * @param {Object} req
     * @param {Object} resp
     */
    async function getGroupDetails(req, resp) {
        const group = await services.getGroupDetails(req.user.token, parseInt(req.params.groupId));
        const isFull = group.players && group.players.length >= 11;
        resp.render("groups/groupDetails", {group, isFull});
    }

    /**
     * Renders the group edit page.
     * @param {Object} req
     * @param {Object} resp
     */
    async function getEditGroup(req, resp) {
        const group = await services.getGroupDetails(req.user.token, parseInt(req.params.groupId));
        resp.render("groups/editGroup", {group});
    }

    /**
     * Handles group updates.
     * @param {Object} req
     * @param {Object} resp
     */
    async function editGroup(req, resp) {
        const {name, description} = req.body;
        await services.editGroup(req.user.token, parseInt(req.params.groupId), name, description);
        resp.redirect('/groups');
    }

    /**
     * Handles group deletion.
     * @param {Object} req
     * @param {Object} resp
     */
    async function deleteGroup(req, resp) {
        await services.deleteGroup(req.user.token, parseInt(req.params.groupId));
        resp.redirect('/groups');
    }

    /**
     * Renders the add player page.
     * @param {Object} req
     * @param {Object} resp
     */
    async function getAddPlayer(req, resp) {
        const group = await services.getGroupDetails(req.user.token, parseInt(req.params.groupId));
        const teams = await services.getTeams(group.competition, group.year);
        resp.render("groups/addPlayer", {group, teams});
    }

    /**
     * Handles adding a player to a group.
     * @param {Object} req
     * @param {Object} resp
     */
    async function addPlayer(req, resp) {
        const {playerIds: rawPlayerIds} = req.body;

        // Normalize to array
        const playerIds = Array.isArray(rawPlayerIds)
            ? rawPlayerIds
            : (rawPlayerIds ? [rawPlayerIds] : []);

        const token = req.user.token;
        const groupId = parseInt(req.params.groupId);

        // Process all additions
        // We use sequential execution to avoid potential race conditions in data layer depending on implementation
        for (const id of playerIds) {
            if (!id) continue;
            const playerId = parseInt(id);

            if (isNaN(playerId)) {
                utils.logWarning(`Skipping invalid player ID: ${id}`, "foccacia-site.addPlayer");
                continue;
            }

            try {
                await services.addPlayer(token, groupId, playerId);
            } catch (e) {
                // Log error but continue with others?
                // Or stop? For simple UI, maybe just continue.
                // Ideally we'd report partial success but flash messages aren't set up.
                utils.logError(`Failed to add player ${playerId}: ${e.message}`, "foccacia-site.addPlayer");
            }
        }

        resp.redirect(`/groups/${req.params.groupId}`);
    }

    /**
     * Renders the remove player page.
     * @param {Object} req
     * @param {Object} resp
     */
    async function getRemovePlayer(req, resp) {
        const group = await services.getGroupDetails(req.user.token, parseInt(req.params.groupId));
        resp.render("groups/removePlayer", {group});
    }

    /**
     * Handles removing one or more players from a group.
     * @param {Object} req
     * @param {Object} resp
     */
    async function removePlayer(req, resp) {
        const {playerIds, playerId} = req.body;

        // Normalize input to array
        const rawIds = playerIds || playerId;
        if (!rawIds) {
            return resp.redirect(`/groups/${req.params.groupId}`);
        }
        const ids = Array.isArray(rawIds) ? rawIds : [rawIds];

        const parsedIds = ids.map(id => parseInt(id)).filter(id => !isNaN(id));

        if (parsedIds.length > 0) {
            await services.removePlayer(req.user.token, parseInt(req.params.groupId), parsedIds);
        }
        resp.redirect(`/groups/${req.params.groupId}`);
    }

    return {
        // Home
        home,

        // Competitions
        getCompetitions,
        getTeams,
        getTeam,

        // Login
        getLogIn,
        postLogIn,
        postLogOut,

        // Users
        getProfile,
        postUpdatePassword,
        createUser,
        //deleteUser,
        //getAllUsers,

        // Groups
        listAllGroups,
        getCreateGroup,
        createGroup,
        getGroupDetails,
        getEditGroup,
        editGroup,
        deleteGroup,
        getAddPlayer,
        addPlayer,
        getRemovePlayer,
        removePlayer,
    }
}
