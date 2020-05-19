const withCSS = require("@zeit/next-css");
const withSass = require("@zeit/next-sass");
const isProd = process.env.VERCEL_GITHUB_COMMIT_REF === "master";

module.exports = withCSS(
  withSass({
    target: "serverless",
    env: {
      firebaseConfig: isProd
        ? "ewogICAiYXBpS2V5IjoiQUl6YVN5QTJoQU1Sd0docHRBTHFaUXBXNVNINzZFckdFbmx4cFhFIiwKICAgImF1dGhEb21haW4iOiJpdHNhdG9waWMtcHJvZC5maXJlYmFzZWFwcC5jb20iLAogICAiZGF0YWJhc2VVUkwiOiJodHRwczovL2l0c2F0b3BpYy1wcm9kLmZpcmViYXNlaW8uY29tIiwKICAgInByb2plY3RJZCI6Iml0c2F0b3BpYy1wcm9kIiwKICAgInN0b3JhZ2VCdWNrZXQiOiJpdHNhdG9waWMtcHJvZC5hcHBzcG90LmNvbSIsCiAgICJtZXNzYWdpbmdTZW5kZXJJZCI6IjM2OTA1MDcxMTM5NCIsCiAgICJhcHBJZCI6IjE6MzY5MDUwNzExMzk0OndlYjo3NmY1NGU5YWExMmUwNWU4OWUyODNiIgp9="
        : "ewogICAiYXBpS2V5IjoiQUl6YVN5QjNXSk00SDdremF0UG95aU5tSFN6azdYMHlKVS1fdXJrIiwKICAgImF1dGhEb21haW4iOiJpdHNhdG9waWMtZGV2LmZpcmViYXNlYXBwLmNvbSIsCiAgICJkYXRhYmFzZVVSTCI6Imh0dHBzOi8vaXRzYXRvcGljLWRldi5maXJlYmFzZWlvLmNvbSIsCiAgICJwcm9qZWN0SWQiOiJpdHNhdG9waWMtZGV2IiwKICAgInN0b3JhZ2VCdWNrZXQiOiJpdHNhdG9waWMtZGV2LmFwcHNwb3QuY29tIiwKICAgIm1lc3NhZ2luZ1NlbmRlcklkIjoiNDcxNDIzNDcxMjYzIiwKICAgImFwcElkIjoiMTo0NzE0MjM0NzEyNjM6d2ViOmU1ODYwZTAzMDkxMjU5MjdkNjVjYWEiCn0=",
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
