import test from "node:test";
import assert from "node:assert/strict";
import { poolGame, order, X, Z, R } from "../src/lib/pool.js";

function settle(game, fps = 60) {
  for (let i = 0; game.active && i < fps * 10; i++) game.tick(1 / fps);
  assert.equal(game.active, false);
}

for (const rows of [4, 5]) {
  test(`The ${rows}-row break is independent of frame rate`, () => {
    let expected;
    for (const fps of [15, 30, 60, 90, 144]) {
      const game = poolGame(rows);
      assert.deepEqual(
        game.balls.map((b) => b.id),
        order.slice(0, rows === 4 ? 11 : 16),
      );
      const front = game.balls[1].x;
      game.shoot(100);
      game.shoot(50);
      settle(game, fps);
      assert.equal(game.shots, 1);
      assert.notEqual(game.balls[1].x, front);
      expected ??= game.balls;
      assert.deepEqual(game.balls, expected);
    }
  });

  test(`100 consecutive shots stay on the ${rows}-row table or in pockets`, () => {
    const g = poolGame(rows);
    for (let i = 0; i < 100; i++) {
      g.turn(i * 2.4);
      g.shoot(100 - ((i * 29) % 90));
      settle(g);
      assert.equal(g.balls[0].sc, 1);
      for (const b of g.balls) {
        assert.ok(Math.abs(b.x) <= X && Math.abs(b.z) <= Z);
        assert.ok(b.sc === 0 || b.sc === 1);
      }
    }
  });
}

test("Scratching returns the cue to an unoccupied spot", () => {
  const g = poolGame();
  const cue = g.balls[0];
  g.aim(-X, -Z);
  g.shoot(55);
  while (g.moving && !g.scratch) g.tick(1 / 60);
  assert.ok(g.scratch);
  g.balls[1].x = -0.52 * X;
  g.balls[1].z = 0;
  settle(g);
  assert.equal(cue.sc, 1);
  assert.equal(g.score, 0);
  assert.ok(Math.hypot(cue.x - g.balls[1].x, cue.z) > 2 * R);
});

test("The last pocket triggers a win before the automatic rerack", () => {
  const g = poolGame();
  for (const ball of g.balls.slice(2)) ball.sc = 0;
  Object.assign(g.balls[1], { x: X - 0.01, z: Z - 0.01 });
  g.shoot(6);
  for (let i = 0; i < 300 && !g.won; i++) g.tick(1 / 60);
  assert.ok(g.won);
  assert.equal(g.score, 15);
  settle(g);
  assert.equal(g.shots, 0);
  assert.deepEqual(g.balls, poolGame().balls);
});
