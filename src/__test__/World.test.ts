import { describe, it, expect } from "vitest";

import { Vec2 } from "../common/Vec2";
import { World } from "../dynamics/World";
import { BoxShape } from "../collision/shape/BoxShape";
import { Joint } from "../dynamics/Joint";
import { RevoluteJoint } from "../dynamics/joint/RevoluteJoint";

// registers Box-Box collision
import "../collision/shape/CollidePolygon";

describe("World", function (): void {
  // This is the Box2D HelloWorld unit test translated to planck.js
  it("simulates gravity", function (): void {
    // Define the gravity vector.
    const gravity = new Vec2(0.0, -10.0);

    // Construct a world object, which will hold and simulate the rigid bodies.
    const world = new World(gravity);

    // Call the body factory.
    // The body is also added to the world.
    const groundBody = world.createBody({
      position: new Vec2(0.0, -10.0),
    });

    // The extents are the half-widths of the box.
    const groundBox = new BoxShape(50.0, 10.0);
    // Add the ground fixture to the ground body.
    groundBody.createFixture(groundBox, 0.0);

    // Define the dynamic body. We set its position and call the body factory.
    const body = world.createBody({
      position: new Vec2(0.0, 4.0),
      type: "dynamic",
    });

    // Define another box shape for our dynamic body.
    const dynamicBox = new BoxShape(1.0, 1.0);
    // Add the shape to the body.
    body.createFixture(dynamicBox, {
      // Set the box density to be non-zero, so it will be dynamic.
      density: 1.0,
      // Override the default friction.
      friction: 0.3,
    });

    // Prepare for simulation. Typically we use a time step of 1/60 of a
    // second (60Hz) and 10 iterations. This provides a high quality simulation
    // in most game scenarios.
    const timeStep = 1.0 / 60;
    const velocityIterations = 6;
    const positionIterations = 2;

    let position = body.getPosition();
    let angle = body.getAngle();

    // This is our little game loop.
    for (let i = 0; i < 60; ++i) {
      // Instruct the world to perform a single step of simulation.
      // It is generally best to keep the time step and iterations fixed.
      world.step(timeStep, velocityIterations, positionIterations);

      // Now print the position and angle of the body.
      position = body.getPosition();
      angle = body.getAngle();

      // console.log("%s %s %s", position.x.toFixed(4), position.y.toFixed(4), angle.toFixed(4));
    }

    expect(position.x).closeTo(0.0, 1e-5);
    expect(position.y).closeTo(1.015, 5e-5);
    expect(angle).closeTo(0.0, 1e-5);
  });

  it("publishes remove-joint once for each joint of a destroyed body", function (): void {
    const world = new World();
    const bodyA = world.createBody({ type: "dynamic" });
    const bodyB = world.createBody({ type: "dynamic" });
    const bodyC = world.createBody({ type: "dynamic" });
    const joint1 = world.createJoint(new RevoluteJoint({}, bodyA, bodyB, new Vec2(0, 0)));
    const joint2 = world.createJoint(new RevoluteJoint({}, bodyC, bodyA, new Vec2(0, 0)));
    const joint3 = world.createJoint(new RevoluteJoint({}, bodyB, bodyC, new Vec2(0, 0)));

    const removed: Joint[] = [];
    world.on("remove-joint", (joint) => removed.push(joint));

    world.destroyBody(bodyA);
    expect(removed).toHaveLength(2);
    expect(removed).toContain(joint1);
    expect(removed).toContain(joint2);
    expect(world.getJointCount()).toBe(1);

    world.destroyJoint(joint3);
    expect(removed).toHaveLength(3);
    expect(removed[2]).toBe(joint3);
  });
});
