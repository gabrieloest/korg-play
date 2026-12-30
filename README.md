# ⚔️ Korg Play — Masmorra de Bolso

Um RPG solo de fantasia sombria em formato **PWA (Progressive Web App)**, projetado com foco em **Mobile-First**, estética minimalista em tons carvão (`#121216`, `#1c1c22`) com destaques em âmbar dourado (`#f59e0b`), **100% offline** e jogável com uma mão só.

---

## ✨ Principais Recursos

### 🎲 Loop de Jogo & Combate
- **Combate em 2 etapas:** rolagem de acerto (`1d6 + bônus`) seguida de rolagem de dano (`1d6 + bônus da arma`), com **Críticos (6 natural)** e **Falhas Críticas (1 natural)**.
- **Exploração por Profundidade & Chefes:** 8 masmorras divididas em 4 Tiers, cada uma com profundidade progressiva e um **Chefe exclusivo** que desperta na profundidade máxima após atingir a cota de abates.
- **Anti-repetição:** encontros alternados automaticamente para evitar repetições seguidas.
- **PRNG Determinístico por Seed:** cada partida gera uma `Seed` (ex.: `KORG-9655`), permitindo compartilhar e reproduzir a mesma jornada.

### 🏘️ Taverna, Economia & Progressão
- **Taverna / Cidade:** ponto seguro com **Loja** (armas, armaduras, poções, tochas, salvo-conduto e relíquias), **Rumor da Masmorra** (pistas reais que afetam o próximo encontro) e **Quadro de Contratos (Bounties)**.
- **Custo de Retorno:** voltar à Taverna custa `Tier × 4 GP`.
- **Níveis & Perks:** ganho de XP em combates, armadilhas e eventos de rolagem, com escolha de melhorias permanentes ao subir de nível.
- **Aposentadoria:** ao atingir a meta de ouro (`GP`), o herói pode se aposentar e ficar registrado permanentemente.

### 🎨 Direção de Arte & UX Mobile-First
- **No-Scroll Combat:** HUD compacto e fixo (`sticky`) com HP, Ouro, Bônus, Nível, mini-barras de XP/Aposentadoria e faixa do dado `1d6` sempre visíveis em telas pequenas (`375×667` a `390×844`).
- **Cards Ilustrados Sem Corte:** 28 artes em proporção `3:4` (**4 heróis, 16 monstros e 8 chefes**) exibidas por inteiro (`object-fit: contain`) com fundo desfocado escuro e botão **`[i] Lore`** expansível.
- **Mapa Visual Interativo:** ilustração vertical (`9:16`) em `assets/world_map.webp` com 9 pinos clicáveis (Taverna + 8 masmorras), exibindo posição atual, locais limpos (`👑`) e custos de viagem.
- **Feedback Visual:** pulso âmbar no dado, barra visual de HP nos monstros e mini-toasts flutuantes de combate (`CRÍTICO!`, `ESQUIVOU!`, `-HP`).

### 🏆 Meta-progressão & Áudio Offline
- **Salão dos Heróis (Hall of Fame):** histórico persistente das últimas 20 runs (aposentadorias e quedas).
- **Conquistas (Achievements):** 6 medalhas desbloqueáveis automaticamente entre partidas.
- **Efeitos Sonoros Retrô:** sintetizados via **Web Audio API** (zero arquivos `.mp3`, 100% offline), com botão para ligar/desligar.

### 🔒 Privacidade, Segurança & PWA
- **100% Local & Offline:** estado salvo no `localStorage` e cache gerenciado via **Service Worker** (`korg-play-cache-v21`).
- **PIN Local (SHA-256):** bloqueio opcional por PIN de 4 dígitos.
- **Backup Criptografado:** exportação/importação em JSON puro ou **AES-GCM 256-bit (PBKDF2)**.
- **Pacotes Customizáveis:** editor JSON embutido para modificar locais, encontros e itens da loja.

---

## 🗺️ Locais & Chefes

| Tier | Local | Andares | Chefe |
| :--- | :--- | :---: | :--- |
| **1** | Floresta Sombria | 1 | 👑 Rei Goblin |
| **1** | Ruínas de Pedra | 1 | 👑 Capitão Esqueleto |
| **2** | Minas Abandonadas | 2 | 👑 Rainha Aranha |
| **2** | Pântano Negro | 2 | 👑 Hidra do Charco |
| **3** | Cripta Esquecida | 2 | 👑 Lich Menor |
| **3** | Torre do Mago | 2 | 👑 Arquigólem Rúnico |
| **4** | Cidadela de Ferro | 3 | 👑 Dragão Jovem |
| **4** | Trono do Abismo | 3 | 👑 Arquidemônio Korgar |

---

## 🛠️ Estrutura do Projeto

```text
/
├── index.html          # Estrutura principal, navegação inferior e modais
├── styles.css          # Tema dark fantasy, No-Scroll Combat e mapa interativo
├── app.js              # Motor do jogo, PRNG, áudio Web Audio API e renderização
├── sw.js               # Service Worker (offline-first, precache v21)
├── manifest.json       # Configuração PWA (instalação mobile)
└── assets/
    ├── world_map.webp  # Mapa vertical ilustrado (9:16)
    └── cards/          # 28 cards 3:4 (4 heróis, 16 monstros, 8 chefes)
