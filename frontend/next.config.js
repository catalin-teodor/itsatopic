
const isProd = process.env.NOW_GITHUB_COMMIT_REF === "master";
const test = 'test';
module.exports = {
    env: {
        repo: process.env.NOW_GITHUB_COMMIT_REF,
        firebaseConfig: isProd ? process.env.prodFirebaseConfig : process.env.devFirebaseConfig
    },
}