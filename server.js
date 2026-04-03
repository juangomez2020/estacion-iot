require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const Dato = require('./models/Dato');

const app = express();

app.use(cors());
app.use(express.json());

// 🔥 MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB conectado"))
  .catch(err => console.log("❌ Error:", err));

// 🚨 ALERTAS
function verificarAlertas(d) {
  let alertas = [];

  if (d.temperatura > 35) alertas.push("🔥 Temperatura alta");
  if (d.viento > 50) alertas.push("🌪 Viento fuerte");
  if (d.lluvia > 80) alertas.push("🌧 Lluvia intensa");

  if (alertas.length > 0) {
    console.log("⚠ ALERTA:", alertas);
  }

  return alertas;
}

// 📥 POST datos (ESP32)
app.post('/datos', async (req, res) => {
  try {
    const { temperatura, humedad, presion, radiacion, viento, lluvia } = req.body;

    if (
      temperatura == null || humedad == null ||
      presion == null || radiacion == null ||
      viento == null || lluvia == null
    ) {
      return res.status(400).json({ error: "Datos incompletos" });
    }

    const dato = new Dato(req.body);
    await dato.save();

    const alertas = verificarAlertas(req.body);

    res.json({ status: "OK", alertas });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 📤 Último dato
app.get('/datos', async (req, res) => {
  try {
    const datos = await Dato.find().sort({ fecha: -1 }).limit(1);
    res.json(datos[0] || {});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 📊 Historial
app.get('/historial', async (req, res) => {
  try {
    const datos = await Dato.find().sort({ fecha: -1 }).limit(50);
    res.json(datos.reverse());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 📥 Exportar CSV
app.get('/exportar', async (req, res) => {
  const datos = await Dato.find();

  let csv = "Temperatura (°C),Humedad (%),Presión (hPa),Radiación,Viento (km/h),Lluvia,Fecha\n";

  datos.forEach(d => {
    csv += `${d.temperatura},${d.humedad},${d.presion},${d.radiacion},${d.viento},${d.lluvia},${new Date(d.fecha).toLocaleString()}\n`;
  });

  res.header("Content-Type", "text/csv");
  res.attachment("datos_estacion.csv");
  res.send(csv);
});

app.use(express.static('public')); // servir frontend

// 🚀 Servidor
app.listen(process.env.PORT || 3000, () => {
  console.log("🚀 Servidor corriendo");
});
