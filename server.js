// Importando módulos necessários
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const fs = require("fs");


const app = express();
const server = http.createServer(app);
const io = new Server(server);

 
const escudos = JSON.parse(fs.readFileSync("data/escudos.json"));


app.use(express.static("public"));


const players = {}; 
let currentEscudo = null;


function normalize(str) {
    if (!str) return "";
    return str
        .toString()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

// Escolhe um escudo aleatorio
function pickRandomEscudo() {
    return escudos[Math.floor(Math.random() * escudos.length)];
}

// Envia o ranking pra todos os usuarios 
function broadcastRanking() {
    const ranking = Object.keys(players)
        .map((id) => ({ id, name: players[id].name, score: players[id].score }))
        .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    io.emit("ranking", ranking);
}

// Novo Usuario conectado
io.on("connection", (socket) => {
    console.log("Novo cliente conectado:", socket.id);

    
    if (!currentEscudo) {
        currentEscudo = pickRandomEscudo();
    }

    
    socket.emit("escudo", currentEscudo);
    socket.emit("ranking", Object.keys(players).map((id) => ({ id, name: players[id].name, score: players[id].score })));

    
    socket.on("join", (nickname) => {
        const name = (nickname && nickname.toString().trim()) || `Player-${socket.id.slice(0, 4)}`;
        players[socket.id] = { name, score: 0, lastScoredFor: null };
        console.log(`Jogador entrou: ${name} (${socket.id})`);
        broadcastRanking();
    });

    socket.on("guess", (guessText) => {
        const player = players[socket.id];
        if (!player) {
            socket.emit("message", "Você precisa entrar com um apelido antes de jogar.");
            return;
        }

        if (!currentEscudo) {
            socket.emit("message", "Ainda não há escudo ativo.");
            return;
        }

        const normalizedGuess = normalize(guessText);
        const correctNames = [currentEscudo.nome, ...(currentEscudo.alternativas || [])].map(normalize);

        if (correctNames.includes(normalizedGuess)) {
            if (player.lastScoredFor !== currentEscudo.id) {
                player.score += 1;
                player.lastScoredFor = currentEscudo.id;
                socket.emit("correct", { escudo: currentEscudo, newScore: player.score });
                io.emit("message", `${player.name} acertou! (+1 ponto)`);
                broadcastRanking();
            } else {
                socket.emit("message", "Você já marcou ponto neste escudo.");
            }
        } else {
            socket.emit("message", "Resposta incorreta. Tente novamente!");
        }
    });

    // Usuarios disconectando 
    socket.on("disconnect", () => {
        if (players[socket.id]) {
            console.log(`Jogador saiu: ${players[socket.id].name} (${socket.id})`);
            delete players[socket.id];
            broadcastRanking();
        } else {
            console.log("Cliente desconectado:", socket.id);
        }
    });
});

// Envia um novo escudo para todos os usuarios a cada 5 segundos 
setInterval(() => {
    currentEscudo = pickRandomEscudo();
    io.emit("escudo", currentEscudo);
    io.emit("message", "Novo escudo disponível! Faça sua aposta.");
}, 5000);

// Iniciando servidor
server.listen(3000, () => {
    console.log("Servidor rodando em http://localhost:3000");
});