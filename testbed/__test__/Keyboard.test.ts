import { Runtime } from "polymatic";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { KeyboardManager } from "../testbed/Keyboard";

describe("KeyboardManager", () => {
  let keyboard: KeyboardManager;
  let activeKeys: Record<string, boolean>;

  beforeEach(() => {
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal("document", Object.assign(new EventTarget(), { hidden: false }));
    keyboard = new KeyboardManager();
    activeKeys = {};
    Runtime.activate(keyboard, { activeKeys });
  });

  afterEach(() => {
    Runtime.deactivate(keyboard);
    vi.unstubAllGlobals();
  });

  function press(keyCode: number) {
    window.dispatchEvent(Object.assign(new Event("keydown"), { keyCode }));
  }

  it("releases held controls when the window loses focus without a keyup", () => {
    press(39); // right arrow
    press(87); // W
    press(32); // space
    expect(activeKeys).toMatchObject({ right: true, W: true, up: true, fire: true });

    window.dispatchEvent(new Event("blur"));
    expect(Object.values(activeKeys).some(Boolean)).toBe(false);

    press(65); // recomputing the aliases must not restore old keys
    expect(activeKeys.left).toBe(true);
    expect(activeKeys.right).toBeFalsy();
    expect(activeKeys.fire).toBeFalsy();
  });

  it("clears held controls when the page becomes hidden without a window blur", () => {
    press(39); // both aliases for right are down
    press(68);
    press(13);
    Object.assign(document, { hidden: true });
    document.dispatchEvent(new Event("visibilitychange"));
    expect(Object.values(activeKeys).some(Boolean)).toBe(false);

    Object.assign(document, { hidden: false });
    press(87);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(activeKeys.up).toBe(true);
    expect(activeKeys.right).toBeFalsy();
    expect(activeKeys.fire).toBeFalsy();
  });

  it("removes the document listener when deactivated", () => {
    const remove = vi.spyOn(document, "removeEventListener");
    Runtime.deactivate(keyboard);
    expect(remove).toHaveBeenCalledWith("visibilitychange", expect.any(Function));
    remove.mockRestore();
  });

  it("releases keys and stops listening when deactivated", () => {
    press(68);
    Runtime.deactivate(keyboard);
    expect(activeKeys.right).toBeFalsy();
    press(65);
    expect(activeKeys.left).toBeFalsy();
  });
});
