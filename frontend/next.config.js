const isProd = process.env.NOW_GITHUB_COMMIT_REF === "master";

module.exports = {
  target: "serverless",
  env: {
    firebaseConfig: isProd
      ? process.env.prodFirebaseConfig
      : process.env.devFirebaseConfig,
    cloudinaryCloudName: process.env.cloudinaryCloudName
  }
};
