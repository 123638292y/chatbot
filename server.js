const express = require("express");

const app = express();
app.use(express.json());

// routes
app.use("/api", require("./routes/chatbot"));

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
  console.log(`🔗 Accès local : http://localhost:${PORT}`);
  console.log(`🔗 Accès réseau : http://192.168.0.165:${PORT}`);
});