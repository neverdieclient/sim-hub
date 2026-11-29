/* Roblox-style playable 3D world (three.js). */
(() => {
  "use strict";
  const T = window.THREE;
  if (!T) return;

  let cur = null;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const hash = (str) => {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };
  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  const palette = (id) => {
    const P = [
      ["#7ed957", "#3aa0ff", "#4f5c72", "#f2c14e"],
      ["#ff9f43", "#5f6cff", "#39435a", "#ffd166"],
      ["#4ecdc4", "#ff6b6b", "#2f3e52", "#ffe66d"],
      ["#a78bfa", "#22d3ee", "#334155", "#fbbf24"],
      ["#f97316", "#2563eb", "#1e293b", "#facc15"],
      ["#34d399", "#e11d48", "#3b0764", "#fde68a"],
    ];
    return P[id % P.length];
  };

  function canvasTex(w, h, draw) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }

  function skyTexture(top, bottom) {
    const tex = canvasTex(16, 256, (g, w, h) => {
      const grd = g.createLinearGradient(0, 0, 0, h);
      grd.addColorStop(0, top);
      grd.addColorStop(0.58, bottom);
      grd.addColorStop(1, "#eef7ff");
      g.fillStyle = grd;
      g.fillRect(0, 0, w, h);
    });
    tex.magFilter = T.LinearFilter;
    return tex;
  }

  function makeFace() {
    return canvasTex(256, 256, (g) => {
      g.clearRect(0, 0, 256, 256);
      g.fillStyle = "#1b1b22";
      g.beginPath();
      g.ellipse(88, 104, 13, 22, 0, 0, Math.PI * 2);
      g.ellipse(168, 104, 13, 22, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#1b1b22";
      g.lineWidth = 9;
      g.lineCap = "round";
      g.beginPath();
      g.arc(128, 138, 38, 0.22 * Math.PI, 0.78 * Math.PI);
      g.stroke();
    });
  }

  function nameTag(text) {
    const tex = canvasTex(512, 128, (g) => {
      g.clearRect(0, 0, 512, 128);
      g.font = "bold 44px 'Builder Sans', Arial, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineWidth = 10;
      g.strokeStyle = "rgba(0,0,0,.55)";
      g.strokeText(text, 256, 64);
      g.fillStyle = "#ffffff";
      g.fillText(text, 256, 64);
    });
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
    sp.scale.set(6.4, 1.6, 1);
    return sp;
  }

  function hashColor(str, fallback) {
    if (!str) return fallback;
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 360;
    return new T.Color(`hsl(${h}, 62%, 52%)`);
  }

  function buildCharacter(seed, opts) {
    const rand = rng(seed);
    const skinTones = ["#f3c99a", "#e0ac69", "#c68642", "#8d5524", "#ffdbac"];
    const skin = new T.Color(skinTones[Math.floor(rand() * skinTones.length)]);
    const shirtCol = opts.shirtColor || hashColor(opts.shirt, new T.Color("#2f6fed"));
    const pantsCol = opts.pantsColor || hashColor(opts.pants, new T.Color("#3b4a63"));
    const hairCol = hashColor(opts.hair, new T.Color("#3a2a1e"));
    const mat = (c, r = 0.75) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: 0.04 });

    const root = new T.Group();
    const body = new T.Group();
    root.add(body);

    const torso = new T.Mesh(new T.BoxGeometry(2, 2, 1), mat(shirtCol, 0.85));
    torso.position.y = 3;
    torso.castShadow = true;
    torso.receiveShadow = true;
    body.add(torso);

    const head = new T.Mesh(new T.BoxGeometry(1.3, 1.3, 1.3), mat(skin, 0.8));
    head.position.y = 4.75;
    head.castShadow = true;
    body.add(head);

    const face = new T.Mesh(
      new T.PlaneGeometry(1.15, 1.15),
      new T.MeshBasicMaterial({ map: makeFace(), transparent: true, depthWrite: false })
    );
    face.position.set(0, 4.75, 0.66);
    body.add(face);

    const arms = [];
    for (const side of [-1, 1]) {
      const pivot = new T.Group();
      pivot.position.set(side * 1.5, 4, 0);
      const arm = new T.Mesh(new T.BoxGeometry(1, 2, 1), mat(side > 0 && opts.sleeve ? shirtCol : skin, 0.85));
      arm.position.y = -1;
      arm.castShadow = true;
      pivot.add(arm);
      const hand = new T.Mesh(new T.BoxGeometry(1, 0.3, 1), mat(skin, 0.9));
      hand.position.y = -2.05;
      pivot.add(hand);
      body.add(pivot);
      arms.push(pivot);
    }

    const legs = [];
    for (const side of [-1, 1]) {
      const pivot = new T.Group();
      pivot.position.set(side * 0.5, 2, 0);
      const leg = new T.Mesh(new T.BoxGeometry(1, 2, 1), mat(pantsCol, 0.9));
      leg.position.y = -1;
      leg.castShadow = true;
      pivot.add(leg);
      const shoe = new T.Mesh(new T.BoxGeometry(1.04, 0.34, 1.34), mat(new T.Color("#26282e"), 0.95));
      shoe.position.set(0, -2.05, 0.14);
      shoe.castShadow = true;
      pivot.add(shoe);
      body.add(pivot);
      legs.push(pivot);
    }

    if (opts.hat) {
      const hat = new T.Group();
      const crown = new T.Mesh(new T.BoxGeometry(1.7, 0.55, 1.7), mat(hairCol, 0.65));
      crown.position.y = 0.15;
      hat.add(crown);
      const brim = new T.Mesh(new T.BoxGeometry(1.45, 0.9, 1.45), mat(hairCol, 0.7));
      brim.position.y = -0.45;
      hat.add(brim);
      hat.position.set(0, 5.42, 0);
      hat.traverse((o) => (o.castShadow = true));
      body.add(hat);
    }
    if (opts.back) {
      const pack = new T.Mesh(new T.BoxGeometry(1.5, 1.5, 0.6), mat(hashColor(opts.back, new T.Color("#c2410c")), 0.7));
      pack.position.set(0, 3.15, -0.78);
      pack.castShadow = true;
      body.add(pack);
    }

    root.userData.body = body;
    root.userData.arms = arms;
    root.userData.legs = legs;
    root.userData.head = head;
    return root;
  }

  function gridTexture(a, b, lines) {
    return canvasTex(256, 256, (g) => {
      g.fillStyle = a;
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = b;
      g.lineWidth = 2;
      for (let i = 0; i <= 256; i += 256 / lines) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i, 256);
        g.stroke();
        g.beginPath();
        g.moveTo(0, i);
        g.lineTo(256, i);
        g.stroke();
      }
      g.globalAlpha = 0.1;
      g.fillStyle = "#000";
      for (let i = 0; i < 24; i++) g.fillRect(Math.random() * 256, Math.random() * 256, 6, 6);
    });
  }

  function start(opts) {
    stop();
    const { container, game } = opts;
    const id = Math.abs(Number(game.id) || 1);
    const rand = rng(hash(String(game.id) + game.name));
    const pal = palette(id);
    const world = new T.Group();

    const scene = new T.Scene();
    const skyTop = new T.Color("#4a9fe0").lerp(new T.Color(pal[1]), 0.14);
    const skyBottom = new T.Color("#cfe8ff");
    scene.fog = new T.Fog(skyBottom.getHex(), 110, 340);

    const camera = new T.PerspectiveCamera(58, 1, 0.1, 900);
    const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.className = "world-canvas";
    container.appendChild(renderer.domElement);

    const sky = new T.Mesh(
      new T.SphereGeometry(500, 32, 20),
      new T.MeshBasicMaterial({ map: skyTexture(skyTop.getStyle(), skyBottom.getStyle()), side: T.BackSide, depthWrite: false, fog: false })
    );
    scene.add(sky);
    scene.add(new T.HemisphereLight(0xffffff, 0x6d7688, 0.6));
    const sun = new T.DirectionalLight(0xfff3d6, 1.05);
    sun.position.set(38, 62, 24);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -70;
    sun.shadow.camera.right = 70;
    sun.shadow.camera.top = 70;
    sun.shadow.camera.bottom = -70;
    sun.shadow.camera.far = 220;
    scene.add(sun);
    scene.add(new T.AmbientLight(0xffffff, 0.22));

    /* backdrop billboards with real game screenshots */
    const shots = (game.thumbs || []).filter(Boolean).slice(0, 2);
    if (shots.length) {
      const loader = new T.TextureLoader();
      shots.forEach((src, i) => {
        loader.load(src, (tex) => {
          tex.encoding = T.sRGBEncoding;
          const mat = new T.MeshBasicMaterial({ map: tex, fog: true });
          const mesh = new T.Mesh(new T.PlaneGeometry(150, 84), mat);
          const ang = i === 0 ? Math.PI * 0.5 : Math.PI * 1.5;
          mesh.position.set(Math.sin(ang) * 260, 60, Math.cos(ang) * 260);
          mesh.lookAt(0, 50, 0);
          world.add(mesh);
        });
      });
    }

    /* base island */
    const baseSize = 46;
    const baseTex = gridTexture("#5dbb46", "#4aa838", 10);
    baseTex.wrapS = baseTex.wrapT = T.RepeatWrapping;
    baseTex.repeat.set(5, 5);
    const base = new T.Mesh(
      new T.BoxGeometry(baseSize, 8, baseSize),
      [
        new T.MeshStandardMaterial({ color: "#7b5232", roughness: 1 }),
        new T.MeshStandardMaterial({ color: "#7b5232", roughness: 1 }),
        new T.MeshStandardMaterial({ map: baseTex, roughness: 1 }),
        new T.MeshStandardMaterial({ color: "#6b4429", roughness: 1 }),
        new T.MeshStandardMaterial({ color: "#7b5232", roughness: 1 }),
        new T.MeshStandardMaterial({ color: "#7b5232", roughness: 1 }),
      ]
    );
    base.position.y = -4;
    base.receiveShadow = true;
    world.add(base);

    const platforms = [{ x: 0, y: 0, z: 0, w: baseSize, d: baseSize }];

    /* decorative trees + rocks on the island */
    const treeMat = new T.MeshStandardMaterial({ color: "#2f8f3f", roughness: 0.95 });
    const trunkMat = new T.MeshStandardMaterial({ color: "#7a4a26", roughness: 1 });
    for (let i = 0; i < 10; i++) {
      const a = rand() * Math.PI * 2;
      const r = 18 + rand() * 4;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (Math.abs(x) < 9) continue;
      const g = new T.Group();
      const trunk = new T.Mesh(new T.CylinderGeometry(0.45, 0.55, 4, 8), trunkMat);
      trunk.position.y = 2;
      trunk.castShadow = true;
      g.add(trunk);
      const crown = new T.Mesh(new T.SphereGeometry(2.2 + rand() * 0.9, 10, 8), treeMat);
      crown.position.y = 5;
      crown.scale.y = 1.15;
      crown.castShadow = true;
      g.add(crown);
      g.position.set(x, 0, z);
      world.add(g);
    }
    const rockMat = new T.MeshStandardMaterial({ color: "#9aa3ad", roughness: 1 });
    for (let i = 0; i < 9; i++) {
      const a = rand() * Math.PI * 2;
      const r = 14 + rand() * 8;
      const rock = new T.Mesh(new T.DodecahedronGeometry(0.7 + rand() * 0.9, 0), rockMat);
      rock.position.set(Math.cos(a) * r, 0.5, Math.sin(a) * r);
      rock.rotation.set(rand() * 3, rand() * 3, rand() * 3);
      rock.castShadow = true;
      rock.receiveShadow = true;
      world.add(rock);
    }

    /* logo billboard high above spawn */
    const logoTex = canvasTex(512, 256, (g) => {
      g.clearRect(0, 0, 512, 256);
      g.font = "italic 900 118px 'Builder Sans', Arial, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineWidth = 16;
      g.strokeStyle = "rgba(10,14,24,.55)";
      g.strokeText("ROBLOX", 256, 138);
      g.fillStyle = "#ffffff";
      g.fillText("ROBLOX", 256, 138);
    });
    const logo = new T.Mesh(
      new T.PlaneGeometry(16, 8),
      new T.MeshBasicMaterial({ map: logoTex, transparent: true, side: T.DoubleSide, fog: false, depthWrite: false })
    );
    logo.position.set(0, 26, -44);
    world.add(logo);

    /* floating decorative blocks orbiting the island */
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const b = new T.Mesh(
        new T.BoxGeometry(1.8, 1.8, 1.8),
        new T.MeshStandardMaterial({ color: pal[i % pal.length], roughness: 0.7 })
      );
      b.position.set(Math.cos(a) * (30 + rand() * 8), 16 + rand() * 14, Math.sin(a) * (30 + rand() * 8));
      b.rotation.set(rand(), rand(), rand());
      b.castShadow = true;
      world.add(b);
    }

    /* floating clouds */
    const cloudMat = new T.MeshStandardMaterial({ color: "#ffffff", roughness: 1, transparent: true, opacity: 0.92 });
    for (let i = 0; i < 16; i++) {
      const c = new T.Group();
      for (let k = 0; k < 3; k++) {
        const s = 4 + rand() * 6;
        const b = new T.Mesh(new T.BoxGeometry(s, s * 0.5, s * 0.8), cloudMat);
        b.position.set((rand() - 0.5) * 10, (rand() - 0.5) * 2, (rand() - 0.5) * 8);
        c.add(b);
      }
      c.position.set((rand() - 0.5) * 260, 55 + rand() * 40, (rand() - 0.5) * 260);
      world.add(c);
    }

    /* parkour course */
    const courseMats = pal.map(
      (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0.05 })
    );
    let px = 0;
    let pz = -6;
    let py = 0;
    const coins = [];
    const TOTAL_COINS = 12;
    let angle = 0;
    for (let i = 0; i < 16; i++) {
      const dist = 7.2 + rand() * 1.8;
      angle += (rand() - 0.5) * 1.15 + 0.18;
      px += Math.sin(angle) * dist;
      pz -= Math.cos(angle) * dist * 0.9;
      if (i === 6 || i === 12) py += 1.9;
      else if (i === 9) py += 1.6;
      const w = 5.4 + rand() * 1.6;
      const d = 5.4 + rand() * 1.6;
      const thick = 1.2;
      const mat = courseMats[i % courseMats.length];
      const slab = new T.Mesh(new T.BoxGeometry(w, thick, d), mat);
      slab.position.set(px, py - thick / 2, pz);
      slab.castShadow = true;
      slab.receiveShadow = true;
      world.add(slab);
      const trim = new T.Mesh(
        new T.BoxGeometry(w + 0.24, 0.18, d + 0.24),
        new T.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6, emissive: new T.Color(pal[3]), emissiveIntensity: 0.12 })
      );
      trim.position.set(px, py + 0.02, pz);
      world.add(trim);
      platforms.push({ x: px, y: py, z: pz, w, d });

      if (i < TOTAL_COINS) {
        const coin = new T.Group();
        const ring = new T.Mesh(
          new T.CylinderGeometry(1.05, 1.05, 0.22, 24),
          new T.MeshStandardMaterial({ color: "#ffd34d", emissive: new T.Color("#8a5b00"), emissiveIntensity: 0.45, metalness: 0.55, roughness: 0.35 })
        );
        ring.rotation.x = Math.PI / 2;
        coin.add(ring);
        const hole = new T.Mesh(
          new T.TorusGeometry(0.42, 0.14, 8, 20),
          new T.MeshStandardMaterial({ color: "#fff3b0", emissive: new T.Color("#b8860b"), emissiveIntensity: 0.5 })
        );
        coin.add(hole);
        coin.position.set(px, py + 2.4, pz);
        world.add(coin);
        coins.push({ mesh: coin, x: px, y: py + 2.4, z: pz, taken: false });
      }
    }

    /* finishing pad with beacon */
    const goal = new T.Group();
    const padMat = new T.MeshStandardMaterial({ color: "#c9ced8", roughness: 0.5, emissive: new T.Color("#335fff"), emissiveIntensity: 0.1 });
    const pad = new T.Mesh(new T.CylinderGeometry(4.4, 4.4, 0.5, 32), padMat);
    pad.position.y = 0.25;
    pad.receiveShadow = true;
    pad.castShadow = true;
    goal.add(pad);
    const beam = new T.Mesh(
      new T.CylinderGeometry(1.1, 2.6, 42, 24, 1, true),
      new T.MeshBasicMaterial({ color: "#7fa8ff", transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false, fog: false })
    );
    beam.position.y = 21;
    goal.add(beam);
    const flagPole = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 7, 8), new T.MeshStandardMaterial({ color: "#e5e7eb" }));
    flagPole.position.set(0, 3.5, 0);
    goal.add(flagPole);
    const flag = new T.Mesh(new T.PlaneGeometry(3, 1.7), new T.MeshStandardMaterial({ color: "#00a25b", side: T.DoubleSide }));
    flag.position.set(1.55, 6.1, 0);
    goal.add(flag);
    goal.position.set(px + Math.sin(angle) * 9, py + 0.4, pz - Math.cos(angle) * 8);
    world.add(goal);
    platforms.push({ x: goal.position.x, y: goal.position.y + 0.5, z: goal.position.z, w: 8.4, d: 8.4 });
    const goalPos = { x: goal.position.x, y: goal.position.y + 0.5, z: goal.position.z };

    /* player */
    const eq = opts.equipped || {};
    const eqTypes = {};
    Object.values(eq).forEach((it) => {
      if (it && it.type) eqTypes[it.type] = it;
    });
    const shirtItem = eqTypes.Shirt || eqTypes.TShirt || eqTypes.ShirtAccessory;
    const pantsItem = eqTypes.Pants || eqTypes.PantsAccessory;
    const hatItem = eqTypes.Hat || eqTypes.HairAccessory;
    const backItem = eqTypes.BackAccessory;
    const player = buildCharacter(hash(String(game.id) + "hero"), {
      shirt: shirtItem ? shirtItem.name : "Roblox",
      pants: pantsItem ? pantsItem.name : "Jeans",
      hair: hatItem ? hatItem.name : "Hair",
      hat: !!hatItem,
      back: backItem ? backItem.name : "",
      sleeve: true,
    });
    player.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    const tag = nameTag(opts.username || "Builder");
    tag.position.set(0, 6.6, 0);
    player.add(tag);
    player.rotation.y = Math.PI;
    world.add(player);

    const spawn = { x: 0, y: 0, z: 4 };
    const pos = new T.Vector3(spawn.x, spawn.y, spawn.z);
    const vel = new T.Vector3();

    /* npc players */
    const npcNames = ["NoobMaster", "xX_Dark_Xx", "Masha_Play", "Robloxian", "Kekc"];
    const npcs = [];
    for (let i = 0; i < 4; i++) {
      const n = buildCharacter(hash(npcNames[i] + game.id), {
        shirt: npcNames[i],
        pants: "Pants" + i,
        hat: i % 2 === 0,
      });
      n.position.set(-10 + i * 6.6, 0, -2 - (i % 2) * 3);
      n.rotation.y = rand() * Math.PI * 2;
      const t = nameTag(npcNames[i]);
      t.position.set(0, 6.6, 0);
      n.add(t);
      world.add(n);
      npcs.push({ obj: n, base: n.position.clone(), phase: rand() * 6.28, speed: 0.5 + rand() * 0.5 });
    }

    scene.add(world);

    /* input */
    const keys = Object.create(null);
    const onKeyDown = (e) => {
      keys[e.code] = true;
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
    };
    const onKeyUp = (e) => (keys[e.code] = false);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    const onBlur = () => Object.keys(keys).forEach((k) => (keys[k] = false));
    window.addEventListener("blur", onBlur);

    let yaw = 0;
    let pitch = 0.3;
    let dist = 19;
    let dragging = false;
    let lx = 0;
    let ly = 0;
    const dom = renderer.domElement;
    const onDown = (e) => {
      dragging = true;
      lx = e.clientX;
      ly = e.clientY;
      dom.setPointerCapture && dom.setPointerCapture(e.pointerId);
    };
    const onMove = (e) => {
      if (!dragging) return;
      yaw -= (e.clientX - lx) * 0.006;
      pitch = clamp(pitch + (e.clientY - ly) * 0.004, 0.06, 1.15);
      lx = e.clientX;
      ly = e.clientY;
    };
    const onUp = () => (dragging = false);
    dom.addEventListener("pointerdown", onDown);
    dom.addEventListener("pointermove", onMove);
    dom.addEventListener("pointerup", onUp);
    dom.addEventListener("pointercancel", onUp);
    const onWheel = (e) => {
      e.preventDefault();
      dist = clamp(dist + e.deltaY * 0.012, 8, 28);
    };
    dom.addEventListener("wheel", onWheel, { passive: false });

    /* touch buttons created by HUD */
    const touchBtns = [...container.querySelectorAll("[data-move]")];
    const keyFor = { w: "KeyW", a: "KeyA", s: "KeyS", d: "KeyD", jump: "Space", run: "ShiftLeft" };
    const touchHandlers = [];
    touchBtns.forEach((btn) => {
      const code = keyFor[btn.dataset.move];
      const dn = (e) => {
        e.preventDefault();
        keys[code] = true;
      };
      const up = (e) => {
        e.preventDefault();
        keys[code] = false;
      };
      btn.addEventListener("pointerdown", dn);
      btn.addEventListener("pointerup", up);
      btn.addEventListener("pointerleave", up);
      btn.addEventListener("pointercancel", up);
      touchHandlers.push([btn, dn, up]);
    });

    /* HUD callbacks */
    let collected = 0;
    let won = false;
    const started = performance.now();
    const timerEl = container.querySelector("#world-timer");
    const coinEl = container.querySelector("#world-coins");
    if (coinEl) coinEl.textContent = `0 / ${TOTAL_COINS}`;
    let respawns = 0;

    function respawn() {
      pos.set(spawn.x, spawn.y + 0.2, spawn.z);
      vel.set(0, 0, 0);
      respawns++;
      if (opts.onRespawn) opts.onRespawn(respawns);
    }

    function update(dt) {
      const speed = keys.ShiftLeft || keys.ShiftRight ? 21 : 14;
      let ix = 0;
      let iz = 0;
      if (keys.KeyW || keys.ArrowUp) iz -= 1;
      if (keys.KeyS || keys.ArrowDown) iz += 1;
      if (keys.KeyA || keys.ArrowLeft) ix -= 1;
      if (keys.KeyD || keys.ArrowRight) ix += 1;
      const len = Math.hypot(ix, iz) || 1;
      ix /= len;
      iz /= len;
      const sin = Math.sin(yaw);
      const cos = Math.cos(yaw);
      const wx = ix * cos - iz * sin;
      const wz = ix * sin + iz * cos;

      vel.x = lerp(vel.x, wx * speed, clamp(dt * 12, 0, 1));
      vel.z = lerp(vel.z, wz * speed, clamp(dt * 12, 0, 1));
      vel.y -= 52 * dt;
      if ((keys.Space || keys.KeyJ) && player.userData.grounded) {
        vel.y = 17.5;
        player.userData.grounded = false;
      }
      const prevY = pos.y;
      pos.x += vel.x * dt;
      pos.z += vel.z * dt;
      pos.y += vel.y * dt;

      let ground = null;
      if (vel.y <= 0.001) {
        for (const p of platforms) {
          if (Math.abs(pos.x - p.x) <= p.w / 2 + 0.35 && Math.abs(pos.z - p.z) <= p.d / 2 + 0.35) {
            if (prevY >= p.y - 0.5 && pos.y <= p.y + 0.35) {
              if (!ground || p.y > ground.y) ground = p;
            }
          }
        }
      }
      if (ground) {
        pos.y = ground.y;
        vel.y = 0;
        player.userData.grounded = true;
      } else {
        player.userData.grounded = false;
        if (pos.y < -30) respawn();
      }

      const moving = Math.hypot(vel.x, vel.z) > 1.2;
      if (moving) {
        const target = Math.atan2(vel.x, vel.z);
        let d = target - player.rotation.y;
        while (d > Math.PI) d -= Math.PI * 2;
        while (d < -Math.PI) d += Math.PI * 2;
        player.rotation.y += d * clamp(dt * 12, 0, 1);
      }
      const t = performance.now() / 1000;
      const swing = moving && player.userData.grounded ? Math.sin(t * (speed > 16 ? 14 : 10)) * 0.75 : 0;
      player.userData.legs[0].rotation.x = swing;
      player.userData.legs[1].rotation.x = -swing;
      player.userData.arms[0].rotation.x = -swing * 0.85;
      player.userData.arms[1].rotation.x = swing * 0.85;
      if (!player.userData.grounded) {
        player.userData.arms[0].rotation.x = -2.2;
        player.userData.arms[1].rotation.x = -2.2;
        player.userData.legs[0].rotation.x = 0.35;
        player.userData.legs[1].rotation.x = -0.35;
      }
      const bob = moving && player.userData.grounded ? Math.abs(Math.sin(t * (speed > 16 ? 14 : 10))) * 0.16 : Math.sin(t * 2) * 0.05;
      player.userData.body.position.y = bob;
      player.position.copy(pos);

      /* coins */
      for (const c of coins) {
        if (c.taken) continue;
        c.mesh.rotation.y += dt * 2.6;
        c.mesh.position.y = c.y + Math.sin(t * 2 + c.x) * 0.22;
        const dx = pos.x - c.x;
        const dy = pos.y + 3 - c.mesh.position.y;
        const dz = pos.z - c.z;
        if (dx * dx + dy * dy + dz * dz < 8.2) {
          c.taken = true;
          c.mesh.visible = false;
          collected++;
          if (coinEl) coinEl.textContent = `${collected} / ${TOTAL_COINS}`;
          if (opts.onCoin) opts.onCoin(collected, TOTAL_COINS);
          if (collected === TOTAL_COINS) {
            padMat.color.set("#ffd34d");
            padMat.emissive.set("#b8860b");
            padMat.emissiveIntensity = 0.65;
          }
        }
      }

      /* goal */
      if (!won && collected === TOTAL_COINS) {
        const gd = (pos.x - goalPos.x) ** 2 + (pos.z - goalPos.z) ** 2;
        if (gd < 26 && Math.abs(pos.y - goalPos.y) < 2.5) {
          won = true;
          if (opts.onWin) opts.onWin({ coins: collected, seconds: Math.round((performance.now() - started) / 1000), respawns });
        }
      }

      /* npc idle motion */
      npcs.forEach((n, i) => {
        const tt = t * n.speed + n.phase;
        n.obj.position.x = n.base.x + Math.sin(tt) * 2.2;
        n.obj.position.z = n.base.z + Math.cos(tt * 0.8) * 1.8;
        n.obj.rotation.y = Math.atan2(Math.cos(tt) * 2.2, -Math.sin(tt * 0.8) * 1.8) + Math.PI;
        const sw = Math.sin(t * 5 + i) * 0.4;
        n.obj.userData.legs[0].rotation.x = sw;
        n.obj.userData.legs[1].rotation.x = -sw;
        n.obj.userData.arms[0].rotation.x = -sw;
        n.obj.userData.arms[1].rotation.x = sw;
      });

      /* camera */
      const target = new T.Vector3(pos.x, pos.y + 4.6, pos.z);
      const hd = Math.cos(pitch) * dist;
      const desired = new T.Vector3(target.x + Math.sin(yaw) * hd, target.y + Math.sin(pitch) * dist, target.z + Math.cos(yaw) * hd);
      camera.position.lerp(desired, clamp(dt * 7, 0, 1));
      camera.lookAt(target);

      if (timerEl) {
        const s = Math.floor((performance.now() - started) / 1000);
        timerEl.textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
      }
    }

    function resize() {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      update(dt);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    cur = {
      stop() {
        cancelAnimationFrame(raf);
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup", onKeyUp);
        window.removeEventListener("blur", onBlur);
        window.removeEventListener("resize", resize);
        dom.removeEventListener("pointerdown", onDown);
        dom.removeEventListener("pointermove", onMove);
        dom.removeEventListener("pointerup", onUp);
        dom.removeEventListener("pointercancel", onUp);
        dom.removeEventListener("wheel", onWheel);
        touchHandlers.forEach(([b, dn, up]) => {
          b.removeEventListener("pointerdown", dn);
          b.removeEventListener("pointerup", up);
          b.removeEventListener("pointerleave", up);
          b.removeEventListener("pointercancel", up);
        });
        scene.traverse((o) => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) {
            const mats = Array.isArray(o.material) ? o.material : [o.material];
            mats.forEach((m) => {
              if (m.map) m.map.dispose();
              m.dispose();
            });
          }
        });
        renderer.dispose();
        if (renderer.domElement.parentNode) renderer.domElement.remove();
      },
      reset() {
        won = false;
        collected = 0;
        coins.forEach((c) => {
          c.taken = false;
          c.mesh.visible = true;
        });
        if (coinEl) coinEl.textContent = `0 / ${TOTAL_COINS}`;
        respawn();
      },
      get coins() {
        return collected;
      },
      get position() {
        return { x: pos.x, y: pos.y, z: pos.z, grounded: !!player.userData.grounded };
      },
      total: TOTAL_COINS,
    };
    if (opts.onReady) opts.onReady({ total: TOTAL_COINS });
    return cur;
  }

  function stop() {
    if (cur) {
      try {
        cur.stop();
      } catch (e) {}
      cur = null;
    }
  }

  window.RobloxWorld = { start, stop };
})();
