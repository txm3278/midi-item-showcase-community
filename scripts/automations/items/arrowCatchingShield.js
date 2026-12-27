// ##################################################################################################
// Author: Elwin#1410
// Read First!!!!
// Adds an AC bonus when the owner is attacked by a ranged attack and triggers a reaction to change the
// target to the owner of the shield when an other target is attacked.
// v4.2.2
// Dependencies:
//  - DAE
//  - MidiQOL "on use" actor macro [isAttacked],[tpr.isTargeted]
//  - Elwin Helpers world script
//
// Usage:
// This item has a passive effect (when equipped and attuned) to handle bonus AC on ranged attacks
// on owner of shield and to handle the reaction when it's not the owner of the shield that is targeted.
//
// Note: RAW target should be Creature, but use Ally to trigger reaction only on allies.
//
// Description:
// In the tpr.isTargeted (TargetOnUse) post macro (in attacker's workflow) (on other target):
//   If the owner activated the reaction, the current workflow target is switched to
//   to the owner of the shield, midi will then call the isAttacked later on the new target.
// In the isAttacked (TargetOnUse) trigger (in attacker's workflow) (on owner):
//   Verifies if the attack is a ranged attack (melee weapons with the thrown property are supported).
//   If it's a ranged attack and the target is the owner of the shield, an AE that adds an AC bonus is
//   added on the owner for a duration of "isAttacked".
// ###################################################################################################

// Default name of the feature
const DEFAULT_ITEM_NAME = "Arrow-Catching Shield";

/**
 * Validates if the required dependencies are met.
 *
 * @returns {boolean} True if the requirements are met, false otherwise.
 */
function checkDependencies() {
  if (foundry.utils.isNewerVersion("3.5.11", globalThis?.elwinHelpers?.version ?? "1.1")) {
    const errorMsg = `${DEFAULT_ITEM_NAME} | ${game.i18n.localize("midi-item-showcase-community.ElwinHelpersRequired")}`;
    ui.notifications.error(errorMsg);
    return false;
  }
  const dependencies = ["dae", "midi-qol"];
  if (!elwinHelpers.requirementsSatisfied(DEFAULT_ITEM_NAME, dependencies)) {
    return false;
  }
  return true;
}

export async function arrowCatchingShield({ speaker, actor, token, character, item, args, scope, workflow, options }) {
  if (!checkDependencies()) {
    return;
  }
  const debug = globalThis.elwinHelpers?.isDebugEnabled() ?? false;

  if (debug) {
    console.warn(
      DEFAULT_ITEM_NAME,
      { phase: args[0].tag ? `${args[0].tag}-${args[0].macroPass}` : args[0] },
      arguments,
    );
  }

  if (args[0].tag === "TargetOnUse" && args[0].macroPass === "tpr.isTargeted.post") {
    // Other target, handle reaction
    await handleTargetOnUseIsTargetedPost(
      workflow,
      token,
      scope.macroItem,
      scope.options?.thirdPartyReactionResult,
      debug,
    );
  } else if (args[0].tag === "TargetOnUse" && args[0].macroPass === "isAttacked") {
    await handleTargetOnUseIsAttacked(workflow, token, scope.macroItem, debug);
  }
}

/**
 * Handles the tpr.isTargeted post macro of the Arrow-Catching Shield item.
 * If the reaction was used and completed successfully, the target is changed to the owner of the shield.
 *
 * @param {MidiQOL.Workflow} workflow - The current midi-qol workflow.
 * @param {Token} targetToken - The target token that is attacked.
 * @param {Item} sourceItem - The Arrow-Catching Shield item.
 * @param {object} thirdPartyReactionResult - The third party reaction result.
 * @param {boolean} debug - Whether to display debug information.
 * @returns {Promise<void>} A promise that resolves when the operation is complete.
 */
async function handleTargetOnUseIsTargetedPost(workflow, targetToken, sourceItem, thirdPartyReactionResult, debug) {
  if (debug) {
    console.warn(DEFAULT_ITEM_NAME + " | reaction result", { thirdPartyReactionResult });
  }
  if (!sourceItem.system.activities?.some((a) => a.uuid === thirdPartyReactionResult?.uuid)) {
    return;
  }
  const sourceActor = sourceItem.actor;

  if (!sourceActor || !targetToken) {
    console.error(`${DEFAULT_ITEM_NAME} | Missing sourceActor or targetToken`, { sourceActor, targetToken });
    return;
  }

  const sourceToken = MidiQOL.tokenForActor(sourceActor);
  if (!sourceToken) {
    if (debug) {
      console.warn(`${DEFAULT_ITEM_NAME} | No source token could be found.`);
    }
    return;
  }

  // Change target
  // TODO patch for MidiQOL 14.9+
  workflow.targets.delete(targetToken);
  workflow.targets.add(sourceToken);
  const targetIds = workflow.targets.map((t) => t.id);
  canvas.tokens?.setTargets(targetIds);

  // Add info about target switch
  const targetDivs = elwinHelpers.getTargetDivs(targetToken, "The target <strong>${tokenName}</strong>");
  const newTargetDivs = elwinHelpers.getTargetDivs(
    sourceToken,
    `was switched to <strong>\${tokenName}</strong> by <strong>${sourceItem.name}</strong>.`,
  );
  const infoMsg = `${targetDivs}${newTargetDivs}`;
  await elwinHelpers.insertTextIntoMidiItemCard("beforeHitsDisplay", workflow, infoMsg);
}

/**
 * Handles the isAttacked target on use of the Arrow-Catching Shield item.
 * Validates that the attack is a ranged attack on the onwer and if it's the case
 * adds an AE to give an AC bonus to the onwer.
 *
 * @param {MidiQOL.Workflow} workflow - The current midi-qol workflow.
 * @param {Token} targetToken - The target token that is attacked.
 * @param {Item} sourceItem - The Arrow-Catching Shield item.
 * @param {boolean} debug - Whether to display debug information.
 * @returns {Promise<void>} A promise that resolves when the operation is complete.
 */
async function handleTargetOnUseIsAttacked(workflow, targetToken, sourceItem, debug) {
  if (!targetToken || !targetToken?.actor) {
    // No target
    if (debug) {
      console.warn(`${DEFAULT_ITEM_NAME} | No target token or actor.`);
    }
    return;
  }
  if (!elwinHelpers.isRangedAttack(workflow.activity, workflow.token, targetToken)) {
    // Not a ranged attack
    if (debug) {
      console.warn(`${DEFAULT_ITEM_NAME} | Not a ranged attack.`);
    }
    return;
  }
  // Owner of shield
  // create an active effect on target to give bonus AC
  const targetEffectData = {
    changes: [
      // flag for AC bonus
      {
        key: "system.attributes.ac.bonus",
        mode: CONST.ACTIVE_EFFECT_MODES.ADD,
        value: "+2",
        priority: 20,
      },
    ],
    duration: game.release.generation >= 14 ? { expiry: "turnEnd" } : { turns: 1 },
    transfer: false,
    origin: sourceItem.uuid, //flag the effect as associated to the source item used
    img: sourceItem.img,
    name: `${sourceItem.name} - Bonus AC`,
    "flags.dae": { specialDuration: ["isAttacked"], stackable: "noneName" },
  };

  await MidiQOL.createEffects({ actorUuid: targetToken.actor.uuid, effects: [targetEffectData] });
}
