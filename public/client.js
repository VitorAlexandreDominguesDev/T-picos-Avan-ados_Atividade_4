// Conectar ao servidor via Socket.IO
const socket = io();


const img = document.getElementById("escudo");
const nameInput = document.getElementById("nameInput");
const joinBtn = document.getElementById("joinBtn");
const youInfo = document.getElementById("youInfo");

const guessInput = document.getElementById("guessInput");
const guessBtn = document.getElementById("guessBtn");
const messageDiv = document.getElementById("message");
const rankingList = document.getElementById("rankingList");

let myName = null;

// Escolha de Nick do player
joinBtn.addEventListener("click", () => {
  const name = nameInput.value.trim();
  if (!name) {
    alert("Escolha um apelido para jogar.");
    return;
  }
  myName = name;
  socket.emit("join", name);
  nameInput.disabled = true;
  joinBtn.disabled = true;
  youInfo.style.display = "inline";
  youInfo.textContent = `Jogando como: ${myName}`;
  guessInput.disabled = false;
  guessBtn.disabled = false;
  guessInput.focus();
});

// Envia um palpite
guessBtn.addEventListener("click", () => {
  const guess = guessInput.value.trim();
  if (!guess) return;
  socket.emit("guess", guess);
  guessInput.value = "";
});

guessInput.addEventListener("keyup", (e) => {
  if (e.key === "Enter") guessBtn.click();
});


socket.on("escudo", (data) => {
  console.log("Escudo recebido:", data);
  img.src = data.url;
  img.alt = data.nome || "Escudo";
  
  messageDiv.textContent = "";
});


socket.on("ranking", (ranking) => {
  rankingList.innerHTML = "";
  ranking.forEach((p, idx) => {
    const li = document.createElement("li");
    li.textContent = `${p.name} — ${p.score} ponto(s)`;
    
    if (idx === 0) li.classList.add("medal-gold");
    if (idx === 1) li.classList.add("medal-silver");
    if (idx === 2) li.classList.add("medal-bronze");
    if (myName && p.name === myName) {
      li.classList.add("you");
    }
    rankingList.appendChild(li);
  });
});


socket.on("message", (text) => {
  messageDiv.textContent = text;
});


socket.on("correct", (info) => {
  messageDiv.textContent = `🎉 Correto! Pontos: ${info.newScore}`;
  img.classList.add("celebrate");
  setTimeout(() => img.classList.remove("celebrate"), 1300);
});