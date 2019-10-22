const isProd = process.env.NOW_GITHUB_COMMIT_REF === "master";

module.exports = {
  target: "serverless",
  env: {
    firebaseConfig: isProd
      ? process.env.prodFirebaseConfig
      : process.env.devFirebaseConfig,
    algoliaAppId: process.env.algoliaappid,
    algoliaApiKey: process.env.algoliaappid,
    cloudinaryCloudName: process.env.cloudinaryCloudName
  }
};
