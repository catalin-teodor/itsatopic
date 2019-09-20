
const isProd = process.env.NOW_GITHUB_REPO === "master";
module.exports = {
    env: {
        repo: process.env.NOW_GITHUB_REPO,
        firebaseConfig: isProd ? process.env.prodFirebaseConfig : process.env.devFirebaseConfig
    },
}