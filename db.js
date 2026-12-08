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

async function createRoom ({_id, name, capacity}) {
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

    const nouvelleSalle={
        _id: roomId,
        name: name.trim(),
        capacity: capacity
    };

    await collection.insertOne(nouvelleSalle);
    return nouvelleSalle;
}

async function getAllRooms() {
    const database = await connectDB();
    const collection = database.collection('rooms');
    return await collection.find({}).toArray();    
}

async function getRoomById(id) {
    const database = await connectDB();
    const collection = database.collection('rooms');
    const salle = await collection.findOne({ _id: id });
    if (!salle){
        const err = new Error ('Salle introuvable');
        err.status = 404;
        throw err;
    }
    return salle;
}

function verifierDates(start,end) {
    const dateDebut = new Date(start);
    const dateFin = new Date(end);

    if (isNaN(dateDebut.getTime()) || isNaN(dateFin.getTime())) {

        const err = new Error('Les dates doivent être valide (format ISO 8601 UTC)');
        err.status = 400;
        throw err;
    }
    if (dateFin <= dateDebut) {
    const err = new Error('La date de fin doit être strictement postérieure à la date de début.');
    err.status = 400;
    throw err;
  }
  return { dateDebut, dateFin };
}

async function checkAvailability({ roomId, start, end }) {
  if (!roomId || typeof roomId !== 'string' || roomId.trim() === '') {
    const err = new Error("L'identifiant de la salle (roomId) est obligatoire.");
    err.status = 400;
    throw err;
  }

  const { dateDebut, dateFin } = verifierDates(start, end);
  await getRoomById(roomId.trim());

  const database = await connectDB();
  const collection = database.collection('reservations');

  const conflit = await collection.findOne({
    roomId: roomId.trim(),
    start: { $lt: dateFin.toISOString() },
    end: { $gt: dateDebut.toISOString() }
  });

  if (conflit) {
    return { available: false };
  } else {
    return { available: true };
  }
}

async function createReservation({ _id, roomId, reservedBy, start, end }) {
  if (!reservedBy || typeof reservedBy !== 'string' || reservedBy.trim() === '') {
    const err = new Error('Le nom de la personne qui réserve ne peut pas être vide.');
    err.status = 400;
    throw err;
  }

  const { dateDebut, dateFin } = verifierDates(start, end);
  const dispo = await checkAvailability({
    roomId: roomId,
    start: dateDebut.toISOString(),
    end: dateFin.toISOString()
  });

  if (!dispo.available) {
    const err = new Error('Ce créneau est déjà occupé pour cette salle.');
    err.status = 409;
    throw err;
  }

  const database = await connectDB();
  const collection = database.collection('reservations');

  const resId = _id && _id.trim() !== '' ? _id.trim() : `RES-${Date.now()}`;
  const nouvelleReservation = {
    _id: resId,
    roomId: roomId.trim(),
    reservedBy: reservedBy.trim(),
    start: dateDebut.toISOString(),
    end: dateFin.toISOString()
  };

  await collection.insertOne(nouvelleReservation);
  return nouvelleReservation;
}

async function getReservations(roomId) {
  const database = await connectDB();
  const collection = database.collection('reservations');

  let filtre = {};
  if (roomId) {
    filtre = { roomId: roomId };
  }

  return await collection.find(filtre).toArray();
}

module.exports = {
  connectDB,
  createRoom,
  getAllRooms,
  getRoomById,
  checkAvailability,
  createReservation,
  getReservations
};

