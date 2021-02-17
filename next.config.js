const withCSS = require("@zeit/next-css");
const withSass = require("@zeit/next-sass");
console.log("process.env", process.env);
const isProd =true;

module.exports = withCSS(
  withSass({
    target: "serverless",
    env: {
      firebaseConfig: isProd
        ? "ewogICAgYXBpS2V5OiAiQUl6YVN5QThRLWxfUE1Rdmg4UG1ybXowSWV1R2hHSl8zSXlXV05BIiwKICAgIGF1dGhEb21haW46ICJpdHNhdG9waWMtMTU0NDk5NzcxNzUyMC5maXJlYmFzZWFwcC5jb20iLAogICAgcHJvamVjdElkOiAiaXRzYXRvcGljLTE1NDQ5OTc3MTc1MjAiLAogICAgc3RvcmFnZUJ1Y2tldDogIml0c2F0b3BpYy0xNTQ0OTk3NzE3NTIwLmFwcHNwb3QuY29tIiwKICAgIG1lc3NhZ2luZ1NlbmRlcklkOiAiNTQ0MTg4NDE1MDI2IiwKICAgIGFwcElkOiAiMTo1NDQxODg0MTUwMjY6d2ViOmU3Nzk0OTJmYzliZjBmZTExZTUwMmIiCiAgfQ=="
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
