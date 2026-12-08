require('dotenv').config();
const { MongoClient } = require('mongodb');

const client = new MongoClient(process.env.MONGODB_URI);

let db;

async function connectDB() {
    try{
        if (!db) {
            await client.connect();
            console.log('Vous êtes connecté a MongoDB');
            db = client.db(process.env.DB_NAME);
    }
    return db;
    } catch (err) {
        console.dir(err);
    }
}

module.exports = { connectDB };