import test from "node:test";
import assert from "node:assert/strict";

globalThis.Application = class {
};
globalThis.FormApplication = class extends Application {
};
globalThis.foundry = {utils: {deepClone: structuredClone}};
globalThis.window = {};
globalThis.loadTemplates = () => {
};

const once = new Map();
const registered = new Map();
globalThis.Hooks = {
    once: (name, fn) => once.set(name, fn),
    on: (name, fn) => registered.set(name, fn)
};
globalThis.game = {
    system: {id: "cyberpunk-red-core"},
    release: {generation: 12},
    settings: {
        register() {
        }, registerMenu() {
        }
    },
    modules: new Map()
};

await import("../scripts/grenade-handler.js");

test("registers the correct chat hook for each Foundry generation", () => {
    for (const [generation, expected, absent] of [
        [12, "renderChatMessage", "renderChatMessageHTML"],
        [13, "renderChatMessageHTML", "renderChatMessage"]
    ]) {
        registered.clear();
        game.release.generation = generation;
        once.get("init")();
        assert.ok(registered.has(expected));
        assert.ok(!registered.has(absent));
        assert.ok(registered.has("renderActorSheet"));
        assert.ok(registered.has("renderActorSheetV2"));
    }
});

test("render hooks accept DOM elements as well as jQuery objects", () => {
    let wraps = 0;
    const root = {
        jquery: "mock",
        find: () => ({
            length: 0, each() {
            }
        })
    };
    globalThis.$ = () => {
        wraps++;
        return root;
    };
    const sheet = registered.get("renderActorSheetV2");
    sheet({actor: {isOwner: true}}, {});
    sheet({actor: {isOwner: true}}, root);
    const chat = registered.get("renderChatMessageHTML");
    chat({flags: {}}, {});
    chat({flags: {}}, root);
    assert.equal(wraps, 2);
});
