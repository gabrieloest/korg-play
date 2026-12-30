(() => {
  "use strict";

  const STORAGE_KEY = "korg_play_state_v1";
  const SCHEMA_VERSION = 2;

  const CLASSES = {
    warrior: {
      name: "Guerreiro",
      desc: "+2 HP máx. e +1 ataque natural (não empilha com arma).",
    },
    rogue: {
      name: "Ladino",
      desc: "+1 em esquiva de armadilhas e 1 fuga grátis por local.",
    },
    cleric: {
      name: "Clérigo",
      desc: "+1 HP extra em santuários e inicia com +1 Poção.",
    },
    hunter: {
      name: "Caçador",
      desc: "+25% GP em tesouros/saques e -2 HP máx.",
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
      desc: "-2 HP máx., mas 6 natural no ataque causa +2 dano.",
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
      desc: "Soma +1 em todas as rolagens de ataque.",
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

  // =========================================================================
  // PACOTE PADRÃO EQUILIBRADO (8 LOCAIS + 48 ENCONTROS + LOJA REAJUSTADA)
  // =========================================================================
  const DEFAULT_RULESET = {
    name: "Padrão Equilibrado Korg Play (v2)",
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
        desc: "+1 acerto / +4 dano (ótimo impacto contra alvos resistentes).",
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
        desc: "+3 acerto / +5 dano (arma lendária de fim de jogo).",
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
            title: "Trilha de Pegadas",
            desc: "Pegadas recentes levam a uma clareira vazia. Você avança com cautela.",
            gp: 0,
            hp: 0,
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
            desc: "Olhos amarelos brilham no mato com uma adaga curva.",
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
            desc: "O predador rosna e salta entre os arbustos secos.",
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
            desc: "Ossos secos se erguem empunhando uma lança lascada.",
            target: 4,
            hp: 5,
            dmg: 2,
            gp: 18,
            xp: 18,
          },
          {
            type: "event",
            title: "Epitáfio Antigo",
            desc: "Você decifra um aviso na parede e evita um corredor ruim.",
            gp: 6,
            hp: 0,
          },
          {
            type: "monster",
            title: "Rato Gigante",
            desc: "Um roedor do tamanho de um cão protege seu ninho.",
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
            desc: "Ele atira pedras e gira uma picareta enferrujada.",
            target: 4,
            hp: 5,
            dmg: 3,
            gp: 20,
            xp: 20,
          },
          {
            type: "monster",
            title: "Aranha das Cavernas",
            desc: "Ela desce do teto em um fio espesso de teia.",
            target: 5,
            hp: 6,
            dmg: 3,
            gp: 25,
            xp: 24,
          },
          {
            type: "event",
            title: "Carrinho de Suprimentos",
            desc: "Você encontra um cantil lacrado e moedas de pagamento.",
            gp: 12,
            hp: 2,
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
            desc: "Uma língua viscosa tenta arrastar você para o charco.",
            target: 4,
            hp: 6,
            dmg: 3,
            gp: 22,
            xp: 22,
          },
          {
            type: "event",
            title: "Ervas Medicinais",
            desc: "Você colhe folhas amargas que estancam cortes.",
            hp: 3,
            gp: 0,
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
            desc: "Um cadáver inchado se ergue da água turva.",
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
            desc: "Arrastando uma placa de ferro, ele avança sem parar.",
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
            desc: "A temperatura cai enquanto garras etéreas surgem.",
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
            title: "Grimório Rasgado",
            desc: "Você separa páginas intactas de alto valor.",
            gp: 15,
            hp: 0,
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
            desc: "A estátua ganha vida com um estrondo grave.",
            target: 5,
            hp: 8,
            dmg: 4,
            gp: 35,
            xp: 30,
          },
          {
            type: "event",
            title: "Poço de Mana",
            desc: "Energia azul envolve seu corpo e recupera vitalidade.",
            hp: 5,
            gp: 0,
          },
          {
            type: "monster",
            title: "Gárgula de Pedra",
            desc: "Asas se abrem e ela mergulha do teto em sua direção.",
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
            desc: "Sua espada pesada ecoa contra a armadura escura.",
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
            desc: "Dois brutamontes bloqueiam a ponte de pedra.",
            target: 5,
            hp: 10,
            dmg: 4,
            gp: 48,
            xp: 38,
          },
          {
            type: "event",
            title: "Ferreiro Cativo",
            desc: "Libertado, ele entrega moedas e conserta suas tiras.",
            gp: 20,
            hp: 3,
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
            desc: "Chamas escapam de sua mandíbula quando ele ataca.",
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
            desc: "A criatura ergue uma maça em brasa para esmagar você.",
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
            desc: "Você encontra um atalho repleto de oferendas deixadas.",
            gp: 30,
            hp: 0,
          },
        ],
      },
    ],
  };

  // =========================================================================
  // ESTADO DEFENSIVO & VERSIONADO
  // =========================================================================
  function createDefaultState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      onboarded: false,
      activeView: "play",
      gearTab: "inventory",
      rulesetMode: "standard",
      customRuleset: null,
      player: {
        name: "Korg",
        classId: "warrior",
        traitId: "none",
        level: 1,
        xp: 0,
        nextLevelXp: 40,
        permAtkBonus: 0,
        permDodgeBonus: 0,
        shopDiscountPct: 0,
        freeEscapeUsedInLoc: false,
        hp: 12,
        maxHp: 12,
        gp: 20,
        goalGp: 100,
        locationId: "forest",
        exploreBonus: 0,
        shieldActive: 0,
        luckyCoinActive: false,
      },
      pendingLevelUps: 0,
      inventory: [{ id: "potion_small", qty: 1 }],
      equipment: {
        weaponId: null,
        armorId: null,
      },
      encounter: null,
      lastRoll: {
        value: null,
        total: null,
        detail: "Pronto para rolar 1d6",
      },
      turn: 1,
      stats: {
        enemiesDefeated: 0,
        totalGpEarned: 20,
        highestRoll: 0,
        explorations: 0,
        trapsTriggered: 0,
      },
      journal: [],
      runEnded: null,
      security: {
        pinHash: null,
      },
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
        if (key in defaults) {
          out[key] = mergeDefaults(target[key], defaults[key]);
        } else {
          out[key] = target[key];
        }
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

  function persistState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      showRuntimeError(`Falha ao salvar no localStorage: ${err.message}`);
    }
  }

  // =========================================================================
  // HELPERS DE REGRAS, DADOS, XP & LOJA
  // =========================================================================
  function getRuleset() {
    return state.customRuleset || DEFAULT_RULESET;
  }

  function getLocation(id = state.player.locationId) {
    const locs = getRuleset().locations || DEFAULT_RULESET.locations;
    return locs.find((l) => l.id === id) || locs[0];
  }

  function getShopItem(id) {
    const shop = getRuleset().shop || DEFAULT_RULESET.shop;
    return shop.find((i) => i.id === id) || null;
  }

  function getItemCost(item) {
    const disc = Math.min(30, state.player.shopDiscountPct || 0);
    return Math.max(1, Math.round(item.cost * (1 - disc / 100)));
  }

  function getWeaponDmgBonus() {
    let equipDmg = 0;
    if (state.equipment.weaponId) {
      const item = getShopItem(state.equipment.weaponId);
      equipDmg = item ? (item.dmgBonus ?? item.bonus ?? 0) : 0;
    }
    const classNatural = state.player.classId === "warrior" ? 1 : 0;
    return Math.max(equipDmg, classNatural) + (state.player.permAtkBonus || 0);
  }

  function getArmorBonus() {
    if (!state.equipment.armorId) return 0;
    const item = getShopItem(state.equipment.armorId);
    return item ? item.bonus || 0 : 0;
  }

  function getDodgeBonus() {
    const classDodge = state.player.classId === "rogue" ? 1 : 0;
    return classDodge + (state.player.permDodgeBonus || 0);
  }

  function roll1d6() {
    return Math.floor(Math.random() * 6) + 1;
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
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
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
    const dieEl = document.getElementById("active-die");
    if (dieEl) {
      dieEl.classList.remove("rolling");
      void dieEl.offsetWidth;
      dieEl.classList.add("rolling");
    }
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
    if (state.player.classId === "hunter") {
      finalAmount = Math.round(finalAmount * 1.25);
    }
    if (isTreasure && state.player.traitId === "greedy") {
      finalAmount += 3;
    }
    state.player.gp += finalAmount;
    state.stats.totalGpEarned += finalAmount;
    return finalAmount;
  }

  function gainXp(amount) {
    if (amount <= 0 || state.runEnded) return;
    state.player.xp += amount;
    while (state.player.xp >= state.player.nextLevelXp) {
      state.player.xp -= state.player.nextLevelXp;
      state.player.level += 1;
      state.player.nextLevelXp = state.player.level * 40;
      state.pendingLevelUps += 1;
      addJournal(
        `⬆️ Subiu para o Nível ${state.player.level}! Escolha uma melhoria.`,
        "treasure",
      );
    }
    if (state.pendingLevelUps > 0) {
      openLevelUpModal();
    }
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
      openEndRunModal();
    }
    return { dmg, absorbedNote };
  }

  function healPlayer(amount, label = "cura") {
    const before = state.player.hp;
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + amount);
    const healed = state.player.hp - before;
    addJournal(`Recuperou ${healed} HP (${label}).`, "success");
    return healed;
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
  function exploreLocation() {
    if (state.runEnded || state.encounter) return;
    const loc = getLocation();
    const raw = roll1d6();
    const bonus = state.player.exploreBonus || 0;
    const total = Math.min(6, Math.max(1, raw + bonus));
    state.player.exploreBonus = 0;
    state.turn += 1;
    state.stats.explorations += 1;

    const encIndex = (total - 1) % loc.encounters.length;
    const template = loc.encounters[encIndex];
    const diffMod = state.rulesetMode === "hardcore" ? 1 : 0;

    state.encounter = {
      ...template,
      target: template.target
        ? Math.min(6, template.target + diffMod)
        : undefined,
      currentHp: template.hp || 0,
      maxHp: template.hp || 0,
      resolved: false,
    };

    const bonusTxt = bonus > 0 ? ` (+${bonus} tocha)` : "";
    animateDie(
      raw,
      total,
      `Exploração em ${loc.name}: ${raw}${bonusTxt} → ${template.title}`,
    );
    addJournal(
      `Exploração (${raw}${bonusTxt}) em ${loc.name}: encontrou ${template.title}.`,
      template.type,
    );
    gainXp(5);

    persistState();
    renderAll();
  }

  function attackMonster() {
    const enc = state.encounter;
    if (!enc || enc.type !== "monster" || enc.resolved || state.runEnded)
      return;

    const raw = roll1d6();
    const wBonus = getWeaponDmgBonus();
    const total = raw + wBonus;
    const target = enc.target;
    state.turn += 1;

    let hit = total > target;
    let usedCoin = false;
    if (total === target && state.player.luckyCoinActive) {
      hit = true;
      usedCoin = true;
      state.player.luckyCoinActive = false;
    }

    if (hit) {
      const dmgRoll = roll1d6();
      const wDmg = getWeaponDmgBonus();
      let dmg = dmgRoll + wDmg;
      let critTxt = "";

      if (raw === 6 && state.player.traitId === "scarred") {
        dmg += 2;
        critTxt = " [Cicatriz +2!]";
      }

      enc.currentHp = Math.max(0, enc.currentHp - dmg);
      const coinTxt = usedCoin ? " [Moeda da Sorte!]" : "";

      animateDie(
        dmgRoll,
        total,
        `Acerto: ${raw}+${wBonus}=${total} vs ${target}${coinTxt} • Dano: d6(${dmgRoll})+${wDmg}=${dmg}${critTxt}`,
      );
      addJournal(
        `Ataque em ${enc.title}: Acerto (${raw}+${wBonus}=${total} vs ${target}) → Dano d6(${dmgRoll})+${wDmg}=${dmg}${coinTxt}${critTxt}.`,
        "success",
      );

      if (enc.currentHp <= 0) {
        enc.resolved = true;
        const loot = gainGp(enc.gp || 10, false);
        const xpGain = enc.xp || 15;
        state.stats.enemiesDefeated += 1;
        addJournal(
          `Vitória sobre ${enc.title}! Saqueou +${loot} GP e +${xpGain} XP.`,
          "treasure",
        );
        showToast(`Vitória! +${loot} GP • +${xpGain} XP`);
        gainXp(xpGain);
      }
    } else {
      animateDie(
        raw,
        total,
        `Falha! ${raw} + ${wBonus} = ${total} vs ${target} — contra-ataque!`,
      );
      addJournal(
        `Errou ${enc.title} (${raw}+${wBonus}=${total} vs ${target}).`,
        "danger",
      );
      applyDamage(enc.dmg || 2, enc.title);
    }

    persistState();
    renderAll();
  }

  function resolveTrap() {
    const enc = state.encounter;
    if (!enc || enc.type !== "trap" || enc.resolved || state.runEnded) return;

    const raw = roll1d6();
    const dBonus = getDodgeBonus();
    const total = raw + dBonus;
    state.turn += 1;
    state.stats.trapsTriggered += 1;

    if (total >= (enc.target || 4)) {
      animateDie(
        raw,
        total,
        `Esquivou! ${raw}+${dBonus}=${total} ≥ ${enc.target || 4}`,
      );
      addJournal(
        `Evitou ${enc.title} (${raw}+${dBonus}=${total}) e ganhou +10 XP.`,
        "success",
      );
      showToast("Armadilha evitada! +10 XP");
      gainXp(10);
    } else {
      animateDie(
        raw,
        total,
        `Caiu na armadilha! (${raw}+${dBonus}=${total} < ${enc.target || 4})`,
      );
      applyDamage(enc.failDmg || 2, enc.title);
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
      showToast(`+${gained} GP coletados!`);
      addJournal(`${enc.title}: obteve +${gained} GP.`, "treasure");
    }
    if (enc.hp && enc.hp > 0) {
      const extra =
        enc.type === "shrine" && state.player.classId === "cleric" ? 1 : 0;
      const h = healPlayer(enc.hp + extra, enc.title);
      showToast(`+${h} HP recuperados!`);
    }
    if ((!enc.gp || enc.gp === 0) && (!enc.hp || enc.hp === 0)) {
      addJournal(`${enc.title}: seguiu adiante.`, "info");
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
    const item = getShopItem(itemId);
    if (!item) return;
    const finalCost = getItemCost(item);
    if (state.player.gp < finalCost) {
      showToast("Ouro (GP) insuficiente!");
      return;
    }
    state.player.gp -= finalCost;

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
      const h = healPlayer(item.value || 4, item.name);
      showToast(`Usou ${item.name}: +${h} HP!`);
    } else if (item.effect === "shield") {
      removeInventory(itemId, 1);
      state.player.shieldActive += item.value || 3;
      addJournal(
        `Ativou ${item.name}: bloqueia até ${item.value || 3} de dano.`,
        "success",
      );
      showToast(`Escudo mágico ativo (+${item.value || 3})!`);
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
    if (!dest || dest.id === state.player.locationId) return;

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

    state.player.locationId = dest.id;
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
    addJournal(
      `🏆 ${state.player.name} aposentou-se no Nível ${state.player.level} com ${state.player.gp} GP!`,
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
      addJournal(`Melhoria de Nível: +2 HP máximo.`, "success");
    } else if (perkId === "atk") {
      state.player.permAtkBonus += 1;
      addJournal(`Melhoria de Nível: +1 ataque permanente.`, "success");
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
      addJournal(`Melhoria de Nível: +1 em esquiva de armadilhas.`, "success");
    }
    state.pendingLevelUps -= 1;
    persistState();
    if (state.pendingLevelUps > 0) {
      openLevelUpModal();
    } else {
      closeOverlay("levelup-overlay");
    }
    renderAll();
  }

  function startNewRun(config = {}) {
    const prevPin = state.security.pinHash;
    const prevCustom = state.customRuleset;
    state = createDefaultState();
    state.security.pinHash = prevPin;
    state.customRuleset = prevCustom;
    state.onboarded = true;

    const classId = CLASSES[config.classId] ? config.classId : "warrior";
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
      Math.max(40, Number(config.goal) || 100),
    );
    state.rulesetMode = config.mode === "hardcore" ? "hardcore" : "standard";

    if (classId === "cleric") addInventory("potion_small", 1);
    if (traitId === "blessed") {
      addInventory("lucky_coin", 1);
      addInventory("amulet_ward", 1);
    }

    addJournal(
      `Início da jornada de ${state.player.name} (${CLASSES[classId].name}, Traço: ${TRAITS[traitId].name}) em ${getLocation().name}.`,
      "info",
    );
    persistState();
    closeOverlay("onboarding-overlay");
    closeOverlay("endrun-overlay");
    closeOverlay("levelup-overlay");
    renderAll();
  }

  // =========================================================================
  // RENDERIZAÇÃO RESILIENTE
  // =========================================================================
  function renderPlayView() {
    const el = document.getElementById("view-play");
    if (!el) return;
    const p = state.player;
    const loc = getLocation();
    const wBonus = getWeaponDmgBonus();
    const wDmg = getWeaponDmgBonus();
    const aBonus = getArmorBonus();
    const pct = Math.min(100, Math.round((p.gp / p.goalGp) * 100));
    const xpPct = Math.min(100, Math.round((p.xp / p.nextLevelXp) * 100));
    const canRetire = p.gp >= p.goalGp && !state.runEnded;
    const locs = getRuleset().locations || DEFAULT_RULESET.locations;
    const cls = CLASSES[p.classId] || CLASSES.warrior;

    const enc = state.encounter;
    let encounterHtml = "";

    if (enc) {
      const badgeLabel =
        {
          monster: "Monstro",
          trap: "Armadilha",
          treasure: "Tesouro",
          event: "Evento",
          shrine: "Santuário",
        }[enc.type] || "Encontro";

      let actionsHtml = "";
      if (!enc.resolved) {
        if (enc.type === "monster") {
          actionsHtml = `
            <div class="enemy-stats">
              <span class="enemy-chip">🎯 Alvo: ${enc.target}+</span>
              <span class="enemy-chip">❤️ HP: ${enc.currentHp}/${enc.maxHp}</span>
              <span class="enemy-chip">⚔️ Dano: ${enc.dmg}</span>
              <span class="enemy-chip">🪙 Saque: ${enc.gp} GP</span>
            </div>
            <div class="btn-row">
              <button type="button" class="btn btn-accent" data-action="attack">Atacar (1d6+${wBonus} / d6+${wDmg})</button>
              <button type="button" class="btn btn-secondary" data-action="flee">Recuar</button>
            </div>
          `;
        } else if (enc.type === "trap") {
          const dBonus = getDodgeBonus();
          actionsHtml = `
            <div class="enemy-stats">
              <span class="enemy-chip">🎯 Esquiva: ${enc.target}+</span>
              <span class="enemy-chip">💥 Falha: −${enc.failDmg} HP</span>
            </div>
            <button type="button" class="btn btn-accent btn-block" data-action="resolve-trap">Testar Esquiva (1d6+${dBonus})</button>
          `;
        } else {
          const btnTxt =
            enc.type === "treasure"
              ? `Coletar (+${enc.gp} GP)`
              : enc.type === "shrine"
                ? `Descansar (+${enc.hp} HP)`
                : "Continuar";
          actionsHtml = `<button type="button" class="btn btn-accent btn-block" data-action="resolve-simple">${btnTxt}</button>`;
        }
      } else {
        actionsHtml = `<button type="button" class="btn btn-success btn-block" data-action="dismiss-encounter">Continuar Exploração</button>`;
      }

      encounterHtml = `
        <div class="card encounter-card type-${enc.type}">
          <span class="badge badge-${enc.type}">${badgeLabel}</span>
          <h3 class="encounter-title">${escapeHtml(enc.title)}</h3>
          <p class="encounter-desc">${escapeHtml(enc.desc)}</p>
          ${actionsHtml}
        </div>
      `;
    } else {
      encounterHtml = `
        <div class="card">
          <p class="muted" style="margin-bottom: 10px;">
            <strong>${escapeHtml(loc.name)}</strong> — ${escapeHtml(loc.desc)}
          </p>
          <button type="button" class="btn btn-accent btn-block" data-action="explore" ${state.runEnded ? "disabled" : ""}>
            🎲 Explorar (Rolar 1d6)
          </button>
        </div>
      `;
    }

    el.innerHTML = `
      <div class="card">
        <div class="hud-grid">
          <div class="stat-box">
            <span class="stat-label">Vida</span>
            <span class="stat-value stat-hp">${p.hp}/${p.maxHp}</span>
          </div>
          <div class="stat-box">
            <span class="stat-label">Ouro (GP)</span>
            <span class="stat-value stat-gp">${p.gp}</span>
          </div>
          <div class="stat-box">
            <span class="stat-label">Bônus</span>
            <span class="stat-value stat-bonus">+${wBonus} / -${aBonus}</span>
          </div>
        </div>
        <div class="progress-wrap">
          <div class="progress-label">
            <span>Aposentadoria • ${escapeHtml(p.name)} (${escapeHtml(cls.name)})</span>
            <span>${p.gp} / ${p.goalGp} GP (${pct}%)</span>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>
        <div class="progress-wrap">
          <div class="progress-label">
            <span>Nível ${p.level} • XP</span>
            <span>${p.xp} / ${p.nextLevelXp} XP</span>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${xpPct}%; background:#38bdf8;"></div></div>
        </div>
        ${canRetire ? `<button type="button" class="btn btn-success btn-block" style="margin-top:10px" data-action="retire">🏆 Aposentar-se com ${p.gp} GP</button>` : ""}
        <div class="location-bar">
          <span>📍 <strong>${escapeHtml(loc.name)}</strong>${p.exploreBonus > 0 ? ` • 🔦 +${p.exploreBonus}` : ""}${p.shieldActive > 0 ? ` • 🛡️ ${p.shieldActive}` : ""}${p.luckyCoinActive ? " • 🪙 Sorte" : ""}</span>
          <span class="badge badge-neutral">Turno ${state.turn}</span>
        </div>
      </div>

      <div class="dice-stage">
        <div id="active-die" class="die">${state.lastRoll.value ?? "•"}</div>
        <div class="dice-info">
          <p class="dice-result-line">${state.lastRoll.value ? `Última rolagem: ${state.lastRoll.value}` : "Dado 1d6"}</p>
          <p class="dice-detail">${escapeHtml(state.lastRoll.detail)}</p>
        </div>
      </div>

      ${encounterHtml}

      <div class="card">
        <h3 class="card-title">Viajar para outro local</h3>
        <div class="item-list">
          ${locs
            .filter((l) => l.id !== loc.id)
            .map(
              (l) => `
            <div class="item-row">
              <div class="item-meta">
                <p class="item-name">${escapeHtml(l.name)} <span class="badge badge-neutral">Nív. ${l.tier}</span></p>
                <p class="item-desc">${escapeHtml(l.desc)}</p>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" data-action="travel" data-id="${escapeHtml(l.id)}">
                ${l.travelCost} GP
              </button>
            </div>
          `,
            )
            .join("")}
        </div>
      </div>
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
        ? `<p class="muted">Sua mochila está vazia. Visite a aba Loja para se equipar.</p>`
        : state.inventory
            .map((entry) => {
              const item = getShopItem(entry.id);
              if (!item) return "";
              return `
            <div class="item-row">
              <div class="item-meta">
                <p class="item-name">${escapeHtml(item.name)} <span class="badge badge-neutral">x${entry.qty}</span></p>
                <p class="item-desc">${escapeHtml(item.desc)}</p>
              </div>
              <button type="button" class="btn btn-accent btn-sm" data-action="use-item" data-id="${escapeHtml(item.id)}">Usar</button>
            </div>
          `;
            })
            .join("");

    const shopHtml = shop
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
        <button type="button" class="sub-tab ${state.gearTab === "shop" ? "active" : ""}" data-action="set-gear-tab" data-value="shop">🛒 Loja (${state.player.gp} GP)</button>
      </div>

      <div class="card">
        <h3 class="card-title">Equipamento Ativo <span class="muted">sem empilhamento${disc > 0 ? ` • −${disc}%` : ""}</span></h3>
        <div class="field-row">
          <div class="card-elevated">
            <span class="stat-label">Arma</span>
            <p class="item-name" style="margin-top:4px">
              ${
                weapon
                  ? `${escapeHtml(weapon.name)} (+${weapon.bonus} ac / +${weapon.dmgBonus ?? weapon.bonus} dn)`
                  : state.player.classId === "warrior"
                    ? "Natural Guerreiro (+1 ac / +1 dn)"
                    : "Nenhuma (+0 / +0)"
              }
            </p>
          </div>
          <div class="card-elevated">
            <span class="stat-label">Armadura</span>
            <p class="item-name" style="margin-top:4px">${armor ? `${escapeHtml(armor.name)} (-${armor.bonus})` : "Nenhuma (-0)"}</p>
          </div>
        </div>
      </div>

      <div class="card">
        <h3 class="card-title">${state.gearTab === "inventory" ? "Itens na Mochila" : "Mercador da Masmorra"}</h3>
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

    el.innerHTML = `
      <div class="card">
        <h3 class="card-title">
          <span>Estatísticas (${escapeHtml(state.player.name)})</span>
          <button type="button" class="btn btn-secondary btn-sm no-print" data-action="print-journal">🖨️ Imprimir / PDF</button>
        </h3>
        <p class="muted" style="margin-bottom:8px;">Nível ${state.player.level} • ${escapeHtml(cls.name)} • Traço: ${escapeHtml(tr.name)}</p>
        <div class="hud-grid">
          <div class="stat-box">
            <span class="stat-label">Vitórias</span>
            <span class="stat-value">${s.enemiesDefeated}</span>
          </div>
          <div class="stat-box">
            <span class="stat-label">GP Total</span>
            <span class="stat-value stat-gp">${s.totalGpEarned}</span>
          </div>
          <div class="stat-box">
            <span class="stat-label">Maior Dado</span>
            <span class="stat-value stat-bonus">${s.highestRoll || "—"}</span>
          </div>
        </div>
        <p class="muted">Explorações: ${s.explorations} • Armadilhas: ${s.trapsTriggered} • Turno: ${state.turn}</p>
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
                  <div>${escapeHtml(j.text)}</div>
                  <div class="muted" style="font-size:11px">${escapeHtml(j.ts)}</div>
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

    el.innerHTML = `
      <div class="card">
        <h3 class="card-title">Guia Rápido (v2 Equilibrada)</h3>
        <ul class="rules-list">
          <li><strong>Exploração:</strong> role 1d6 no local atual para gerar um encontro e ganhar +5 XP.</li>
          <li><strong>Combate:</strong> role 1d6 + maior bônus de arma (ou natural de Guerreiro) + bônus permanente de nível.</li>
          <li><strong>Classes & Traços:</strong> escolhidos ao iniciar uma nova run, alterando HP, saques, esquiva e fugas.</li>
          <li><strong>Níveis:</strong> cada nível libera uma escolha entre +2 HP, +1 ataque, 10% desconto na loja ou +1 esquiva.</li>
        </ul>
      </div>

      <div class="card">
        <h3 class="card-title">Segurança Local (PIN)</h3>
        <p class="muted" style="margin-bottom:10px;">Status: <strong>${hasPin ? "Ativo (SHA-256)" : "Desativado"}</strong></p>
        <div class="field-row" style="margin-bottom:8px;">
          <input type="password" id="new-pin-input" maxlength="4" inputmode="numeric" placeholder="PIN de 4 dígitos" />
          <button type="button" class="btn btn-accent" data-action="save-pin">Definir PIN</button>
        </div>
        ${hasPin ? `<button type="button" class="btn btn-danger btn-sm" data-action="remove-pin">Remover PIN</button>` : ""}
      </div>

      <div class="card">
        <h3 class="card-title">Backup & Privacidade (AES-GCM 256-bit)</h3>
        <input type="password" id="backup-password" placeholder="Senha para criptografar/descriptografar (opcional)" style="margin-bottom:8px;" />
        <div class="btn-row" style="margin-bottom:8px;">
          <button type="button" class="btn btn-secondary btn-sm" data-action="export-json">Exportar JSON</button>
          <button type="button" class="btn btn-accent btn-sm" data-action="export-encrypted">Exportar AES-GCM</button>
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
          <button type="button" class="btn btn-accent btn-sm" data-action="apply-ruleset">Aplicar Pacote</button>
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
    if (lockBtn) {
      lockBtn.style.display =
        state.security && state.security.pinHash ? "inline-flex" : "none";
    }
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
    const el = document.getElementById(id);
    if (el) el.classList.add("active");
  }

  function closeOverlay(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove("active");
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
              ? `${escapeHtml(state.player.name)} sobreviveu às masmorras e se aposentou no Nível ${state.player.level} com ${state.player.gp} GP!`
              : `${escapeHtml(state.player.name)} caiu em ${escapeHtml(getLocation().name)} no turno ${state.turn}.`
          }
        </p>
        <div class="hud-grid" style="width:100%">
          <div class="stat-box"><span class="stat-label">Nível</span><span class="stat-value">${state.player.level}</span></div>
          <div class="stat-box"><span class="stat-label">GP Total</span><span class="stat-value stat-gp">${state.stats.totalGpEarned}</span></div>
          <div class="stat-box"><span class="stat-label">Turnos</span><span class="stat-value">${state.turn}</span></div>
        </div>
        <button type="button" class="btn btn-accent btn-block" data-action="open-onboarding">Iniciar Nova Run</button>
        <button type="button" class="btn btn-secondary btn-block" data-action="close-endrun">Ver Diário</button>
      </div>
    `;
    openOverlay("endrun-overlay");
  }

  function updatePinDots() {
    const dots = document.querySelectorAll("#pin-dots span");
    dots.forEach((d, idx) =>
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
          exploreLocation();
          break;
        case "attack":
          attackMonster();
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
        case "reload-app":
          window.location.reload();
          break;
        case "hard-reset":
          if (
            confirm(
              "Isso apagará todo o progresso salvo localmente. Continuar?",
            )
          ) {
            localStorage.removeItem(STORAGE_KEY);
            window.location.reload();
          }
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
          const pwd =
            document.getElementById("backup-password")?.value ||
            prompt("Digite a senha do backup:");
          if (!pwd) return;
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
  if (appLocked) {
    openOverlay("pin-overlay");
  } else if (!state.onboarded) {
    openOverlay("onboarding-overlay");
  } else if (state.pendingLevelUps > 0) {
    openLevelUpModal();
  }
})();
