import app from 'firebase/app';

// Get the base64 representation of the config from env and parse it to an object
const base64Config = process.env.firebaseConfig
const configBuffer = Buffer.from(base64Config, 'base64')
const config = JSON.parse(configBuffer.toString('ascii'))

class Firebase {
    constructor() {
        if (!app.apps.length) {
            app.initializeApp(config);
        }

        this.appName = JSON.stringify(app.app().options);
    }

}

export default Firebase

