const express = require('express');

const {
  createRoom,
  getAllRooms,
  getRoomById,
  createReservation,
  getReservations
} = require('./db');

const app = express();
app.use(express.json());

app.post('/rooms', async (req, res) => {
  try {
    const salle = await createRoom(req.body);
    res.status(201).json(salle);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
});

app.get('/rooms', async (req, res) => {
  try {
    const salles = await getAllRooms();
    res.status(200).json(salles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/rooms/:id', async (req, res) => {
  try {
    const salle = await getRoomById(req.params.id);
    res.status(200).json(salle);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
});

app.post('/reservations', async (req, res) => {
  try {
    const reservation = await createReservation(req.body);
    res.status(201).json(reservation);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
});

app.get('/reservations', async (req, res) => {
  try {
    const reservations = await getReservations(req.query.roomId);
    res.status(200).json(reservations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

require('dotenv').config();
const port = process.env.PORT_REST || 3000;

app.listen(port, () => {
  console.log(`Serveur REST lancé sur http://localhost:${port}`);
});

module.exports = app;