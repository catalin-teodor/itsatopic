const withCSS = require("@zeit/next-css");
const withSass = require("@zeit/next-sass");
const isProd = process.env.NOW_GITHUB_COMMIT_REF === "master";

module.exports = withCSS(
  withSass({
    target: "serverless",
    env: {
      firebaseConfig: isProd
        ? process.env.prodFirebaseConfig
        : process.env.devFirebaseConfig,
      braintreeUrl: isProd
        ? process.env.prodBraintreeUrl
        : process.env.devBraintreeUrl,
      joinPickUrl: isProd
        ? process.env.prodJoinPickUrl
        : process.env.devJoinPickUrl,

      algoliaAppId: process.env.algoliaAppId,
      algoliaApiKey: process.env.algoliaApiKey,
      cloudinaryCloudName: process.env.cloudinaryCloudName,
      algoliaPickIndex: !isProd ? "dev_picks" : "prod_picks",
      algoliaCommentIndex: !isProd ? "dev_comments" : "prod_comments",
      algoliaTopicIndex: !isProd ? "dev_topics" : "prod_topics",
      algoliaUserIndex: !isProd ? "dev_users" : "prod_users",
      googleImageSearchApiKey: process.env.googleimagesearchapikey,
      firebaseWebPushKey: process.env.firebaseWebPushKey
    }
  })
);
