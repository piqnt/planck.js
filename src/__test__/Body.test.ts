import { describe, it, expect } from "vitest";

import { Vec2 } from "../common/Vec2";
import { World } from "../dynamics/World";
import { CircleShape } from "../collision/shape/CircleShape";
import { RevoluteJoint } from "../dynamics/joint/RevoluteJoint";

describe("Body", function (): void {
  it("keeps the angle given to createBody() and setTransform()", function (): void {
    const world = new World();

    const body = world.createBody({ type: "dynamic", angle: 4 });
    expect(body.getAngle()).toBe(4);

    body.setAngle(10);
    expect(body.getAngle()).toBe(10);

    body.setTransform(new Vec2(1, 2), -7);
    expect(body.getAngle()).toBe(-7);
    expect(body.getPosition().x).toBe(1);
    expect(body.getPosition().y).toBe(2);
  });

  it("does not change the angle in setPosition()", function (): void {
    const world = new World();
    const ground = world.createBody();
    const wheel = world.createBody({ type: "dynamic" });
    wheel.createFixture(new CircleShape(1), 1);
    const joint = world.createJoint(new RevoluteJoint({}, ground, wheel, new Vec2(0, 0)));

    // spin the wheel past pi
    wheel.setAngularVelocity(10);
    for (let i = 0; i < 60; ++i) {
      world.step(1 / 60);
    }
    const angle = wheel.getAngle();
    expect(angle).toBeGreaterThan(Math.PI);

    wheel.setPosition(new Vec2(0, 0));
    expect(wheel.getAngle()).toBe(angle);
    expect(joint.getJointAngle()).toBe(angle);
  });
});
