import {MODULE_ID, SYSTEM_ID, TEMPLATES} from "./constants.js";
import {autoDetectJB2A, migrateSettings, registerSettings} from "./settings.js";
import {onRenderActorSheet} from "./sheet-buttons.js";
import {onRenderChatMessage} from "./chat.js";
import {registerSocket} from "./socket.js";
import {activateSmoke, activateSpecial, clearEffects} from "./special.js";
import {GrenadeSystem} from "./api.js";
import {onRefreshGrenadeTemplate, onUpdateGrenadeTemplate} from "./targets.js";

Hooks.once("init", () => {
    if (game.system.id !== SYSTEM_ID) return;
    registerSettings();
    loadTemplates([TEMPLATES.throwCard, TEMPLATES.damageCard, TEMPLATES.resistanceDialog, TEMPLATES.resistanceSummary]);
    Hooks.on("renderActorSheet", onRenderActorSheet);
    Hooks.on("renderActorSheetV2", onRenderActorSheet);
    Hooks.on("refreshMeasuredTemplate", onRefreshGrenadeTemplate);
    Hooks.on("updateMeasuredTemplate", onUpdateGrenadeTemplate);
    if (game.release.generation >= 13) {
        Hooks.on("renderChatMessageHTML", onRenderChatMessage);
    } else {
        Hooks.on("renderChatMessage", onRenderChatMessage);
    }

    window.GrenadeSystem = GrenadeSystem;
    const mod = game.modules.get(MODULE_ID);
    if (mod) mod.api = GrenadeSystem;
});

Hooks.once("ready", async () => {
    if (game.system.id !== SYSTEM_ID) return;
    registerSocket({activateSmoke, clearEffects, activateSpecial});
    await migrateSettings();
    await autoDetectJB2A();
});
