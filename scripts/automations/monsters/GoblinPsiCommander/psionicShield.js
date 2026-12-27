// ##################################################################################################
// Author: Elwin#1410
// Read First!!!!
// Adds a third party reaction active effect, that effect will trigger a reaction by the owner of the feat
// when himself or a creature within range is hit to allow him to add an AC bonus that could
// turn the hit into a miss.
// v2.2.1
// Dependencies:
//  - DAE
//  - MidiQOL "on use" actor macro [tpr.isHit]
//  - Elwin Helpers world script
//
// Usage:
// This item has a passive effect that adds a third party reaction active effect.
// It is also a reaction item that gets triggered by the third party reaction effect when appropriate.
//
// Note: RAW target should be Creature, but use Ally to trigger reaction only on allies.
//
// Description:
// In the tpr.isHit (TargetOnUse) post macro (in attacker's workflow) (on owner or other target):
//   If the reaction was used and completed successfully, the current workflow check hits is re-executed to
//   take into account the AC bonus and validates if the attack is still a hit.
// ###################################################################################################

// Default name of the feature
const DEFAULT_ITEM_NAME = "Psionic Shield";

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

export async function psionicShield({ speaker, actor, token, character, item, args, scope, workflow, options }) {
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

  if (args[0].tag === "TargetOnUse" && args[0].macroPass === "tpr.isHit.post") {
    if (!token) {
      // No target
      if (debug) {
        console.warn(`${DEFAULT_ITEM_NAME} | No target token.`);
      }
      return;
    }
    // Other target, handle reaction
    await handleTargetOnUseIsHitPost(workflow, scope.macroItem, scope.options?.thirdPartyReactionResult, debug);
  }
}

/**
 * Handles the tpr.isHit post reaction of the Psionic Shield item in the triggering midi-qol workflow.
 * If the reaction was used and completed successfully, re-execute checkHits to see if the added AC bonus
 * could convert a hit on the target into a miss.
 *
 * @param {MidiQOL.Workflow} workflow - The current midi-qol workflow.
 * @param {Item} sourceItem - The Psionic Shield item.
 * @param {object} thirdPartyReactionResult - The third party reaction result.
 * @param {boolean} debug - Whether to display debug information.
 * @returns {Promise<void>} a promise that resolves when function is complete.
 */
async function handleTargetOnUseIsHitPost(workflow, sourceItem, thirdPartyReactionResult, debug) {
  if (debug) {
    console.warn(DEFAULT_ITEM_NAME + " | reaction result", { thirdPartyReactionResult });
  }
  if (!sourceItem.system.activities?.some((a) => a.uuid === thirdPartyReactionResult?.uuid)) {
    return;
  }

  // Reset hitTargets and recompute checkHits to take into account the AC bonus
  // TODO Remove when fixed in midi-qol
  workflow.hitTargets?.clear();
  await workflow.checkHits({
    noProvokeReaction: true,
    // TODO Remove when fixed in midi-qol
    noOnuseMacro: true,
    noOnUseMacro: true,
    noTargetOnUseMacro: true,
  });
  // Adjust attack roll target AC, it is used by dnd5e chat message to display the attack result
  elwinHelpers.adjustAttackRollTargetAC(workflow);
  // Redisplay attack roll for new result
  await workflow.displayAttackRoll();
}
