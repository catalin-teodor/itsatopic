import React from "react";
import Document, { Html, Head, Main, NextScript } from "next/document";

class ItsaTopicDocument extends Document {
  static async getInitialProps(ctx) {
    const initialProps = await Document.getInitialProps(ctx);
    return { ...initialProps };
  }

  render() {
    return (
      <Html>
        <Head>
              
<script async src="https://www.googletagmanager.com/gtag/js?id=UA-154699599-1"></script>
<script dangerouslySetInnerHTML={{__html: `window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments)}
  gtag('js', new Date());

  gtag('config', 'UA-154699599-1');`}} />        

        </Head>
        <body>
          <Main />
                    <NextScript />
          <script
            src="https://widget.cloudinary.com/v2.0/global/all.js"
            type="text/javascript"
          ></script>
        </body>
      </Html>
    );
  }
}

export default ItsaTopicDocument;
