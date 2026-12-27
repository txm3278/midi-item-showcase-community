// ##################################################################################################
// Author: Elwin#1410
// Read First!!!!
// Adds a third party reaction effect, that effect will trigger a reaction by the Fighter
// when the fighter or a creature he can see within range is damaged to allow him to use the feature
// to reduce the target's damage instead.
// v4.2.1
// Dependencies:
//  - DAE
//  - MidiQOL "on use" actor and item macro [postActiveEffects],[tpr.isDamaged]
//  - Elwin Helpers world script
//
// Usage:
// This item has a passive effect that adds a third party reaction effect.
// It is also a reaction activity that gets triggered by the third party reaction effect when appropriate.
// Note: A scale dice value must be configured on the 'Psi Warrior' subclass,
//       its data value should resolve to '@scale.psi-warrior.energy-die'.
//       RAW the target should be Creature, but use Ally to trigger reaction on allies only
//
// Description:
// There are multiple calls of this item macro, dependending on the trigger.
// In the preTargeting (item OnUse) phase of the reaction activity (in owner's workflow):
//   Validates that item was triggered by the remote tpr.isDamaged target on use,
//   otherwise the activity workflow execution is aborted.
// In the postActiveEffects (item onUse) phase of the reaction activity (in owner's workflow):
//   A damage reduction flag is set on the item's owner to be used by the post macro of the tpr.isDamaged reaction.
// In the tpr.isDamaged (TargetOnUse) post macro (in attacker's workflow) (on other target):
//   If the reaction was used and completed successfully, the target's damage is reduced by the amount
//   specified in the flag set by the executed reaction on the item's owner.
// ###################################################################################################

// Default name of the feature
const DEFAULT_ITEM_NAME = "Psionic Power: Protective Field";

/**
 * Validates if the required dependencies are met.
 *
 * @returns {boolean} True if the requirements are met, false otherwise.
 */
function checkDependencies() {
  if (!foundry.utils.isNewerVersion(globalThis?.elwinHelpers?.version ?? "1.1", "3.5.10")) {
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

export async function psionicPowerProtectiveField({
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

  if (args[0].tag === "OnUse" && args[0].macroPass === "preTargeting") {
    // MidiQOL OnUse item macro for Psionic Power: Protective Field
    if (scope.rolledActivity.identifier === "protective-field") {
      return handleOnUsePreTargeting(workflow);
    }
  } else if (args[0].tag === "TargetOnUse" && args[0].macroPass === "tpr.isDamaged.post") {
    // MidiQOL TargetOnUse post macro for Psionic Power: Protective Field post reaction
    handleIsDamagedPost(workflow, actor, scope.macroItem, scope.options?.thirdPartyReactionResult, debug);
  } else if (args[0].tag === "OnUse" && args[0].macroPass === "postActiveEffects") {
    // MidiQOL OnUse item macro for Psionic Power: Protective Field
    if (scope.rolledActivity.identifier === "protective-field") {
      await handleOnUsePostActiveEffects(workflow);
    }
  }
}

/**
 * Handles the preTargeting phase of the reaction activity.
 * Validates that the reaction was triggered by the tpr.isDamaged phase.
 *
 * @param {MidiQOL.Workflow} workflow - The current midi-qol workflow.
 */
function handleOnUsePreTargeting(workflow) {
  foundry.utils.setProperty(workflow.workflowOptions, "fastForwardDamage", true);
}

/**
 * Handles the tpr.isDamaged post reaction execution of the activity in the triggering midi-qol workflow.
 * If the reaction was used and completed successfully, reduces the damage aplied to the target by the rolled amount of the reaction.
 *
 * @param {MidiQOL.Workflow} workflow - The current midi-qol workflow.
 * @param {Actor} targetActor - The target actor.
 * @param {Item} sourceItem - The Psionic Power: Protective Field item.
 * @param {object} thirdPartyReactionResult - The third party reaction result.
 * @param {boolean} debug - Whether to display debug information.
 */
function handleIsDamagedPost(workflow, targetActor, sourceItem, thirdPartyReactionResult, debug) {
  const preventedDmg = foundry.utils.getProperty(targetActor, "flags.dae.protectiveFieldPreventedDmg");
  if (
    sourceItem.system.activities?.some((a) => a.uuid === thirdPartyReactionResult?.uuid) &&
    workflow.damageItem &&
    preventedDmg > 0
  ) {
    elwinHelpers.reduceAppliedDamage(workflow.damageItem, preventedDmg, sourceItem);
  }
  if (debug) {
    console.warn(`${DEFAULT_ITEM_NAME} | Reaction result`, {
      result: thirdPartyReactionResult,
      damageItem: workflow.damageItem,
      preventedDmg,
    });
  }
}

/**
 * Handles the postActiveEffects of the reaction activity.
 * The owner of the feature HP's are reduced by the damage to be applied to the target.
 *
 * @param {MidiQOL.Workflow} workflow - The current midi-qol workflow.
 * @returns {Promise<void>} a promise that resolves when function is complete.
 */
async function handleOnUsePostActiveEffects(workflow) {
  const targetToken = workflow.targets.first();
  if (!targetToken) {
    // No target found
    return;
  }
  const targetActor = targetToken.actor;
  if (!targetActor) {
    // No actor found
    return;
  }
  const total = workflow.utilityRoll?.total ?? 0;

  const infoMsg = `<p>You prevent <strong>${total}</strong> points of damage to <strong>\${tokenName}</strong>.</p>`;
  await elwinHelpers.insertTextIntoMidiItemCard(
    "beforeButtons",
    workflow,
    elwinHelpers.getTargetDivs(targetToken, infoMsg),
  );
}
