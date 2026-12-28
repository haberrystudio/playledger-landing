import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { buildRoom, tableX, tableY, tableZ, screens } from "./room-model";
import { cueControl } from "./cue-control";
import { poolGame, R } from "./pool";

export function createLounge(host, select, report) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!context) throw new Error("This device does not support WebGL2");
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const camera = new T.OrthographicCamera(-6, 6, 5, -5, 0.1, 80);
  const scene = new T.Scene(),
    reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const gen = new T.PMREMGenerator(renderer),
    env = new RoomEnvironment();
  const reflections = gen.fromScene(env, 0.025);
  scene.environment = reflections.texture;
  scene.environmentIntensity = 0.57;
  gen.dispose();
  env.dispose();

  const { arcade, groups, balls, cue, aim, ring, dots, ripples } =
    buildRoom(scene);
  const table = poolGame(matchMedia("(max-width: 899px)").matches ? 4 : 5);
  scene.add(new T.HemisphereLight(0xffefff, 0xffbafa, 1.08));
  const sun = new T.DirectionalLight(0xfffaff, 1.84);
  sun.position.set(3, 12, 5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -6.3,
    right: 6.3,
    top: 6.3,
    bottom: -6.3,
    near: 1,
    far: 28,
  });
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.bias = -0.00025;
  sun.shadow.normalBias = 0.012;
  sun.shadow.radius = 3;
  scene.add(sun);
  for (const [x, z, power] of [
    [-3.08, 0.13, 11],
    [0.03, -2.86, 13],
    [2.85, 0.12, 5],
    [-2.12, -2.7, 7],
    [2.15, -2.73, 7],
  ]) {
    const light = new T.PointLight(0xa537ff, power, 4.75);
    light.position.set(x, 2.7, z);
    scene.add(light);
  }
  const soft = new T.DirectionalLight(0xcbd9ff, 0.92);
  soft.position.set(-3, 5, -6);
  scene.add(soft);
  scene.traverse((o) => {
    if (o.isLight) o.layers.enable(1);
  });
  const handle = cueControl(canvas, camera, table, request, launch);
  let shotPower = 55;
  function launch(value) {
    if (strike || table.moving || table.won) return;
    shotPower = value;
    strike = performance.now() + (reduced.matches ? 0 : 115);
    request();
  }
  // When the camera settles, cache the stationary geometry. The balls,
  // cue, shadows and physical monitors continue to render in 3D each frame.
  let backdrop = null;
  function invalidate() {
    scene.background = null;
    backdrop?.dispose();
    backdrop = null;
  }
  function draw() {
    if (station < 0 || transition) {
      camera.layers.enableAll();
    } else {
      if (!backdrop) {
        backdrop = new T.WebGLRenderTarget(canvas.width, canvas.height, {
          samples: 2,
        });
        backdrop.texture.colorSpace = T.SRGBColorSpace;
        camera.layers.set(0);
        renderer.setRenderTarget(backdrop);
        renderer.render(scene, camera);
        renderer.setRenderTarget(null);
        scene.background = backdrop.texture;
      }
      camera.layers.set(1);
    }
    renderer.render(scene, camera);
  }

  const clamp = T.MathUtils.clamp,
    pi = Math.PI;
  let mount = host,
    station = -1,
    wide = false,
    power = 55,
    frame = 0,
    last = 0,
    visible = true,
    disposed = false;
  let ratio = 1,
    zoom = 1,
    azimuth = pi / 4,
    elevation = 0.48,
    drag = null,
    transition = null,
    previous = "";
  let strike = 0,
    ambientTimer = 0,
    attractUntil = performance.now() + 8000;
  let pose = [0, 1.66, 0, azimuth, elevation, 12.01];

  const ray = new T.Raycaster(),
    plane = new T.Plane(new T.Vector3(0, 1, 0), -(tableY + 0.016 + R));
  const pointer = new T.Vector2(),
    point = new T.Vector3();
  function desired() {
    if (station === -1)
      return [
        0,
        1.66,
        0,
        azimuth,
        elevation,
        Math.max(12.04, 9.72 * ratio) / zoom,
      ];
    if (station === 0)
      return [
        tableX,
        1.18,
        tableZ,
        0,
        pi / 2 - 0.00001,
        Math.max(4.3, 2.505 * ratio),
      ];
    const [x, y, z, w] = screens[station - 1];
    return [
      x,
      y,
      z,
      station === 1 ? pi / 2 : 0,
      0,
      w * Math.max(1.065, 0.614 * ratio),
    ];
  }
  function cameraAt(now) {
    const goal = desired();
    if (transition) {
      const k = clamp((now - transition.time) / 470, 0, 1);
      pose = goal.map((n, i) =>
        T.MathUtils.lerp(transition.from[i], n, k * k * (3 - 2 * k)),
      );
      if (k === 1) transition = null;
    } else pose = goal;
    const [x, y, z, a, e, w] = pose;
    const d = 18,
      off = d * Math.cos(e);
    camera.position.set(
      x + Math.sin(a) * off,
      y + d * Math.sin(e),
      z + Math.cos(a) * off,
    );
    camera.lookAt(x, y, z);
    Object.assign(camera, {
      left: -w / 2,
      right: w / 2,
      top: w / ratio / 2,
      bottom: -w / ratio / 2,
      near: station > 0 && !transition ? d - 0.048 : 0.1,
    });
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  function placeBalls(now) {
    balls.forEach(({ ball, shade }, i) => {
      const b = table.balls[i];
      ball.visible = shade.visible = Boolean(b?.sc);
      if (!b?.sc) return;
      ball.scale.setScalar(b.sc);
      shade.scale.setScalar(b.sc);
      ball.position.y = 1.186 + R + (1 - b.sc) * 0.045;
      ball.rotation.z -= (b.x - ball.position.x) / R;
      ball.rotation.x += (b.z - ball.position.z) / R;
      ball.position.x = shade.position.x = b.x;
      ball.position.z = shade.position.z = b.z;
    });
    const b = table.balls[0],
      a = table.angle;
    aim.visible =
      (station === 0 || handle.pulling || !!strike) &&
      !table.won &&
      !table.moving;
    cue.visible = aim.visible || (station === -1 && !table.active);
    handle.update(station <= 0 && !transition && !strike, station === 0);
    ripples.forEach((mesh, i) => {
      const r = table.ripples[i];
      mesh.visible = !!r && !reduced.matches;
      if (!mesh.visible) return;
      const age = (table.clock - r.time) / 0.36;
      mesh.position.x = r.x;
      mesh.position.z = r.z;
      mesh.scale.setScalar(0.033 + age * 0.18);
      mesh.material.opacity = (1 - age) * r.force;
    });
    if (aim.visible) {
      aim.position.set(b.x, 1.244, b.z);
      aim.rotation.y = -a;
      const length = handle.pulling
        ? Math.min(table.guide(), handle.length * 0.0125)
        : table.guide();
      ring.position.x = length;
      dots.forEach((o, i) => {
        o.position.x = 0.089 + i * 0.073;
        o.visible = o.position.x < length - R;
      });
      const pull = handle.pulling
        ? handle.length / 1.7
        : strike
          ? shotPower
          : power;
      const gap =
        R +
        (0.025 + pull * 0.004) *
          (strike ? Math.max(0, (strike - now) / 115) : 1);
      cue.position.set(b.x - gap * Math.cos(a), 1.258, b.z - gap * Math.sin(a));
      cue.rotation.set(0, -a, -0.087, "YXZ");
    } else {
      cue.position.set(-1.25, 1.334, 0.72);
      cue.rotation.set(0, pi + 0.075, 0.016, "YXZ");
    }
  }
  function notify() {
    const info =
      station <= 0
        ? {
            count: table.count,
            phase: table.won ? "over" : table.moving ? "playing" : "ready",
            score: table.score,
            shots: table.shots,
            scratch: table.scratch,
          }
        : {
            phase: arcade[station].game.phase,
            score: arcade[station].game.score,
            shots: 0,
            scratch: false,
          };
    const key = JSON.stringify(info);
    if (previous !== key) {
      previous = key;
      report(info);
    }
  }
  function paintGame(id, active, time = 0) {
    const { game, map } = arcade[id];
    game.draw(active, time);
    map.needsUpdate = true;
  }
  function render(now) {
    frame = 0;
    if (disposed || !visible || document.hidden) return;
    const dt = last ? Math.min(0.25, (now - last) / 1000) : 0;
    last = now;
    cameraAt(now);
    if (strike && now >= strike) {
      strike = 0;
      table.shoot(shotPower);
    }
    if (station <= 0 && table.active) table.tick(dt);
    if (station > 0) {
      const game = arcade[station].game;
      if (!transition)
        for (let t = dt; t > 0 && game.phase === "playing"; t -= 1 / 90)
          game.tick(Math.min(t, 1 / 90));
      paintGame(station, true);
    }
    if (station === -1 && !reduced.matches && now < attractUntil) {
      paintGame(1, false, now / 1000);
      clearTimeout(ambientTimer);
      ambientTimer = window.setTimeout(request, 72);
    }
    // Keep the actual display geometry and its wall, cull the rest during play.
    for (const g of groups)
      g.visible =
        station <= 0 ||
        !!transition ||
        g.userData.station === station ||
        g.userData.wall === true;
    placeBalls(now);
    draw();
    notify();
    if (
      strike ||
      transition ||
      (station <= 0 && table.active) ||
      (station > 0 && arcade[station].game.phase === "playing")
    )
      request();
    else last = 0;
  }
  function request() {
    if (!disposed && visible && !frame) frame = requestAnimationFrame(render);
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = mount;
    if (!w || !h) return;
    invalidate();
    ratio = w / h;
    renderer.setSize(w, h);
    request();
  }
  const resizeObserver = new ResizeObserver(resize);
  const visibility = new IntersectionObserver((entries) => {
    for (const e of entries)
      if (e.target === mount) {
        visible = e.isIntersecting;
        if (visible) request();
      }
  });
  function resetView() {
    azimuth = pi / 4;
    elevation = 0.48;
    zoom = 1;
    request();
  }
  function pause() {
    if (station > 0) arcade[station].game.pause();
    request();
  }
  function attach(target, id, expanded) {
    if (station > 0) {
      pause();
      paintGame(station, false);
    }
    if (station !== id && !reduced.matches && expanded)
      transition = { from: pose, time: performance.now() };
    else transition = null;
    strike = 0;
    previous = "";
    station = id;
    wide = expanded;
    drag = null;
    visible = true;
    last = 0;
    mount = target;
    resizeObserver.disconnect();
    visibility.disconnect();
    mount.append(canvas);
    handle.attach(mount);
    canvas.style.touchAction = wide ? "none" : "pan-y";
    canvas.style.cursor =
      station === -1
        ? "grab"
        : station === 2 || station === 0
          ? "crosshair"
          : "pointer";
    if (!wide) resetView();
    notify();
    resizeObserver.observe(mount);
    visibility.observe(mount);
    resize();
  }
  function getRay(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(
      ((e.clientX - rect.left) * 2) / rect.width - 1,
      1 - ((e.clientY - rect.top) * 2) / rect.height,
    );
    ray.setFromCamera(pointer, camera);
  }
  function pick() {
    ray.layers.enableAll();
    const [hit] = ray.intersectObjects(groups, true);
    if (!hit) return -1;
    let o = hit.object;
    while (o.parent !== scene) o = o.parent;
    return o.userData.station;
  }
  function control(down) {
    if (transition || strike) return;
    if (station === 0) {
      if (ray.ray.intersectPlane(plane, point)) {
        table.aim(point.x - tableX, point.z - tableZ);
        request();
      }
    } else if (station > 0) {
      const [, , , w] = screens[station - 1],
        unit = pose[5] / w;
      const x = (1 + pointer.x * unit) * 400,
        y = 225 - ((pointer.y * unit) / ratio) * 400;
      arcade[station].game.point(x, y, down);
      request();
    }
  }
  function down(e) {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    getRay(e);
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      a: azimuth,
      e: elevation,
      moved: false,
    };
    if (station !== -1) control(true);
  }
  function move(e) {
    if (!e.isPrimary) return;
    getRay(e);
    if (!drag) {
      if (station === -1)
        canvas.style.cursor = pick() >= 0 ? "pointer" : "grab";
      return;
    }
    if (drag.id !== e.pointerId) return;
    if (station !== -1) {
      control(false);
      return;
    }
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 5) drag.moved = true;
    if (!drag.moved) return;
    transition = null;
    azimuth = clamp(
      drag.a - (dx * 2.75) / canvas.clientWidth,
      0.04,
      pi / 2 - 0.04,
    );
    elevation = clamp(drag.e + (dy * 2) / canvas.clientHeight, 0.29, 1.46);
    canvas.style.cursor = "grabbing";
    request();
  }
  function up(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const click = !drag.moved && e.type === "pointerup";
    drag = null;
    if (station !== -1) return;
    canvas.style.cursor = "grab";
    if (click) {
      getRay(e);
      const id = pick();
      if (id >= 0) select(id);
    } else if (!wide) {
      if (!reduced.matches)
        transition = { from: pose, time: performance.now() };
      resetView();
    }
  }
  function action() {
    if (station === 0) {
      if (table.won) table.reset();
      else launch(power);
    } else if (station > 0) {
      const game = arcade[station].game;
      if (game.phase === "playing") game.pause();
      else game.start();
    }
    request();
  }
  function steer(dir) {
    if (station > 0) arcade[station].game.steer(dir);
    if (station === 0 && !strike) table.turn(dir * 0.012);
    request();
  }
  function key(e) {
    if (!wide || station < 0) return;
    const dir = ["ArrowLeft", "a", "A"].includes(e.key)
      ? -1
      : ["ArrowRight", "d", "D"].includes(e.key)
        ? 1
        : 0;
    if (e.target.tagName === "INPUT" && dir) return;
    if (dir) {
      e.preventDefault();
      steer(e.type === "keydown" ? dir : 0);
    }
    if (
      e.code === "Space" &&
      e.type === "keydown" &&
      !e.repeat &&
      e.target.tagName !== "BUTTON"
    ) {
      e.preventDefault();
      action();
    }
  }
  function visibilityChange() {
    if (document.hidden) pause();
    else request();
  }
  const events = [
    [canvas, "pointerdown", down],
    [canvas, "pointermove", move],
    [canvas, "pointerup", up],
    [canvas, "pointercancel", up],
    [document, "visibilitychange", visibilityChange],
    [window, "blur", pause],
    [window, "keydown", key],
    [window, "keyup", key],
  ];
  events.forEach(([el, name, fn]) => el.addEventListener(name, fn));
  attach(host, -1, false);
  return {
    attach,
    action,
    steer,
    resetView,
    zoom(factor) {
      zoom = clamp(zoom * factor, 0.8, 2.1);
      request();
    },
    setPower(n) {
      power = n;
      request();
    },
    reset() {
      strike = 0;
      if (station === 0) table.reset();
      else if (station > 0) arcade[station].game.reset();
      request();
    },
    dispose() {
      disposed = true;
      clearTimeout(ambientTimer);
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
      events.forEach(([el, name, fn]) => el.removeEventListener(name, fn));
      const mats = new Set();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) mats.add(o.material);
      });
      mats.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
      invalidate();
      handle.dispose();
      sun.shadow.dispose();
      reflections.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
