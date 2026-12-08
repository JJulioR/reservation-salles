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

async function createRoom ({id, name, capacity}) {
    if (!name || typeof name !== 'string' || name.trim() === ''){
        const err = new Error ('le nom de la salle ne doit pas être vide');
        err.status = 400;
        throw err;
    }
    if (!Number.isInteger (capacity) || capacity <= 0){
        const err = new Error('La capacité doit être strictement positif');
        err.status = 400;
        throw err;
    }

    const database = await connectDB();
    const collection = database.collection('rooms');
    const roomId = _id && _id.trim() !== '' ? _id.trim() : `ROOM-${Date.now()}`;
    const existante = await collection.findOne({ _id: roomId });
    if (existante) {
        const err = new Error ('Cette salle existe déjà');
        err.status = 409;
        throw err;
    }

    
}