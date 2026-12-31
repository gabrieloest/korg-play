(() => {
  "use strict";

  const STORAGE_KEY = "korg_play_state_v1";
  const SCHEMA_VERSION = 7;

  const CLASSES = {
    warrior: {
      name: "Guerreiro",
      image: "./assets/cards/warrior.webp",
      summary: "Alta resistência e combate direto com espada e escudo.",
      desc: "Muralha de ferro e cicatrizes. Enfrenta as trevas de peito aberto, onde a coragem dura mais que a lâmina. (+2 HP máx., +1 acerto/+1 dano natural).",
    },
    rogue: {
      name: "Ladino",
      image: "./assets/cards/rogue.webp",
      summary: "Furtividade, ataques rápidos e domínio das sombras.",
      desc: "Ninguém ouve seus passos até o aço frio tocar a garganta. Onde a luz da tocha morre, ele domina. (+1 esquiva, 1 fuga grátis/local).",
    },
    cleric: {
      name: "Clérigo",
      image: "./assets/cards/cleric.webp",
      summary: "Suporte sagrado, luz contra o mal e proteção espiritual.",
      desc: "Sua lanterna afasta mais do que a escuridão. Carrega a fé como armadura e a luz dourada como punição. (+1 HP em santuários, +1 Poção).",
    },
    hunter: {
      name: "Caçador de Tesouros",
      image: "./assets/cards/hunter.webp",
      summary: "Exploração ágil, desarme de armadilhas e faro para relíquias.",
      desc: "Movido por ouro e sobrevivência. Sempre tem uma corda na mochila, uma tocha acesa e um plano de fuga. (+25% GP em saques, -2 HP máx.).",
    },
  };

  const TRAITS = {
    none: { name: "Nenhum", desc: "Sem modificador extra." },
    greedy: {
      name: "Ganancioso",
      desc: "+3 GP em tesouros, mas fugir causa +1 dano.",
    },
    scarred: {
      name: "Cicatriz Antiga",
      desc: "-2 HP máx., mas 6 natural no ataque causa +2 dano extra.",
    },
    blessed: {
      name: "Abençoado",
      desc: "Inicia com Moeda da Sorte e Amuleto de Pedra.",
    },
  };

  const LEVEL_PERKS = [
    {
      id: "hp",
      title: "+2 HP Máximo",
      desc: "Aumenta o HP máximo em 2 e cura 2 HP imediatamente.",
    },
    {
      id: "atk",
      title: "+1 Ataque Permanente",
      desc: "Soma +1 em acerto e +1 em dano em todos os ataques.",
    },
    {
      id: "discount",
      title: "10% Desconto na Loja",
      desc: "Reduz o preço dos itens da loja (máx. 30%).",
    },
    {
      id: "dodge",
      title: "+1 Esquiva de Armadilha",
      desc: "Soma +1 nos testes contra armadilhas.",
    },
  ];

  const RUMOR_TABLE = [
    {
      id: "treasure_bonus",
      text: "Mercadores viram um baú escondido por perto: próximo saque/tesouro +6 GP!",
    },
    {
      id: "trap_hint",
      text: "Rastros no chão denunciam armadilhas: +1 no próximo teste de esquiva.",
    },
    {
      id: "wounded_foe",
      text: "Um batedor feriu a criatura à frente: próximo monstro começa com −2 HP.",
    },
    {
      id: "shrine_blessing",
      text: "Há uma nascente sagrada adiante: próxima cura recupera +1 HP extra.",
    },
    {
      id: "false_rumor",
      text: "Era apenas boato de taverna... nada mudou por aqui.",
    },
  ];

  const BOUNTY_TEMPLATES = [
    {
      id: "hunt_3",
      title: "Caçador de Monstros",
      desc: "Derrote 3 monstros em qualquer local.",
      type: "kills",
      target: 3,
      rewardGp: 18,
      rewardXp: 20,
      rewardItem: "potion_small",
    },
    {
      id: "explore_5",
      title: "Cartógrafo da Masmorra",
      desc: "Realize 5 explorações.",
      type: "explores",
      target: 5,
      rewardGp: 20,
      rewardXp: 15,
      rewardItem: "amulet_ward",
    },
    {
      id: "boss_1",
      title: "Matador de Chefes",
      desc: "Derrote 1 chefe de local.",
      type: "bosses",
      target: 1,
      rewardGp: 32,
      rewardXp: 30,
      rewardItem: "lucky_coin",
    },
    {
      id: "trap_2",
      title: "Pés Ligeiros",
      desc: "Desvie de 2 armadilhas.",
      type: "traps_evaded",
      target: 2,
      rewardGp: 16,
      rewardXp: 20,
      rewardItem: "rations",
    },
  ];

  const BOSS_KILLS_BY_TIER = { 1: 3, 2: 4, 3: 5, 4: 6 };
  const DEPTH_THRESHOLD_BY_TIER = { 1: 3, 2: 4, 3: 5, 4: 5 };
  const MAX_DEPTH_BY_TIER = { 1: 1, 2: 2, 3: 2, 4: 3 };

  const MAP_COORDS = {
    town: { top: "16%", left: "50%" },
    forest: { top: "31%", left: "24%" },
    ruins: { top: "35%", left: "76%" },
    mines: { top: "48%", left: "24%" },
    swamp: { top: "51%", left: "76%" },
    crypt: { top: "69%", left: "24%" },
    tower: { top: "74%", left: "76%" },
    citadel: { top: "89%", left: "24%" },
    abyss: { top: "91%", left: "76%" },
  };

  const LOCATION_BOSSES = {
    forest: {
      type: "monster",
      isBoss: true,
      title: "👑 Rei Goblin",
      image: "./assets/cards/boss_goblin_king.webp",
      behavior: "Comanda emboscadas e golpeia com fúria suja.",
      desc: "Um goblin gigante com coroa de latão e cimitarra enferrujada.",
      target: 4,
      hp: 8,
      dmg: 3,
      gp: 32,
      xp: 35,
    },
    ruins: {
      type: "monster",
      isBoss: true,
      title: "👑 Capitão Esqueleto",
      image: "./assets/cards/boss_skeleton_captain.webp",
      behavior: "Guarda implacável de técnica militar antiga.",
      desc: "Comandante morto-vivo de elmo rachado e espada bastarda.",
      target: 4,
      hp: 9,
      dmg: 3,
      gp: 36,
      xp: 40,
    },
    mines: {
      type: "monster",
      isBoss: true,
      title: "👑 Rainha Aranha",
      image: "./assets/cards/boss_spider_queen.webp",
      behavior: "Predadora colossal entre teias e veneno.",
      desc: "Seus olhos brilham no fundo da galeria cheia de casulos.",
      target: 5,
      hp: 10,
      dmg: 4,
      gp: 44,
      xp: 45,
    },
    swamp: {
      type: "monster",
      isBoss: true,
      title: "👑 Hidra do Charco",
      image: "./assets/cards/boss_swamp_hydra.webp",
      behavior: "Três cabeças que atacam em sincronia brutal.",
      desc: "Três cabeças emergem da água negra em sincronia.",
      target: 5,
      hp: 11,
      dmg: 4,
      gp: 48,
      xp: 48,
    },
    crypt: {
      type: "monster",
      isBoss: true,
      title: "👑 Lich Menor",
      image: "./assets/cards/boss_lesser_lich.webp",
      behavior: "Feitiçaria sombria e aura gélida.",
      desc: "Um mago esquelético cercado por chamas frias.",
      target: 5,
      hp: 11,
      dmg: 4,
      gp: 55,
      xp: 52,
    },
    tower: {
      type: "monster",
      isBoss: true,
      title: "👑 Arquigólem Rúnico",
      image: "./assets/cards/boss_runic_golem.webp",
      behavior: "Defesa maciça e golpes sísmicos.",
      desc: "Runas âmbar pulsam em seu peito de obsidiana.",
      target: 5,
      hp: 12,
      dmg: 5,
      gp: 62,
      xp: 58,
    },
    citadel: {
      type: "monster",
      isBoss: true,
      title: "👑 Dragão Jovem",
      image: "./assets/cards/boss_young_dragon.webp",
      behavior: "Sopro abrasador e escamas quase impenetráveis.",
      desc: "Escamas escuras brilham sob a fumaça da fortaleza.",
      target: 6,
      hp: 14,
      dmg: 5,
      gp: 75,
      xp: 65,
    },
    abyss: {
      type: "monster",
      isBoss: true,
      title: "👑 Arquidemônio Korgar",
      image: "./assets/cards/boss_korgar.webp",
      behavior: "O senhor supremo do Abismo.",
      desc: "O verdadeiro senhor do Abismo ergue seu tridente flamejante.",
      target: 6,
      hp: 16,
      dmg: 6,
      gp: 100,
      xp: 80,
    },
  };

  const ACHIEVEMENTS = [
    {
      id: "first_blood",
      icon: "🩸",
      title: "Primeiro Sangue",
      desc: "Derrote seu primeiro monstro.",
    },
    {
      id: "boss_slayer",
      icon: "👑",
      title: "Matador de Chefes",
      desc: "Limpe um local derrotando seu chefe.",
    },
    {
      id: "rich_hero",
      icon: "💰",
      title: "Bolso Cheio",
      desc: "Acumule 100 GP ou mais em uma partida.",
    },
    {
      id: "retired_1",
      icon: "🏆",
      title: "Aposentadoria Digna",
      desc: "Aposente 1 herói com sucesso.",
    },
    {
      id: "veteran_4",
      icon: "⚔️",
      title: "Mestre das Classes",
      desc: "Aposente todas as 4 classes.",
    },
    {
      id: "korgar_end",
      icon: "🔥",
      title: "Fim do Abismo",
      desc: "Derrote o Arquidemônio Korgar.",
    },
  ];

  // =========================================================================
  // MOTOR DE ÁUDIO RETRÔ (WEB AUDIO API — 100% OFFLINE)
  // =========================================================================
  let audioCtx = null;

  function playSfx(type) {
    if (!state.soundEnabled) return;
    try {
      if (!audioCtx)
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === "dice") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (type === "hit") {
        osc.type = "square";
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.12);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.start(now);
        osc.stop(now + 0.14);
      } else if (type === "crit") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.22);
      } else if (type === "damage") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.18);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
      } else if (type === "gold") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.setValueAtTime(880, now + 0.07);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.22);
      } else if (type === "levelup") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(392, now);
        osc.frequency.setValueAtTime(523, now + 0.09);
        osc.frequency.setValueAtTime(659, now + 0.18);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
      }
    } catch {
      /* silencia se o browser bloquear áudio */
    }
  }

  // =========================================================================
  // FEEDBACK TÁTIL ("JUICE"): VIBRAÇÃO, POPUP CENTRAL, VINHETA E SHAKE
  // =========================================================================
  function haptic(pattern = 25) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch {
      /* ignora em browsers sem suporte */
    }
  }

  function triggerFx(text, tone = "gold", shakeSelector = null) {
    const toast = document.getElementById("fx-toast");
    if (toast) {
      toast.className = "";
      void toast.offsetWidth;
      toast.textContent = text;
      toast.classList.add("show", tone);
    }
    const vig = document.getElementById("fx-vignette");
    if (vig) {
      vig.className = "";
      void vig.offsetWidth;
      vig.classList.add(`flash-${tone}`);
    }
    if (shakeSelector) {
      requestAnimationFrame(() => {
        const target = document.querySelector(shakeSelector);
        if (!target) return;
        target.classList.remove("shake");
        void target.offsetWidth;
        target.classList.add("shake");
      });
    }
  }

  function unlockAchievement(id) {
    if (!Array.isArray(state.achievements)) state.achievements = [];
    if (state.achievements.includes(id)) return;
    const ach = ACHIEVEMENTS.find((a) => a.id === id);
    if (!ach) return;
    state.achievements.push(id);
    addJournal(
      `🏅 Conquista desbloqueada: ${ach.icon} ${ach.title}!`,
      "treasure",
    );
    showToast(`Conquista: ${ach.icon} ${ach.title}!`);
    playSfx("levelup");
  }

  function recordHallOfFame(outcome) {
    if (!Array.isArray(state.hallOfFame)) state.hallOfFame = [];
    const cls = CLASSES[state.player.classId] || CLASSES.warrior;
    state.hallOfFame.unshift({
      name: state.player.name,
      className: cls.name,
      level: state.player.level,
      gp: state.player.gp,
      trophies: (state.player.trophies || []).length,
      seed: state.seed,
      outcome,
      date: new Date().toLocaleDateString("pt-BR"),
    });
    if (state.hallOfFame.length > 20) state.hallOfFame.length = 20;
  }

  // =========================================================================
  // PACOTE PADRÃO EQUILIBRADO (8 LOCAIS + 48 ENCONTROS + EVENTOS DE ESCOLHA)
  // =========================================================================
  const DEFAULT_RULESET = {
    name: "Padrão Equilibrado Korg Play (v7)",
    shop: [
      {
        id: "potion_small",
        name: "Poção de Sangue",
        type: "consumable",
        cost: 12,
        effect: "heal",
        value: 4,
        desc: "Recupera +4 HP imediatamente.",
      },
      {
        id: "potion_large",
        name: "Elixir Rubro",
        type: "consumable",
        cost: 22,
        effect: "heal",
        value: 8,
        desc: "Recupera +8 HP imediatamente.",
      },
      {
        id: "rations",
        name: "Rações de Viagem",
        type: "consumable",
        cost: 6,
        effect: "heal",
        value: 2,
        desc: "Recupera +2 HP fora ou em combate.",
      },
      {
        id: "smoke_bomb",
        name: "Bomba de Fumaça",
        type: "consumable",
        cost: 10,
        effect: "escape",
        value: 1,
        desc: "Recuo garantido sem sofrer dano.",
      },
      {
        id: "iron_buckler",
        name: "Broquel de Ferro",
        type: "armor",
        cost: 20,
        bonus: 1,
        desc: "Reduz 1 de dano sofrido (não empilha).",
      },
      {
        id: "chain_mail",
        name: "Cota de Malha",
        type: "armor",
        cost: 44,
        bonus: 2,
        desc: "Reduz 2 de dano sofrido (não empilha).",
      },
      {
        id: "dragon_cloak",
        name: "Manto de Escamas",
        type: "armor",
        cost: 68,
        bonus: 3,
        desc: "Reduz 3 de dano sofrido (não empilha).",
      },
      {
        id: "dagger",
        name: "Adaga Enferrujada",
        type: "weapon",
        cost: 16,
        bonus: 1,
        dmgBonus: 1,
        desc: "+1 acerto / +1 dano (vale apenas a maior arma).",
      },
      {
        id: "spiked_club",
        name: "Clava com Pregos",
        type: "weapon",
        cost: 22,
        bonus: 0,
        dmgBonus: 3,
        desc: "+0 acerto / +3 dano (bruta, mas pesada para acertar).",
      },
      {
        id: "silver_rapier",
        name: "Rapieira de Prata",
        type: "weapon",
        cost: 34,
        bonus: 3,
        dmgBonus: 1,
        desc: "+3 acerto / +1 dano (extrema precisão).",
      },
      {
        id: "longsword",
        name: "Espada Longa",
        type: "weapon",
        cost: 36,
        bonus: 2,
        dmgBonus: 2,
        desc: "+2 acerto / +2 dano (equilibrada).",
      },
      {
        id: "iron_mace",
        name: "Maça de Ferro",
        type: "weapon",
        cost: 48,
        bonus: 1,
        dmgBonus: 4,
        desc: "+1 acerto / +4 dano (ótimo impacto).",
      },
      {
        id: "war_axe",
        name: "Machado de Guerra",
        type: "weapon",
        cost: 60,
        bonus: 2,
        dmgBonus: 4,
        desc: "+2 acerto / +4 dano (golpes devastadores).",
      },
      {
        id: "abyss_blade",
        name: "Lâmina do Abismo",
        type: "weapon",
        cost: 90,
        bonus: 3,
        dmgBonus: 5,
        desc: "+3 acerto / +5 dano (arma lendária).",
      },
      {
        id: "lucky_coin",
        name: "Moeda da Sorte",
        type: "relic",
        cost: 12,
        effect: "reroll",
        value: 1,
        desc: "Uso único: empate vira vitória no ataque.",
      },
      {
        id: "torch",
        name: "Tocha de Breu",
        type: "tool",
        cost: 8,
        bonus: 1,
        desc: "+1 no próximo bônus de exploração.",
      },
      {
        id: "travel_pass",
        name: "Salvo-Conduto",
        type: "pass",
        cost: 16,
        effect: "travel",
        value: 1,
        desc: "Viaja para qualquer outro local sem pagar taxa.",
      },
      {
        id: "amulet_ward",
        name: "Amuleto de Pedra",
        type: "consumable",
        cost: 14,
        effect: "shield",
        value: 3,
        desc: "Bloqueia até 3 de dano no próximo ataque.",
      },
    ],
    locations: [
      {
        id: "forest",
        name: "Floresta Sombria",
        tier: 1,
        travelCost: 0,
        desc: "Trilhas úmidas onde goblins e bandidos espreitam.",
        encounters: [
          {
            type: "event",
            title: "Acampamento Abandonado",
            desc: "Restos de fogueira ainda soltam fumaça. Há uma mochila caída perto dos troncos.",
            choices: [
              {
                label: "Vasculhar mochila (1d6 ≥ 4: +12 GP / falha: −2 HP)",
                action: "roll",
                target: 4,
                successGp: 12,
                failDmg: 2,
              },
              {
                label: "Ignorar e seguir caminho",
                action: "safe",
                gp: 0,
                hp: 0,
              },
            ],
          },
          {
            type: "treasure",
            title: "Bolsa Abandonada",
            desc: "Um alforje rasgado entre raízes esconde algumas moedas.",
            gp: 10,
            hp: 0,
          },
          {
            type: "trap",
            title: "Laço de Caçador",
            desc: "Uma corda puxa sua perna e derruba você no cascalho.",
            target: 4,
            failDmg: 2,
            gp: 0,
          },
          {
            type: "monster",
            title: "Goblin Batedor",
            image: "./assets/cards/goblin_scout.webp",
            behavior: "Ágil, covarde e perigoso em emboscadas.",
            desc: "Rasteja entre as pedras com um sorriso torto e uma lâmina enferrujada. Nunca ataca se não achar que leva vantagem.",
            target: 3,
            hp: 4,
            dmg: 2,
            gp: 14,
            xp: 15,
          },
          {
            type: "shrine",
            title: "Fonte de Musgo",
            desc: "Água límpida escorre de uma pedra antiga e alivia suas feridas.",
            hp: 3,
            gp: 0,
          },
          {
            type: "monster",
            title: "Lobo Cinzento",
            image: "./assets/cards/grey_wolf.webp",
            behavior: "Investida rápida e mordidas ferozes.",
            desc: "Olhos âmbar brilham no breu da floresta. Fome antiga, presas afiadas e instinto implacável de caçador.",
            target: 4,
            hp: 5,
            dmg: 2,
            gp: 18,
            xp: 18,
          },
        ],
      },
      {
        id: "ruins",
        name: "Ruínas de Pedra",
        tier: 1,
        travelCost: 8,
        desc: "Muralhas desmoronadas cheias de esqueletos e relicários.",
        encounters: [
          {
            type: "trap",
            title: "Laje Instável",
            desc: "O piso cede sob suas botas e pedras caem ao redor.",
            target: 4,
            failDmg: 2,
            gp: 0,
          },
          {
            type: "treasure",
            title: "Baú Enferrujado",
            desc: "Dentro do baú quebrado há cálices de prata e moedas.",
            gp: 18,
            hp: 0,
          },
          {
            type: "monster",
            title: "Esqueleto Guarda",
            image: "./assets/cards/skeleton_guard.webp",
            behavior: "Defensivo, incansável e sem medo da dor.",
            desc: "Esqueceu a própria vida, mas nunca abandonou o posto. Ossos secos ainda seguram firme a lança e o escudo.",
            target: 4,
            hp: 5,
            dmg: 2,
            gp: 18,
            xp: 18,
          },
          {
            type: "event",
            title: "O Baú Trancado",
            desc: "Um baú de carvalho com fechadura pesada bloqueia a passagem lateral.",
            choices: [
              {
                label: "Arrombar (1d6 ≥ 4: +20 GP / falha: −2 HP)",
                action: "roll",
                target: 4,
                successGp: 20,
                failDmg: 2,
              },
              {
                label: "Pagar 5 GP em ferramenta (seguro: +14 GP)",
                action: "pay",
                costGp: 5,
                gp: 14,
              },
            ],
          },
          {
            type: "monster",
            title: "Rato Gigante",
            image: "./assets/cards/giant_rat.webp",
            behavior: "Agressivo, traiçoeiro e portador de infecções.",
            desc: "Cresceu no lixo das ruínas e aprendeu a gostar do sabor de carne fresca. Pequeno para uma masmorra, grande demais para ignorar.",
            target: 3,
            hp: 4,
            dmg: 2,
            gp: 12,
            xp: 15,
          },
          {
            type: "shrine",
            title: "Altar da Vela",
            desc: "A chama ainda quente renova seu fôlego e coragem.",
            hp: 4,
            gp: 0,
          },
        ],
      },
      {
        id: "mines",
        name: "Minas Abandonadas",
        tier: 2,
        travelCost: 12,
        desc: "Túneis estreitos com carrinhos parados e eco metálico.",
        encounters: [
          {
            type: "treasure",
            title: "Veio de Prata",
            desc: "Com a ponta da lâmina você solta pepitas reluzentes.",
            gp: 22,
            hp: 0,
          },
          {
            type: "trap",
            title: "Gás da Galeria",
            desc: "Um vapor ácido escapa de uma fenda na rocha.",
            target: 4,
            failDmg: 3,
            gp: 0,
          },
          {
            type: "monster",
            title: "Kobold Mineiro",
            image: "./assets/cards/kobold_miner.webp",
            behavior: "Territorial e sorrateiro nos túneis estreitos.",
            desc: "Aventureiro rústico reptiliano empunhando picareta sob a luz de vela em capacete e lanterna em túneis escuros.",
            target: 4,
            hp: 5,
            dmg: 3,
            gp: 20,
            xp: 20,
          },
          {
            type: "monster",
            title: "Aranha das Cavernas",
            image: "./assets/cards/cave_spider.webp",
            behavior: "Emboscada silenciosa e veneno paralisante.",
            desc: "Aracnídeo gigante de carapaça espinhosa e presas venenosas gotejantes em galerias tomadas por teias.",
            target: 5,
            hp: 6,
            dmg: 3,
            gp: 25,
            xp: 24,
          },
          {
            type: "event",
            title: "Carrinho de Suprimentos",
            desc: "Um carrinho descarrilado guarda rações e moedas sob pedras soltas.",
            choices: [
              {
                label: "Recolher tudo (+12 GP, +2 HP)",
                action: "safe",
                gp: 12,
                hp: 2,
              },
              {
                label: "Escavar mais fundo (1d6 ≥ 4: +26 GP / falha: −3 HP)",
                action: "roll",
                target: 4,
                successGp: 26,
                failDmg: 3,
              },
            ],
          },
          {
            type: "shrine",
            title: "Fissura Termal",
            desc: "O vapor morno relaxa seus músculos feridos.",
            hp: 4,
            gp: 0,
          },
        ],
      },
      {
        id: "swamp",
        name: "Pântano Negro",
        tier: 2,
        travelCost: 12,
        desc: "Névoa espessa, lodo traiçoeiro e criaturas anfíbias.",
        encounters: [
          {
            type: "trap",
            title: "Areia Movediça",
            desc: "O lodo puxa suas botas rapidamente para baixo.",
            target: 4,
            failDmg: 3,
            gp: 0,
          },
          {
            type: "monster",
            title: "Sapo-Touro Voraz",
            image: "./assets/cards/bullfrog.webp",
            behavior: "Salto súbito e mandíbula esmagadora.",
            desc: "Monstro anfíbio grotesco e inchado em águas escuras, com bocarra cavernosa e pele verrugosa sob luz âmbar.",
            target: 4,
            hp: 6,
            dmg: 3,
            gp: 22,
            xp: 22,
          },
          {
            type: "event",
            title: "Altar Submerso",
            desc: "Uma estátua de pedra coberta de limo brilha levemente na neblina.",
            choices: [
              { label: "Rezar (+4 HP)", action: "safe", hp: 4, gp: 0 },
              {
                label: "Saquear oferendas (+18 GP, −2 HP)",
                action: "safe",
                gp: 18,
                selfDmg: 2,
              },
            ],
          },
          {
            type: "treasure",
            title: "Elmo Submerso",
            desc: "Um guerreiro afundado deixou um saco de ouro preso ao cinto.",
            gp: 24,
            hp: 0,
          },
          {
            type: "monster",
            title: "Ghoul do Charco",
            image: "./assets/cards/bog_ghoul.webp",
            behavior: "Implacável e faminto nas águas turvas.",
            desc: "Morto-vivo esquelético e feroz espreitando em águas pantanosas, coberto de lodo e juncos podres.",
            target: 5,
            hp: 7,
            dmg: 3,
            gp: 28,
            xp: 26,
          },
          {
            type: "shrine",
            title: "Totem de Carvalho",
            desc: "Um espírito antigo abençoa sua jornada.",
            hp: 3,
            gp: 8,
          },
        ],
      },
      {
        id: "crypt",
        name: "Cripta Esquecida",
        tier: 3,
        travelCost: 15,
        desc: "Tumbas de pedra fria guardadas por mortos-vivos antigos.",
        encounters: [
          {
            type: "monster",
            title: "Zumbi Blindado",
            image: "./assets/cards/armored_zombie.webp",
            behavior: "Lento, resistente e incansável.",
            desc: "Arrastando placas de ferro enferrujado sobre a carne em decomposição, ele avança sem sentir dor nem recuar.",
            target: 5,
            hp: 7,
            dmg: 3,
            gp: 28,
            xp: 26,
          },
          {
            type: "trap",
            title: "Dardos da Parede",
            desc: "Um clique seco dispara agulhas envenenadas.",
            target: 5,
            failDmg: 3,
            gp: 0,
          },
          {
            type: "treasure",
            title: "Sarcófago Real",
            desc: "Anéis e moedas de ouro repousam sobre um manto em pó.",
            gp: 32,
            hp: 0,
          },
          {
            type: "monster",
            title: "Espectro Sombrio",
            image: "./assets/cards/shadow_wraith.webp",
            behavior: "Silencioso, etéreo e drenador de vida.",
            desc: "A temperatura despenca na cripta quando garras de fumaça emergem das sombras sob o brilho âmbar.",
            target: 5,
            hp: 7,
            dmg: 4,
            gp: 34,
            xp: 28,
          },
          {
            type: "shrine",
            title: "Estátua da Luz",
            desc: "Um feixe pálido cruza o teto e fecha seus ferimentos.",
            hp: 5,
            gp: 0,
          },
          {
            type: "event",
            title: "Grimório Selado",
            desc: "Um livro acorrentado pulsa com energia antiga sobre um pedestal.",
            choices: [
              {
                label: "Arrancar páginas de valor (+16 GP)",
                action: "safe",
                gp: 16,
              },
              {
                label: "Ler encantamento (1d6 ≥ 4: +5 HP / falha: −3 HP)",
                action: "roll",
                target: 4,
                successHp: 5,
                failDmg: 3,
              },
            ],
          },
        ],
      },
      {
        id: "tower",
        name: "Torre do Mago",
        tier: 3,
        travelCost: 18,
        desc: "Escadarias em espiral, runas pulsantes e constructos.",
        encounters: [
          {
            type: "trap",
            title: "Runa Explosiva",
            desc: "O símbolo no degrau brilha em laranja antes de estourar.",
            target: 5,
            failDmg: 4,
            gp: 0,
          },
          {
            type: "treasure",
            title: "Cofre Alquímico",
            desc: "Frascos raros e barras de ouro valem uma fortuna.",
            gp: 36,
            hp: 0,
          },
          {
            type: "monster",
            title: "Gólem de Barro",
            image: "./assets/cards/clay_golem.webp",
            behavior: "Colossal, impiedoso e difícil de derrubar.",
            desc: "Um gigante de argila e runas antigas que ganha vida com um estrondo grave, esmagando tudo à frente.",
            target: 5,
            hp: 8,
            dmg: 4,
            gp: 35,
            xp: 30,
          },
          {
            type: "event",
            title: "Poço de Mana",
            desc: "Um líquido azulado gira lentamente no centro da sala.",
            choices: [
              { label: "Beber (+5 HP)", action: "safe", hp: 5 },
              { label: "Engarrafar essência (+22 GP)", action: "safe", gp: 22 },
            ],
          },
          {
            type: "monster",
            title: "Gárgula de Pedra",
            image: "./assets/cards/stone_gargoyle.webp",
            behavior: "Predadora aérea de mergulho rápido.",
            desc: "Esculpida em pedra escura, abre as asas no alto da torre e mergulha em silêncio com garras afiadas.",
            target: 5,
            hp: 8,
            dmg: 4,
            gp: 40,
            xp: 32,
          },
          {
            type: "shrine",
            title: "Círculo de Cura",
            desc: "O selo mágico no chão fecha até feridas profundas.",
            hp: 6,
            gp: 0,
          },
        ],
      },
      {
        id: "citadel",
        name: "Cidadela de Ferro",
        tier: 4,
        travelCost: 22,
        desc: "Fortaleza escura repleta de mercenários de elite.",
        encounters: [
          {
            type: "monster",
            title: "Cavaleiro Negro",
            image: "./assets/cards/black_knight.webp",
            behavior:
              "Implacável, alta defesa e golpes pesados com espada longa.",
            desc: "Juramento quebrado, armadura intacta. Sua lâmina não busca honra, apenas silêncio.",
            target: 5,
            hp: 9,
            dmg: 4,
            gp: 42,
            xp: 35,
          },
          {
            type: "trap",
            title: "Armadilha de Lâminas",
            desc: "Pêndulos cortantes varrem o corredor estreito.",
            target: 5,
            failDmg: 4,
            gp: 0,
          },
          {
            type: "treasure",
            title: "Baú do Tesouro",
            desc: "O pagamento inteiro da guarda está aqui.",
            gp: 45,
            hp: 0,
          },
          {
            type: "monster",
            title: "Ogros da Guarda",
            image: "./assets/cards/guard_ogres.webp",
            behavior:
              "Força bruta, alta resistência e ataques devastadores com arma de haste.",
            desc: "Bruteza de ferro e músculo. Não entende o que protege, mas esmaga qualquer um que tente passar pelo portão.",
            target: 5,
            hp: 10,
            dmg: 4,
            gp: 48,
            xp: 38,
          },
          {
            type: "event",
            title: "Ferreiro Cativo",
            desc: "Um velho ferreiro está preso atrás das grades.",
            choices: [
              {
                label: "Libertar (+20 GP, +3 HP)",
                action: "safe",
                gp: 20,
                hp: 3,
              },
              { label: "Exigir o cofre (+35 GP)", action: "safe", gp: 35 },
            ],
          },
          {
            type: "shrine",
            title: "Capela Esquecida",
            desc: "Um momento de silêncio restaura suas forças.",
            hp: 5,
            gp: 0,
          },
        ],
      },
      {
        id: "abyss",
        name: "Trono do Abismo",
        tier: 4,
        travelCost: 25,
        desc: "Coração ardente da masmorra onde o maior saque aguarda.",
        encounters: [
          {
            type: "monster",
            title: "Cão Infernal",
            image: "./assets/cards/hellhound.webp",
            behavior:
              "Velocidade feroz, mordida flamejante e resistência ao fogo.",
            desc: "Cinza, fumaça e fome eterna. Onde suas patas tocam a pedra, o chão racha em brasa.",
            target: 5,
            hp: 9,
            dmg: 4,
            gp: 45,
            xp: 38,
          },
          {
            type: "treasure",
            title: "Pilha Dracônica",
            desc: "Moedas antigas e coroas formam um monte reluzente.",
            gp: 60,
            hp: 0,
          },
          {
            type: "trap",
            title: "Fissura de Lava",
            desc: "O chão racha e o calor queima suas pernas.",
            target: 5,
            failDmg: 5,
            gp: 0,
          },
          {
            type: "monster",
            title: "Senhor do Abismo",
            image: "./assets/cards/abyss_lord.webp",
            behavior:
              "Chefe final; dano em área com fogo, armadura pesada e presença opressora.",
            desc: "A escuridão da masmorra obedece ao seu nome. Sua maça em brasa dita o fim da jornada — ou a sua glória.",
            target: 6,
            hp: 12,
            dmg: 5,
            gp: 70,
            xp: 50,
          },
          {
            type: "shrine",
            title: "Cálice Ancestral",
            desc: "Um gole da essência antiga revitaliza todo o seu corpo.",
            hp: 8,
            gp: 0,
          },
          {
            type: "event",
            title: "Portal de Saída",
            desc: "Uma fenda brilhante leva à superfície cercada de oferendas.",
            choices: [
              { label: "Recolher oferendas (+30 GP)", action: "safe", gp: 30 },
              { label: "Absorver energia (+6 HP)", action: "safe", hp: 6 },
            ],
          },
        ],
      },
    ],
  };

  // =========================================================================
  // PRNG DETERMINÍSTICO POR SEED (MULBERRY32)
  // =========================================================================
  function hashSeedString(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function generateRandomSeed() {
    return `KORG-${Math.floor(1000 + Math.random() * 9000)}`;
  }

  function nextSeededRandom() {
    if (typeof state.seedCursor !== "number") {
      state.seedCursor = hashSeedString(state.seed || "KORG-0000");
    }
    state.seedCursor = (state.seedCursor + 0x6d2b79f5) >>> 0;
    let t = Math.imul(
      state.seedCursor ^ (state.seedCursor >>> 15),
      1 | state.seedCursor,
    );
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function roll1d6() {
    return Math.floor(nextSeededRandom() * 6) + 1;
  }

  // =========================================================================
  // ESTADO DEFENSIVO & VERSIONADO
  // =========================================================================
  function createDefaultState() {
    const initialSeed = generateRandomSeed();
    return {
      schemaVersion: SCHEMA_VERSION,
      onboarded: false,
      activeView: "play",
      gearTab: "inventory",
      rulesetMode: "standard",
      customRuleset: null,
      seed: initialSeed,
      seedCursor: hashSeedString(initialSeed),
      inTown: false,
      retiredClasses: [],
      soundEnabled: true,
      achievements: [],
      hallOfFame: [],
      discoveredCreatures: [],
      lastEncounterTitle: null,
      activeBounty: null,
      player: {
        name: "Korg",
        classId: "warrior",
        traitId: "none",
        level: 1,
        xp: 0,
        nextLevelXp: 60,
        permAtkBonus: 0,
        permDodgeBonus: 0,
        shopDiscountPct: 0,
        freeEscapeUsedInLoc: false,
        hp: 12,
        maxHp: 12,
        gp: 20,
        goalGp: 200,
        locationId: "forest",
        depth: 0,
        depthProgress: 0,
        locKills: {},
        restedInLoc: false,
        rumorUsedInLoc: false,
        activeRumor: null,
        trophies: [],
        exploreBonus: 0,
        shieldActive: 0,
        luckyCoinActive: false,
      },
      pendingLevelUps: 0,
      inventory: [{ id: "potion_small", qty: 1 }],
      equipment: { weaponId: null, armorId: null },
      encounter: null,
      lastRoll: { value: null, total: null, detail: "Pronto para rolar 1d6" },
      turn: 1,
      stats: {
        enemiesDefeated: 0,
        bossesDefeated: 0,
        totalGpEarned: 20,
        highestRoll: 0,
        explorations: 0,
        trapsTriggered: 0,
      },
      journal: [],
      runEnded: null,
      security: { pinHash: null },
    };
  }

  function mergeDefaults(target, defaults) {
    if (
      typeof defaults !== "object" ||
      defaults === null ||
      Array.isArray(defaults)
    ) {
      return target === undefined ? defaults : target;
    }
    const out = { ...defaults };
    if (
      typeof target === "object" &&
      target !== null &&
      !Array.isArray(target)
    ) {
      for (const key of Object.keys(target)) {
        if (key in defaults)
          out[key] = mergeDefaults(target[key], defaults[key]);
        else out[key] = target[key];
      }
    }
    return out;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      return mergeDefaults(JSON.parse(raw), createDefaultState());
    } catch {
      return createDefaultState();
    }
  }

  let state = loadState();
  let appLocked = Boolean(state.security && state.security.pinHash);
  let pinBuffer = "";
  let deferredInstallPrompt = null;
  let toastTimer = null;
  let dieAnimTimer = null;

  function persistState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      showRuntimeError(`Falha ao salvar no localStorage: ${err.message}`);
    }
  }

  // =========================================================================
  // HELPERS DE REGRAS, DADOS, XP, BOUNTIES, TAVERNA & LOJA
  // =========================================================================
  function getRuleset() {
    return state.customRuleset || DEFAULT_RULESET;
  }
  function getLocation(id = state.player.locationId) {
    const locs = getRuleset().locations || DEFAULT_RULESET.locations;
    return locs.find((l) => l.id === id) || locs[0];
  }
  function getTownTravelCost() {
    const loc = getLocation();
    return (loc.tier || 1) * 4;
  }
  function getShopItem(id) {
    const shop = getRuleset().shop || DEFAULT_RULESET.shop;
    return shop.find((i) => i.id === id) || null;
  }
  function getItemCost(item) {
    const disc = Math.min(30, state.player.shopDiscountPct || 0);
    return Math.max(1, Math.round(item.cost * (1 - disc / 100)));
  }
  function getWeaponBonus() {
    let equipBonus = 0;
    if (state.equipment.weaponId) {
      const item = getShopItem(state.equipment.weaponId);
      equipBonus = item ? item.bonus || 0 : 0;
    }
    return (
      Math.max(equipBonus, state.player.classId === "warrior" ? 1 : 0) +
      (state.player.permAtkBonus || 0)
    );
  }
  function getWeaponDmgBonus() {
    let equipDmg = 0;
    if (state.equipment.weaponId) {
      const item = getShopItem(state.equipment.weaponId);
      equipDmg = item ? (item.dmgBonus ?? item.bonus ?? 0) : 0;
    }
    return (
      Math.max(equipDmg, state.player.classId === "warrior" ? 1 : 0) +
      (state.player.permAtkBonus || 0)
    );
  }
  function getArmorBonus() {
    if (!state.equipment.armorId) return 0;
    const item = getShopItem(state.equipment.armorId);
    return item ? item.bonus || 0 : 0;
  }
  function getDodgeBonus() {
    return (
      (state.player.classId === "rogue" ? 1 : 0) +
      (state.player.permDodgeBonus || 0)
    );
  }

  function addJournal(text, type = "info") {
    state.journal.unshift({
      turn: state.turn,
      text,
      type,
      ts: new Date().toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    });
    if (state.journal.length > 200) state.journal.length = 200;
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function showRuntimeError(msg) {
    const box = document.getElementById("runtime-error-box");
    const txt = document.getElementById("runtime-error-msg");
    if (box && txt) {
      txt.textContent = String(msg || "Erro desconhecido");
      box.style.display = "block";
    }
  }

  function animateDie(value, total, detail) {
    state.lastRoll = { value, total, detail };
    if (value > state.stats.highestRoll) state.stats.highestRoll = value;
    playSfx("dice");
    haptic(15);

    requestAnimationFrame(() => {
      const dieEl = document.getElementById("active-die");
      if (!dieEl) return;
      clearInterval(dieAnimTimer);
      dieEl.classList.remove("tumble");
      void dieEl.offsetWidth;
      dieEl.classList.add("tumble");

      let ticks = 0;
      dieAnimTimer = setInterval(() => {
        ticks += 1;
        if (ticks >= 6) {
          clearInterval(dieAnimTimer);
          dieEl.textContent = value;
          return;
        }
        dieEl.textContent = Math.floor(Math.random() * 6) + 1;
      }, 45);
    });
  }

  function addInventory(itemId, qty = 1) {
    const existing = state.inventory.find((i) => i.id === itemId);
    if (existing) existing.qty += qty;
    else state.inventory.push({ id: itemId, qty });
  }

  function removeInventory(itemId, qty = 1) {
    const idx = state.inventory.findIndex((i) => i.id === itemId);
    if (idx === -1) return false;
    state.inventory[idx].qty -= qty;
    if (state.inventory[idx].qty <= 0) state.inventory.splice(idx, 1);
    return true;
  }

  function gainGp(amount, isTreasure = false) {
    if (amount <= 0) return 0;
    let finalAmount = amount;
    if (state.player.classId === "hunter")
      finalAmount = Math.round(finalAmount * 1.25);
    if (isTreasure && state.player.traitId === "greedy") finalAmount += 3;
    state.player.gp += finalAmount;
    state.stats.totalGpEarned += finalAmount;
    playSfx("gold");
    if (state.player.gp >= 100) unlockAchievement("rich_hero");
    return finalAmount;
  }

  function gainXp(amount) {
    if (amount <= 0 || state.runEnded) return;
    state.player.xp += amount;
    while (state.player.xp >= state.player.nextLevelXp) {
      state.player.xp -= state.player.nextLevelXp;
      state.player.level += 1;
      state.player.nextLevelXp = state.player.level * 60;
      state.pendingLevelUps += 1;
      playSfx("levelup");
      addJournal(`⬆️ Subiu para o Nível ${state.player.level}!`, "treasure");
    }
    if (state.pendingLevelUps > 0) openLevelUpModal();
  }

  function progressBounty(eventType) {
    const b = state.activeBounty;
    if (!b || b.type !== eventType) return;
    b.progress = (b.progress || 0) + 1;
    if (b.progress >= b.target) {
      const gp = gainGp(b.rewardGp, false);
      if (b.rewardItem) addInventory(b.rewardItem, 1);
      addJournal(
        `📜 CONTRATO CONCLUÍDO: ${b.title}! (+${gp} GP, +${b.rewardXp} XP)`,
        "treasure",
      );
      showToast(`Contrato concluído! +${gp} GP`);
      triggerFx(`+${gp} GP`, "gold");
      state.activeBounty = null;
      gainXp(b.rewardXp);
    }
  }

  function acceptBounty(bountyId) {
    if (!state.inTown) {
      showToast("Volte à Taverna para aceitar contratos.");
      return;
    }
    const tpl = BOUNTY_TEMPLATES.find((b) => b.id === bountyId);
    if (!tpl) return;
    state.activeBounty = { ...tpl, progress: 0 };
    addJournal(`📜 Novo contrato aceito: ${tpl.title}.`, "info");
    showToast(`Contrato aceito: ${tpl.title}`);
    persistState();
    renderAll();
  }

  function applyDamage(rawDamage, sourceLabel) {
    const armor = getArmorBonus();
    let dmg = Math.max(1, rawDamage - armor);
    let absorbedNote = armor > 0 ? ` (armadura -${armor})` : "";

    if (state.player.shieldActive > 0) {
      const blocked = Math.min(dmg, state.player.shieldActive);
      dmg -= blocked;
      state.player.shieldActive -= blocked;
      absorbedNote += ` (amuleto -${blocked})`;
    }

    state.player.hp = Math.max(0, state.player.hp - dmg);
    playSfx("damage");
    haptic([60, 30, 60]);
    triggerFx(
      dmg > 0 ? `−${dmg} HP` : "⚔️ Bloqueado!",
      dmg > 0 ? "danger" : "gold",
      ".hud-sticky",
    );
    addJournal(
      `Sofreu ${dmg} de dano de ${sourceLabel}${absorbedNote}.`,
      "danger",
    );

    if (state.player.hp <= 0) {
      state.runEnded = "dead";
      addJournal(
        `${state.player.name} caiu na masmorra (${getLocation().name}).`,
        "danger",
      );
      recordHallOfFame("dead");
      openEndRunModal();
    }
    return { dmg, absorbedNote };
  }

  function healPlayer(amount, label = "cura") {
    const before = state.player.hp;
    let total = amount;
    if (state.player.activeRumor === "shrine_blessing") {
      total += 1;
      state.player.activeRumor = null;
      addJournal("Rumor confirmado: +1 HP extra na cura!", "success");
    }
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + total);
    const healed = state.player.hp - before;
    if (healed > 0) {
      addJournal(`Recuperou ${healed} HP (${label}).`, "success");
      triggerFx(`+${healed} HP`, "emerald");
    }
    return healed;
  }

  function registerBestiary(title) {
    if (!title) return;
    if (!Array.isArray(state.discoveredCreatures))
      state.discoveredCreatures = [];
    if (!state.discoveredCreatures.includes(title)) {
      state.discoveredCreatures.push(title);
    }
  }

  // =========================================================================
  // CRIPTOGRAFIA (PIN SHA-256 + BACKUP AES-GCM 256-BIT PBKDF2)
  // =========================================================================
  function fallbackHash(str) {
    let h1 = 0xdeadbeef ^ str.length;
    let h2 = 0x41c6ce57 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 =
      Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
      Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 =
      Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
      Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (
      (h2 >>> 0).toString(16).padStart(8, "0") +
      (h1 >>> 0).toString(16).padStart(8, "0")
    );
  }

  async function sha256(text) {
    if (window.crypto && crypto.subtle) {
      const buf = new TextEncoder().encode(`korgplay:${text}`);
      const hash = await crypto.subtle.digest("SHA-256", buf);
      return Array.from(new Uint8Array(hash))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    return fallbackHash(`korgplay:${text}`);
  }

  function bytesToBase64(bytes) {
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function encryptBackup(plainJson, password) {
    if (!window.crypto || !crypto.subtle)
      throw new Error("Web Crypto API indisponível.");
    const enc = new TextEncoder();
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      enc.encode(password),
      "PBKDF2",
      false,
      ["deriveKey"],
    );
    const key = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt"],
    );
    const cipher = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      enc.encode(plainJson),
    );
    return JSON.stringify(
      {
        format: "korgplay-encrypted-v1",
        salt: bytesToBase64(salt),
        iv: bytesToBase64(iv),
        data: bytesToBase64(new Uint8Array(cipher)),
      },
      null,
      2,
    );
  }

  async function decryptBackup(payloadStr, password) {
    const payload = JSON.parse(payloadStr);
    if (payload.format !== "korgplay-encrypted-v1")
      throw new Error("Formato de backup inválido.");
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      enc.encode(password),
      "PBKDF2",
      false,
      ["deriveKey"],
    );
    const key = await crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: base64ToBytes(payload.salt),
        iterations: 100000,
        hash: "SHA-256",
      },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"],
    );
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: base64ToBytes(payload.iv) },
      key,
      base64ToBytes(payload.data),
    );
    return new TextDecoder().decode(plain);
  }

  // =========================================================================
  // AÇÕES DO JOGO
  // =========================================================================
  function travelToTown() {
    if (state.inTown || state.runEnded) return;
    const cost = getTownTravelCost();
    if (state.player.gp < cost) {
      showToast(`Você precisa de ${cost} GP para voltar à Taverna.`);
      return;
    }
    state.player.gp -= cost;
    state.inTown = true;
    state.encounter = null;
    state.player.depthProgress = 0;
    addJournal(`🏘️ Retornou à Taverna/Cidade (${cost} GP de viagem).`, "info");
    showToast(`Chegou à Taverna! (-${cost} GP)`);
    persistState();
    renderAll();
  }

  function exploreLocation(isPushDeeper = false) {
    if (state.runEnded || (state.encounter && !state.encounter.resolved))
      return;
    if (state.inTown) {
      showToast("Você está na Taverna. Viaje para um local para explorar.");
      return;
    }
    const loc = getLocation();
    if ((state.player.trophies || []).includes(loc.id)) {
      showToast("Local limpo! Viaje para outro local ou aposente-se.");
      return;
    }

    const depthThreshold = DEPTH_THRESHOLD_BY_TIER[loc.tier] || 3;
    const maxDepth = MAX_DEPTH_BY_TIER[loc.tier] || 1;

    if (isPushDeeper) {
      if ((state.player.depth || 0) >= maxDepth) {
        showToast("Você já está na profundidade máxima deste local!");
        return;
      }
      if ((state.player.depthProgress || 0) < depthThreshold) {
        showToast(`Explore ${depthThreshold}x neste andar antes de descer!`);
        return;
      }
      state.player.depth = (state.player.depth || 0) + 1;
      state.player.depthProgress = 0;
    } else {
      state.player.depthProgress = (state.player.depthProgress || 0) + 1;
    }

    const raw = roll1d6();
    const bonus = state.player.exploreBonus || 0;
    const total = Math.min(6, Math.max(1, raw + bonus));
    state.player.exploreBonus = 0;
    state.turn += 1;
    state.stats.explorations += 1;
    progressBounty("explores");

    const depth = state.player.depth || 0;
    const depthLoot = depth * 3;
    const depthRisk = depth >= 2 ? 1 : 0;
    const diffMod = (state.rulesetMode === "hardcore" ? 1 : 0) + depthRisk;

    if (!state.player.locKills) state.player.locKills = {};
    const killsHere = state.player.locKills[loc.id] || 0;
    const bossReq = BOSS_KILLS_BY_TIER[loc.tier] || 3;
    const boss = LOCATION_BOSSES[loc.id];
    const hasTrophy = (state.player.trophies || []).includes(loc.id);

    if (boss && !hasTrophy && depth >= maxDepth && killsHere >= bossReq) {
      const startHp =
        state.player.activeRumor === "wounded_foe"
          ? Math.max(2, boss.hp - 2)
          : boss.hp;
      if (state.player.activeRumor === "wounded_foe")
        state.player.activeRumor = null;
      state.encounter = {
        ...boss,
        target: Math.min(
          6,
          boss.target + (state.rulesetMode === "hardcore" ? 1 : 0),
        ),
        gp: boss.gp + depthLoot,
        currentHp: startHp,
        maxHp: boss.hp,
        resolved: false,
        showLore: false,
      };
      registerBestiary(boss.title);
      animateDie(raw, total, `Chefe em ${loc.name}: ${boss.title}!`);
      addJournal(
        `👑 O chefe ${boss.title} surgiu na profundidade máxima (${depth}) após ${killsHere} abates!`,
        "danger",
      );
      showToast(`Chefe: ${boss.title}!`);
      persistState();
      renderAll();
      return;
    }

    let encIndex = (total - 1) % loc.encounters.length;
    if (state.lastEncounterTitle === loc.encounters[encIndex].title) {
      encIndex = (encIndex + 1) % loc.encounters.length;
    }
    const template = loc.encounters[encIndex];
    state.lastEncounterTitle = template.title;

    state.encounter = {
      ...template,
      target: template.target
        ? Math.min(6, template.target + diffMod)
        : undefined,
      gp:
        (template.gp || 0) +
        (template.type === "monster" || template.type === "treasure"
          ? depthLoot
          : 0),
      dmg: template.dmg ? template.dmg + depthRisk : undefined,
      failDmg: template.failDmg ? template.failDmg + depthRisk : undefined,
      currentHp: template.hp || 0,
      maxHp: template.hp || 0,
      resolved: false,
      showLore: false,
    };

    if (state.encounter.type === "monster") {
      registerBestiary(state.encounter.title);
      if (state.player.activeRumor === "wounded_foe") {
        state.encounter.currentHp = Math.max(1, state.encounter.currentHp - 2);
        state.player.activeRumor = null;
        addJournal(
          `Rumor confirmado: ${state.encounter.title} já estava ferido (−2 HP).`,
          "success",
        );
      }
    }
    if (
      (state.encounter.type === "treasure" ||
        state.encounter.type === "monster") &&
      state.player.activeRumor === "treasure_bonus"
    ) {
      state.encounter.gp = (state.encounter.gp || 0) + 6;
      state.player.activeRumor = null;
      addJournal("Rumor confirmado: +6 GP extras encontrados!", "treasure");
    }

    const bonusTxt = bonus > 0 ? ` (+${bonus})` : "";
    const depthTxt = depth > 0 ? ` [P${depth}]` : "";
    animateDie(
      raw,
      total,
      `Exploração${depthTxt}: ${raw}${bonusTxt} → ${template.title}`,
    );
    addJournal(
      `Exploração${depthTxt} (${raw}${bonusTxt}) em ${loc.name}: encontrou ${template.title}.`,
      template.type,
    );

    persistState();
    renderAll();
  }

  function resolveEventChoice(choiceIdx) {
    const enc = state.encounter;
    if (!enc || enc.type !== "event" || enc.resolved || !enc.choices) return;
    const choice = enc.choices[choiceIdx];
    if (!choice) return;

    if (choice.action === "pay") {
      if (state.player.gp < (choice.costGp || 0)) {
        showToast(`Você precisa de ${choice.costGp} GP.`);
        return;
      }
      state.player.gp -= choice.costGp;
      const g = choice.gp ? gainGp(choice.gp, true) : 0;
      addJournal(
        `${enc.title}: pagou ${choice.costGp} GP e obteve ${g} GP.`,
        "treasure",
      );
      if (g > 0) triggerFx(`+${g} GP`, "gold");
    } else if (choice.action === "roll") {
      const raw = roll1d6();
      state.turn += 1;
      if (raw >= (choice.target || 4)) {
        const g = choice.successGp ? gainGp(choice.successGp, true) : 0;
        const h = choice.successHp
          ? healPlayer(choice.successHp, enc.title)
          : 0;
        animateDie(raw, raw, `Sucesso! (${raw} ≥ ${choice.target || 4})`);
        addJournal(
          `${enc.title} (${raw}): sucesso! ${g ? `+${g} GP ` : ""}${h ? `+${h} HP ` : ""}+10 XP.`,
          "success",
        );
        if (g > 0) triggerFx(`+${g} GP`, "gold");
        gainXp(10);
      } else {
        animateDie(raw, raw, `Falha! (${raw} < ${choice.target || 4})`);
        applyDamage(choice.failDmg || 2, enc.title);
      }
    } else {
      if (choice.gp) {
        const g = gainGp(choice.gp, true);
        triggerFx(`+${g} GP`, "gold");
      }
      if (choice.hp) healPlayer(choice.hp, enc.title);
      if (choice.selfDmg) applyDamage(choice.selfDmg, enc.title);
      addJournal(`${enc.title}: escolheu "${choice.label}".`, "info");
    }

    enc.resolved = true;
    persistState();
    renderAll();
  }

  function returnToCamp() {
    if (state.player.restedInLoc) {
      showToast("Você já descansou neste local. Viaje para acampar novamente.");
      return;
    }
    state.player.restedInLoc = true;
    state.encounter = null;
    const h = healPlayer(1, "acampamento");
    addJournal("Acampou neste local: +1 HP (profundidade mantida).", "info");
    showToast(h > 0 ? `Acampou: +${h} HP!` : "Acampou!");
    persistState();
    renderAll();
  }

  function buyRumor() {
    if (!state.inTown) {
      showToast("Volte à Taverna para ouvir rumores.");
      return;
    }
    if (state.player.rumorUsedInLoc) {
      showToast("Você já ouviu o rumor desta visita.");
      return;
    }
    if (state.player.gp < 3) {
      showToast("Você precisa de 3 GP para ouvir um rumor.");
      return;
    }
    state.player.gp -= 3;
    state.player.rumorUsedInLoc = true;
    const pick =
      RUMOR_TABLE[Math.floor(nextSeededRandom() * RUMOR_TABLE.length)];
    state.player.activeRumor = pick.id === "false_rumor" ? null : pick.id;
    addJournal(`🗣️ Rumor (3 GP): ${pick.text}`, "info");
    showToast(pick.text);
    persistState();
    renderAll();
  }

  function attackMonster() {
    const enc = state.encounter;
    if (
      !enc ||
      enc.type !== "monster" ||
      enc.resolved ||
      enc.awaitingDamage ||
      state.runEnded
    )
      return;

    const raw = roll1d6();
    const wBonus = getWeaponBonus();
    const total = raw + wBonus;
    const target = enc.target;
    state.turn += 1;

    let hit = raw === 6 ? true : raw === 1 ? false : total > target;
    let usedCoin = false;
    if (
      raw !== 1 &&
      raw !== 6 &&
      total === target &&
      state.player.luckyCoinActive
    ) {
      hit = true;
      usedCoin = true;
      state.player.luckyCoinActive = false;
    }

    if (hit) {
      enc.awaitingDamage = true;
      enc.lastHitRoll = raw;
      enc.lastHitTotal = total;
      enc.lastHitCrit = raw === 6;
      const coinTxt = usedCoin ? " [Sorte!]" : "";
      const critTxt = raw === 6 ? " [CRÍTICO!]" : "";

      animateDie(
        raw,
        total,
        `Acerto! ${raw}+${wBonus}=${total} vs ${target}${critTxt} — role o dano`,
      );
      triggerFx(raw === 6 ? "CRÍTICO!" : "ACERTOU!", "gold");
      addJournal(
        `Acertou ${enc.title} (${raw}+${wBonus}=${total} vs ${target})${coinTxt}${critTxt}.`,
        "success",
      );
    } else {
      const fumble = raw === 1 ? 1 : 0;
      const fumbleTxt = fumble ? " [FALHA +1]" : "";
      const monsterRoll = roll1d6();
      const monsterMod = Math.max(0, (enc.dmg || 2) - 2);
      const rawEnemyDmg = monsterRoll + monsterMod + fumble;

      animateDie(
        monsterRoll,
        total,
        `Errou (${total} vs ${target}) • Monstro: d6(${monsterRoll})+${monsterMod}=${rawEnemyDmg}`,
      );
      addJournal(
        `Errou ${enc.title} (${raw}+${wBonus}=${total} vs ${target})${fumbleTxt}. Contra-ataque d6(${monsterRoll})+${monsterMod}=${rawEnemyDmg}.`,
        "danger",
      );
      applyDamage(rawEnemyDmg, enc.title);
    }

    persistState();
    renderAll();
  }

  function rollDamage() {
    const enc = state.encounter;
    if (
      !enc ||
      enc.type !== "monster" ||
      enc.resolved ||
      !enc.awaitingDamage ||
      state.runEnded
    )
      return;

    const dmgRoll = roll1d6();
    const wDmg = getWeaponDmgBonus();
    let dmg = dmgRoll + wDmg;
    let critTxt = "";
    const wasCrit = Boolean(enc.lastHitCrit);

    if (wasCrit) {
      dmg += 2;
      critTxt += " [CRÍTICO +2!]";
      if (state.player.traitId === "scarred") {
        dmg += 2;
        critTxt += " [Cicatriz +2!]";
      }
    }

    playSfx(wasCrit ? "crit" : "hit");
    haptic(wasCrit ? [35, 40, 60] : 30);
    triggerFx(
      wasCrit ? `CRÍTICO! −${dmg}` : `−${dmg} HP`,
      "gold",
      ".encounter-card",
    );

    enc.awaitingDamage = false;
    enc.lastHitCrit = false;
    enc.currentHp = Math.max(0, enc.currentHp - dmg);

    animateDie(dmgRoll, dmg, `Dano: d6(${dmgRoll})+${wDmg}=${dmg}${critTxt}`);
    addJournal(
      `Causou ${dmg} de dano em ${enc.title} (d6(${dmgRoll})+${wDmg})${critTxt}.`,
      "success",
    );

    if (enc.currentHp <= 0) {
      enc.resolved = true;
      const loot = gainGp(enc.gp || 10, false);
      const xpGain = enc.xp || 15;
      state.stats.enemiesDefeated += 1;
      unlockAchievement("first_blood");
      progressBounty("kills");

      if (enc.isBoss) {
        state.stats.bossesDefeated += 1;
        unlockAchievement("boss_slayer");
        if (state.player.locationId === "abyss")
          unlockAchievement("korgar_end");
        progressBounty("bosses");
        if (!state.player.trophies.includes(state.player.locationId)) {
          state.player.trophies.push(state.player.locationId);
        }
        addJournal(
          `🏆 LOCAL LIMPO! Chefe derrotado: ${enc.title} (+${loot} GP, +${xpGain} XP).`,
          "treasure",
        );
        showToast(`Local limpo! Troféu + ${loot} GP!`);
      } else {
        if (!state.player.locKills) state.player.locKills = {};
        state.player.locKills[state.player.locationId] =
          (state.player.locKills[state.player.locationId] || 0) + 1;
        addJournal(
          `Vitória sobre ${enc.title}! Saqueou +${loot} GP e +${xpGain} XP.`,
          "treasure",
        );
        showToast(`Vitória! +${loot} GP • +${xpGain} XP`);
      }
      gainXp(xpGain);
    }

    persistState();
    renderAll();
  }

  function resolveTrap() {
    const enc = state.encounter;
    if (!enc || enc.type !== "trap" || enc.resolved || state.runEnded) return;

    const raw = roll1d6();
    const rumorBonus = state.player.activeRumor === "trap_hint" ? 1 : 0;
    if (rumorBonus) state.player.activeRumor = null;
    const dBonus = getDodgeBonus() + rumorBonus;
    const total = raw + dBonus;
    state.turn += 1;
    state.stats.trapsTriggered += 1;

    if (raw === 6 || (raw !== 1 && total >= (enc.target || 4))) {
      animateDie(
        raw,
        total,
        `Esquivou! ${raw}+${dBonus}=${total} ≥ ${enc.target || 4}`,
      );
      triggerFx("⚔️ Bloqueado!", "gold");
      addJournal(
        `Evitou ${enc.title} (${raw}+${dBonus}=${total}) e ganhou +10 XP.`,
        "success",
      );
      showToast("Armadilha evitada! +10 XP");
      progressBounty("traps_evaded");
      gainXp(10);
    } else {
      const fumble = raw === 1 ? 1 : 0;
      animateDie(raw, total, `Falhou! (${total} < ${enc.target || 4})`);
      applyDamage((enc.failDmg || 2) + fumble, enc.title);
    }

    enc.resolved = true;
    persistState();
    renderAll();
  }

  function resolveSimpleEncounter() {
    const enc = state.encounter;
    if (!enc || enc.resolved || state.runEnded) return;
    if (enc.gp && enc.gp > 0) {
      const gained = gainGp(enc.gp, enc.type === "treasure");
      triggerFx(`+${gained} GP`, "gold");
      addJournal(`${enc.title}: obteve +${gained} GP.`, "treasure");
    }
    if (enc.hp && enc.hp > 0) {
      const extra =
        enc.type === "shrine" && state.player.classId === "cleric" ? 1 : 0;
      healPlayer(enc.hp + extra, enc.title);
    }
    enc.resolved = true;
    persistState();
    renderAll();
  }

  function fleeCombat() {
    const enc = state.encounter;
    if (!enc || enc.type !== "monster" || enc.resolved) return;

    const hasSmoke = state.inventory.some(
      (i) => i.id === "smoke_bomb" && i.qty > 0,
    );
    if (hasSmoke) {
      removeInventory("smoke_bomb", 1);
      addJournal(
        `Usou Bomba de Fumaça e escapou de ${enc.title} sem dano!`,
        "info",
      );
      showToast("Fugiu com Bomba de Fumaça!");
    } else if (
      state.player.classId === "rogue" &&
      !state.player.freeEscapeUsedInLoc
    ) {
      state.player.freeEscapeUsedInLoc = true;
      addJournal(
        `Usou habilidade de Ladino e fugiu de ${enc.title} sem dano!`,
        "info",
      );
      showToast("Fuga de Ladino grátis!");
    } else {
      const extraDmg = state.player.traitId === "greedy" ? 1 : 0;
      applyDamage(1 + extraDmg, `fuga de ${enc.title}`);
    }

    state.encounter = null;
    persistState();
    renderAll();
  }

  function dismissEncounter() {
    state.encounter = null;
    persistState();
    renderAll();
  }

  function buyItem(itemId) {
    if (!state.inTown) {
      showToast("A Loja só está disponível na Taverna!");
      return;
    }
    const item = getShopItem(itemId);
    if (!item) return;
    const finalCost = getItemCost(item);
    if (state.player.gp < finalCost) {
      showToast("Ouro (GP) insuficiente!");
      return;
    }
    state.player.gp -= finalCost;
    playSfx("gold");

    if (item.type === "weapon") {
      state.equipment.weaponId = item.id;
      addJournal(`Comprou e equipou ${item.name} por ${finalCost} GP.`, "info");
      showToast(`${item.name} equipada!`);
    } else if (item.type === "armor") {
      state.equipment.armorId = item.id;
      addJournal(`Comprou e equipou ${item.name} por ${finalCost} GP.`, "info");
      showToast(`${item.name} equipada!`);
    } else if (item.type === "tool") {
      state.player.exploreBonus += item.bonus || 1;
      addJournal(
        `Comprou ${item.name} (+${item.bonus || 1} exploração) por ${finalCost} GP.`,
        "info",
      );
      showToast(`+${item.bonus || 1} na próxima exploração!`);
    } else {
      addInventory(item.id, 1);
      addJournal(`Comprou ${item.name} por ${finalCost} GP.`, "info");
      showToast(`${item.name} guardada na mochila!`);
    }

    persistState();
    renderAll();
  }

  function useInventoryItem(itemId) {
    const item = getShopItem(itemId);
    if (!item) return;
    const entry = state.inventory.find((i) => i.id === itemId);
    if (!entry || entry.qty <= 0) return;

    if (item.effect === "heal") {
      if (state.player.hp >= state.player.maxHp) {
        showToast("HP já está cheio!");
        return;
      }
      removeInventory(itemId, 1);
      healPlayer(item.value || 4, item.name);
    } else if (item.effect === "shield") {
      removeInventory(itemId, 1);
      state.player.shieldActive += item.value || 3;
      addJournal(
        `Ativou ${item.name}: bloqueia até ${item.value || 3} de dano.`,
        "success",
      );
      triggerFx("⚔️ Bloqueado!", "gold");
    } else if (item.effect === "reroll") {
      removeInventory(itemId, 1);
      state.player.luckyCoinActive = true;
      addJournal(
        `Ativou ${item.name}: próximo empate no ataque vira vitória!`,
        "treasure",
      );
      showToast("Moeda da Sorte ativa!");
    } else if (item.effect === "escape") {
      if (
        state.encounter &&
        state.encounter.type === "monster" &&
        !state.encounter.resolved
      ) {
        fleeCombat();
        return;
      }
      showToast("Use durante um combate para fugir sem dano.");
      return;
    } else if (item.effect === "travel") {
      showToast("Escolha um destino na aba Jogar.");
      state.activeView = "play";
    }

    persistState();
    renderAll();
  }

  function travelTo(locId) {
    const dest = getLocation(locId);
    if (!dest) return;
    if (!state.inTown && dest.id === state.player.locationId) return;
    if ((state.player.trophies || []).includes(dest.id)) {
      showToast("Este local já foi limpo! Escolha outro destino.");
      return;
    }

    const hasPass = state.inventory.some(
      (i) => i.id === "travel_pass" && i.qty > 0,
    );
    if (hasPass) {
      removeInventory("travel_pass", 1);
      addJournal(`Usou Salvo-Conduto e viajou para ${dest.name}.`, "info");
      showToast(`Viajou para ${dest.name} (Salvo-Conduto)!`);
    } else if (state.player.gp >= dest.travelCost) {
      state.player.gp -= dest.travelCost;
      addJournal(`Viajou para ${dest.name} (${dest.travelCost} GP).`, "info");
      showToast(`Chegou em ${dest.name}!`);
    } else {
      showToast(`Precisa de ${dest.travelCost} GP ou Salvo-Conduto.`);
      return;
    }

    state.inTown = false;
    state.lastEncounterTitle = null;
    state.player.locationId = dest.id;
    state.player.depth = 0;
    state.player.depthProgress = 0;
    state.player.restedInLoc = false;
    state.player.rumorUsedInLoc = false;
    state.player.freeEscapeUsedInLoc = false;
    state.encounter = null;
    persistState();
    renderAll();
  }

  function retireHero() {
    if (state.player.gp < state.player.goalGp) {
      showToast(`Você precisa de ${state.player.goalGp} GP para se aposentar.`);
      return;
    }
    state.runEnded = "retired";
    if (!Array.isArray(state.retiredClasses)) state.retiredClasses = [];
    if (!state.retiredClasses.includes(state.player.classId)) {
      state.retiredClasses.push(state.player.classId);
    }
    unlockAchievement("retired_1");
    if (state.retiredClasses.length >= 4) unlockAchievement("veteran_4");
    recordHallOfFame("retired");
    addJournal(
      `🏆 ${state.player.name} (${CLASSES[state.player.classId].name}) aposentou-se no Nível ${state.player.level} com ${state.player.gp} GP!`,
      "treasure",
    );
    persistState();
    openEndRunModal();
  }

  function pickLevelPerk(perkId) {
    if (state.pendingLevelUps <= 0) return;
    if (perkId === "hp") {
      state.player.maxHp += 2;
      state.player.hp = Math.min(state.player.maxHp, state.player.hp + 2);
      addJournal("Melhoria de Nível: +2 HP máximo.", "success");
    } else if (perkId === "atk") {
      state.player.permAtkBonus += 1;
      addJournal(
        "Melhoria de Nível: +1 ataque / +1 dano permanente.",
        "success",
      );
    } else if (perkId === "discount") {
      state.player.shopDiscountPct = Math.min(
        30,
        (state.player.shopDiscountPct || 0) + 10,
      );
      addJournal(
        `Melhoria de Nível: desconto na loja (${state.player.shopDiscountPct}%).`,
        "success",
      );
    } else if (perkId === "dodge") {
      state.player.permDodgeBonus += 1;
      addJournal("Melhoria de Nível: +1 em esquiva de armadilhas.", "success");
    }
    state.pendingLevelUps -= 1;
    persistState();
    if (state.pendingLevelUps > 0) openLevelUpModal();
    else closeOverlay("levelup-overlay");
    renderAll();
  }

  function startNewRun(config = {}) {
    const classId = CLASSES[config.classId] ? config.classId : "warrior";
    const prevRetired = Array.isArray(state.retiredClasses)
      ? [...state.retiredClasses]
      : [];
    if (prevRetired.includes(classId)) {
      showToast(
        `${CLASSES[classId].name} já se aposentou! Escolha outra classe.`,
      );
      return;
    }

    const prevPin = state.security.pinHash;
    const prevCustom = state.customRuleset;
    const prevSound = state.soundEnabled;
    const prevAch = Array.isArray(state.achievements)
      ? [...state.achievements]
      : [];
    const prevHof = Array.isArray(state.hallOfFame)
      ? [...state.hallOfFame]
      : [];
    const prevDisc = Array.isArray(state.discoveredCreatures)
      ? [...state.discoveredCreatures]
      : [];

    state = createDefaultState();
    state.security.pinHash = prevPin;
    state.customRuleset = prevCustom;
    state.retiredClasses = prevRetired;
    state.soundEnabled = prevSound;
    state.achievements = prevAch;
    state.hallOfFame = prevHof;
    state.discoveredCreatures = prevDisc;
    state.onboarded = true;

    const cleanSeed =
      (config.seed || "").trim().toUpperCase() || generateRandomSeed();
    state.seed = cleanSeed;
    state.seedCursor = hashSeedString(cleanSeed);

    const traitId = TRAITS[config.traitId] ? config.traitId : "none";
    let maxHp = Math.min(30, Math.max(8, Number(config.hp) || 12));

    if (classId === "warrior") maxHp += 2;
    if (classId === "hunter") maxHp -= 2;
    if (traitId === "scarred") maxHp -= 2;
    maxHp = Math.max(6, maxHp);

    state.player.name = (config.name || "Korg").trim() || "Korg";
    state.player.classId = classId;
    state.player.traitId = traitId;
    state.player.maxHp = maxHp;
    state.player.hp = maxHp;
    state.player.goalGp = Math.min(
      500,
      Math.max(100, Number(config.goal) || 200),
    );
    state.rulesetMode = config.mode === "hardcore" ? "hardcore" : "standard";

    if (classId === "cleric") addInventory("potion_small", 1);
    if (traitId === "blessed") {
      addInventory("lucky_coin", 1);
      addInventory("amulet_ward", 1);
    }

    addJournal(
      `Início da jornada de ${state.player.name} (${CLASSES[classId].name}) • Seed: ${cleanSeed}.`,
      "info",
    );
    persistState();
    closeOverlay("onboarding-overlay");
    closeOverlay("endrun-overlay");
    closeOverlay("levelup-overlay");
    renderAll();
  }

  // =========================================================================
  // RENDERIZAÇÃO — MAPA VISUAL, ONBOARDING, NO-SCROLL COMBAT & BESTIÁRIO
  // =========================================================================
  function renderWorldMapHtml() {
    const locs = getRuleset().locations || DEFAULT_RULESET.locations;
    const p = state.player;
    const townCost = getTownTravelCost();

    const townPin = `
      <button
        type="button"
        class="map-pin ${state.inTown ? "current" : ""}"
        style="top:${MAP_COORDS.town.top};left:${MAP_COORDS.town.left};min-width:146px;"
        data-action="travel-town"
        ${state.inTown || state.runEnded ? "disabled" : ""}
      >
        <span class="map-pin-name">🏘️ Taverna / Cidade</span>
        <span class="map-pin-meta">Loja, Rumores e Contratos</span>
        <span class="map-pin-badge">${state.inTown ? "VOCÊ ESTÁ AQUI" : `${townCost} GP`}</span>
      </button>
    `;

    const locPins = locs
      .map((l) => {
        const pos = MAP_COORDS[l.id];
        if (!pos) return "";
        const isCurrent = !state.inTown && l.id === p.locationId;
        const isCleared = (p.trophies || []).includes(l.id);
        const maxDepth = MAX_DEPTH_BY_TIER[l.tier] || 1;
        const badgeTxt = isCurrent
          ? "VOCÊ"
          : isCleared
            ? "Limpo 👑"
            : `${l.travelCost} GP`;

        return `
        <button
          type="button"
          class="map-pin ${isCurrent ? "current" : ""} ${isCleared ? "cleared" : ""}"
          style="top:${pos.top};left:${pos.left};"
          data-action="travel"
          data-id="${escapeHtml(l.id)}"
          ${isCurrent || isCleared || state.runEnded ? "disabled" : ""}
        >
          <span class="map-pin-name">${escapeHtml(l.name)}</span>
          <span class="map-pin-meta">T${l.tier} • ${maxDepth} ${maxDepth === 1 ? "andar" : "andares"}</span>
          <span class="map-pin-badge">${badgeTxt}</span>
        </button>
      `;
      })
      .join("");

    return `
      <div class="card world-map-card">
        <h3 class="card-title">
          <span>🗺️ Mapa das Masmorras</span>
          <span class="badge badge-neutral">${(p.trophies || []).length}/8 limpos</span>
        </h3>
        <div class="world-map-canvas">
          <img class="world-map-img" src="./assets/world_map.webp" alt="Mapa das Masmorras" loading="lazy" />
          ${townPin}
          ${locPins}
        </div>
      </div>
    `;
  }

  function renderOnboardingHeroes() {
    const grid = document.getElementById("ob-hero-grid");
    const detail = document.getElementById("ob-hero-detail");
    const hiddenInput = document.getElementById("ob-class");
    if (!grid || !hiddenInput) return;

    const retired = Array.isArray(state.retiredClasses)
      ? state.retiredClasses
      : [];
    const entries = Object.entries(CLASSES);

    if (retired.includes(hiddenInput.value)) {
      const firstOpen = entries.find(([id]) => !retired.includes(id));
      if (firstOpen) hiddenInput.value = firstOpen[0];
    }

    const selectedId = hiddenInput.value || "warrior";

    grid.innerHTML = entries
      .map(([id, cls]) => {
        const isRetired = retired.includes(id);
        const isSelected = id === selectedId && !isRetired;
        return `
        <button
          type="button"
          class="hero-card ${isSelected ? "selected" : ""} ${isRetired ? "retired" : ""}"
          data-action="select-hero"
          data-id="${id}"
          ${isRetired ? "disabled" : ""}
        >
          <div class="hero-card-art">
            ${isRetired ? '<span class="hero-retired-badge">👑 Aposentado</span>' : ""}
            <img src="${escapeHtml(cls.image)}" alt="${escapeHtml(cls.name)}" loading="lazy" />
          </div>
          <div class="hero-card-info">
            <div class="hero-card-name">${escapeHtml(cls.name)}</div>
            <div class="hero-card-summary">${escapeHtml(cls.summary)}</div>
          </div>
        </button>
      `;
      })
      .join("");

    if (detail) {
      const activeCls = CLASSES[selectedId] || CLASSES.warrior;
      detail.innerHTML = `<strong>${escapeHtml(activeCls.name)}:</strong> ${escapeHtml(activeCls.desc)}`;
    }
  }

  function renderPlayView() {
    const el = document.getElementById("view-play");
    if (!el) return;
    const p = state.player;
    const loc = getLocation();
    const wBonus = getWeaponBonus();
    const wDmg = getWeaponDmgBonus();
    const aBonus = getArmorBonus();
    const pct = Math.min(100, Math.round((p.gp / p.goalGp) * 100));
    const xpPct = Math.min(100, Math.round((p.xp / p.nextLevelXp) * 100));
    const canRetire = p.gp >= p.goalGp && !state.runEnded;
    const depth = p.depth || 0;
    const maxDepth = MAX_DEPTH_BY_TIER[loc.tier] || 1;
    const depthThreshold = DEPTH_THRESHOLD_BY_TIER[loc.tier] || 3;
    const canPushDeeper =
      depth < maxDepth && (p.depthProgress || 0) >= depthThreshold;
    const killsHere = (p.locKills && p.locKills[loc.id]) || 0;
    const bossReq = BOSS_KILLS_BY_TIER[loc.tier] || 3;
    const hasTrophy = (p.trophies || []).includes(loc.id);
    const townCost = getTownTravelCost();

    const hpRatio = p.hp / Math.max(1, p.maxHp);
    const portraitClass =
      hpRatio <= 0.3 ? "critical" : hpRatio <= 0.6 ? "injured" : "";
    const heroCls = CLASSES[p.classId] || CLASSES.warrior;

    const enc = state.encounter;
    let mainAreaHtml = "";

    if (state.inTown) {
      const b = state.activeBounty;
      const bountyHtml = b
        ? `
          <p class="muted"><strong>${escapeHtml(b.title)}:</strong> ${escapeHtml(b.desc)}</p>
          <div class="hud-mini-bar" style="margin-top:6px;height:6px;"><div class="hud-mini-fill" style="width:${Math.min(100, Math.round((b.progress / b.target) * 100))}%; background:#10b981;"></div></div>
          <p class="muted" style="margin-top:4px;font-size:11px;">Progresso: ${b.progress}/${b.target}</p>
        `
        : `
          <div class="item-list">
            ${BOUNTY_TEMPLATES.map(
              (tpl) => `
              <div class="item-row">
                <div class="item-meta">
                  <p class="item-name">${escapeHtml(tpl.title)}</p>
                  <p class="item-desc">${escapeHtml(tpl.desc)} (+${tpl.rewardGp} GP, +${tpl.rewardXp} XP)</p>
                </div>
                <button type="button" class="btn btn-secondary btn-sm" data-action="accept-bounty" data-id="${tpl.id}">Aceitar</button>
              </div>
            `,
            ).join("")}
          </div>
        `;

      mainAreaHtml = `
        <div class="card">
          <h3 class="card-title">🏘️ Taverna / Cidade</h3>
          <p class="muted">Acesse a <strong>Loja</strong> na aba Loja, ouça rumores e aceite contratos.</p>
        </div>
        <div class="card">
          <h3 class="card-title">
            <span>🗣️ Rumor da Masmorra</span>
            <button type="button" class="btn btn-secondary btn-sm" data-action="rumor" ${p.rumorUsedInLoc ? "disabled" : ""}>
              ${p.rumorUsedInLoc ? "Usado" : "Ouvir (3 GP)"}
            </button>
          </h3>
          <p class="muted">${p.activeRumor ? "<strong>Rumor ativo!</strong>" : "Pague 3 GP para uma pista na próxima exploração."}</p>
        </div>
        <div class="card">
          <h3 class="card-title">📜 Quadro de Contratos</h3>
          ${bountyHtml}
        </div>
      `;
    } else if (enc) {
      const badgeLabel = enc.isBoss
        ? "Chefe"
        : {
            monster: "Monstro",
            trap: "Armadilha",
            treasure: "Tesouro",
            event: "Evento",
            shrine: "Santuário",
          }[enc.type] || "Encontro";

      let bodyHtml = "";
      if (!enc.resolved) {
        if (enc.type === "monster") {
          const mMod = Math.max(0, (enc.dmg || 2) - 2);
          const enemyHpPct = Math.max(
            0,
            Math.min(
              100,
              Math.round((enc.currentHp / Math.max(1, enc.maxHp)) * 100),
            ),
          );
          bodyHtml = `
            <div class="enemy-hp-bar"><div class="enemy-hp-fill" style="width:${enemyHpPct}%"></div></div>
            ${enc.behavior ? `<p class="enemy-behavior-line">${escapeHtml(enc.behavior)}</p>` : ""}
            <div class="enemy-chips-3">
              <span class="enemy-chip">🎯 Alvo: ${enc.target}+</span>
              <span class="enemy-chip">⚔️ d6+${mMod}</span>
              <span class="enemy-chip">🪙 ${enc.gp} GP</span>
            </div>
            <div class="combat-actions">
              ${
                enc.awaitingDamage
                  ? `<button type="button" class="btn btn-primary" data-action="roll-damage">🎲 Rolar Dano (d6+${wDmg})</button>`
                  : `<button type="button" class="btn btn-primary" data-action="attack">Atacar (d6+${wBonus})</button>`
              }
              <button type="button" class="btn btn-secondary" data-action="flee" ${enc.awaitingDamage ? "disabled" : ""}>Recuar</button>
            </div>
          `;
        } else if (enc.type === "trap") {
          const dBonus = getDodgeBonus();
          bodyHtml = `
            <div class="enemy-chips-3">
              <span class="enemy-chip">🎯 ${enc.target}+</span>
              <span class="enemy-chip">💥 −${enc.failDmg} HP</span>
              <span class="enemy-chip">Fixo</span>
            </div>
            <div class="combat-actions">
              <button type="button" class="btn btn-primary" data-action="resolve-trap">Testar Esquiva (1d6+${dBonus})</button>
            </div>
          `;
        } else if (enc.type === "event" && Array.isArray(enc.choices)) {
          bodyHtml = `
            <div class="item-list">
              ${enc.choices
                .map(
                  (c, idx) => `
                <button type="button" class="btn btn-secondary btn-block" style="min-height:48px;" data-action="event-choice" data-index="${idx}">
                  ${escapeHtml(c.label)}
                </button>
              `,
                )
                .join("")}
            </div>
          `;
        } else {
          const btnTxt =
            enc.type === "treasure"
              ? `Coletar (+${enc.gp} GP)`
              : enc.type === "shrine"
                ? `Descansar (+${enc.hp} HP)`
                : "Continuar";
          const btnCls = enc.type === "shrine" ? "btn-heal" : "btn-primary";
          bodyHtml = `<div class="combat-actions"><button type="button" class="btn ${btnCls}" data-action="resolve-simple">${btnTxt}</button></div>`;
        }
      } else {
        bodyHtml = `<div class="combat-actions"><button type="button" class="btn btn-primary" data-action="dismiss-encounter">Continuar</button></div>`;
      }

      const artHtml = enc.image
        ? `
        <div class="enemy-art-wrap">
          <span class="badge badge-${enc.type} enemy-badge-float">${badgeLabel}</span>
          <button type="button" class="lore-toggle-btn" data-action="toggle-lore">${enc.showLore ? "✕" : "i Lore"}</button>
          ${
            enc.showLore
              ? `
            <div class="lore-overlay">
              <img class="lore-overlay-img" src="${escapeHtml(enc.image)}" alt="${escapeHtml(enc.title)}" />
              <div class="lore-overlay-text">${escapeHtml(enc.desc)}</div>
            </div>
          `
              : ""
          }
          <img class="enemy-art-bg" src="${escapeHtml(enc.image)}" alt="" aria-hidden="true" loading="lazy" />
          <img class="enemy-art-main" src="${escapeHtml(enc.image)}" alt="${escapeHtml(enc.title)}" loading="lazy" onerror="this.parentElement.style.display='none'" />
        </div>
      `
        : `<span class="badge badge-${enc.type}">${badgeLabel}</span>`;

      mainAreaHtml = `
        <article class="card encounter-card no-scroll-card type-${enc.type} ${enc.isBoss ? "is-boss" : ""}">
          ${artHtml}
          <div class="enemy-header-row">
            <h3 class="encounter-title">${escapeHtml(enc.title)}</h3>
            ${enc.type === "monster" ? `<span class="enemy-hp-text">HP: ${enc.currentHp}/${enc.maxHp}</span>` : ""}
          </div>
          ${!enc.image ? `<p class="lore-quote" style="margin-bottom:8px;font-size:0.84rem;">${escapeHtml(enc.desc)}</p>` : ""}
          ${bodyHtml}
        </article>
      `;
    } else {
      const bossStatusBadge = hasTrophy
        ? '<span class="badge badge-treasure">👑 Limpo</span>'
        : depth >= maxDepth
          ? `<span class="badge badge-danger">👑 Chefe ${Math.min(killsHere, bossReq)}/${bossReq}</span>`
          : `<span class="badge badge-neutral">Prof. ${depth}/${maxDepth} • Chefe ${Math.min(killsHere, bossReq)}/${bossReq}</span>`;

      mainAreaHtml = `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
            <strong>📍 ${escapeHtml(loc.name)}</strong>
            <span class="badge badge-neutral">${escapeHtml(state.seed)}</span>
          </div>
          <p class="muted" style="margin-bottom:8px;">${escapeHtml(loc.desc)} ${bossStatusBadge}</p>
          ${
            !hasTrophy
              ? `
            <div class="mystery-card-wrap">
              <img src="./assets/cards/card-back.webp" alt="Encontro oculto" loading="lazy" onerror="this.parentElement.style.display='none'" />
              <span class="mystery-pill">Role 1d6 para explorar</span>
            </div>
          `
              : ""
          }
          ${
            hasTrophy
              ? '<p class="muted" style="margin-bottom:10px;">Local limpo! Viaje para outro local ou aposente-se.</p>'
              : `<button type="button" class="btn btn-primary btn-block" style="min-height:48px;" data-action="explore" ${state.runEnded ? "disabled" : ""}>
                🎲 Explorar (Rolar 1d6) • Prof. ${depth}/${maxDepth}
              </button>`
          }
          <div class="btn-row" style="margin-top:8px;">
            ${
              !hasTrophy && depth < maxDepth
                ? canPushDeeper
                  ? `<button type="button" class="btn btn-danger btn-sm" data-action="push-deeper">🔥 Descer (${depth + 1}/${maxDepth})</button>`
                  : `<button type="button" class="btn btn-ghost btn-sm" disabled>Prof. +1 em ${p.depthProgress || 0}/${depthThreshold}</button>`
                : ""
            }
            <button type="button" class="btn btn-heal btn-sm" data-action="camp" ${p.restedInLoc || hasTrophy ? "disabled" : ""}>
              ${p.restedInLoc ? "⛺ Usado" : "⛺ Acampar (+1)"}
            </button>
          </div>
          <button type="button" class="btn btn-secondary btn-block btn-sm" style="margin-top:8px;" data-action="travel-town" ${state.runEnded ? "disabled" : ""}>
            🏘️ Voltar à Taverna / Loja (${townCost} GP)
          </button>
        </div>
      `;
    }

    const showTravelList = !enc;

    el.innerHTML = `
      <header class="hud-sticky">
        <div class="hud-top-flex">
          <div class="hud-portrait ${portraitClass}">
            <img src="${escapeHtml(heroCls.image)}" alt="${escapeHtml(heroCls.name)}" />
          </div>
          <div class="hud-main-col">
            <div class="hud-stats-row">
              <span class="stat-hp">❤️ ${p.hp}/${p.maxHp}</span>
              <span class="stat-gp">🪙 ${p.gp} GP</span>
              <span class="stat-bonus">+${wBonus}/+${wDmg}/-${aBonus}</span>
              <span class="badge badge-neutral">Lv${p.level}</span>
            </div>
            <div class="hud-mini-bars">
              <div class="hud-mini-bar" title="XP: ${p.xp}/${p.nextLevelXp}"><div class="hud-mini-fill" style="width:${xpPct}%;background:#38bdf8;"></div></div>
              <div class="hud-mini-bar" title="Aposentadoria: ${p.gp}/${p.goalGp} GP"><div class="hud-mini-fill" style="width:${pct}%;background:#d4a843;"></div></div>
            </div>
          </div>
        </div>
        <div class="dice-bar">
          <div id="active-die" class="dice-box-sm">${state.lastRoll.value ?? "•"}</div>
          <div class="dice-text">${escapeHtml(state.lastRoll.detail)}</div>
        </div>
        ${canRetire ? `<button type="button" class="btn btn-success btn-block btn-sm" style="margin-top:6px" data-action="retire">🏆 Aposentar-se com ${p.gp} GP</button>` : ""}
      </header>

      ${mainAreaHtml}

      ${showTravelList ? renderWorldMapHtml() : ""}
    `;
  }

  function renderGearView() {
    const el = document.getElementById("view-gear");
    if (!el) return;
    const weapon = state.equipment.weaponId
      ? getShopItem(state.equipment.weaponId)
      : null;
    const armor = state.equipment.armorId
      ? getShopItem(state.equipment.armorId)
      : null;
    const shop = getRuleset().shop || DEFAULT_RULESET.shop;
    const disc = state.player.shopDiscountPct || 0;

    const invHtml =
      state.inventory.length === 0
        ? '<p class="muted">Sua mochila está vazia. Volte à Taverna para comprar itens.</p>'
        : state.inventory
            .map((entry) => {
              const item = getShopItem(entry.id);
              if (!item) return "";
              const btnCls =
                item.effect === "heal" ? "btn-heal" : "btn-primary";
              return `
            <div class="item-row">
              <div class="item-meta">
                <p class="item-name">${escapeHtml(item.name)} <span class="badge badge-neutral">x${entry.qty}</span></p>
                <p class="item-desc">${escapeHtml(item.desc)}</p>
              </div>
              <button type="button" class="btn ${btnCls} btn-sm" data-action="use-item" data-id="${escapeHtml(item.id)}">Usar</button>
            </div>
          `;
            })
            .join("");

    const shopHtml = !state.inTown
      ? `<p class="muted">A Loja só está disponível na <strong>Taverna/Cidade</strong>. Volte para lá pela aba Jogar (${getTownTravelCost()} GP).</p>`
      : shop
          .map((item) => {
            const price = getItemCost(item);
            return `
            <div class="item-row">
              <div class="item-meta">
                <p class="item-name">${escapeHtml(item.name)} <span class="badge badge-neutral">${escapeHtml(item.type)}</span></p>
                <p class="item-desc">${escapeHtml(item.desc)}</p>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" data-action="buy-item" data-id="${escapeHtml(item.id)}" ${state.player.gp < price ? "disabled" : ""}>
                ${price} GP
              </button>
            </div>
          `;
          })
          .join("");

    el.innerHTML = `
      <div class="sub-tabs">
        <button type="button" class="sub-tab ${state.gearTab === "inventory" ? "active" : ""}" data-action="set-gear-tab" data-value="inventory">🎒 Mochila</button>
        <button type="button" class="sub-tab ${state.gearTab === "shop" ? "active" : ""}" data-action="set-gear-tab" data-value="shop">🛒 Loja (${state.inTown ? `${state.player.gp} GP` : "Taverna"})</button>
      </div>

      <div class="card">
        <h3 class="card-title">Equipamento Ativo <span class="muted">sem empilhamento${disc > 0 ? ` • −${disc}%` : ""}</span></h3>
        <div class="field-row">
          <div class="card-elevated">
            <span class="stat-label">Arma</span>
            <p class="item-name" style="margin-top:4px">${weapon ? `${escapeHtml(weapon.name)} (+${weapon.bonus} ac / +${weapon.dmgBonus ?? weapon.bonus} dn)` : state.player.classId === "warrior" ? "Natural Guerreiro (+1 ac / +1 dn)" : "Nenhuma (+0 / +0)"}</p>
          </div>
          <div class="card-elevated">
            <span class="stat-label">Armadura</span>
            <p class="item-name" style="margin-top:4px">${armor ? `${escapeHtml(armor.name)} (-${armor.bonus})` : "Nenhuma (-0)"}</p>
          </div>
        </div>
      </div>

      <div class="card">
        <h3 class="card-title">${state.gearTab === "inventory" ? "Itens na Mochila" : "Mercador da Taverna"}</h3>
        <div class="item-list">
          ${state.gearTab === "inventory" ? invHtml : shopHtml}
        </div>
      </div>
    `;
  }

  function renderJournalView() {
    const el = document.getElementById("view-journal");
    if (!el) return;
    const s = state.stats;
    const cls = CLASSES[state.player.classId] || CLASSES.warrior;
    const tr = TRAITS[state.player.traitId] || TRAITS.none;
    const retiredList = (state.retiredClasses || [])
      .map((id) => CLASSES[id]?.name)
      .filter(Boolean)
      .join(", ");

    el.innerHTML = `
      <div class="card">
        <h3 class="card-title">
          <span>Estatísticas (${escapeHtml(state.player.name)})</span>
          <button type="button" class="btn btn-secondary btn-sm no-print" data-action="print-journal">🖨️ Imprimir / PDF</button>
        </h3>
        <p class="muted" style="margin-bottom:8px;">Nível ${state.player.level} • ${escapeHtml(cls.name)} • Traço: ${escapeHtml(tr.name)} • Seed: <strong>${escapeHtml(state.seed)}</strong></p>
        ${retiredList ? `<p class="muted" style="margin-bottom:8px;">🏆 Classes aposentadas: <strong>${escapeHtml(retiredList)}</strong></p>` : ""}
        <div class="hud-grid">
          <div class="stat-box"><span class="stat-label">Vitórias</span><span class="stat-value">${s.enemiesDefeated}</span></div>
          <div class="stat-box"><span class="stat-label">GP Total</span><span class="stat-value stat-gp">${s.totalGpEarned}</span></div>
          <div class="stat-box"><span class="stat-label">Chefes</span><span class="stat-value stat-bonus">${s.bossesDefeated || 0}</span></div>
        </div>
        <p class="muted">Troféus: ${(state.player.trophies || []).length}/8 • Explorações: ${s.explorations} • Turno: ${state.turn}</p>
      </div>

      <div class="card">
        <h3 class="card-title">🏅 Conquistas (${(state.achievements || []).length}/${ACHIEVEMENTS.length})</h3>
        <div class="achievement-grid">
          ${ACHIEVEMENTS.map((a) => {
            const ok = (state.achievements || []).includes(a.id);
            return `
              <div class="ach-card ${ok ? "unlocked" : ""}">
                <div class="ach-title">${a.icon} ${escapeHtml(a.title)}</div>
                <div class="muted">${escapeHtml(a.desc)}</div>
              </div>
            `;
          }).join("")}
        </div>
      </div>

      <div class="card">
        <h3 class="card-title">🏛️ Salão dos Heróis</h3>
        ${
          (state.hallOfFame || []).length === 0
            ? '<p class="muted">Nenhum herói registrado ainda. Complete ou encerre uma run!</p>'
            : (state.hallOfFame || [])
                .map(
                  (h) => `
              <div class="hof-row">
                <div>
                  <strong>${h.outcome === "retired" ? "🏆" : "💀"} ${escapeHtml(h.name)}</strong> (${escapeHtml(h.className)})
                  <div class="muted" style="font-size:11px;">Nv. ${h.level} • ${h.trophies}/8 troféus • ${escapeHtml(h.seed)} • ${escapeHtml(h.date)}</div>
                </div>
                <span class="badge ${h.outcome === "retired" ? "badge-treasure" : "badge-danger"}">${h.gp} GP</span>
              </div>
            `,
                )
                .join("")
        }
      </div>

      <div class="card">
        <h3 class="card-title">Diário Cronológico</h3>
        <div class="item-list">
          ${
            state.journal.length === 0
              ? '<p class="muted">Nenhum evento registrado ainda.</p>'
              : state.journal
                  .map(
                    (j) => `
              <div class="journal-entry">
                <span class="journal-turn">T${j.turn}</span>
                <div>
                  <div class="lore-quote" style="border-left-width:2px;font-size:0.78rem;">${escapeHtml(j.text)}</div>
                  <div class="muted" style="font-size:11px;margin-top:2px;">${escapeHtml(j.ts)}</div>
                </div>
              </div>
            `,
                  )
                  .join("")
          }
        </div>
      </div>
    `;
  }

  function renderRulesView() {
    const el = document.getElementById("view-rules");
    if (!el) return;
    const hasPin = Boolean(state.security && state.security.pinHash);
    const rulesJson = escapeHtml(JSON.stringify(getRuleset(), null, 2));

    const allCreatures = [
      ...(getRuleset().locations || []).flatMap((l) =>
        (l.encounters || []).filter((e) => e.type === "monster" && e.image),
      ),
      ...Object.values(LOCATION_BOSSES),
    ];
    const discovered = Array.isArray(state.discoveredCreatures)
      ? state.discoveredCreatures
      : [];

    el.innerHTML = `
      <div class="card">
        <h3 class="card-title">📖 Bestiário (${discovered.length}/${allCreatures.length})</h3>
        <div class="bestiary-grid">
          ${allCreatures
            .map((c) => {
              const seen = discovered.includes(c.title);
              return `
              <div class="bestiary-item ${seen ? "" : "locked"}">
                <img src="${escapeHtml(c.image)}" alt="${seen ? escapeHtml(c.title) : "???"}" loading="lazy" />
                <div class="bestiary-name">${seen ? escapeHtml(c.title) : "???"}</div>
              </div>
            `;
            })
            .join("")}
        </div>
      </div>

      <div class="card">
        <h3 class="card-title">Guia Rápido (v7)</h3>
        <ul class="rules-list">
          <li><strong>Profundidade & Chefes:</strong> o Chefe só desperta na profundidade máxima (T1: 1 • T2–T3: 2 • T4: 3) após atingir a cota de abates. Derrotá-lo limpa o local.</li>
          <li><strong>Taverna:</strong> Loja, Rumor e Contratos só ficam disponíveis na Taverna. O custo de volta é <code>Tier × 4 GP</code>.</li>
          <li><strong>XP:</strong> só é ganho em testes (combate, armadilhas e eventos de rolagem).</li>
          <li><strong>Aposentadoria:</strong> meta padrão de <code>200 GP</code>. Heróis aposentados ficam bloqueados para novas runs.</li>
        </ul>
        <button type="button" class="btn btn-secondary btn-sm" style="margin-top:10px;" data-action="toggle-sound">
          ${state.soundEnabled ? "🔊 Som: Ligado" : "🔇 Som: Desligado"}
        </button>
      </div>

      <div class="card">
        <h3 class="card-title">Segurança Local (PIN)</h3>
        <p class="muted" style="margin-bottom:10px;">Status: <strong>${hasPin ? "Ativo (SHA-256)" : "Desativado"}</strong></p>
        <div class="field-row" style="margin-bottom:8px;">
          <input type="password" id="new-pin-input" maxlength="4" inputmode="numeric" placeholder="PIN de 4 dígitos" />
          <button type="button" class="btn btn-primary" data-action="save-pin">Definir PIN</button>
        </div>
        ${hasPin ? '<button type="button" class="btn btn-danger btn-sm" data-action="remove-pin">Remover PIN</button>' : ""}
      </div>

      <div class="card">
        <h3 class="card-title">Backup & Privacidade (AES-GCM 256-bit)</h3>
        <input type="password" id="backup-password" placeholder="Senha para criptografar/descriptografar (opcional)" style="margin-bottom:8px;" />
        <div class="btn-row" style="margin-bottom:8px;">
          <button type="button" class="btn btn-secondary btn-sm" data-action="export-json">Exportar JSON</button>
          <button type="button" class="btn btn-primary btn-sm" data-action="export-encrypted">Exportar AES-GCM</button>
        </div>
        <label class="btn btn-secondary btn-block btn-sm" style="cursor:pointer;">
          📥 Importar Backup (JSON ou AES-GCM)
          <input type="file" id="import-backup-file" accept=".json,application/json" style="display:none;" />
        </label>
      </div>

      <div class="card">
        <h3 class="card-title">Pacote de Locais & Encontros (JSON)</h3>
        <textarea id="ruleset-editor" spellcheck="false">${rulesJson}</textarea>
        <div class="btn-row" style="margin-top:8px;">
          <button type="button" class="btn btn-primary btn-sm" data-action="apply-ruleset">Aplicar Pacote</button>
          <button type="button" class="btn btn-secondary btn-sm" data-action="reset-ruleset">Restaurar Padrão</button>
        </div>
      </div>

      <div class="card">
        <h3 class="card-title">Gerenciar Partida</h3>
        <div class="btn-row">
          <button type="button" class="btn btn-secondary" data-action="open-onboarding">Nova Run</button>
          <button type="button" class="btn btn-danger" data-action="hard-reset">Resetar Tudo</button>
        </div>
      </div>
    `;
  }

  function renderAll() {
    const views = [
      ["play", renderPlayView],
      ["gear", renderGearView],
      ["journal", renderJournalView],
      ["rules", renderRulesView],
    ];

    for (const [name, fn] of views) {
      const sec = document.getElementById(`view-${name}`);
      if (sec) sec.classList.toggle("active", state.activeView === name);
      try {
        fn();
      } catch (err) {
        showRuntimeError(`Erro ao renderizar aba "${name}": ${err.message}`);
      }
    }

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === state.activeView);
    });

    const lockBtn = document.getElementById("header-lock-btn");
    if (lockBtn)
      lockBtn.style.display =
        state.security && state.security.pinHash ? "inline-flex" : "none";
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // =========================================================================
  // OVERLAYS
  // =========================================================================
  function openOverlay(id) {
    if (id === "onboarding-overlay") renderOnboardingHeroes();
    document.getElementById(id)?.classList.add("active");
  }
  function closeOverlay(id) {
    document.getElementById(id)?.classList.remove("active");
  }

  function openLevelUpModal() {
    const box = document.getElementById("levelup-content");
    if (!box) return;
    const pool = [...LEVEL_PERKS].sort(() => Math.random() - 0.5).slice(0, 2);
    box.innerHTML = `
      <div class="modal-center" style="display:flex;flex-direction:column;gap:10px;">
        <div style="font-size:36px">⬆️</div>
        <h2 id="levelup-title">Nível ${state.player.level}!</h2>
        <p class="muted">Escolha 1 melhoria para continuar sua jornada:</p>
        <div class="item-list" style="width:100%">
          ${pool
            .map(
              (p) => `
            <button type="button" class="btn btn-secondary btn-block" style="flex-direction:column;align-items:flex-start;text-align:left;padding:12px;" data-action="pick-perk" data-id="${p.id}">
              <strong>${escapeHtml(p.title)}</strong>
              <span class="muted">${escapeHtml(p.desc)}</span>
            </button>
          `,
            )
            .join("")}
        </div>
      </div>
    `;
    openOverlay("levelup-overlay");
  }

  function openEndRunModal() {
    const box = document.getElementById("endrun-content");
    if (!box) return;
    const isWin = state.runEnded === "retired";
    box.innerHTML = `
      <div class="modal-center" style="display:flex;flex-direction:column;gap:10px;">
        <div style="font-size:40px">${isWin ? "🏆" : "💀"}</div>
        <h2>${isWin ? "Aposentadoria Lendária!" : "Fim de Jogo"}</h2>
        <p class="muted">
          ${
            isWin
              ? `${escapeHtml(state.player.name)} sobreviveu e se aposentou no Nível ${state.player.level} com ${state.player.gp} GP!`
              : `${escapeHtml(state.player.name)} caiu em ${escapeHtml(getLocation().name)} no turno ${state.turn}.`
          }
        </p>
        <p class="muted">Seed: <strong>${escapeHtml(state.seed)}</strong></p>
        <div class="hud-grid" style="width:100%">
          <div class="stat-box"><span class="stat-label">Nível</span><span class="stat-value">${state.player.level}</span></div>
          <div class="stat-box"><span class="stat-label">GP Total</span><span class="stat-value stat-gp">${state.stats.totalGpEarned}</span></div>
          <div class="stat-box"><span class="stat-label">Chefes</span><span class="stat-value stat-bonus">${state.stats.bossesDefeated || 0}</span></div>
        </div>
        <button type="button" class="btn btn-primary btn-block" data-action="open-onboarding">Iniciar Nova Run</button>
        <button type="button" class="btn btn-secondary btn-block" data-action="close-endrun">Ver Diário</button>
      </div>
    `;
    openOverlay("endrun-overlay");
  }

  function updatePinDots() {
    document
      .querySelectorAll("#pin-dots span")
      .forEach((d, idx) =>
        d.classList.toggle("filled", idx < pinBuffer.length),
      );
  }

  async function submitPinDigit(digit) {
    if (pinBuffer.length >= 4) return;
    pinBuffer += digit;
    updatePinDots();
    const errEl = document.getElementById("pin-error");
    if (errEl) errEl.textContent = "";

    if (pinBuffer.length === 4) {
      const h = await sha256(pinBuffer);
      if (h === state.security.pinHash) {
        appLocked = false;
        pinBuffer = "";
        updatePinDots();
        closeOverlay("pin-overlay");
        showToast("Desbloqueado!");
      } else {
        if (errEl) errEl.textContent = "PIN incorreto.";
        pinBuffer = "";
        setTimeout(updatePinDots, 180);
      }
    }
  }

  function downloadFile(content, filename) {
    const blob = new Blob([content], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // =========================================================================
  // DELEGAÇÃO CENTRALIZADA DE EVENTOS
  // =========================================================================
  document.addEventListener("click", async (event) => {
    const navBtn = event.target.closest("[data-view]");
    if (navBtn) {
      state.activeView = navBtn.dataset.view;
      persistState();
      renderAll();
      return;
    }

    const actionEl = event.target.closest("[data-action]");
    if (!actionEl) return;

    const action = actionEl.dataset.action;
    try {
      switch (action) {
        case "explore":
          exploreLocation(false);
          break;
        case "push-deeper":
          exploreLocation(true);
          break;
        case "camp":
          returnToCamp();
          break;
        case "travel-town":
          travelToTown();
          break;
        case "rumor":
          buyRumor();
          break;
        case "accept-bounty":
          acceptBounty(actionEl.dataset.id);
          break;
        case "event-choice":
          resolveEventChoice(Number(actionEl.dataset.index));
          break;
        case "attack":
          attackMonster();
          break;
        case "roll-damage":
          rollDamage();
          break;
        case "resolve-trap":
          resolveTrap();
          break;
        case "resolve-simple":
          resolveSimpleEncounter();
          break;
        case "flee":
          fleeCombat();
          break;
        case "dismiss-encounter":
          dismissEncounter();
          break;
        case "toggle-lore":
          if (state.encounter) {
            state.encounter.showLore = !state.encounter.showLore;
            renderPlayView();
          }
          break;
        case "select-hero": {
          const hiddenInput = document.getElementById("ob-class");
          if (hiddenInput && CLASSES[actionEl.dataset.id]) {
            hiddenInput.value = actionEl.dataset.id;
            playSfx("dice");
            haptic(15);
            renderOnboardingHeroes();
          }
          break;
        }
        case "buy-item":
          buyItem(actionEl.dataset.id);
          break;
        case "use-item":
          useInventoryItem(actionEl.dataset.id);
          break;
        case "travel":
          travelTo(actionEl.dataset.id);
          break;
        case "retire":
          retireHero();
          break;
        case "pick-perk":
          pickLevelPerk(actionEl.dataset.id);
          break;
        case "toggle-sound":
          state.soundEnabled = !state.soundEnabled;
          persistState();
          if (state.soundEnabled) playSfx("gold");
          showToast(state.soundEnabled ? "Som ligado!" : "Som desligado.");
          renderRulesView();
          break;
        case "set-gear-tab":
          state.gearTab = actionEl.dataset.value;
          persistState();
          renderGearView();
          break;
        case "print-journal":
          window.print();
          break;
        case "open-onboarding":
          closeOverlay("endrun-overlay");
          openOverlay("onboarding-overlay");
          break;
        case "close-endrun":
          closeOverlay("endrun-overlay");
          state.activeView = "journal";
          renderAll();
          break;
        case "cancel-modal":
          closeOverlay("endrun-overlay");
          break;
        case "reload-app":
          window.location.reload();
          break;
        case "hard-reset": {
          const box = document.getElementById("endrun-content");
          if (!box) return;
          box.innerHTML = `
            <div class="modal-center" style="display:flex;flex-direction:column;gap:10px;">
              <div style="font-size:32px">⚠️</div>
              <h2>Resetar Tudo?</h2>
              <p class="muted">Isso apagará permanentemente todo o progresso salvo neste dispositivo.</p>
              <div class="combat-actions" style="width:100%">
                <button type="button" class="btn btn-danger" data-action="confirm-hard-reset">Apagar Tudo</button>
                <button type="button" class="btn btn-secondary" data-action="cancel-modal">Cancelar</button>
              </div>
            </div>
          `;
          openOverlay("endrun-overlay");
          break;
        }
        case "confirm-hard-reset":
          localStorage.removeItem(STORAGE_KEY);
          window.location.reload();
          break;
        case "lock-app":
          if (state.security.pinHash) {
            appLocked = true;
            pinBuffer = "";
            updatePinDots();
            openOverlay("pin-overlay");
          }
          break;
        case "pin-digit":
          await submitPinDigit(actionEl.dataset.value);
          break;
        case "pin-clear":
          pinBuffer = "";
          updatePinDots();
          break;
        case "pin-back":
          pinBuffer = pinBuffer.slice(0, -1);
          updatePinDots();
          break;
        case "save-pin": {
          const val = (
            document.getElementById("new-pin-input")?.value || ""
          ).trim();
          if (!/^\d{4}$/.test(val)) {
            showToast("O PIN deve ter exatamente 4 dígitos.");
            return;
          }
          state.security.pinHash = await sha256(val);
          persistState();
          showToast("PIN configurado com sucesso!");
          renderAll();
          break;
        }
        case "remove-pin":
          state.security.pinHash = null;
          appLocked = false;
          persistState();
          showToast("PIN removido.");
          renderAll();
          break;
        case "export-json":
          downloadFile(
            JSON.stringify(state, null, 2),
            `korg-play-backup-${Date.now()}.json`,
          );
          showToast("Backup JSON baixado!");
          break;
        case "export-encrypted": {
          const pwd = document.getElementById("backup-password")?.value || "";
          if (pwd.length < 4) {
            showToast("Digite uma senha (mín. 4 caracteres).");
            return;
          }
          const enc = await encryptBackup(JSON.stringify(state), pwd);
          downloadFile(enc, `korg-play-backup-enc-${Date.now()}.json`);
          showToast("Backup AES-GCM baixado!");
          break;
        }
        case "apply-ruleset": {
          const raw = document.getElementById("ruleset-editor")?.value || "";
          const parsed = JSON.parse(raw);
          if (!Array.isArray(parsed.locations) || !Array.isArray(parsed.shop)) {
            throw new Error('JSON precisa conter arrays "locations" e "shop".');
          }
          state.customRuleset = parsed;
          if (!parsed.locations.some((l) => l.id === state.player.locationId)) {
            state.player.locationId = parsed.locations[0].id;
          }
          persistState();
          showToast("Pacote customizado aplicado!");
          renderAll();
          break;
        }
        case "reset-ruleset":
          state.customRuleset = null;
          persistState();
          showToast("Pacote padrão restaurado.");
          renderAll();
          break;
      }
    } catch (err) {
      showToast(`Erro: ${err.message}`);
    }
  });

  document.addEventListener("change", async (event) => {
    if (event.target && event.target.id === "import-backup-file") {
      const file = event.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        let dataStr = text;
        if (text.includes("korgplay-encrypted-v1")) {
          const pwd = document.getElementById("backup-password")?.value || "";
          if (!pwd) {
            showToast(
              "Digite a senha do backup no campo acima antes de importar.",
            );
            event.target.value = "";
            return;
          }
          dataStr = await decryptBackup(text, pwd);
        }
        const parsed = JSON.parse(dataStr);
        state = mergeDefaults(parsed, createDefaultState());
        persistState();
        showToast("Backup importado com sucesso!");
        renderAll();
      } catch (err) {
        showToast(`Falha ao importar: ${err.message}`);
      } finally {
        event.target.value = "";
      }
    }
  });

  document
    .getElementById("onboarding-form")
    ?.addEventListener("submit", (event) => {
      event.preventDefault();
      startNewRun({
        name: document.getElementById("ob-name")?.value,
        classId: document.getElementById("ob-class")?.value,
        traitId: document.getElementById("ob-trait")?.value,
        hp: document.getElementById("ob-hp")?.value,
        goal: document.getElementById("ob-goal")?.value,
        seed: document.getElementById("ob-seed")?.value,
        mode: document.getElementById("ob-ruleset")?.value,
      });
    });

  // =========================================================================
  // PWA: INSTALL PROMPT & SERVICE WORKER
  // =========================================================================
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    const btn = document.getElementById("install-btn");
    if (btn) btn.style.display = "inline-flex";
  });

  document
    .getElementById("install-btn")
    ?.addEventListener("click", async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      if (outcome === "accepted") {
        const btn = document.getElementById("install-btn");
        if (btn) btn.style.display = "none";
        showToast("Korg Play instalado!");
      }
    });

  window.addEventListener("load", () => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("./sw.js")
        .then((reg) => reg.update())
        .catch(() => {});
    }
  });

  window.addEventListener("error", (event) => {
    showRuntimeError(event.message || "Exceção de script.");
  });

  // =========================================================================
  // INICIALIZAÇÃO
  // =========================================================================
  renderAll();
  if (appLocked) openOverlay("pin-overlay");
  else if (!state.onboarded) openOverlay("onboarding-overlay");
  else if (state.pendingLevelUps > 0) openLevelUpModal();
})();
