# Korg Play

RPG solo interativo **mobile-first**, **offline-first** e **privacy-first** (PWA), inspirado no loop de *Korg (Dungeon Havoc)*. Jogue uma partida completa direto no navegador do celular sem precisar de internet, conta ou build.

- **URL de produção (GitHub Pages):** https://gabrieloest.github.io/korg-play/
- **Repositório:** https://github.com/gabrieloest/korg-play

## Aviso sobre o Pacote de Regras Embutido

O Korg Play inclui um **ruleset aberto e compatível** (8 locais exploráveis, 48 encontros variados e 14 itens na loja) para que qualquer pessoa possa jogar imediatamente mesmo sem possuir as cartas físicas originais. Na aba **Dados**, você pode editar, exportar ou importar seu próprio pacote de locais e encontros em JSON.

## Regras Resumidas do Loop Jogável

1. **Explorar (1d6):** role o dado no local atual para sortear um encontro (monstro, armadilha, tesouro, evento ou santuário).
2. **Combate turno a turno:** role `1d6 + maior bônus de arma` contra o valor-alvo do inimigo (sem empilhamento de armas ou armaduras).
3. **Armadura & Itens:** a maior armadura equipada reduz o dano sofrido; consumíveis e relíquias podem ser usados diretamente da mochila.
4. **Viagem & Loja:** gaste ouro (`GP`) para comprar equipamentos, cura, bombas de fumaça ou passagens entre os 8 locais.
5. **Aposentadoria:** ao atingir a meta de `GP`, você pode se aposentar e encerrar a run com vitória.

## Funcionalidades Principais

- **Aba Jogar:** HUD compacto (HP, GP, bônus, barra de aposentadoria), rolagem animada de `1d6`, card contextual de encontro e viagem entre locais.
- **Aba Mochila & Loja:** inventário jogável com uso imediato de consumíveis, equipamento ativo (sem empilhamento) e mercador completo.
- **Aba Diário:** histórico cronológico da run, estatísticas e impressão/exportação limpa em PDF (`@media print`).
- **Aba Regras & Dados:** guia rápido, editor/importador JSON de pacotes customizados, bloqueio opcional por PIN e backup criptografado.

## Arquitetura Privacy-First & Offline-First

- **100% local:** todo o progresso é salvo em `localStorage` com schema versionado e carregamento defensivo.
- **Sem dependências externas:** HTML5, CSS3 e JavaScript puro (vanilla).
- **Bloqueio por PIN opcional:** hash SHA-256 via `crypto.subtle.digest` (com fallback determinístico).
- **Backup criptografado:** exportação e importação ponta a ponta com **PBKDF2 + AES-GCM 256-bit** via Web Crypto API (além de JSON puro).
- **Service Worker blindado (`sw.js`):** estratégia *Network-First* com fallback offline para evitar versões presas em cache no GitHub Pages.

## Estrutura de Arquivos

```text
/
├── index.html      # Estrutura semântica PWA, overlays e navegação fixa
├── styles.css      # Tema noturno (#121216 / #f59e0b), responsivo e @media print
├── app.js          # Engine, tabelas completas, delegação de eventos e criptografia
├── manifest.json   # Manifesto PWA com ícones SVG inline
├── sw.js           # Service Worker offline-first (BASE_PATH = /korg-play)
└── README.md       # Documentação do projeto
