import { describe, it, expect } from "vitest";

import { World } from "../dynamics/World";
import { BoxShape } from "../collision/shape/BoxShape";
import { CircleShape } from "../collision/shape/CircleShape";
import { EdgeShape } from "../collision/shape/EdgeShape";
import { stats } from "../util/stats";
import "../collision/shape/CollideCircle";
import "../collision/shape/CollideCirclePolygon";
import "../collision/shape/CollideEdgeCircle";

describe("TOI of distant shapes", function (): void {
  it("is not computed when only the fat AABBs overlap", function (): void {
    const world = new World();
    const wall = world.createBody();
    wall.createFixture(new EdgeShape({ x: 0.1, y: -1 }, { x: 0.1, y: 1 }));
    const ball = world.createDynamicBody({ bullet: true, angularVelocity: 5 });
    ball.createFixture(new CircleShape(0.02), 1);

    world.step(1 / 60);
    expect(world.getContactCount()).equal(1);

    stats.toiCalls = 0;
    world.step(1 / 60);
    expect(stats.toiCalls).equal(0);
  });

  it("is computed when the shapes may meet", function (): void {
    const world = new World();
    const wall = world.createBody();
    wall.createFixture(new EdgeShape({ x: 0.1, y: -1 }, { x: 0.1, y: 1 }));
    const ball = world.createDynamicBody({ bullet: true, linearVelocity: { x: 60, y: 0 } });
    ball.createFixture(new CircleShape(0.02), 1);

    for (let i = 0; i < 10; ++i) world.step(1 / 60);
    expect(ball.getPosition().x).lessThan(0.1);
  });

  it("is computed when a shape may leave its swept AABB by rotation", function (): void {
    const world = new World();
    const pin = world.createBody({ position: { x: 0.95, y: 0 } });
    pin.createFixture(new CircleShape(0.05));
    // Both poses of the rod, at -0.7 and 0.7 radians, are to the left of the pin.
    const rod = world.createDynamicBody({ angle: -0.7, angularVelocity: 1.4 * 60 });
    rod.createFixture(new BoxShape(1, 0.01), 1);

    let contacts = 0;
    world.on("begin-contact", () => ++contacts);
    world.step(1 / 60);
    expect(contacts).equal(1);
  });

  it("is computed after the origin is shifted", function (): void {
    const world = new World();
    const wall = world.createBody();
    wall.createFixture(new EdgeShape({ x: 1, y: -1 }, { x: 1, y: 1 }));
    const ball = world.createDynamicBody({ bullet: true, linearVelocity: { x: 60, y: 0 } });
    ball.createFixture(new CircleShape(0.02), 1);

    world.shiftOrigin({ x: 10, y: 0 });
    expect(wall.getFixtureList().getAABB(0).lowerBound.x).closeTo(-9, 0.1);
    for (let i = 0; i < 10; ++i) world.step(1 / 60);
    expect(ball.getPosition().x).lessThan(-9);
  });
});
