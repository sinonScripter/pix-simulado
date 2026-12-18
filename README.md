# Pix simulado

Projeto pessoal de estudo em React Native (Expo). Nenhum dinheiro ou dado real.

## Rodar
    npm install
    npm start        # abra no Expo Go ou emulador
    npm test

## Arquitetura
    ui (telas) -> data (API fake) -> domain (regras e tipos)

- Valores em centavos.
- Cada pagamento tem uma chave de idempotência, reaproveitada no reenvio.
- A garantia real contra cobrança em dobro precisa estar no backend.

## Fora do escopo
Autenticação, persistência, backend real e testes de interface.

## Processo
PRs pequenos, Conventional Commits, CI obrigatório e Dependabot.
Branch protection se configura no GitHub: Settings > Branches, exigindo PR e o check `verificar`.
