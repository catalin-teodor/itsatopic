import withSass from "@zeit/next-sass";
import withCss from "@zeit/next-css";
const isProd = process.env.NOW_GITHUB_COMMIT_REF === "master";

export const target = "serverless";
export const env = withCss(
  withSass({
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
    cloudinaryCloudName: process.env.cloudinaryCloudName
  })
);
