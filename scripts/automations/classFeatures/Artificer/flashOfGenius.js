// ##################################################################################################
// Author: Elwin#1410 based on SagaTympana version
// Read First!!!!
// Adds a third party reaction active effect, that effect will trigger a reaction by the Artificer
// when a creature within range rolls a saving throw or ability check to allow them to add a bonus on the roll.
// v2.4.1
// Dependencies:
//  - DAE
//  - Times Up (if Foundry version < v14)
//  - MidiQOL "on use" item/actor macro [preActiveEffects][tpr.isPostCheckSave]
//  - Elwin Helpers world script
//
// Usage:
// This item has a passive effect that adds a third party reaction effect.
// It is also a reaction activity that gets triggered by the third party reaction effect when appropriate or it can be triggered manually.
//
// Description:
// In the preActiveEffects (item OnUse) phase of the activity (in owner's workflow):
//   Validates that the activity was triggered manually otherwise it disables the application of the bonus AE.
// In the tpr.isPostCheckSave (TargetOnUse) post macro (in attacker's workflow) (on owner or other target):
//   If the reaction was used and completed successfully, a bonus is added to the target save roll,
//   and the success is reevaluated, then the workflow's save data for the target is updated accordingly.
// ###################################################################################################

// Default name of the feature
const DEFAULT_ITEM_NAME = "Flash of Genius";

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
  if (game.release.generation < 14) {
    dependencies.push("times-up");
  }
  if (!elwinHelpers.requirementsSatisfied(DEFAULT_ITEM_NAME, dependencies)) {
    return false;
  }
  return true;
}

export async function flashOfGenius({ speaker, actor, token, character, item, args, scope, workflow, options }) {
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

  if (args[0].tag === "OnUse" && args[0].macroPass === "preActiveEffects") {
    return handleOnUsePreActiveEffects(workflow);
  } else if (args[0].tag === "TargetOnUse" && args[0].macroPass === "tpr.isPostCheckSave.post") {
    await handleTargetOnUseIsPostCheckSavePost(
      workflow,
      scope.macroItem,
      token,
      scope.options?.thirdPartyReactionResult,
    );
  }
}

/**
 * Handles the preActiveEffects phase of the Flash of Genius activity.
 * Disables the application of AE on target when the reaction is not triggered manually.
 *
 * @param {MidiQOL.Workflow} workflow - The current midi-qol workflow.
 * @return {{haltEffectsApplication: true}|undefined} If not triggered manually returns an object to stop midi from applying the AE,
 *                                                    otherwise undefined.
 */
function handleOnUsePreActiveEffects(workflow) {
  // Apply AE on target only when reaction is triggered manually.
  if (workflow.workflowOptions?.isReaction) {
    return { haltEffectsApplication: true };
  }
}

/**
 * Handles the tpr.isPostCheckSave post reaction of the Flash of Genius activity in the triggering midi-qol workflow.
 * If the reaction was used and completed successfully, adds the int bonus to the rolled check and revalidates if it
 * can transform a failed check into a success.
 *
 * @param {MidiQOL.Workflow} workflow - The current midi-qol workflow.
 * @param {Item5e} sourceItem - The Flash of Genius item.
 * @param {Token5e} target - The target.
 * @param {Promise<object>} thirdPartyReactionResult - The third party reaction result.
 */
