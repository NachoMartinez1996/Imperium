var ImperiumEngine = (() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };

  // tools/browser-random.cjs
  var require_browser_random = __commonJS({
    "tools/browser-random.cjs"(exports) {
      exports.randomInt = function randomInt(max) {
        if (!Number.isSafeInteger(max) || max < 1 || max > 4294967296) throw RangeError("randomInt");
        const buf = new Uint32Array(1), ceiling = 4294967296 - 4294967296 % max;
        do {
          crypto.getRandomValues(buf);
        } while (buf[0] >= ceiling);
        return buf[0] % max;
      };
    }
  });

  // server/balance.cjs
  var require_balance = __commonJS({
    "server/balance.cjs"(exports, module) {
      var modes = ["Tierra", "Pa\xEDses ficticios", "Mundo aleatorio"];
      modes.push("Odisea");
      var planetNames = "Tierra Nerea Asteria Calisto Nix Boreal Caldera Liria Ceres \xC1mbar Aquila Draco N\xE1car Sirio Talasa Aridia Umbra Helios \xCDndigo Cronos Jano Lumen Aurora Zenith Bruma Ori\xF3n Umbriel Telesto Iris Argos Trit\xF3n \xD3nix \xC9ter Leda Arcturus Vela Tau N\xE9bula Prisma \xDAltima".split(" ");
      var nerea = "Vega Oris Altair Cyra Thera Elara Sion Kael Vesta Nyx Lyra Eos Talos Nova Argo".split(" ");
      var asteria = "Iria Kalos Corin Sura Doria Iskandar Eira Tracia Adras Myra H\xE9lade Pontos Samos Elide Trion".split(" ");
      var props = [
        ["H\xE1bitat", 300, 60, "\u{1F3E0}", "Vivienda", 200, 300],
        ["Mercado orbital", 750, 180, "\u{1F6D2}", "Comercio", 200, 300],
        ["Torre solar", 1500, 420, "\u2600\uFE0F", "Energ\xEDa", 200, 300],
        ["Casa modular", 130, 32, "\u{1F3E1}", "Vivienda", 180, 240],
        ["Residencia estudiantil", 480, 85, "\u{1F3D8}\uFE0F", "Vivienda", 245, 390],
        ["Complejo residencial", 2100, 390, "\u{1F3E2}", "Vivienda", 210, 405],
        ["Kiosco", 200, 58, "\u{1F3EA}", "Comercio", 160, 220],
        ["Galer\xEDa comercial", 1100, 225, "\u{1F6CD}\uFE0F", "Comercio", 250, 345],
        ["Centro de distribuci\xF3n", 3300, 680, "\u{1F4E6}", "Comercio", 235, 360],
        ["Posada", 390, 100, "\u{1F6CF}\uFE0F", "Turismo", 185, 275],
        ["Hotel", 1750, 340, "\u{1F3E8}", "Turismo", 230, 395],
        ["Resort orbital", 5600, 980, "\u{1FA90}", "Turismo", 240, 385],
        ["Taller", 570, 154, "\u{1F527}", "Industria", 182, 263],
        ["F\xE1brica", 2600, 550, "\u{1F3ED}", "Industria", 235, 365],
        ["Astillero", 7200, 1150, "\u{1F680}", "Industria", 220, 400],
        ["Parque e\xF3lico", 950, 225, "\u{1F32C}\uFE0F", "Energ\xEDa", 218, 325],
        ["Central de fusi\xF3n", 4300, 890, "\u26A1", "Energ\xEDa", 225, 350],
        ["Academia militar", 1250, 165, "\u{1F396}\uFE0F", "Formaci\xF3n", 195, 310],
        ["Planta solar", 400, 0, "\u{1F506}", "Energ\xEDa", 100, 100],
        ["Central hidroel\xE9ctrica", 2300, 0, "\u{1F30A}", "Energ\xEDa", 100, 100],
        ["Banco", 1100, 240, "\u{1F3E6}", "Finanzas", 200, 320],
        ["Centro de investigaci\xF3n", 1400, 0, "\u{1F52C}", "Investigaci\xF3n", 100, 100]
      ];
      var categories = [...new Set(props.map((p) => p[4]))];
      var levels = [
        { name: "F\xE1cil", first: 50, base: 60, extra: 8, neutral: 5, aiShare: 25, localShare: 15, odds: 42, deploy: 55, unit: 7, cost: 80, rent: 90, goal: 5e3, rental: 800 },
        { name: "Normal", first: 70, base: 120, extra: 15, neutral: 10, aiShare: 45, localShare: 30, odds: 28, deploy: 65, unit: 10, cost: 100, rent: 100, goal: 1e4, rental: 1500 },
        { name: "Dif\xEDcil", first: 90, base: 220, extra: 25, neutral: 18, aiShare: 60, localShare: 42, odds: 16, deploy: 75, unit: 14, cost: 130, rent: 110, goal: 18e3, rental: 2400 },
        { name: "Extremo", first: 120, base: 350, extra: 40, neutral: 30, aiShare: 75, localShare: 55, odds: 8, deploy: 85, unit: 20, cost: 170, rent: 120, goal: 3e4, rental: 3600 }
      ];
      var stage = (g) => g.number ?? (g.past?.length || 0) + 1;
      var levelAt = (n) => Math.floor((n - 1) / 10);
      var planet = (g) => g.mode === 3 || g.number ? planetNames[stage(g) - 1] : g.mode === 1 ? "Nerea" : modes[g.mode];
      var geography = (g) => g.mode === 3 ? Math.min(2, stage(g) - 1) : g.mode;
      function worldRules(n, level = levelAt(n)) {
        const r = levels[level], k = n - 1;
        const raise = (x) => Math.ceil(x * (1 + 0.2 * k + 0.025 * k * k));
        return {
          ...r,
          first: raise(r.first),
          base: raise(r.base),
          extra: raise(r.extra),
          neutral: raise(r.neutral),
          unit: r.unit + k + Math.floor(k * k / 30),
          cost: Math.round(r.cost * (1 + 0.08 * k + 2e-3 * k * k)),
          rent: r.rent + 3 * k + Math.floor(k * k / 14),
          workers: 4 + Math.floor(k / 5),
          sector: 20 + 2 * k,
          capital: 120 + 10 * k,
          goal: Math.round(r.goal * (1 + 0.3 * k + 0.03 * k * k)),
          rental: Math.round(r.rental * (1 + 0.08 * k + 3e-3 * k * k)),
          odds: Math.max(3, r.odds - Math.floor(k / 4)),
          shuttle: 1e3 * Math.round((100 + 30 * k + 7.5 * k * k) * (1 + 0.55 * level))
        };
      }
      var odysseyRules = planetNames.map((_, i) => worldRules(i + 1));
      var soloRules = levels.map((_, i) => worldRules(1, i));
      var rules = (g = s) => g.mode === 3 || g.number ? odysseyRules[stage(g) - 1] : soloRules[g.level];
      var propertyCost = (kind, r = rules()) => Math.round(props[kind][1] * r.cost / 100);
      var upgradePrice = (p, r = rules()) => Math.round(propertyCost(p.kind, r) * (p.level === 1 ? 0.6 : 1));
      var rentUnit = (kind, r = rules()) => Math.round(props[kind][2] * r.rent / 100);
      var rentIncome = (p, r = rules()) => Math.round(rentUnit(p.kind, r) * (p.level === 1 ? 100 : props[p.kind][p.level + 3]) / 100);
      var names = "Argentina|Brasil|Andes|M\xE9xico|Canad\xE1|Europa|Magreb|\xC1frica austral|Oriente|Siberia|India|China|Jap\xF3n|Ocean\xEDa|Indonesia".split("|");
      var points = [[364, 361], [419, 297], [311, 277], [261, 189], [228, 76], [570, 100], [544, 191], [611, 326], [682, 177], [817, 69], [774, 211], [859, 146], [961, 149], [940, 335], [883, 266]];
      var districts = ["Puerto", "Paso", "Torre", "Colonia", "Estaci\xF3n", "Valle", "Fuerte", "Villa", "Delta", "Refugio", "Bah\xEDa", "Cabo", "Puesto", "Mirador", "Base"];
      var roots = "Aro Bel Den Faro Galo Hara Iri Jurel Kala Loto Mora Nilo Orbe Pardo Quilla Riel Sur Tilo Ura Vido Yara Zafiro Olmo Sauce Remo Arce Zonda Roca Sal Tajo Laurel R\xEDo Marea Prado Nido Coral Cobre".split(" ");
      var settlementName = (n, i) => districts[i] + " " + roots[n - 4];
      function makeWorld(game) {
        const geo = geography(game), n = stage(game), r = rules(game);
        let seed = geo === 1 ? 372 : game.mode === 3 && n === 3 ? 84517 : Math.floor(Math.random() * 2147483646) + 1;
        const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
        const generated = n > 3;
        const labels = !geo ? names : n === 3 ? asteria : nerea;
        const offset = generated ? Math.floor(rand() * 15) : 0;
        const guard = n === 1 ? 0 : Math.floor(game.total * (0.08 + game.level * 0.035));
        const garrison = (i) => {
          if (!i) return 0;
          const weight = i === 1 ? 1 : i === (geo ? 14 : 12) ? 1.45 : 0.72 + rand() * 0.64;
          return Math.max(1, Math.round((guard + r.first) * weight));
        };
        const zones = points.map(([x, y], i) => ({
          x: geo ? Math.round(65 + i % 5 * 212 + rand() * 102) : x,
          y: geo ? Math.round(52 + Math.floor(i / 5) * 147 + rand() * 72) : y,
          name: generated ? settlementName(n, (i + offset) % 15) : labels[i],
          owner: i === 0 ? 1 : i === (geo ? 14 : 12) ? 2 : 0,
          d: garrison(i),
          props: [],
          links: []
        }));
        const edges = [];
        zones.forEach((a, i) => zones.slice(i + 1).forEach((b, k) => edges.push([Math.hypot(a.x - b.x, a.y - b.y), i, i + k + 1])));
        let groups = zones.map((_, i) => i);
        for (const [dist, i, j] of edges.sort((a, b) => a[0] - b[0])) {
          const u = groups[i], v = groups[j];
          if (u !== v || dist < (geo ? 230 : 145) || i === 0 && j === 1) {
            zones[i].links.push(j);
            zones[j].links.push(i);
            groups = groups.map((g) => g === u ? v : g);
          }
        }
        return zones;
      }
      function targets(g) {
        const r = rules(g), k = stage(g) - 1;
        if (!k) return { territories: 8, leases: 6, top: 0, rent: r.rental, cash: r.goal };
        const territories = 8 + Math.floor(k / 8), leases = 6 + Math.floor(k * 0.54);
        const top = Math.floor(k / 3);
        const rent = Math.ceil(Math.max(r.rental, (1 + k * 0.024) * rentUnit(2, r) * (0.6 + k * 0.56)));
        const cash = Math.ceil(Math.max(
          r.goal,
          propertyCost(2, r) * leases * (1 + k * 0.18),
          r.shuttle * (0.05 + 8e-3 * k),
          Math.min(r.shuttle * 0.8, (g.entryIncome || 0) * (3 + k * 0.25))
        ));
        return { territories, leases, top, rent, cash };
      }
      module.exports = { makeWorld, targets, rules, planet, props, propertyCost, rentIncome, upgradePrice, levelAt };
    }
  });

  // power.js
  var require_power = __commonJS({
    "power.js"(exports, module) {
      (function() {
        const STARTER_POWER = 4;
        const BASE_PLOTS = 3, MAX_PLOTS = 30, MAX_EXTRA_PLOTS = 2400;
        const plots = (z) => z.plots ?? BASE_PLOTS;
        const plotPrice = (z, base) => base * (plots(z) - BASE_PLOTS + 1) ** 2;
        const extraPlots = (worlds) => worlds.reduce((sum, w) => sum + w.zones.reduce((n, z) => n + plots(z) - BASE_PLOTS, 0), 0);
        const generators = { 2: 24, 15: 16, 16: 60, 18: 8, 19: 32 };
        const loads = { 0: 2, 1: 4, 3: 1, 4: 3, 5: 5, 6: 1, 7: 4, 8: 8, 9: 2, 10: 5, 11: 10, 12: 3, 13: 8, 14: 12, 17: 6, 20: 4, 21: 4 };
        const isGenerator = (k) => Object.hasOwn(generators, k);
        const isLease = (k) => !isGenerator(k) && ![12, 13, 14, 17, 20, 21].includes(k);
        const isEconomic = (k) => isLease(k) || [12, 13, 14, 20].includes(k);
        const output = (b) => (generators[b.kind] || 0) * b.level;
        const demand = (b) => Math.max(0, (loads[b.kind] || 0) * b.level - (b.legacyPower || 0));
        const troops = (b, stage = 1) => 6 * b.level * (1 + Math.floor((stage - 1) / 5));
        const active = (b, auto = true) => !b.paused && (isGenerator(b.kind) || isEconomic(b.kind) && !isLease(b.kind) || b.kind === 21 || (b.kind === 17 ? auto : b.rent));
        function grid(buildings, income, auto = true, stage = 1, starterPower = 0) {
          let supply = starterPower, requested = 0, used = 0, money = 0, soldiers = 0, research = 0;
          const online = /* @__PURE__ */ new Set(), offline = /* @__PURE__ */ new Set();
          for (const b of buildings) if (isGenerator(b.kind) && active(b, auto)) {
            supply += output(b);
            online.add(b);
          }
          const consumers = buildings.filter((b) => !isGenerator(b.kind) && active(b, auto)).sort((a, b) => (a.priority ?? 1) - (b.priority ?? 1));
          for (const b of consumers) {
            const d = demand(b);
            requested += d;
            if (used + d > supply) {
              offline.add(b);
              continue;
            }
            used += d;
            online.add(b);
            if (isEconomic(b.kind)) money += income(b);
            if (b.kind === 17) soldiers += troops(b, stage);
            if (b.kind === 21) research += b.level;
          }
          money = Math.floor(money * (100 + Math.min(20, research * 5)) / 100);
          return { supply, requested, used, balance: supply - requested, money, soldiers, research, online, offline };
        }
        function summary(net) {
          const { supply, requested, used, balance, money, soldiers, research, offline } = net;
          return { supply, requested, used, balance, money, soldiers, research, inactive: offline.size };
        }
        function describe(b, income, stage = 1, period = 1) {
          const t = isGenerator(b.kind) ? "Genera " + output(b) + " \u26A1" : b.kind === 17 ? "Forma " + troops(b, stage) * period + " soldados " + (period === 1 ? "por min" : "por ciclo") + " \xB7 Consume " + demand(b) + " \u26A1" : b.kind === 21 ? "Investigaci\xF3n: +" + b.level * 5 + " % de ingresos (m\xE1x. 20 %) \xB7 Consume " + demand(b) + " \u26A1" : (isLease(b.kind) ? "Alquiler" : "Ingresos autom\xE1ticos") + " +" + income(b) + " monedas \xB7 Consume " + demand(b) + " \u26A1";
          return t;
        }
        function retrofit(b) {
          if (b.rent && isEconomic(b.kind)) b.legacyPower = (loads[b.kind] || 0) * b.level;
          if (!isLease(b.kind)) b.rent = false;
        }
        function formation(rate, elapsed, carry = 0, period = 6e4) {
          const raw = rate * Math.max(0, elapsed) + carry;
          const count = Math.floor(raw / period);
          return { count, carry: raw - count * period };
        }
        function developAI(zones, money, rule, cost, income, stage = 1, scale = 1) {
          const buildings = () => zones.flatMap((z) => z.props);
          const net = () => grid(buildings(), income, true, stage);
          const before = net();
          money += Math.floor((rule.capital + zones.length * rule.sector + before.money) * scale);
          let made = null, improved = null;
          const free = zones.find((z) => z.props.length < plots(z));
          if (free) {
            const hasAcademy = buildings().some((b) => b.kind === 17);
            const kind = before.supply < 6 || before.balance < 0 ? 18 : !hasAcademy ? 17 : before.balance >= 2 && buildings().filter((b) => isEconomic(b.kind)).length < zones.length ? 0 : before.balance >= 6 ? 17 : 18;
            const price = cost(kind);
            if (money >= price) {
              money -= price;
              made = { kind, level: 1, rent: isLease(kind), invested: price };
              free.props.push(made);
            }
          }
          if (!made) {
            const candidates = buildings().filter((b2) => b2.level < 3).sort((a, b2) => {
              const score = (b3) => before.balance < 6 && isGenerator(b3.kind) ? 0 : b3.kind === 17 && before.balance >= 6 ? 1 : isEconomic(b3.kind) && before.balance >= demand(b3) ? 2 : 3;
              return score(a) - score(b2) || cost(a.kind) - cost(b2.kind);
            });
            const b = candidates[0];
            if (b) {
              const price = Math.round(cost(b.kind) * (b.level === 1 ? 0.6 : 1));
              if (money >= price) {
                money -= price;
                b.level++;
                b.invested += price;
                improved = b;
              }
            }
          }
          return { money, improved, formed: Math.floor(before.soldiers * scale * 5), made, net: net() };
        }
        const api = { STARTER_POWER, BASE_PLOTS, MAX_PLOTS, MAX_EXTRA_PLOTS, plots, plotPrice, extraPlots, generators, loads, isGenerator, isLease, isEconomic, output, demand, troops, active, grid, summary, describe, retrofit, formation, developAI };
        if (typeof module === "object") module.exports = api;
        else window.ImperiumPower = api;
      })();
    }
  });

  // server/engine.cjs
  var require_engine = __commonJS({
    "server/engine.cjs"(exports, module) {
      var { randomInt } = require_browser_random();
      var {
        rules,
        targets,
        makeWorld,
        planet,
        props,
        propertyCost,
        upgradePrice,
        rentIncome,
        levelAt
      } = require_balance();
      var P = require_power();
      var H = 36e5;
      var STEP = 3e5;
      var Invalid = class extends Error {
      };
      function check(ok, msg = "Orden inv\xE1lida") {
        if (!ok) throw new Invalid(msg);
      }
      function num(x, min = 1, max = 1e9) {
        check(Number.isSafeInteger(x) && x >= min && x <= max, "Revis\xE1 la cantidad.");
        return x;
      }
      function one(x, list) {
        check(list.includes(x));
        return x;
      }
      function flag(x) {
        check(typeof x === "boolean");
        return x;
      }
      function options(o) {
        check(o && typeof o === "object");
        const kind = one(o.kind, ["duel", "race", "coop"]), solo = kind === "duel";
        return {
          kind,
          power: o.power === true,
          fog: o.fog == null ? null : flag(o.fog),
          mode: solo ? num(o.mode, 0, 2) : 3,
          level: solo ? num(o.level, 0, 3) : 0,
          turnHours: num(o.turnHours ?? 0, 0, 720),
          clock: one(o.clock ?? "turn", ["turn", "live", "delay"]),
          hours: num(o.hours ?? 8, 1, 72),
          limit: num(o.limit, 0, 8760),
          goal: one(o.goal, ["both", "economic", "military"]),
          events: flag(o.events),
          ai: solo ? flag(o.ai) : true
        };
      }
      function player(a) {
        check(typeof a.name === "string" && /^[\p{L}\p{N} ._-]{1,24}$/u.test(a.name) && a.name.trim());
        check(typeof a.color === "string" && /^#[0-9a-f]{6}$/i.test(a.color));
        return {
          name: a.name.trim(),
          color: a.color,
          sigil: one(a.sigil, ["\u265C", "\u2694", "\u2693", "\u2605", "\u2600", "\u25C6", "\u265E", "\u265B"]),
          n: 1,
          money: 800,
          army: 100,
          work: 0,
          carry: 0,
          auto: false,
          policy: "army",
          ready: false,
          ship: false,
          legacy: 0,
          streak: 0,
          since: null,
          effects: {},
          awards: [],
          stats: { income: 0, formed: 0, loss: 0, conquests: 0, trades: 0, attacks: 0, defenses: 0, built: 0 }
        };
      }
      function create(o, a, now) {
        return {
          o: options(o),
          ...o.power === true ? { starterPower: P.STARTER_POWER } : {},
          players: [{ ...player(a), auto: o.power === true }],
          worlds: {},
          at: now,
          state: "waiting",
          round: 1,
          turn: 0,
          used: false,
          pending: [],
          support: [],
          offers: [],
          loans: [],
          pacts: {},
          serial: 0,
          log: [],
          votes: {},
          result: null,
          rev: 0
        };
      }
      var turn = (g) => g.o.clock === "turn";
      var coop = (g) => g.o.kind === "coop" && !g.players.some((p) => p.withdrawn);
      var world = (g, i) => g.worlds[g.players[i].n];
      var owned = (w, i) => w.zones.filter((z) => z.owner === i);
      var active = (g, p, k) => p.effects[k] > g.round;
      function note(g, text, type = "info") {
        const entry = { id: ++g.serial, at: g.at, round: g.round, text, type };
        g.log = [entry, ...g.log.slice(0, 39)];
        (g.batch ??= []).push(entry);
      }
      function arrive(g, i) {
        const p = g.players[i], n = p.n;
        if (!g.worlds[n]) {
          const mode = g.o.mode, level = mode === 3 ? levelAt(n) : g.o.level;
          const w = { mode, level, past: [], ...mode === 3 ? { number: n } : {} };
          w.name = planet(w);
          w.zones = makeWorld({ ...w, total: 0 }).map((z, k) => {
            const cap = k === 0 ? 0 : k === (mode === 0 || n === 1 && mode === 3 ? 12 : 14) ? 1 : -1;
            const ai2 = g.o.ai && k === 7;
            return {
              ...z,
              cap: cap >= 0 && g.players[cap]?.withdrawn ? -1 : cap,
              owner: cap >= 0 ? g.players[cap]?.withdrawn ? -1 : cap : ai2 ? 2 : -1,
              d: cap >= 0 ? 0 : Math.round(z.d * (coop(g) ? 1.65 : 1) * (ai2 ? 1.6 : 1))
            };
          });
          g.worlds[n] = w;
        }
        p.ready = false;
        p.ship = false;
        p.since = null;
        p.streak = 0;
        note(g, p.name + " lleg\xF3 a " + world(g, i).name + ".", "travel");
      }
      function join(g, a, now) {
        check(g.state === "waiting", "La invitaci\xF3n ya se us\xF3.");
        const other = player(a);
        if (g.o.power) other.auto = true;
        check(
          other.name.toLowerCase() !== g.players[0].name.toLowerCase() && other.color.toLowerCase() !== g.players[0].color.toLowerCase(),
          "Eleg\xED otro nombre y color para distinguir los imperios."
        );
        g.players.push(other);
        g.at = now;
        g.next = now + STEP;
        g.turnEnd = turn(g) && g.o.turnHours ? now + g.o.turnHours * H : null;
        g.state = "active";
        g.end = g.o.limit ? now + H * g.o.limit : null;
        arrive(g, 0);
        arrive(g, 1);
        note(g, "Comienza el encuentro. Cada imperio recibe 800 monedas y 100 soldados.");
      }
      function pay(p, n) {
        check(p.money >= n, "Saldo insuficiente.");
        p.money -= n;
      }
      function take(p, n) {
        check(p.army >= n, "Faltan soldados disponibles.");
        p.army -= n;
      }
      function rent(g, b, r) {
        return b.rent ? rentIncome(b, r) : 0;
      }
      function economy(g, i) {
        const p = g.players[i], w = world(g, i), r = rules(w), zones = owned(w, i), buildings = w.zones.flatMap((z) => z.props);
        if (g.o.power) {
          const net = P.grid(buildings.filter((b) => (b.tenant ?? b.owner) === i), (b) => rentIncome(b, r), p.auto, p.n, g.starterPower || 0);
          const rental2 = Math.floor(net.money * (active(g, p, "boom") ? 1.3 : 1));
          const base2 = zones.length * r.sector + rental2;
          const rate2 = Math.floor((r.capital + base2 + p.legacy + p.work * r.workers) * (active(g, p, "crisis") ? 0.75 : 1) * (active(g, p, "trade") ? 1.15 : 1));
          return { rate: rate2, rental: rental2, base: base2, unit: Math.ceil(r.unit * (active(g, p, "tech") ? 0.8 : 1)), size: (net.soldiers + (p.auto ? p.legacyFormation || 0 : 0)) * 5, fee: 0, ...P.summary(net), legacySoldiers: p.auto ? (p.legacyFormation || 0) * 5 : 0 };
        }
        let rental = 0, academy = 0;
        for (const b of buildings) {
          const host = b.tenant ?? b.owner;
          if (host === i) {
            rental += rent(g, b, r);
            if (b.kind === 17 && b.rent) academy = Math.max(academy, b.level);
          }
        }
        rental = Math.floor(rental * (active(g, p, "boom") ? 1.3 : 1));
        const base = zones.length * r.sector + rental;
        const rate = Math.floor(
          (r.capital + base + p.legacy + p.work * r.workers) * (active(g, p, "crisis") ? 0.75 : 1) * (active(g, p, "trade") ? 1.15 : 1)
        );
        const unit = Math.ceil(r.unit * (active(g, p, "tech") ? 0.8 : 1));
        return { rate, rental, base, academy, unit, size: academy * 100, fee: academy * 80 * unit };
      }
      function train(g, i, auto) {
        if (g.o.power) {
          if (!auto) check(false, "La academia forma autom\xE1ticamente, sin cursos pagos.");
          return;
        }
        const p = g.players[i], e = economy(g, i);
        if (auto && (!p.auto || p.course || !e.size || p.money < e.fee)) return;
        check(!p.course && e.size, "Alquil\xE1 una academia y esper\xE1 a terminar el curso en marcha.");
        pay(p, e.fee);
        p.course = { size: e.size, due: turn(g) ? g.round + 1 : g.at + STEP };
        note(g, p.name + " inici\xF3 un curso de " + e.size + " soldados por " + e.fee + " monedas.", "economy");
      }
      function accrue(g, ms) {
        for (const [i, p] of g.players.entries()) {
          if (p.withdrawn) continue;
          const e = economy(g, i);
          const raw = Math.round(ms * e.rate + p.carry);
          const gain = Math.floor(raw / STEP);
          p.carry = raw % STEP;
          p.money += gain;
          p.stats.income += gain;
          if (g.o.power) {
            const f = P.formation(e.size, ms, p.powerCarry || 0, STEP);
            p.powerCarry = f.carry;
            p.army += f.count;
            p.stats.formed += f.count;
          }
        }
      }
      function graduate(g) {
        for (const p of g.players)
          if (!p.withdrawn && p.course && p.course.due <= (turn(g) ? g.round : g.at)) {
            const n = p.course.size;
            p.army += n;
            p.stats.formed += n;
            delete p.course;
            note(g, p.name + " incorpor\xF3 " + n + " soldados de la academia.", "economy");
          }
      }
      function unlock(g, i, title) {
        const p = g.players[i];
        if (!p.awards.includes(title)) {
          p.awards.push(title);
          note(g, p.name + " \u2022 " + title, "award");
        }
      }
      function finish(g, winner, reason) {
        if (g.state !== "active" || g.result) return;
        g.state = "finished";
        if (winner >= 0 && winner < 2 && reason === "Ca\xEDda del \xFAltimo territorio") {
          g.players[winner].ways ??= {};
          g.players[winner].ways.military = g.players[winner].n;
        }
        g.result = { winner, reason, at: g.at, stats: g.players.map((p) => ({ ...p.stats })) };
        for (const a of g.pending) g.players[a.from].army += a.n;
        g.pending = [];
        g.offers = [];
        releaseSupport(g, true);
        note(
          g,
          reason + " \u2022 " + (winner === 2 ? "Victoria compartida" : winner === -1 ? g.abandoned ? "Expedici\xF3n interrumpida" : "Empate" : "Victoria de " + g.players[winner].name),
          "result"
        );
        for (let i = 0; i < 2; i++)
          if (winner === 2 || winner === i && g.o.kind !== "coop")
            unlock(g, i, winner === 2 ? "Dos banderas, un destino" : "Corona imperial");
      }
      function goals(g, i) {
        const w = world(g, i), p = g.players[i], t = targets(w);
        const group = coop(g) ? [0, 1] : [i];
        const zones = w.zones.filter((z) => group.includes(z.owner));
        const online = g.o.power ? group.map((j) => P.grid(w.zones.flatMap((z) => z.props).filter((b) => (b.tenant ?? b.owner) === j), (b) => rentIncome(b, rules(w)), g.players[j].auto, g.players[j].n, g.starterPower || 0).online) : null;
        const leased = zones.flatMap((z) => z.props).filter((b) => b.rent && b.level >= 2 && group.includes(b.tenant ?? b.owner) && (!online || online.some((set) => set.has(b))));
        const sum = (fn) => group.reduce((a, k) => a + fn(k), 0);
        const factor = coop(g) ? 1.6 : 1;
        return {
          territories: [zones.length, Math.min(14, t.territories + (coop(g) ? 2 : 0))],
          leases: [leased.length, Math.min(44, Math.ceil(t.leases * factor))],
          top: [leased.filter((b) => b.level === 3).length, Math.ceil(t.top * factor)],
          rent: [sum((k) => economy(g, k).rental), Math.ceil(t.rent * factor)],
          cash: [sum((k) => g.players[k].money), Math.ceil(t.cash * factor)]
        };
      }
      function releaseSupport(g, all = false) {
        g.support = g.support.filter((x) => {
          const w = world(g, x.from);
          if (!all && g.players.every((p) => p.n === x.world && !p.ready) && w.zones[x.zone].owner !== 0 && w.zones[x.zone].owner !== 1 && x.until > g.round && (coop(g) || g.pacts.Alianza > g.round))
            return true;
          g.players[x.from].army += x.n;
          note(g, "Volvieron los refuerzos de " + g.players[x.from].name + ".", "battle");
          return false;
        });
      }
      function evaluate(g, boundary = false) {
        releaseSupport(g);
        for (const [i, p] of g.players.entries()) {
          if (p.withdrawn) continue;
          if (p.stats.conquests) unlock(g, i, "Frontera abierta");
          if (p.stats.defenses) unlock(g, i, "Escudo de acero");
          if (p.stats.trades) unlock(g, i, "Palabra empe\xF1ada");
          if (p.stats.formed) unlock(g, i, "Primera promoci\xF3n");
          if (p.n > 1) unlock(g, i, "Rumbo a las estrellas");
          if (p.ready || g.state !== "active" || g.result && g.result.winner !== i && g.result.winner !== 2 && !g.players[1 - i].withdrawn)
            continue;
          const w = world(g, i);
          const eligible = g.o.goal !== "military" && !g.pending.length && Object.values(goals(g, i)).every(([x, y]) => x >= y);
          if (!eligible) {
            p.streak = 0;
            p.since = null;
          } else if (turn(g)) {
            if (boundary) p.streak++;
          } else {
            p.since ??= g.at;
            p.streak = Math.min(3, Math.floor((g.at - p.since) / STEP));
          }
          const military = g.o.goal !== "economic" && w.zones.every(
            (z) => z.owner === i || coop(g) && z.owner === 1 - i || g.o.kind === "race" && z.cap === 1 - i && !g.players[1 - i].withdrawn
          );
          const reason = military ? "Dominio militar" : p.streak >= 3 ? "Hegemon\xEDa econ\xF3mica" : null;
          if (!reason) continue;
          for (const member of coop(g) ? g.players : [p]) {
            member.ways ??= {};
            if (military) member.ways.military = p.n;
            if (p.streak >= 3) member.ways.economic = p.n;
            if (member.ways.military === p.n && member.ways.economic === p.n) member.dual = true;
            member.completed = p.n;
            member.lastWay = military ? "military" : "economic";
          }
          if (g.result) continue;
          if (g.o.kind === "duel" || p.n === 40) {
            finish(g, coop(g) ? 2 : i, reason);
            return;
          }
          p.ready = true;
          note(
            g,
            p.name + " complet\xF3 " + w.name + " por " + reason + ". Puede comprar el transbordador.",
            "travel"
          );
        }
      }
      function transferZone(g, w, z, to) {
        const from = z.owner;
        z.owner = to;
        delete z.vacated;
        z.d = 0;
        for (const b of z.props) {
          b.owner = to;
          delete b.tenant;
          delete b.until;
        }
        if (to >= 0 && to < 2) g.players[to].stats.conquests++;
        if (from >= 0 && from < 2 && g.o.kind === "duel" && !owned(w, from).length && !g.result)
          finish(g, to, "Ca\xEDda del \xFAltimo territorio");
      }
      function blocked(g) {
        return coop(g) || Object.values(g.pacts).some((v) => v > g.round);
      }
      function resolve(g, a, n = null) {
        const p = g.players[a.from], d = g.players[a.to], w = world(g, a.from), z = w.zones[a.zone];
        check(z.owner === a.to);
        g.pending = g.pending.filter((x) => x.id !== a.id);
        if (n === null) {
          if (d.policy === "all") {
            d.army += d.work;
            d.work = 0;
          }
          n = d.policy === "evacuate" ? 0 : d.army;
        }
        num(n, 0, d.army);
        const loss = Math.min(a.n, n);
        d.army -= loss;
        d.stats.loss += loss;
        p.stats.loss += loss;
        p.army += a.n - loss;
        const won = a.n > n;
        if (won) p.stats.pvpWins = (p.stats.pvpWins || 0) + 1;
        else {
          d.stats.defenses++;
          d.stats.pvpDefenses = (d.stats.pvpDefenses || 0) + 1;
          if (n > a.n) d.stats.pvpWins = (d.stats.pvpWins || 0) + 1;
          if (g.o.clock === "delay" && a.due && g.at < a.due) d.stats.fastDefense = 1;
        }
        note(
          g,
          `${p.name} contra ${d.name} en ${z.name} \u2022 ${a.n} contra ${n}. ${won ? "Conquista" : a.n === n ? "Empate, conserva el defensor" : "Defensa exitosa"}. Bajas por bando: ${loss}.`,
          "battle"
        );
        if (won) transferZone(g, w, z, a.from);
      }
      function attack(g, i, a) {
        const p = g.players[i], w = world(g, i), z = w.zones[num(a.zone, 0, 14)], n = num(a.n);
        check(!p.ready && (!turn(g) || !g.used), "Ya hiciste tu acci\xF3n militar.");
        check(z.owner !== i && z.links.some((k) => w.zones[k].owner === i), "Se necesita una frontera propia.");
        check(!z.props.some((b) => b.tenant != null), "Hay un alquiler entre jugadores vigente.");
        take(p, n);
        p.stats.attacks++;
        g.used = true;
        if (z.owner === 1 - i) {
          check(a.type !== "support");
          check(
            !blocked(g) && p.n === g.players[1 - i].n && !g.players[1 - i].ready,
            "El rival est\xE1 protegido o en otro mundo."
          );
          check(
            (!g.result || owned(w, 1 - i).length > 1) && (z.cap < 0 || g.o.kind === "duel" && g.o.goal !== "economic" && !g.result),
            "Capital protegida."
          );
          check(!g.pending.some((x) => x.from === i), "Ya ten\xE9s una ofensiva pendiente.");
          const battle = {
            id: ++g.serial,
            from: i,
            to: 1 - i,
            zone: a.zone,
            n,
            due: turn(g) ? null : g.at + g.o.hours * H
          };
          if (g.o.clock === "live") resolve(g, battle);
          else {
            g.pending.push(battle);
            note(g, p.name + (g.o.fog === true ? " envi\xF3 una expedici\xF3n a " : " envi\xF3 " + n + " soldados a ") + z.name + ". Defensa pendiente.", "attack");
          }
        } else {
          const allied = !g.players[1 - i].withdrawn && (coop(g) || g.pacts.Alianza > g.round);
          if (a.type === "support") {
            check(
              allied && g.players[1 - i].n === p.n && !g.players[1 - i].ready && !g.support.some((x) => x.from === i),
              "Se requiere una alianza en el mismo mundo y no tener otro apoyo en marcha."
            );
            g.support.push({ from: i, n, zone: a.zone, world: p.n, until: g.round + 2 });
            note(
              g,
              p.name + " reserv\xF3 " + n + " soldados para una ofensiva conjunta en " + z.name + ".",
              "attack"
            );
            return;
          }
          const aid = g.support.find((x) => x.from !== i && x.zone === a.zone && x.world === p.n);
          const extra = aid?.n || 0, total = n + extra;
          const r = rules(w), chance = Math.max(
            0,
            Math.min(r.odds, Math.round(r.odds * (1.25 - 0.8 * z.d / total))) - (z.owner === 2 ? Math.ceil(r.odds / 3) : 0)
          );
          const surrender = a.offer === true && (!z.d || randomInt(100) < chance);
          const loss = surrender ? 0 : Math.min(z.d, total), won = surrender || total > z.d;
          const shared = Math.floor(loss * (extra / total));
          if (surrender && z.d) {
            p.stats.joined = (p.stats.joined || 0) + z.d;
            p.stats.treaties = (p.stats.treaties || 0) + 1;
          }
          if (aid) {
            if (won && !surrender) for (const ally of g.players) ally.stats.joint = 1;
            g.support = g.support.filter((x) => x !== aid);
            g.players[1 - i].army += extra - shared;
            g.players[1 - i].stats.loss += shared;
            note(g, "Ofensiva conjunta \u2022 " + extra + " refuerzos, " + shared + " bajas aliadas.", "battle");
          }
          p.army += n - loss + shared + (surrender ? z.d : 0);
          p.stats.loss += loss - shared;
          z.d -= loss;
          note(
            g,
            p.name + " \u2022 " + z.name + " \u2022 " + (surrender ? "Rendici\xF3n, se suman " + z.d : won ? "Conquista" : "Resistencia") + " \u2022 Bajas totales " + loss,
            "battle"
          );
          if (won) transferZone(g, w, z, i);
        }
      }
      var treaties = ["Tregua", "No agresi\xF3n", "Paz", "Alianza"];
      var deals = [
        "Dinero",
        "Soldados",
        "Pr\xE9stamo",
        "Territorio",
        "Propiedad",
        "Alquiler",
        ...treaties,
        "Rendici\xF3n"
      ];
      function bargain(g, x, execute) {
        const from = g.players[x.from], to = g.players[1 - x.from], seller = x.buy ? 1 - x.from : x.from;
        const w = world(g, seller), s2 = g.players[seller], b = g.players[1 - seller];
        function send() {
          if (execute) {
            pay(b, x.price);
            s2.money += x.price;
          }
        }
        if (treaties.includes(x.kind)) {
          if (!execute) return;
          g.pacts[x.kind] = g.round + x.term;
          for (const a of g.pending) g.players[a.from].army += a.n;
          g.pending = [];
        } else if (x.kind === "Rendici\xF3n") {
          check(!coop(g) && !g.result, "La rendici\xF3n no est\xE1 disponible en esta partida.");
          if (execute) finish(g, 1 - x.from, "Rendici\xF3n incondicional");
        } else if (x.kind === "Soldados") {
          if (execute) {
            take(from, x.price);
            to.army += x.price;
          }
        } else if (["Dinero", "Pr\xE9stamo"].includes(x.kind)) {
          if (execute) {
            if (x.kind === "Pr\xE9stamo") {
              check(g.loans.length < 4, "Ya hay cuatro pr\xE9stamos pendientes.");
              g.loans.push({
                from: x.from,
                due: g.round + x.term,
                amount: Math.ceil(x.price * (100 + x.interest) / 100)
              });
            }
            pay(from, x.price);
            to.money += x.price;
          }
        } else {
          check(
            s2.n === b.n && x.world === s2.n && !s2.ready && !b.ready,
            "Los imperios deben estar en el mismo mundo activo."
          );
          const z = w.zones[x.zone];
          check(!g.pending.some((a) => a.zone === x.zone), "Sector bajo ataque.");
          if (execute)
            check(
              x.signature === JSON.stringify(x.kind === "Territorio" ? z.plots ? { plots: z.plots, props: z.props } : z.props : z.props.find((b2) => b2.id === x.item)),
              "Cambi\xF3 el activo. Cre\xE1 una propuesta nueva."
            );
          if (x.kind === "Territorio") {
            check(
              z.owner === seller && z.cap === -1 && owned(w, seller).length > 1 && !z.props.some((y) => y.tenant != null),
              "Territorio indisponible."
            );
            if (execute) {
              send();
              transferZone(g, w, z, 1 - seller);
              b.stats.conquests--;
            }
          } else {
            const item = z.props.find((y) => y.id === x.item);
            check(item && item.owner === seller && item.tenant == null, "Propiedad indisponible.");
            if (x.kind === "Alquiler") {
              check(item.rent && (!g.o.power || P.isLease(item.kind)), "Primero se debe alquilar a los habitantes; las instalaciones especiales no admiten alquiler.");
              if (execute) {
                send();
                item.tenant = 1 - seller;
                item.until = g.round + x.term;
              }
            } else {
              const dest = w.zones[x.dest];
              check(
                dest.owner === 1 - seller && dest.props.length < P.plots(dest) && !g.pending.some((a) => a.zone === x.dest),
                "Falta un terreno libre del comprador."
              );
              if (execute) {
                send();
                z.props = z.props.filter((y) => y !== item);
                s2.stats.sales = (s2.stats.sales || 0) + 1;
                dest.props.push(item);
                item.owner = 1 - seller;
              }
            }
          }
        }
      }
      function propose(g, i, a) {
        check(g.offers.length < 12, "Resolv\xE9 las propuestas pendientes.");
        const x = {
          from: i,
          id: ++g.serial,
          kind: one(a.kind, deals),
          price: num(a.price),
          world: g.players[i].n,
          buy: flag(a.buy),
          term: num(a.term, 1, 100),
          interest: num(a.interest, 0, 100),
          zone: num(a.zone, 0, 14),
          dest: num(a.dest, 0, 14),
          item: num(a.item, 0),
          message: a.message ?? ""
        };
        check(typeof x.message === "string" && x.message.length <= 120 && !/[<>&\x00-\x1f]/.test(x.message));
        check(!x.buy || ["Territorio", "Propiedad", "Alquiler"].includes(x.kind));
        if (["Propiedad", "Alquiler"].includes(x.kind)) {
          x.zone = world(g, i).zones.findIndex((z) => z.props.some((b) => b.id === x.item));
          check(x.zone >= 0, "Seleccion\xE1 una propiedad disponible.");
        }
        bargain(g, x, false);
        const w = world(g, i);
        if (["Territorio", "Alquiler", "Propiedad"].includes(x.kind)) {
          const z = w.zones[x.zone];
          x.signature = JSON.stringify(
            x.kind === "Territorio" ? z.plots ? { plots: z.plots, props: z.props } : z.props : z.props.find((b) => b.id === x.item)
          );
        }
        x.label = x.kind + (x.kind === "Territorio" ? " \u2022 " + w.zones[x.zone].name : ["Alquiler", "Propiedad"].includes(x.kind) ? " \u2022 " + props[w.zones[x.zone].props.find((y) => y.id === x.item).kind][0] + " en " + w.zones[x.zone].name + (x.kind === "Propiedad" ? " \u2192 " + w.zones[x.dest].name : "") : "") + (treaties.includes(x.kind) || x.kind === "Rendici\xF3n" ? "" : (x.buy ? " \u2022 Solicita por " : " \u2022 Ofrece ") + x.price + (x.kind === "Soldados" ? " soldados" : " monedas")) + (x.kind === "Pr\xE9stamo" ? " + " + x.interest + " %" : "") + (treaties.includes(x.kind) || ["Alquiler", "Pr\xE9stamo"].includes(x.kind) ? " \u2022 " + x.term + " ciclos" : "");
        g.offers.push(x);
        note(g, g.players[i].name + " propone " + x.label + " " + x.message, "diplomacy");
      }
      function respond(g, i, a) {
        const x = g.offers.find((x2) => x2.id === a.id);
        check(x && a.type === "cancel" === (x.from === i), "La propuesta ya se cerr\xF3 o no te corresponde.");
        if (a.type === "accept") {
          const ceasefire = treaties.includes(x.kind) && g.pending.length > 0;
          bargain(g, x, true);
          if (ceasefire) for (const p of g.players) p.stats.peacekeeper = 1;
          if (x.kind === "Pr\xE9stamo") for (const p of g.players) p.stats.credit = 1;
          if (coop(g) && ["Dinero", "Soldados"].includes(x.kind)) g.players[x.from].stats.help = 1;
          for (const p of g.players) p.stats.trades++;
        }
        g.offers = g.offers.filter((v) => v !== x);
        note(
          g,
          g.players[i].name + " \u2022 " + { accept: "Acept\xF3", reject: "Rechaz\xF3", cancel: "Cancel\xF3" }[a.type] + " \u2022 " + x.label,
          "diplomacy"
        );
      }
      function collect(g) {
        for (const x of g.loans)
          if (x.due <= g.round) {
            const debtor = g.players[1 - x.from], n = Math.min(debtor.money, x.amount);
            x.amount -= n;
            debtor.money -= n;
            g.players[x.from].money += n;
            if (n) note(g, debtor.name + " devolvi\xF3 " + n + " monedas. Resta " + x.amount + ".", "diplomacy");
          }
        g.loans = g.loans.filter((x) => x.amount);
        for (const w of Object.values(g.worlds))
          for (const z of w.zones)
            for (const b of z.props)
              if (b.until <= g.round) {
                delete b.tenant;
                delete b.until;
                note(g, "Finaliz\xF3 el alquiler entre imperios en " + z.name + ".", "diplomacy");
              }
      }
      var cards = [
        ["Auge inmobiliario \u2022 alquileres +30 %", "boom"],
        ["Descubrimiento tecnol\xF3gico \u2022 reclutamiento \u221220 %", "tech"],
        ["Crisis mundial \u2022 ingresos \u221225 %", "crisis"],
        ["Espionaje \u2022 inteligencia militar", "spy"],
        ["Corredor mercantil \u2022 ingresos +15 %", "trade"],
        ["Deserci\xF3n militar", "loss"],
        ["Rebeli\xF3n popular", "revolt"],
        ["Voluntarios", "bonus"],
        ["Fondo de reconstrucci\xF3n", "cash"]
      ];
      function providence(g, k = randomInt(cards.length), who = randomInt(2)) {
        const [title, id] = cards[k];
        for (const i of ["boom", "crisis", "loss", "bonus"].includes(id) ? [0, 1] : [who]) {
          const p = g.players[i];
          if (p.withdrawn) continue;
          const w = world(g, i);
          let desc = "3 ciclos";
          if (id === "loss") {
            const n = Math.floor(p.army / 10);
            p.army -= n;
            p.stats.loss += n;
            desc = "\u2212" + n + " soldados";
          } else if (id === "bonus") {
            const n = rules(w).first;
            p.army += n;
            desc = "+" + n + " soldados";
          } else if (id === "cash") {
            const n = rules(w).capital * 3;
            p.money += n;
            p.stats.income += n;
            desc = "+" + n + " monedas";
          } else if (id === "revolt") {
            const z = w.zones.find(
              (z2, j) => z2.owner === i && z2.cap < 0 && !z2.props.length && !g.pending.some((a) => a.zone === j)
            );
            if (!z || p.ready || owned(w, i).length === 1) continue;
            z.owner = -1;
            z.d = rules(w).first;
            desc = z.name + " recuper\xF3 la independencia";
          } else p.effects[id] = g.round + 3;
          note(g, title + " \u2022 " + p.name + " \u2022 " + desc, "card");
        }
      }
      function ai(g) {
        for (const w of Object.values(g.worlds)) {
          const r = rules(w), army = owned(w, 2);
          if (g.o.power && army.length) {
            const d2 = P.developAI(army, w.aiMoney || 0, r, (k) => propertyCost(k, r), (b) => rentIncome(b, r), w.number || 1, 1 + w.level * 0.35 + (coop(g) ? 0.35 : 0));
            w.aiMoney = d2.money;
            if (d2.made) {
              Object.assign(d2.made, { id: ++g.serial, owner: 2 });
              note(g, "Custodia construy\xF3 " + props[d2.made.kind][0] + " en " + w.name + ".", "economy");
            }
            if (d2.improved) note(g, "Custodia mejor\xF3 " + props[d2.improved.kind][0] + " en " + w.name + ".", "economy");
            const recruited = Math.min(r.neutral * army.length, Math.floor(w.aiMoney / r.unit));
            w.aiMoney -= recruited * r.unit;
            const growth = Math.floor((recruited + d2.formed) / army.length);
            for (const z2 of army) z2.d = Math.min(z2.d + growth, r.first * 12);
          } else for (const z2 of army) z2.d = Math.min(z2.d + r.neutral * (coop(g) ? 3 : 2), r.first * 12);
          if (!army.length || g.round % 3) continue;
          const base = army.sort((a, b) => b.d - a.d)[0];
          const options2 = base.links.filter((k) => {
            const z2 = w.zones[k];
            return z2.cap < 0 && z2.owner !== 2 && !z2.props.some((b) => b.tenant != null) && !g.pending.some((a) => a.zone === k) && (z2.owner < 0 || !g.players[z2.owner].ready && world(g, z2.owner) === w && owned(w, z2.owner).length > 1);
          });
          if (!options2.length) continue;
          const z = w.zones[options2[randomInt(options2.length)]], n = Math.floor(base.d * r.deploy / 100);
          if (!n) continue;
          base.d -= n;
          const d = g.players[z.owner], def = d ? d.policy === "evacuate" ? 0 : d.army + (d.policy === "all" ? d.work : 0) : z.d;
          const loss = Math.min(n, def);
          if (d) {
            const extra = Math.max(0, loss - d.army);
            d.work -= extra;
            d.army -= loss - extra;
            d.stats.loss += loss;
            if (n <= def) d.stats.defenses++;
          } else z.d -= loss;
          if (n > def) {
            transferZone(g, w, z, 2);
            z.d = n - def;
          }
          note(
            g,
            "Custodia atac\xF3 " + z.name + (d ? " de " + d.name : "") + " \u2022 " + (n > def ? "Conquista" : "Resisti\xF3") + " \u2022 Bajas por bando " + loss,
            "battle"
          );
        }
      }
      function cycle(g) {
        if (turn(g)) accrue(g, STEP);
        g.round++;
        collect(g);
        graduate(g);
        if (g.o.ai) ai(g);
        if (g.o.events && g.round % (turn(g) ? 4 : 6) === 0) providence(g);
        evaluate(g, true);
      }
      function nextDue(g) {
        if (g.state !== "active") return null;
        const times = [g.end, g.turnEnd];
        if (!turn(g)) {
          times.push(g.next, ...g.pending.map((a) => a.due));
          for (const p of g.players)
            if (!p.withdrawn) times.push(
              p.course?.due,
              !g.result && !p.ready && p.since != null && p.streak < 3 ? p.since + 3 * STEP : null
            );
        }
        const n = Math.min(...times.filter(Number.isFinite));
        return Number.isFinite(n) ? n : null;
      }
      function timeout(g) {
        if (g.players.some((p) => p.withdrawn)) return finish(g, -1, "Plazo cumplido sin completar la misi\xF3n");
        if (coop(g)) return finish(g, -1, "Plazo cumplido sin completar la misi\xF3n");
        const score = g.players.map((p, i) => [
          p.n,
          +p.ready,
          owned(world(g, i), i).length,
          economy(g, i).rate,
          p.money,
          p.army + p.work
        ]);
        const j = score[0].findIndex((x, j2) => x !== score[1][j2]);
        finish(g, j < 0 ? -1 : score[0][j] > score[1][j] ? 0 : 1, "Fin del plazo");
      }
      function renew(g) {
        if (g.state !== "active") return;
        for (let i = 0; i < 2; i++) if (!g.players[i].withdrawn) train(g, i, true);
        evaluate(g);
      }
      function advance(g, now) {
        if (g.state !== "active") return true;
        for (let count = 0; count < 100; count++) {
          const due = nextDue(g), time = Math.max(g.at, Math.min(now, due ?? Infinity));
          if (!turn(g)) accrue(g, time - g.at);
          g.at = time;
          if (!turn(g)) {
            for (const a of [...g.pending]) if (a.due <= time && g.state === "active") resolve(g, a);
            if (g.state !== "active") return true;
            graduate(g);
            if (g.next <= time) {
              g.next += STEP;
              cycle(g);
            }
          }
          evaluate(g);
          if (g.end && g.end <= time && !g.result) timeout(g);
          if (g.turnEnd && time >= g.turnEnd && !g.result)
            finish(g, coop(g) || g.players.some((p) => p.withdrawn) ? -1 : 1 - g.turn, "Plazo de turno vencido");
          renew(g);
          if (time >= now || g.state !== "active") return true;
        }
        return false;
      }
      function travel(g, i) {
        const p = g.players[i], w = world(g, i);
        check(
          p.ready && p.n < 40 && p.ship && !g.pending.length && !w.zones.some((z) => z.props.some((b) => b.tenant != null)),
          "Se necesita transporte y cerrar las defensas y alquileres entre imperios."
        );
        if (coop(g))
          check(
            g.players.every((x) => x.ship && x.ready),
            "Ambos deben comprar su transbordador."
          );
        const crew = coop(g) ? [0, 1] : [i];
        for (const j of crew) {
          const q = g.players[j];
          if (economy(g, j).rental > 0) q.rentWorlds = (q.rentWorlds || 0) + 1;
          q.legacy += economy(g, j).base;
          if (g.o.power) {
            const net = P.grid(w.zones.flatMap((z) => z.props).filter((b) => (b.tenant ?? b.owner) === j), (b) => rentIncome(b, rules(w)), true, q.n, g.starterPower || 0);
            q.legacyFormation = (q.legacyFormation || 0) + net.soldiers;
          }
          for (const z of owned(w, j))
            if (z.cap < 0) {
              z.owner = -1;
              z.d = rules(w).first;
              z.props = [];
            }
          q.n++;
          arrive(g, j);
        }
        if (!g.players.some((x) => !x.withdrawn && x.n === w.number)) delete g.worlds[w.number];
        g.offers = g.offers.filter((x) => !["Territorio", "Propiedad", "Alquiler"].includes(x.kind));
      }
      function manage(g, i, a) {
        const p = g.players[i], w = world(g, i), z = w.zones[num(a.zone, 0, 14)], r = rules(w);
        check(z.owner === i, "Ese sector no es tuyo.");
        let label;
        if (a.type === "expand") {
          const capacity = P.plots(z);
          check(capacity < P.MAX_PLOTS, "L\xEDmite t\xE9cnico de terrenos alcanzado.");
          const price = P.plotPrice(z, propertyCost(1, r));
          pay(p, price);
          z.plots = capacity + 1;
          label = "Ampliaci\xF3n a " + z.plots + " terrenos \u2022 " + price;
        } else if (a.type === "build") {
          const kind = num(a.kind, 0, g.o.power ? props.length - 1 : 17), price = propertyCost(kind, r);
          check(z.props.length < P.plots(z), "Terrenos completos.");
          pay(p, price);
          z.props.push({ id: ++g.serial, kind, level: 1, rent: false, invested: price, owner: i });
          p.stats.built++;
          label = "Construcci\xF3n \u2022 " + props[kind][0] + " \u2022 " + price;
        } else {
          const b = z.props.find((x) => x.id === a.id);
          check(b && b.owner === i && b.tenant == null, "El inmueble no est\xE1 disponible.");
          label = props[b.kind][0];
          if (a.type === "upgrade") {
            check(b.level < 3);
            const cost = upgradePrice(b, r);
            pay(p, cost);
            b.level++;
            b.invested += cost;
            label += " \u2022 Nivel " + b.level + " \u2022 " + cost;
          }
          if (a.type === "powerPause") {
            check(g.o.power);
            b.paused = !b.paused;
            label += b.paused ? " \u2022 Suspendida" : " \u2022 Reactivada";
          }
          if (a.type === "powerPriority") {
            check(g.o.power && !P.isGenerator(b.kind));
            b.priority = ((b.priority ?? 1) + 1) % 3;
            label += " \u2022 Prioridad " + b.priority;
          }
          if (a.type === "rent") {
            check(!g.o.power || P.isLease(b.kind), "Esta instalaci\xF3n no admite alquiler.");
            b.rent = !b.rent;
            label += b.rent ? " \u2022 Alquilada" : " \u2022 Alquiler cerrado";
          }
          if (a.type === "sell") {
            const n = Math.floor(b.invested * 0.8);
            p.money += n;
            p.stats.sales = (p.stats.sales || 0) + 1;
            z.props = z.props.filter((x) => x !== b);
            label += " \u2022 Venta por " + n;
          }
        }
        note(g, p.name + " \u2022 " + z.name + " \u2022 " + label, "economy");
      }
      function migratePowerMatch(g, i, enabled) {
        check(!g.o.power, "La econom\xEDa ya fue actualizada.");
        check(!Object.values(g.worlds).some((w) => w.zones.some((z) => z.props.some((b) => b.tenant != null && !P.isLease(b.kind)))), "Esper\xE1 a que terminen los alquileres de instalaciones especiales.");
        g.powerVotes ??= [false, false];
        g.powerVotes[i] = flag(enabled);
        note(g, g.players[i].name + (enabled ? " acepta la nueva econom\xEDa." : " retir\xF3 su consentimiento."), "economy");
        if (!g.players[1 - i].withdrawn && !g.powerVotes.every(Boolean)) return;
        if (!enabled) return;
        for (const w of Object.values(g.worlds)) for (const z of w.zones) for (const b of z.props) P.retrofit(b);
        for (const p of g.players) {
          p.auto = true;
          p.powerCarry = 0;
        }
        g.o.power = true;
        delete g.powerVotes;
        note(g, "Ambos imperios actualizaron la econom\xEDa. Las instalaciones alquiladas conservan autonom\xEDa de transici\xF3n y los cursos pagos siguen vigentes.", "economy");
      }
      function abandon(g, i, disposition) {
        const p = g.players[i], q = g.players[1 - i];
        check(p && !p.withdrawn && !g.abandoned, "La partida ya fue abandonada.");
        check(["waiting", "active", "finished"].includes(g.state), "La partida ya finaliz\xF3.");
        if (g.state === "waiting") {
          g.abandoned = { by: i, at: g.at };
          g.state = "cancelled";
          note(g, "Invitaci\xF3n cancelada por " + p.name + ".", "result");
          return;
        }
        check(g.state === "active" || q.withdrawn, "La partida ya finaliz\xF3.");
        one(disposition, ["empty", "garrison"]);
        for (const a of g.pending) g.players[a.from].army += a.n;
        g.pending = [];
        releaseSupport(g, true);
        g.offers = [];
        g.loans = [];
        g.pacts = {};
        g.votes = {};
        delete g.powerVotes;
        const current = world(g, i), zones = owned(current, i);
        const base = zones.find((z) => z.cap === i) || zones[0];
        for (const w of Object.values(g.worlds)) for (const z of w.zones) {
          for (const b of z.props) if (b.tenant != null) {
            delete b.tenant;
            delete b.until;
          }
          if (z.owner !== i) continue;
          z.owner = -1;
          z.cap = -1;
          z.d = 0;
          if (disposition === "empty") {
            z.props = [];
            delete z.plots;
            delete z.vacated;
          } else {
            z.vacated = true;
            if (z === base) z.d = p.army + p.work;
            for (const b of z.props) b.owner = -1;
          }
        }
        p.withdrawn = { at: g.at, disposition };
        p.army = 0;
        p.work = 0;
        p.auto = false;
        p.ready = false;
        p.ship = false;
        p.since = null;
        p.streak = 0;
        delete p.course;
        note(g, p.name + " abandon\xF3 su imperio. " + (disposition === "empty" ? "Territorios desocupados sin infraestructura." : "Infraestructura conservada; las tropas defienden la antigua capital o la primera base disponible."), "result");
        if (q.withdrawn) {
          g.state = "finished";
          g.end = null;
          g.turnEnd = null;
          if (!g.result) g.result = { winner: -1, reason: "Ambos jugadores abandonaron", at: g.at, stats: g.players.map((p2) => ({ ...p2.stats })) };
          return;
        }
        if (g.o.kind === "duel" && !g.result) {
          finish(g, 1 - i, "Abandono de " + p.name);
          g.state = "active";
        }
        if (g.state === "active") {
          if (g.turn === i) g.used = false;
          g.turn = 1 - i;
          g.turnEnd = null;
          g.end = null;
          q.streak = 0;
          q.since = null;
          note(g, q.name + " puede seguir jugando sin esperar al otro jugador.", "turn");
        }
      }
      function command(g, i, a) {
        if (a.type === "abandon") return abandon(g, i, a.disposition);
        check(!g.abandoned && !g.players[i]?.withdrawn, "La partida fue abandonada. Cre\xE1 una partida nueva.");
        if (a.type === "color") {
          check(["waiting", "active", "finished"].includes(g.state), "No se puede cambiar el color en esta etapa.");
          check(typeof a.color === "string" && /^#[0-9a-f]{6}$/i.test(a.color), "Elegí un color válido.");
          const p = g.players[i], color = a.color.toLowerCase();
          check(!g.players.some((other, j) => j !== i && other.color.toLowerCase() === color), "Ese color ya lo está usando el otro imperio.");
          if (p.color.toLowerCase() !== color) {
            p.color = color;
            note(g, p.name + " cambió el color de su imperio.");
          }
          return;
        }
        const alone = !!g.players[1 - i]?.withdrawn;
        if (alone) check(!["propose", "accept", "reject", "cancel", "support", "rematch"].includes(a.type), "El otro jugador abandon\xF3 la partida.");
        const p = g.players[i], w = world(g, i), r = rules(w), mine = !turn(g) || g.turn === i;
        if (g.state === "finished" || g.result && a.type === "rematch") {
          one(a.type, ["continue", "rematch"]);
          check(!g.rematch, "La revancha ya existe.");
          g.votes[i] = a.type;
          note(g, p.name + (a.type === "continue" ? " quiere seguir jugando." : " solicita revancha."));
          if (alone || g.votes[1 - i] === a.type) {
            if (a.type === "rematch") {
              g.state = "finished";
              return "rematch";
            }
            g.state = "active";
            g.end = null;
            g.turnEnd = null;
            g.next = g.at + STEP;
            g.votes = {};
            g.used = false;
            for (const [j, q] of g.players.entries()) {
              if (q.withdrawn) continue;
              const wj = world(g, j);
              q.ready = false;
              if (!owned(wj, j).length) {
                const capital = wj.zones.find((z) => z.cap === j);
                capital.owner = j;
                capital.props = [];
                capital.d = 0;
                q.army = Math.max(100, q.army);
                note(g, q.name + " recuper\xF3 su capital para el juego libre.");
              }
            }
            note(g, "Juego libre. Se conserva el resultado original.");
          }
          return;
        }
        check(g.state === "active", "La partida todav\xEDa no est\xE1 activa.");
        switch (a.type) {
          case "powerMigrate":
            migratePowerMatch(g, i, a.enabled);
            break;
          case "refresh":
            break;
          case "propose":
            propose(g, i, a);
            break;
          case "accept":
          case "reject":
          case "cancel":
            respond(g, i, a);
            break;
          case "policy":
            p.policy = one(a.policy, ["army", "all", "evacuate"]);
            break;
          case "retreat": {
            const pending = g.pending.find((x) => x.id === a.id && x.from === i);
            check(pending, "La ofensiva ya no está pendiente. No se pueden retirar tropas tras una batalla.");
            check(Number.isSafeInteger(p.army + pending.n), "La devolución supera el límite numérico seguro.");
            g.pending = g.pending.filter((x) => x.id !== pending.id);
            p.army += pending.n;
            note(g, p.name + " retiró la ofensiva de " + w.zones[pending.zone].name + ". Regresaron " + pending.n + " soldados sin combatir.", "attack");
            break;
          }
          default:
            check(mine, "Esper\xE1 tu turno.");
            check(
              !g.pending.some((x) => x.to === i && turn(g)) || ["defend", "work", "recruit"].includes(a.type),
              "Primero resolv\xE9 la defensa."
            );
            switch (a.type) {
              case "end":
                check(turn(g));
                p.stats.turns = (p.stats.turns || 0) + 1;
                g.turn = alone ? i : 1 - i;
                g.turnEnd = !alone && !g.result && g.o.turnHours ? g.at + g.o.turnHours * H : null;
                g.used = false;
                if (alone || g.turn === 0) cycle(g);
                note(g, "Turno de " + g.players[g.turn].name + ".", "turn");
                break;
              case "defend": {
                const hit = g.pending.find((x) => x.to === i && x.id === a.id);
                check(hit, "La batalla ya se resolvi\xF3.");
                const recall = num(a.recall, 0, p.work);
                p.work -= recall;
                p.army += recall;
                resolve(g, hit, num(a.n, 0, p.army));
                break;
              }
              case "support":
              case "attack":
                attack(g, i, a);
                break;
              case "work": {
                const n = num(a.n);
                if (a.recall === false)
                  check(p.work + n <= 1e6, "El l\xEDmite de trabajadores por imperio es un mill\xF3n.");
                if (flag(a.recall)) {
                  check(p.work >= n);
                  p.army += n;
                  p.work -= n;
                } else {
                  take(p, n);
                  p.work += n;
                }
                break;
              }
              case "recruit": {
                const n = num(a.n, 1, 1e9), price = n * economy(g, i).unit;
                check(Number.isSafeInteger(price) && Number.isSafeInteger(p.army + n), 'El reclutamiento supera el límite numérico seguro.');
                pay(p, price);
                p.army += n;
                note(g, p.name + (g.o.fog === true ? " reclut\xF3 nuevas tropas." : " reclut\xF3 " + n + " soldados por " + price + "."), "economy");
                break;
              }
              case "train":
                train(g, i, false);
                break;
              case "auto":
                p.auto = flag(a.enabled);
                break;
              case "bulk": {
                check(g.o.power);
                const items = owned(w, i).flatMap((z) => z.props).filter((b) => b.tenant == null);
                let spent = 0, steps = 0;
                for (let round = 0; round < 2; round++) {
                  const order = items.filter((b) => b.level < 3).sort((x, y) => upgradePrice(x, r) - upgradePrice(y, r));
                  for (const b of order) {
                    const cost = upgradePrice(b, r);
                    if (p.money < cost) continue;
                    pay(p, cost);
                    b.level++;
                    b.invested += cost;
                    spent += cost;
                    steps++;
                  }
                }
                check(steps, "Saldo insuficiente o niveles m\xE1ximos.");
                note(g, p.name + " mejor\xF3 " + steps + " niveles por " + spent + " monedas.", "economy");
                break;
              }
              case "powerPause":
              case "powerPriority":
              case "expand":
              case "build":
              case "upgrade":
              case "rent":
              case "sell":
                manage(g, i, a);
                break;
              case "ship":
                check(p.ready && !p.ship && p.n < 40);
                pay(p, r.shuttle);
                p.ship = true;
                note(g, p.name + " compr\xF3 un transbordador por " + r.shuttle + ".", "travel");
                break;
              case "travel":
                travel(g, i);
                break;
              default:
                check(false);
            }
        }
        evaluate(g);
        renew(g);
      }
      function view(g, i) {
        const p = g.players[i], q = g.players[1 - i], w = world(g, i);
        const visible = q && (g.o.fog === false || coop(g) || g.pacts.Alianza > g.round || active(g, p, "spy"));
        return {
          i,
          o: g.o,
          starterPower: g.starterPower || 0,
          rev: g.rev,
          at: g.at,
          round: g.round,
          turn: g.turn,
          used: g.used,
          turnEnd: g.turnEnd,
          end: g.end,
          state: p.withdrawn ? "finished" : g.state,
          abandoned: g.abandoned,
          p,
          rival: q && {
            name: q.name,
            withdrawn: q.withdrawn,
            color: q.color,
            sigil: q.sigil,
            n: q.n,
            ready: q.ready,
            ship: q.ship,
            ...visible || g.result ? { army: q.army, work: q.work, money: q.money, stats: q.stats } : {}
          },
          world: w,
          e: w && !p.withdrawn && economy(g, i),
          goals: w && !p.withdrawn && goals(g, i),
          offers: g.offers,
          loans: g.loans,
          pacts: g.pacts,
          pending: g.pending.map((a) => g.o.fog === true && a.from !== i && !visible ? { ...a, n: null } : a),
          support: g.support,
          result: g.result,
          votes: g.votes,
          powerVotes: g.powerVotes,
          rematch: g.rematch,
          log: g.log
        };
      }
      module.exports = {
        create,
        join,
        view,
        advance,
        command,
        nextDue,
        Invalid,
        STEP,
        providence,
        economy,
        evaluate
      };
    }
  });

  // badges.js
  var require_badges = __commonJS({
    "badges.js"(exports, module) {
      (function() {
        const general = {
          advance: 2,
          peace: 1,
          shield: 1,
          army: 1e3,
          work: 100,
          rent: 1,
          tower: 3,
          finance: 5e4,
          military: 1,
          economic: 1,
          jump: 2,
          galaxy: 40,
          ultimate: 1,
          variety: 5,
          perfect: 3,
          trader: 10,
          envoy: 5,
          fort: 10,
          dual: 1,
          network: 5,
          graduates: 1,
          builder: 18,
          cadets: 1e3,
          industry: 1e6,
          spark: 1,
          grid: 60,
          renewables: 3,
          academyGrid: 3
        };
        const entries = [
          ["spark", "Primera chispa", "Constru\xED una instalaci\xF3n generadora de energ\xEDa.", "Energ\xEDa", "Individual y en l\xEDnea"],
          ["grid", "Red imperial", "Alcanz\xE1 60 unidades de capacidad el\xE9ctrica instalada.", "Energ\xEDa", "Individual y en l\xEDnea", 60],
          ["renewables", "Energ\xEDa diversificada", "Constru\xED tres tipos de generadores.", "Energ\xEDa", "Individual y en l\xEDnea", 3],
          ["academyGrid", "Ciudad de cadetes", "Alcanz\xE1 una academia de nivel 3.", "Ej\xE9rcito", "Individual y en l\xEDnea", 3],
          [
            "builder",
            "Ciudad enciclop\xE9dica",
            "Reun\xED los 18 tipos de inmuebles en una campa\xF1a.",
            "Econom\xEDa",
            "Individual y en l\xEDnea",
            18
          ],
          [
            "cadets",
            "Escuela de oficiales",
            "Form\xE1 1.000 soldados en la academia.",
            "Ej\xE9rcito",
            "Individual y en l\xEDnea",
            1e3
          ],
          [
            "industry",
            "Motor imperial",
            "Gener\xE1 un mill\xF3n de monedas en una campa\xF1a.",
            "Econom\xEDa",
            "Individual y en l\xEDnea",
            1e6
          ],
          [
            "front",
            "Frontera abierta",
            "Conquist\xE1 tu primer territorio en l\xEDnea.",
            "Ej\xE9rcito",
            "Multijugador"
          ],
          ["steel", "Escudo de acero", "Resist\xED una ofensiva en l\xEDnea.", "Ej\xE9rcito", "Multijugador"],
          ["crown", "Corona imperial", "Gan\xE1 una partida competitiva.", "Competencia", "Duelo o carrera"],
          [
            "fire",
            "Bautismo de fuego",
            "Gan\xE1 una batalla contra otro jugador.",
            "Competencia",
            "Duelo o carrera"
          ],
          [
            "bunker",
            "Fortaleza inexpugnable",
            "Repel\xE9 diez ataques humanos en una partida.",
            "Competencia",
            "Duelo o carrera",
            10
          ],
          ["rematch", "La revancha", "Gan\xE1 una revancha competitiva.", "Competencia", "Duelo o carrera"],
          [
            "deadline",
            "A contrarreloj",
            "Defend\xE9 con \xE9xito antes de que venza el plazo.",
            "Competencia",
            "Con plazo de defensa"
          ],
          ["market", "Potencia de ultramar", "Gan\xE1 por econom\xEDa en l\xEDnea.", "Competencia", "Duelo o carrera"],
          [
            "veteran",
            "Veterano de guerra",
            "Complet\xE1 diez partidas en l\xEDnea.",
            "Competencia",
            "Multijugador",
            10
          ],
          ["pledge", "Palabra empe\xF1ada", "Concret\xE1 tu primer acuerdo.", "Diplomacia", "Multijugador"],
          ["diplomat", "Diplom\xE1tico", "Cerr\xE1 cinco acuerdos en una partida.", "Diplomacia", "Multijugador", 5],
          ["credit", "Cr\xE9dito de confianza", "Concret\xE1 un pr\xE9stamo.", "Diplomacia", "Multijugador"],
          [
            "peacekeeper",
            "Alto el fuego",
            "Deten\xE9 una ofensiva con un pacto.",
            "Diplomacia",
            "Duelo o carrera"
          ],
          [
            "together",
            "Unidos somos m\xE1s",
            "Gan\xE1 una ofensiva conjunta.",
            "Cooperaci\xF3n",
            "Cooperativa o alianza"
          ],
          [
            "help",
            "Puente de ayuda",
            "Compart\xED dinero o tropas con tu aliado.",
            "Cooperaci\xF3n",
            "Odisea cooperativa"
          ],
          ["orbit", "Rumbo a las estrellas", "Alcanz\xE1 Nerea en l\xEDnea.", "Odisea", "Ambas Odiseas en l\xEDnea", 2],
          [
            "race",
            "Conquistador interplanetario",
            "Gan\xE1 la carrera de 40 mundos.",
            "Odisea",
            "Odisea competitiva",
            40
          ],
          [
            "team",
            "Dos banderas, un destino",
            "Gan\xE1 junto con tu aliado.",
            "Cooperaci\xF3n",
            "Odisea cooperativa"
          ],
          [
            "stars",
            "Hermanos de las estrellas",
            "Complet\xE1 los 40 mundos en equipo.",
            "Odisea",
            "Odisea cooperativa",
            40
          ],
          [
            "relay",
            "Relevo imperial",
            "Termin\xE1 diez turnos propios en una partida.",
            "Competencia",
            "Por turnos",
            10
          ]
        ];
        const goals = { ...general, ...Object.fromEntries(entries.map(([id, , , , , n]) => [id, n || 1])) };
        function merge(...records) {
          const out = {};
          for (const source of records)
            for (const [id, goal] of Object.entries(goals)) {
              const item = source?.[id];
              if (!item || !Number.isSafeInteger(item.value) || item.value <= 0) continue;
              const value = Math.min(goal, Math.max(item.value, out[id]?.value || 0));
              const date = item.value >= goal && Number.isSafeInteger(item.at) && item.at > 0 && item.at <= 864e13 ? item.at : null;
              const at = date && out[id]?.at ? Math.min(date, out[id].at) : date || out[id]?.at || null;
              out[id] = { value, at };
            }
          return out;
        }
        function measure(values, at) {
          return merge(Object.fromEntries(Object.entries(values).map(([k, value]) => [k, { value, at }])));
        }
        function shared(zones, groups, army, work, money, defenses, joined, sales, treaties, income, trained) {
          const buildings = zones.flatMap((z) => z.props), leases = buildings.filter((b) => b.rent);
          return {
            advance: zones.length,
            peace: joined,
            shield: defenses,
            army,
            work,
            rent: leases.length,
            tower: Math.max(0, ...buildings.map((b) => b.level)),
            finance: Math.floor(money),
            variety: new Set(buildings.map((b) => groups[b.kind][4])).size,
            perfect: Math.max(0, ...zones.map((z) => z.props.filter((b) => b.rent && b.level === 3).length)),
            trader: sales,
            envoy: treaties,
            fort: defenses,
            graduates: trained,
            builder: new Set(buildings.map((b) => b.kind)).size,
            cadets: trained,
            industry: Math.floor(income),
            spark: Number(buildings.some((b) => [2, 15, 16, 18, 19].includes(b.kind))),
            grid: buildings.reduce((n, b) => n + ({ 2: 24, 15: 16, 16: 60, 18: 8, 19: 32 }[b.kind] || 0) * b.level, 0),
            renewables: new Set(buildings.filter((b) => [2, 15, 16, 18, 19].includes(b.kind)).map((b) => b.kind)).size,
            academyGrid: Math.max(0, ...buildings.filter((b) => b.kind === 17).map((b) => b.level))
          };
        }
        const api = { general, goals, entries, merge, measure, shared };
        if (typeof module === "object") module.exports = api;
        else window.ImperiumBadges = api;
      })();
    }
  });

  // server/honors.cjs
  var require_honors = __commonJS({
    "server/honors.cjs"(exports, module) {
      var { merge, measure, shared, entries } = require_badges();
      var { props } = require_balance();
      function record(g) {
        if (g.players.length !== 2) return;
        for (const [i, p] of g.players.entries()) {
          if (p.withdrawn) continue;
          const w = g.worlds[p.n], s2 = p.stats, own = w.zones.filter((z) => z.owner === i);
          const won = g.result && (g.result.winner === i || g.result.winner === 2);
          const coop = g.o.kind === "coop", race = g.o.kind === "race", end = won && p.n === 40 && p.completed === 40;
          const wins = p.ways || {};
          const economic = !!wins.economic || won && g.result.reason === "Hegemon\xEDa econ\xF3mica";
          const military = !!wins.military || won && ["Dominio militar", "Ca\xEDda del \xFAltimo territorio"].includes(g.result.reason);
          const completed = end ? 40 : p.n - 1;
          const values = {
            ...shared(
              own,
              props,
              p.army + p.work + g.pending.filter((x) => x.from === i).reduce((n, x) => n + x.n, 0),
              p.work,
              p.money,
              s2.defenses,
              s2.joined,
              s2.sales,
              s2.treaties,
              s2.income,
              s2.formed
            ),
            military: +!!military,
            economic: +!!economic,
            jump: p.n,
            galaxy: completed,
            ultimate: +!!(end && p.lastWay === "military" && (coop || own.length === 15)),
            network: (p.rentWorlds || 0) + Number(own.some((z) => z.props.some((b) => b.rent))),
            dual: +!!p.dual,
            front: s2.conquests,
            steel: s2.defenses,
            crown: +!!(won && !coop),
            fire: s2.pvpWins,
            bunker: s2.pvpDefenses,
            rematch: +!!(won && !coop && g.previous),
            deadline: s2.fastDefense,
            market: +!!(won && !coop && g.result.reason === "Hegemon\xEDa econ\xF3mica"),
            pledge: s2.trades,
            diplomat: s2.trades,
            credit: s2.credit,
            peacekeeper: s2.peacekeeper,
            together: s2.joint,
            help: s2.help,
            orbit: p.n,
            race: race ? completed : 0,
            team: +!!(coop && won && g.result.winner === 2),
            stars: coop ? completed : 0,
            relay: s2.turns
          };
          if (!g.o.power) for (const id of ["spark", "grid", "renewables", "academyGrid"]) delete values[id];
          for (const title of p.awards) {
            const id = entries.find((x) => x[1] === title)?.[0] || { "Primera promoci\xF3n": "graduates" }[title];
            if (id) values[id] = Math.max(values[id] || 0, id === "orbit" ? 2 : 1);
          }
          if (won && p.n === 40 && !p.completed && ["Dominio militar", "Hegemon\xEDa econ\xF3mica"].includes(g.result.reason)) {
            values.galaxy = 40;
            values[coop ? "stars" : "race"] = 40;
          }
          p.honors = merge(p.honors, measure(values, g.at));
        }
      }
      module.exports = { record };
    }
  });

  // <stdin>
  var require_stdin = __commonJS({
    "<stdin>"(exports, module) {
      module.exports = { ...require_engine(), record: require_honors().record };
    }
  });
  return require_stdin();
})();
