const mongoose = require('mongoose');

const DatoSchema = new mongoose.Schema({
  temperatura: Number,
  humedad: Number,
  presion: Number,
  radiacion: Number,
  viento: Number,
  lluvia: Number,
  fecha: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Dato', DatoSchema);