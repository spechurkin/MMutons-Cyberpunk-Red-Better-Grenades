import test from "node:test";
import assert from "node:assert/strict";

globalThis.Application = class {};
globalThis.FormApplication = class extends Application {};
globalThis.game = {settings: {get: () => ({})}, i18n: {has: () => false, localize: (key) => key}};
globalThis.renderTemplate = async () => "throw card";
globalThis.ChatMessage = {
    getSpeaker: () => ({}),
    create: async (data) => data
};

const {throwGrenade} = await import("../scripts/throw.js");

test("throwing the last grenade keeps the item at zero and prevents another throw", async () => {
    const warnings = [];
    globalThis.ui = {notifications: {warn: (message) => warnings.push(message)}};
    const grenade = {
        id: "grenade",
        name: "Grenade",
        system: {amount: 1, type: "basic", variety: "grenade"},
        toObject() { return {name: this.name, system: {...this.system}}; },
        async update(changes) { this.system.amount = changes["system.amount"]; }
    };
    const actor = {isOwner: true, items: new Map([[grenade.id, grenade]])};

    const card = await throwGrenade(actor, grenade.id);
    assert.equal(card.content, "throw card");
    assert.equal(grenade.system.amount, 0);
    assert.equal(actor.items.get(grenade.id), grenade);

    await throwGrenade(actor, grenade.id);
    assert.deepEqual(warnings, ["No Grenade remaining"]);
    assert.equal(grenade.system.amount, 0);
});
