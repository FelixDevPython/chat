// chat.js — servidor web que expone un endpoint para la UI
require('dotenv').config();  // carga variables de entorno
const express = require('express');
const path = require('path');
const OpenAI = require("openai");

// Crear cliente OpenAI usando la clave de la variable de entorno
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const app = express();
const port = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// Endpoint para la UI: { prompt: string }
app.post('/api/chat', async (req, res) => {
  const prompt = req.body?.prompt;
  if (!prompt) return res.status(400).json({ error: 'Falta el campo "prompt"' });

  try {
    const respuesta = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
    });

    const text = respuesta?.choices?.[0]?.message?.content ?? '';
    res.json({ reply: text });
  } catch (err) {
    if (err?.code === 'insufficient_quota') {
      res.status(402).json({ error: 'Cuota agotada. Revisa tu plan.' });
    } else {
      res.status(500).json({ error: err?.message ?? 'Error al llamar a la API' });
    }
  }
});

app.listen(port, () => {
  console.log(`Servidor iniciado en http://localhost:${port}`);
});
