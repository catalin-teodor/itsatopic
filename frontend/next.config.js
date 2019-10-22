const isProd = process.env.NOW_GITHUB_COMMIT_REF === "master";

module.exports = {
  target: "serverless",
  env: {
    firebaseConfig: isProd
      ? process.env.prodFirebaseConfig
      : process.env.devFirebaseConfig,
    algoliaAppId: process.env.algoliaAppId,
    algoliaApiKey: process.env.algoliaApiKey,
    cloudinaryCloudName: process.env.cloudinaryCloudName
  }
};
