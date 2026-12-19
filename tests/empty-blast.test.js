import test from "node:test";
import assert from "node:assert/strict";

globalThis.Application = class {};
globalThis.FormApplication = class extends Application {};
globalThis.game = {user: {isGM: true}, messages: new Map()};

const {MODULE_ID} = await import("../scripts/constants.js");
const {applyDamageFromMessage, applyAcid} = await import("../scripts/damage.js");
const {resolveResistance} = await import("../scripts/resistance.js");

for (const [name, variety, apply] of [
    ["damage", "basic", applyDamageFromMessage],
    ["ablation", "acid", applyAcid],
    ["resistance", "biotoxin", resolveResistance]
]) {
    test(`${name} clears an empty blast template`, async () => {
        const template = {id: "template", flags: {[MODULE_ID]: {isGrenadeTemplate: true, messageId: "throw"}}};
        const templates = [template];
        templates.has = (id) => templates.some((entry) => entry.id === id);
        const deleted = [];
        globalThis.canvas = {
            scene: {templates, deleteEmbeddedDocuments: async (type, ids) => deleted.push({type, ids})},
            tokens: {placeables: [], controlled: []}
        };
        const notifications = [];
        globalThis.ui = {notifications: {warn: (message) => notifications.push(message)}};
        const message = {
            flags: {[MODULE_ID]: {sourceMessageId: "throw", variety}},
            async setFlag(_module, _key, value) { this.state = value; }
        };

        await apply(message);

        assert.deepEqual(deleted, [{type: "MeasuredTemplate", ids: ["template"]}]);
        assert.equal(message.state.applied, true);
        assert.deepEqual(notifications, []);
    });
}
