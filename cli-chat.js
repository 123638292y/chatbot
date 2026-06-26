const axios = require("axios");
const readline = require("readline");

console.log("CLI STARTED");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function ask() {
    rl.question("💬 Prompt: ", async (message) => {
        if (!message) return ask();

        try {
            const res = await axios.post("http://localhost:5000/api/chat", {
                message
            });

            // CORRECTION ICI : Utiliser .answer au lieu de .response
            // Car ton controller renvoie { answer: "..." }
            console.log("\n🤖 Response:\n", res.data.answer, "\n"); 

        } catch (err) {
            // Si erreur, on affiche le message d'erreur du serveur
            console.log("❌ Error:", err.response?.data?.error || err.message);
        }

        ask();
    });
}

ask();