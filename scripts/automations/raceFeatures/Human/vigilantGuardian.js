// ##################################################################################################
// Author: Elwin#1410
// Read First!!!!
// Adds a third party reaction active effect, that effect will trigger a reaction by the Mark of Sentinel Human
// when a creature within range is hit to allow him to switch places with the target.
// v4.2.1
// Dependencies:
//  - DAE
//  - MidiQOL "on use" actor macro [tpr.isHit]
//  - Helwin Helpers world script
//
// Usage:
// This item has a passive effect that adds a third party reaction active effect.
// It is also a reaction item that gets triggered by the third party reaction effect when appropriate.
//
// Note: RAW target should be Creature, but use Ally to trigger reaction only on allies.
//
// Description:
// In the tpr.isHit (TargetOnUse) post macro (in attacker's workflow) (on other target):
//   If the reaction was used and completed successfully, the current workflow target is switched to the owner
//   of the Vigilant Guardian item.
// ###################################################################################################

// Default name of the feature
const DEFAULT_ITEM_NAME = "Vigilant Guardian";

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

export async function vigilantGuardian({ speaker, actor, token, character, item, args, scope, workflow, options }) {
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
    await handleTargetOnUseIsHitPost(workflow, token, scope.macroItem, scope.options?.thirdPartyReactionResult, debug);
  }
}

/**
 * Handles the tpr.isHit post macro of the Vigilant Guardian item in the triggering midi-qol workflow.
 * If the reaction was used and completed successfully, the target is changed to the owner of the Vigilant Guardian.
 *
 * @param {MidiQOL.Workflow} workflow - The current midi-qol workflow.
 * @param {Token} targetToken - The target token that is hit.
 * @param {Item} sourceItem - The Vigilant Guardian item.
 * @param {object} thirdPartyReactionResult - The third party reaction result.
 * @param {boolean} debug - Whether to display debug information.
 * @returns {Promise<void>} a promise that resolves when function is complete.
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

  // Change target
  workflow.targets.delete(targetToken);
  workflow.targets.add(sourceToken);
  if (workflow.hitTargets.delete(targetToken)) {
    workflow.hitTargets.add(sourceToken);
  }
  if (workflow.hitTargetsEC.delete(targetToken)) {
    workflow.hitTargetsEC.add(sourceToken);
  }

  const previousIsCritical = workflow.isCritical;

  const configSettings = MidiQOL.configSettings();

  // Reprocess critical flags for new target
  workflow.processCriticalFlags();

  // Keep previous data because displayTargets clear the current data
  const previousHitData = workflow.hitDisplayData[targetToken.uuid ?? targetToken.document?.uuid] ?? {};

  // Display new target
  await workflow.displayHitTargets(workflow.whisperAttackCard);

  // Set hitDisplay that was cleared by displayTargets
  // TODO revise after MidiQOL 14.9+
  const sourceTokenUuid = sourceToken.uuid ?? sourceToken.document?.uuid;
  if (workflow.hitDisplayData[sourceTokenUuid]) {
    const hitDisplay = workflow.hitDisplayData[sourceTokenUuid];
    hitDisplay.hitStyle = previousHitData.hitStyle;
    hitDisplay.hitSymbol = previousHitData.hitSymbol;
    hitDisplay.hitClass = previousHitData.hitClass;
    hitDisplay.attackType = previousHitData.attackType;
    hitDisplay.ac = Number.parseInt(sourceActor.system.attributes?.ac?.value ?? 10);
    hitDisplay.bonusAC = 0;
    hitDisplay.attackTotal = workflow.attackTotal;

    // We just display hits or criticals because the previous numeric values are not relevant anymore
    if (game.user?.isGM && ["hitDamage", "all"].includes(configSettings.hideRollDetails)) {
      hitDisplay.hitSymbol = "fa-tick";
    } else if (workflow.isCritical) {
      hitDisplay.hitSymbol = "fa-check-double";
    } else {
      hitDisplay.hitSymbol = "fa-check";
    }
    if (workflow.isCritical) {
      hitDisplay.hitString = game.i18n.localize("midi-qol.criticals");
      hitDisplay.hitResultNumeric = "++";
    } else {
      hitDisplay.hitString = game.i18n.localize("midi-qol.hits");
      hitDisplay.hitResultNumeric = `${hitDisplay.attackTotal}/${hitDisplay.attackTotal - hitDisplay.ac}`;
    }
  }
  // If the critical flag changed, redisplay attack roll
  if (previousIsCritical !== workflow.isCritical) {
    await workflow.displayAttackRoll(configSettings.mergeCard);
  }
  // Redisplay hits with the new data
  await workflow.displayHits(workflow.whisperAttackCard, configSettings.mergeCard);

  // Swap places
  // TODO revise after MidiQOL 14.9+
  const targetPos = targetToken.object?.center ?? targetToken.center;
  const sourcePos = sourceToken.object?.center ?? sourceToken.center;
  await MidiQOL.moveToken(sourceToken, targetPos, false);
  await MidiQOL.moveToken(targetToken, sourcePos, false);

  // Update current target selection
  // TODO needs patch before MidiQOL 14.9+
  const targetIds = workflow.targets.map((t) => t.id);
  canvas.tokens?.setTargets(targetIds);

  // Add info about target switch
  const targetDivs = elwinHelpers.getTargetDivs(targetToken, "The hit target <strong>${tokenName}</strong>");
  const newTargetDivs = elwinHelpers.getTargetDivs(
    sourceToken,
    `was switched to <strong>\${tokenName}</strong> by <strong>${sourceItem.name}</strong>.`,
  );
  const infoMsg = `${targetDivs}${newTargetDivs}`;
  await elwinHelpers.insertTextIntoMidiItemCard("beforeHitsDisplay", workflow, infoMsg);
}
