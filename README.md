# Jogo de Adivinhação de Escudos (Node.js + Socket.io)

Projeto multiplayer simples que mostra escudos de clubes e permite que jogadores tentem adivinhar o time. Pontos são atribuídos por acertos; o ranking é atualizado em tempo real.

## Como executar

1. Instale dependências

```
npm install
```

2. Inicie o servidor

```
npm start
```

O servidor estará em `http://localhost:3000` por padrão.

## Como jogar

1. Abra `http://localhost:3000` em múltiplas abas ou navegadores.
2. Escolha um apelido e clique em "Entrar".
3. Quando um escudo aparecer, digite o nome do time no campo de resposta e clique em "Enviar".
4. Se estiver correto (comparando com `nome` ou `alternativas` no arquivo `data/escudos.json`), você ganha +1 ponto.
5. O ranking é exibido na lateral e atualiza em tempo real.

Observação: as comparações normalizam maiúsculas/minúsculas e acentos.

## Estrutura do projeto

- `server.js` - servidor Node.js com Express e Socket.io
- `public/` - arquivos cliente (HTML, CSS, JS)
- `data/escudos.json` - base de escudos com `nome`, `alternativas` e `url`

## Notas de desenvolvimento

- A cada 5 segundos o servidor escolhe um novo escudo e envia para todos os clientes.
- Evita que um jogador marque vários pontos pelo mesmo escudo.

Divirta-se! 🎮
