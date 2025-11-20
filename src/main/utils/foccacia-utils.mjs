function isValidString(value) {
    return value && typeof value === "string" && value.length > 0
}

function isValidNumber(value) {
    return value && typeof value === "number" && !isNaN(value) && isFinite(value);
}

function isUsernameValid(username) {
    const regex = /^[a-zA-Z0-9_ ]+$/;
    return (
        isValidString(username) &&
        username.length <= 30 &&
        regex.test(username)
    );
}

function isValidRequestPlayer(player) {
    return (
        player &&
        isValidNumber(player.id) &&
        isValidString(player.name) &&
        isValidNumber(player.teamId) &&
        isValidString(player.teamName)
    );
}

function isValidPlayer(player) {
    return (
        player &&
        isValidNumber(player.id) &&
        isValidString(player.name) &&
        isValidNumber(player.teamId) &&
        isValidString(player.teamName) &&
        isValidString(player.position) &&
        isValidString(player.nationality) &&
        isValidNumber(player.age)
    );
}

export const utils = {
    isValidString,
    isValidNumber,
    isUsernameValid,
    isValidRequestPlayer,
    isValidPlayer,
};

export default utils;