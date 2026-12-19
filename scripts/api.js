import {GRENADE_TYPES, MODULE_ID} from "./constants.js";
import {getColors, getJB2APaths} from "./settings.js";
import {
    allGrenadeTemplates,
    deleteTemplates,
    getTokensInTemplate,
    getTokensInTemplates,
    templatesForMessage
} from "./targets.js";
import {
    applyInjury,
    createScaledTile,
    createSmokeTiles,
    findItemByName,
    findStatusEffectId,
    getEMPableItems,
    playDetonation,
    playTokenEffect,
    setStatus
} from "./effects.js";
import {applySystemDamage} from "./damage.js";
import {fireFromLauncher, throwGrenade} from "./throw.js";
import {fileExists, firstExistingFile} from "./utils.js";

export const GrenadeSystem = {
    MODULE_ID,
    GRENADE_TYPES,

    throwGrenade,
    fireGrenadeFromLauncher: fireFromLauncher,

    getTokensInTemplate,
    getTokensInTemplates,
    templatesForMessage,
    cleanupGrenadeTemplates: () => deleteTemplates(allGrenadeTemplates()),

    applySystemDamage,
    applyCPRDamage: (actor, damage, source, ablationValue = 1, variety = "basic") =>
        applySystemDamage(actor, {
            damage,
            ablation: variety === "rubber" ? 0 : ablationValue,
            lethal: variety !== "rubber"
        }),
    applyDirectDamage: async (actor, damage) => {
        const hp = actor.system.derivedStats?.hp?.value ?? 0;
        await actor.update({"system.derivedStats.hp.value": Math.max(0, hp - damage)});
    },

    createScaledTile,
    createSmokeTiles,
    playExplosionEffects: (templates, variety = "basic") => playDetonation(templates, GRENADE_TYPES[variety]?.effects ?? "explosion"),
    playTokenEffect,
    setStatus,
    applyInjury,
    findStatusEffectId,
    findItemByName,
    getEMPableItems,

    getJB2APaths,
    getGrenadeColor: (variety) => getColors()[variety] ?? getColors().basic,
    fileExists,
    firstExistingFile
};
