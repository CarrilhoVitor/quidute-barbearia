# Empacotamento para Sites

O `server/index.js` é um adaptador fino para entregar os builds estáticos do Angular
no ambiente de hospedagem. Ele preserva o fallback de rotas de cada SPA.

Existem dois artefatos independentes:

- `dist/quidute-cliente/browser`: aplicação pública, publicada em `/`.
- `dist/quidute-gestao/browser`: aplicação interna, publicada em `/gestao/`.

Os dois frontends compartilham código-fonte, modelos e serviços, mas não compartilham
rotas nem bundles. Publicá-los no mesmo domínio preserva, durante a fase de demonstração,
os dados mantidos em `localStorage`. Quando a API estiver disponível, eles também poderão
ser hospedados em subdomínios diferentes. O backend continua responsável por autenticação
e autorização.
