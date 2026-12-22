// import util from 'util';
import { describe, it, expect } from "vitest";

import { Vec2 } from "../../common/Vec2";
import { CircleShape } from "../../collision/shape/CircleShape";
import { BoxShape } from "../../collision/shape/BoxShape";
import { EdgeShape } from "../../collision/shape/EdgeShape";
import { DistanceJoint } from "../../dynamics/joint/DistanceJoint";
import { World } from "../../dynamics/World";

import { Serializer } from "../../serializer/index";

describe("Serializer", function (): void {
  it("saves and loads to JSON", function (): void {
    const world = new World();

    const circle = new CircleShape(1);
    const box = new BoxShape(1, 1);

    const b1 = world.createBody({
      position: new Vec2(0, 0),
      type: "dynamic",
    });

    b1.createFixture(circle);

    const b2 = world.createBody({
      position: new Vec2(2, 0),
      type: "dynamic",
    });
    b2.createFixture(box);

    world.createJoint(
      new DistanceJoint({
        bodyA: b1,
        localAnchorA: new Vec2(6, 0),
        bodyB: b2,
        localAnchorB: new Vec2(0, -1),
      }),
    );

    const json1 = Serializer.toJson(world);
    const text1 = JSON.stringify(json1, null, " ");

    const world2 = Serializer.fromJson(json1);
    const json2 = Serializer.toJson(world2);

    const text2 = JSON.stringify(json2, null, " ");

    expect(json1).to.deep.equal(json2);
    expect(text1.split("\n")).to.deep.equal(text2.split("\n"));
  });

  it("keeps the prev and next vertices of an edge shape", function (): void {
    const world = new World();
    const body = world.createBody();

    const edge = new EdgeShape(new Vec2(0, 0), new Vec2(2, 0));
    edge.setPrevVertex(new Vec2(-2, 1));
    edge.setNextVertex(new Vec2(4, 1));
    body.createFixture(edge);

    const json = JSON.parse(JSON.stringify(Serializer.toJson(world)));
    const loaded = Serializer.fromJson(json);
    const shape = loaded.getBodyList().getFixtureList().getShape() as EdgeShape;

    expect(shape.m_hasVertex0).equal(true);
    expect(shape.getPrevVertex().x).equal(-2);
    expect(shape.getPrevVertex().y).equal(1);
    expect(shape.m_hasVertex3).equal(true);
    expect(shape.getNextVertex().x).equal(4);
    expect(shape.getNextVertex().y).equal(1);
    expect(Serializer.toJson(loaded)).to.deep.equal(json);
  });

  it("does not add prev and next vertices to an isolated edge shape", function (): void {
    const world = new World();
    const body = world.createBody();
    body.createFixture(new EdgeShape(new Vec2(0, 0), new Vec2(2, 0)));

    const json = JSON.parse(JSON.stringify(Serializer.toJson(world)));
    const loaded = Serializer.fromJson(json);
    const shape = loaded.getBodyList().getFixtureList().getShape() as EdgeShape;

    expect(shape.m_hasVertex0).equal(false);
    expect(shape.m_hasVertex3).equal(false);
  });

  it("keeps damping, gravity scale, sleep and active settings of a body", function (): void {
    const world = new World();
    world.createBody({
      type: "dynamic",
      linearDamping: 0.5,
      angularDamping: 0.25,
      gravityScale: 0,
      allowSleep: false,
      active: false,
    });

    const json = JSON.parse(JSON.stringify(Serializer.toJson(world)));
    const body = Serializer.fromJson(json).getBodyList();

    expect(body.getLinearDamping()).equal(0.5);
    expect(body.getAngularDamping()).equal(0.25);
    expect(body.getGravityScale()).equal(0);
    expect(body.isSleepingAllowed()).equal(false);
    expect(body.isActive()).equal(false);
  });
});
