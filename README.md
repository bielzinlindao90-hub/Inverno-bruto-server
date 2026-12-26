# Inverno Bruto — protótipo de multiplayer (v0.1)

Este pacote é apenas a primeira prova de conexão: salas por código, nome escolhido pelo jogador, limite de 11 pessoas e sincronização simples de posição. Ainda NÃO está integrado ao mundo 3D, aos quatro saves, aos itens ou ao sistema de construção.

## Arquivos
- `server.js`: servidor HTTP + WebSocket.
- `package.json`: dependência e comando de inicialização.
- `index.html`: página de teste para abrir em dois celulares.

## Publicar o servidor
1. Crie um repositório Git no provedor escolhido e envie estes três arquivos para a raiz do repositório.
2. No Render, crie um **Web Service** ligado ao repositório.
3. Configure Runtime/Language como `Node`, Build Command `npm install` e Start Command `npm start`.
4. Depois do deploy, abra `https://NOME-DO-SERVICO.onrender.com/health`. Deve aparecer um JSON com `"ok":true`.
5. Abra `https://NOME-DO-SERVICO.onrender.com` em dois dispositivos. A página de teste já vem junto com o servidor.
6. Nos dois dispositivos, preencha o servidor com `wss://NOME-DO-SERVICO.onrender.com/ws`, use o mesmo código de sala e nomes diferentes. As bolinhas devem aparecer e se mover entre os dois.

O Render documenta WebSockets em serviços Web e exige `wss://` para conexões públicas seguras. O serviço gratuito pode adormecer após inatividade; a primeira conexão depois disso pode demorar.

## Limitações desta prova
- As salas e posições ficam apenas na memória do processo; reiniciar o servidor apaga as salas.
- Não há autenticação, persistência de partidas, sincronização de blocos/inventário, anti-trapaça ou reconexão automática.
- Jogar no mesmo Wi-Fi usando este servidor ainda usa internet. LAN sem internet exigirá um servidor local separado.
- Não coloque senhas ou dados pessoais no nome do jogador.
