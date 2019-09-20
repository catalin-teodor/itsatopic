import app from 'firebase/app';

// Get the base64 representation of the config from env and parse it to an object
const base64Config = process.env.devFirebaseConfig;
const configBuffer = Buffer.from(base64Config, 'base64')
const config = JSON.parse(configBuffer.toString('utf8'))


class Firebase {
    constructor() {
        app.initializeApp(config);


        this.appName = app.app().name;
    }

}

export default Firebase

