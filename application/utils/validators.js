// List of allowed domains
const allowedDomains = ["sfsu.edu"];

function isAllowedEmail(email) {
    if(!email || typeof email !== "string"){
        return false;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const parts = normalizedEmail.split("@");

    // Must have exactly one @
    if(parts.length !== 2) {
        return false;
    }

    const domain = parts[1];

    return allowedDomains.includes(domain);
}

module.exports = {
    isAllowedEmail
};