async function handleTargetOnUseIsPostCheckSavePost(workflow, sourceItem, target, thirdPartyReactionResult) {
  if (!sourceItem.system.activities?.some((a) => a.uuid === thirdPartyReactionResult?.uuid)) {
    return;
  }
  const sourceActor = sourceItem.actor;
  if (!sourceActor) {
    console.error(`${DEFAULT_ITEM_NAME} | Missing sourceActor`, sourceItem);
    return;
  }

  const targetTokenUuid = target?.uuid ?? target?.document.uuid;
  const saveDisplayDatum = workflow.saveDisplayData.find(
    (sdd) => (sdd.target.uuid ?? sdd.target.document.uuid) === targetTokenUuid,
  );
  let saveRoll = workflow.tokenSaves[targetTokenUuid ?? "none"];
  if (!saveDisplayDatum || !saveRoll || workflow.saveDC === undefined) {
    console.warn(
      `${DEFAULT_ITEM_NAME} | No saveDisplayData found for the target, missing saveRoll or missing saveDC.`,
      {
        workflow,
        target,
      },
    );
    return;
  }

  const abilityMod = sourceActor.getRollData().abilities?.int?.mod ?? 0;
  const bonusRoll = await new Roll(`${abilityMod}`).evaluate();
  saveRoll = MidiQOL.addRollTo(saveRoll, bonusRoll);

  if (workflow.targetSaveDetails[targetTokenUuid]) {
    workflow.targetSaveDetails[targetTokenUuid].saveRoll = saveRoll;
  }
  saveDisplayDatum.rollTotal = String(saveRoll.total);
  let saveTooltip;
  if (workflow.saveDC !== undefined) {
    if (!isFinite(saveRoll.total)) {
      saveTooltip = `∞ vs DC ${workflow.saveDC}`;
    } else {
      const resultString = saveRoll.result;
      if (resultString && resultString !== String(saveRoll.total)) {
        saveTooltip = `${saveRoll.total} = ${resultString} vs DC ${workflow.saveDC}`;
      } else {
        saveTooltip = `${saveRoll.total} vs DC ${workflow.saveDC}`;
      }
    }
  }
  saveDisplayDatum.saveTooltip = saveTooltip;
  saveDisplayDatum.rollHTML = await MidiQOL.midiRenderRoll(saveRoll);

  // Update card associated roll
  if (foundry.utils.isNewerVersion(game.system.version, "6.0")) {
    const workflowCard = MidiQOL.getCachedChatMessage(workflow.itemCardUuid);
    let record = recordFor(cardMidi(workflowCard).records, targetTokenUuid);
    const chatSaveMessage = cardSaveMessage(workflowCard, targetTokenUuid);
    if (chatSaveMessage?.rolls[0] && record?.saveTotal) {
      const [sceneId, , tokenId] = targetTokenUuid.split(".").slice(-3);
      record.saveTotal = saveRoll.total;
      const rolls = foundry.utils.deepClone(chatSaveMessage.rolls);
      rolls[0] = saveRoll;
      // TODO update both doc in batch?
      await workflow.flushCardWrites();
      await chatSaveMessage.update({ rolls: rolls });
      await workflowCard.update({ [`system.midi.records.${sceneId}.${tokenId}`]: record });
    }
    console.warn(`${DEFAULT_ITEM_NAME} | recorded results`, { chatSaveMessage, record, workflowCard });
  }

  if (workflow.failedSaves?.has(target) && !workflow.fumbleSaves?.has(target)) {
    // validate if the added bonus makes the save successful
    if (saveRoll.total < workflow.saveDC) {
      // Nothing to do, it still fails
      return;
    }
    // Change data from failed to success
    workflow.failedSaves.delete(target);
    workflow.saves?.add(target);

    saveDisplayDatum.saveSymbol =
      saveDisplayDatum.saveSymbol !== ""
        ? (target.actor?.hasPlayerOwner ? "" : "midi-qol-npc-save-symbol") + " midi-qol-save-symbol fa-check"
        : "";
    saveDisplayDatum.saveClass = saveDisplayDatum.saveClass !== "" ? "success" : "";
  }
}

// copied from midi-qol UsageCardMessage.ts
function cardSaveMessage(card, tokenUuid) {
  if (!card) return undefined;
  const kept = (card.rolls ?? []).find(
    (roll) =>
      rollTypeOf(roll) === "save" && foundry.utils.getProperty(roll, "options.midi-qol.targetUuid") === tokenUuid,
  );
  if (kept) {
    return kept;
  }
  // Scene.<sceneId>.Token.<tokenId>: a duplicated scene keeps its token ids
  const [sceneId, , tokenId] = tokenUuid.split(".").slice(-3);
  const record = recordFor(cardMidi(card).records, tokenUuid);
  const associated = (type) => card.getAssociatedRolls?.(type) ?? [];
  const linked = [...associated("save"), ...associated("check")]
    .filter(
      (message) =>
        saveMessageTarget(message) === tokenUuid ||
        (!saveMessageTarget(message) &&
          message.speaker?.token === tokenId &&
          (!message.speaker.scene || message.speaker.scene === sceneId)),
    )
    .sort((a, b) => (a.timestamp ?? 0) - (b.timestamp ?? 0));
  const message =
    typeof record?.saveTotal === "number"
      ? linked.filter((m) => m.rolls?.[0]?.total === record.saveTotal).at(-1)
      : linked.at(-1);
  return message;
}

/** The token a save message was rolled for from the card's button (SaveActivity), whoever its speaker is */
function saveMessageTarget(message) {
  return message.getFlag("midi-qol", "targetUuid") || undefined;
}

//
// copied from midi-qol cardState.ts
//
/** Every record on a card */
function recordList(records) {
  return Object.values(records ?? {}).flatMap((scene) => Object.values(scene ?? {}));
}

/** The record of the token with this uuid */
function recordFor(records, tokenUuid) {
  return recordList(records).find((record) => record.uuid === tokenUuid);
}

/** A card's `system.midi`, empty for a message without it */
export function cardMidi(message) {
  return message?.system?.midi ?? {};
}
