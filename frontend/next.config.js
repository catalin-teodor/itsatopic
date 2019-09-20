
const isProd = process.env.NOW_GITHUB_REPO === "master";
module.exports = {
    env: {
        firebaseConfig: isProd ? process.env.prodFirebaseConfig : process.env.devFirebaseConfig
    },
}