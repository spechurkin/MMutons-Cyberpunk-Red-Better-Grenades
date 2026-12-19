import test from "node:test";
import assert from "node:assert/strict";

const {MODULE_ID} = await import("../scripts/constants.js");
const {syncTemplateTargets, onRefreshGrenadeTemplate, onUpdateGrenadeTemplate} = await import("../scripts/targets.js");
const {registerSocket} = await import("../scripts/socket.js");

test("placement replaces the player's old targets and a GM drag updates them live", async () => {
    const calls = [];
    const packets = [];
    const template = {
        id: "blast", x: 0, y: 0, width: 10,
        flags: {[MODULE_ID]: {isGrenadeTemplate: true, targetUserId: "player"}},
        object: {shape: {contains: (x, y) => x >= 0 && x < 10 && y >= 0 && y < 10}}
    };
    globalThis.canvas = {
        scene: {id: "scene", templates: new Map([[template.id, template]])},
        tokens: {placeables: [
            {id: "first", actor: {}, center: {x: 5, y: 5}},
            {id: "second", actor: {}, center: {x: 25, y: 5}}
        ]}
    };
    let receive;
    globalThis.game = {
        user: {id: "player", isGM: false, updateTokenTargets: (ids) => calls.push(ids)},
        socket: {on: (_name, callback) => { receive = callback; }, emit: (_name, data) => packets.push(data)}
    };
    registerSocket({});
    syncTemplateTargets(template);
    assert.deepEqual(calls, [["first"]]);

    game.user = {id: "gm", isGM: true, updateTokenTargets: () => assert.fail("GM targets changed")};
    onRefreshGrenadeTemplate({document: {...template, x: 20}, _original: {document: template}});
    assert.equal(packets.length, 1);
    game.user = {id: "player", isGM: false, updateTokenTargets: (ids) => calls.push(ids)};
    await receive(packets[0]);
    assert.deepEqual(calls.at(-1), ["second"]);

    template.x = 40;
    onUpdateGrenadeTemplate(template);
    assert.deepEqual(calls.at(-1), []);
    await receive({...packets[0], sceneId: "another-scene"});
    assert.equal(calls.length, 3);
});

test("Foundry v13 replaces targets through the token layer", () => {
    const calls = [];
    globalThis.game = {user: {id: "player"}};
    globalThis.canvas = {
        scene: {grid: {distance: 2}},
        grid: {size: 1},
        tokens: {
            placeables: [{id: "inside", actor: {}, center: {x: 1, y: 1}}],
            setTargets: (...args) => calls.push(args)
        }
    };
    const template = {x: 0, y: 0, width: 10, flags: {[MODULE_ID]: {isGrenadeTemplate: true, targetUserId: "player"}}};
    syncTemplateTargets(template);
    assert.deepEqual(calls, [[["inside"], {mode: "replace"}]]);
    canvas.tokens.placeables = [];
    syncTemplateTargets(template);
    assert.deepEqual(calls.at(-1), [[], {mode: "replace"}]);
});
