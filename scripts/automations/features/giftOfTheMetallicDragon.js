// ##################################################################################################
// Author: Elwin#1410
// Read First!!!!
// Adds a third party reaction active effect, that effect will trigger a reaction by the owner of the feat
// when himself or a creature within range is hit to allow him to add an AC bonus that could
// turn the hit into a miss.
// v4.3.2
// Dependencies:
//  - DAE
//  - MidiQOL "on use" actor macro [tpr.isHit]
//  - Elwin Helpers world script
//
// Usage:
// This item has a passive effect that adds a third party reaction active effect.
// It is also a reaction item that gets triggered by the third party reaction effect when appropriate.
//
// Description:
// In the tpr.isHit (TargetOnUse) post macro (in attacker's workflow) (on owner or other target):
//   If the reaction was used and completed successfully, the current workflow check hits it re-executed to
//   taken into account the AC bonus and validate if the attack is still a hit.
// ###################################################################################################

// Default name of the feature
const DEFAULT_ITEM_NAME = "Gift of the Metallic Dragon";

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

export async function giftOfTheMetallicDragon({
  speaker,
  actor,
  token,
  character,
  item,
  args,
  scope,
  workflow,
  options,
}) {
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
    await handleTargetOnUseIsHitPost(workflow, token, scope.macroItem, scope.options?.thirdPartyReactionResult, debug);
  }
}

/**
 * Handles the tpr.isHit post reaction of the Gift of the Metallic Dragon item in the triggering midi-qol workflow.
 * If the reaction was used and completed successfully, adds an AC bonus which could convert a hit on the target into a miss.
 *
 * @param {MidiQOL.Workflow} workflow - The current midi-qol workflow.
 * @param {Token} targetToken - The target token that is hit.
 * @param {Item} sourceItem - The Gift of the Metallic Dragon item.
 * @param {object} thirdPartyReactionResult - The third party reaction result.
 * @param {boolean} debug - Whether to enable debug logging.
 * @returns {Promise<void>} returns a promise that resolves when the function completes.
 */
async function handleTargetOnUseIsHitPost(workflow, targetToken, sourceItem, thirdPartyReactionResult, debug) {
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
