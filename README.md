# It's a topic
==============

Files and folders unrelated to the Next.js/React deployment should be added to `.nowignore`.


firebase functions:config:set --project itsatopic-1544997717520 braintree.merchant_id=g23p8csxysjyjz6p
firebase functions:config:set --project itsatopic-1544997717520 braintree.public_key=cdqwfqqcv8pqw2xv
firebase functions:config:set --project itsatopic-1544997717520 braintree.private_key=55b8488ec8fce63a2b936a7031ff32cd
firebase functions:config:set --project itsatopic-1544997717520 sendgrid.api_key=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
firebase functions:config:set --project itsatopic-1544997717520 algolia.app_id=FXKJPJ8Y0C
firebase functions:config:set --project itsatopic-1544997717520 algolia.api_key=ea2d58db77392cdaffaa03612fc4c03b

Skip to content
Ready

Preview Screenshot of itsatopic-bq9h465c5.now.sh
STATUS
Ready
DEPLOYMENT DURATION
1m
DOMAINS
itsatopic.now.sh
itsatopic.catalint.now.sh
itsatopic-git-master.catalint.now.sh
+2
BRANCH
master
90995b3 — force prod and debug env variables
Build Logs
14:26:42.713  	Retrieving list of deployment files...
14:26:42.942  	Downloading 249 deployment files...
14:26:46.802  	Installing build runtime...
14:26:47.299  	Build runtime installed: 496.514ms
14:26:47.660  	Looking up build cache...
14:26:47.766  	Build cache found. Downloading...
14:26:49.881  	Build cache downloaded [53.93 MB]: 2114.267ms
14:26:50.258  	Installing dependencies...
14:26:56.290  	npm WARN optional SKIPPING OPTIONAL DEPENDENCY: fsevents@2.1.2 (node_modules/fsevents):
14:26:56.290  	npm WARN notsup SKIPPING OPTIONAL DEPENDENCY: Unsupported platform for fsevents@2.1.2: wanted {"os":"darwin","arch":"any"} (current: {"os":"linux","arch":"x64"})
14:26:56.290  	npm WARN optional SKIPPING OPTIONAL DEPENDENCY: fsevents@1.2.11 (node_modules/webpack/node_modules/fsevents):
14:26:56.290  	npm WARN notsup SKIPPING OPTIONAL DEPENDENCY: Unsupported platform for fsevents@1.2.11: wanted {"os":"darwin","arch":"any"} (current: {"os":"linux","arch":"x64"})
14:26:56.291  	up to date in 5.638s
14:26:56.842  	48 packages are looking for funding
14:26:56.842  	  run `npm fund` for details
14:26:56.860  	Running "npm run build"
14:26:57.044  	> itatopic@0.1.0 build /vercel/4c7959e5
14:26:57.044  	> next build
14:26:57.496  	Browserslist: caniuse-lite is outdated. Please run next command `npm update`
14:26:57.552  	process.env {
14:26:57.553  	  firebaseWebPushKey: '369050711394',
14:26:57.554  	  googleimagesearchapikey: 'AIzaSyB7HK3iMNGw1STjKC8LScJk7u8dRSQYIG8',
14:26:57.554  	  npm_config_registry: 'https://registry.npmjs.org/',
14:26:57.554  	  prodBraintreeUrl: 'https://europe-west1-itsatopic-prod.cloudfunctions.net/generatePaymenmtKey',
14:26:57.554  	  devJoinPickUrl: 'https://europe-west1-itsatopic-dev.cloudfunctions.net/joinPick',
14:26:57.554  	  algoliaAppId: 'FXKJPJ8Y0C',
14:26:57.557  	  devBraintreeUrl: 'https://europe-west1-itsatopic-dev.cloudfunctions.net/generatePaymenmtKey',
14:26:57.557  	  cloudinaryCloudName: 'itsatopic',
14:26:57.557  	  algoliaApiKey: 'db3cd7d988e8594f56b339c4f55568cf',
14:26:57.558  	  prodJoinPickUrl: 'https://europe-west1-itsatopic-prod.cloudfunctions.net/joinPick',
14:26:57.558  	  NODE_ENV: 'production'
14:26:57.558  	}
14:26:57.558  	Creating an optimized production build...
14:26:58.292  	Browserslist: caniuse-lite is outdated. Please run next command `npm update`
14:27:36.866  	Compiled successfully.
14:27:36.877  	Automatically optimizing pages...
14:27:39.376  	Page                    Size
14:27:39.376  	┌ ○ /                   4 kB
14:27:39.376  	├   /_app               138 kB
14:27:39.376  	├ λ /communities        118 kB
14:27:39.376  	├ λ /emailAction        884 B
14:27:39.376  	├ ○ /forgotPassword     5.82 kB
14:27:39.376  	├ ○ /login              4.87 kB
14:27:39.376  	├ ○ /pick               121 kB
14:27:39.376  	├ λ /pick/view          283 kB
14:27:39.376  	├ ○ /privacy_policy     3.38 kB
14:27:39.376  	├ ○ /profile            73.7 kB
14:27:39.376  	├ ○ /register           4.28 kB
14:27:39.376  	├ ○ /return_policy      950 B
14:27:39.376  	├ ○ /setUsername        7.9 kB
14:27:39.376  	├ ○ /terms              3.91 kB
14:27:39.376  	├ ○ /topic              146 kB
14:27:39.376  	└ λ /topic/view         323 kB
14:27:39.376  	+ shared by all         244 kB
14:27:39.376  	  ├ chunks/commons.js   238 kB
14:27:39.376  	  ├ runtime/main.js     4.96 kB
14:27:39.376  	  └ runtime/webpack.js  746 B
14:27:39.376  	λ  (Lambda)  server-side renders at runtime (uses getInitialProps or getServerProps)
14:27:39.376  	○  (Static)  automatically rendered as static HTML (uses no initial props)
14:27:39.376  	●  (SSG)     automatically generated as static HTML + JSON (uses getStaticProps)
14:27:47.398  	Traced Next.js serverless functions for external files in: 7949.275ms
14:27:54.213  	Compressed shared serverless function files: 6814.261ms
14:27:54.623  	All serverless functions created in: 406.938ms
14:27:55.931  	Uploading build outputs...
14:28:00.815  	Build completed. Populating build cache...
14:28:21.273  	Uploading build cache [54.25 MB]...
14:28:22.241  	Build cache uploaded: 967.017ms
14:28:22.255  	Done with "package.json"
You have reached the end of the logs.


Frameworks
Next.js
Create React App
Gatsby
Nuxt.js
Vue
Angular
More Frameworks

Resources
Documentation
Guides
Support
API Reference
Blog
Changelog
OSS
Command-Line
Integrations
Partners

Company
Home
About
Careers
Pricing
Security
Next.js Conf
Contact Us

Legal
Privacy Policy
Terms of Service
Trademark Policy
Inactivity Policy
DPA
SLA
Copyright © 2021 Vercel Inc. All rights reserved.
Status:
All systems normal.

Light


