import { describe, it, expect } from "vitest";

import { Vec2 } from "../../../common/Vec2";
import { BoxShape } from "../../../collision/shape/BoxShape";
import { World } from "../../World";

import { PrismaticJoint } from "../PrismaticJoint";

describe("PrismaticJoint", function (): void {
  it("holds the body at the limit when both limits are equal", function (): void {
    const world = new World();

    const ground = world.createBody();
    const slider = world.createDynamicBody(new Vec2(5, 0));
    slider.createFixture(new BoxShape(0.5, 0.5), 1);

    const joint = world.createJoint(
      new PrismaticJoint({
        bodyA: ground,
        bodyB: slider,
        localAnchorA: new Vec2(0, 0),
        localAnchorB: new Vec2(0, 0),
        localAxisA: new Vec2(1, 0),
        enableLimit: true,
        lowerTranslation: 5,
        upperTranslation: 5,
      }),
    );

    for (let i = 0; i < 60; i++) {
      world.step(1 / 60);
    }
    expect(joint.getJointTranslation()).closeTo(5, 1e-2);

    joint.setLimits(-3, -3);
    for (let i = 0; i < 60; i++) {
      world.step(1 / 60);
    }
    expect(joint.getJointTranslation()).closeTo(-3, 1e-2);
  });
});
