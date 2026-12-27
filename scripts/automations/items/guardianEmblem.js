// ##################################################################################################
// Read First!!!!
// When equipped and attuned, adds an action that allows to attach the emblem to a shield or armor.
// Once the emblem is attached, it adds a third party reaction active effect, that effect will trigger a reaction
// on the owner when a creature within range is hit by a critical to allow him to convert it to a normal hit.
// v4.2.1
// Author: Elwin#1410
// Dependencies:
//  - DAE, item macro [off]
//  - MidiQOL "on use" item macro, [postActiveEffects],[tpr.isHit]
//  - Elwin Helpers world script
//
// Usage:
// When equipped and attuned, the Attach/Detach activity can be used to attach/detach to/from a shield or armor.
// When this activity is used, it allows to attach the emblem, once attached, it activates a
// third party reaction effect. It is also a reaction item that gets triggered by the third party reaction effect when appropriate.
//
// Note: RAW target should be Creature, but use Ally to trigger reaction on allies only.
//
// Description:
// In the "off" DAE macro call:
//   Deletes the enchantment from the armor or shield if any present.
//   Disables the item's third party reaction effect.
// In the postActiveEffects (OnUse) phase (of the attach/detach feat):
//   If the emblem is not attached:
//     Prompts a dialog to choose from a list of shield or armors and attach the emblem on the selected
///    item.
//     An enchantment is created and added to the selected armor or shield.
//     Then enables the item's third party reaction effect.
//   If the emblem is attached:
//     Deletes the enchantement from the armor or shield.
//     Then disables the item's third party reaction effect.
// In the tpr.isHit (TargetOnUse) pre macro (in attacker's workflow) (on owner's or other target):
//   Validates that the attached item, if any, is equipped, otherwise the reaction is skipped.
// In the tpr.isHit (TargetOnUse) post macro (in attacker's workflow) (on owner's or other target):
//   If the reaction was used and completed successfully, the current workflow critical hit is converted to
//   a normal hit.
// ###################################################################################################

// Default name of the item
const DEFAULT_ITEM_NAME = "Guardian Emblem";
const MODULE_ID = "midi-item-showcase-community";
const ATTACHMENT_ORIGIN_FLAG = "guardian-emblem-uuid";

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

export async function guardianEmblem({ speaker, actor, token, character, item, args, scope, workflow, options }) {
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

  if (args[0] === "off") {
    // When not attuned nor equipped, remove enchantment
    await elwinHelpers.deleteAppliedEnchantments(
      item?.system.activities?.find((a) => a.identifier === "attach-detach")?.uuid,
    );
    // Find third party reaction effect to disable it
    await activateThirdPartyReaction(item, false, debug);
  } else if (args[0].tag === "OnUse" && args[0].macroPass === "preTargeting") {
    return handleOnUsePreTargeting(workflow, scope.macroItem);
  } else if (args[0].tag === "TargetOnUse" && args[0].macroPass === "tpr.isHit.pre") {
    return handleTargetOnUseIsHitPre(scope.macroItem);
  } else if (args[0].tag === "TargetOnUse" && args[0].macroPass === "tpr.isHit.post") {
    if (!token) {
      // No target
      if (debug) {
        console.warn(`${DEFAULT_ITEM_NAME} | No target token.`);
      }
      return;
    }
    // Handle reaction
    await handleTargetOnUseIsHitPost(workflow, scope.macroItem, scope.options?.thirdPartyReactionResult, debug);
  } else if (args[0].tag === "OnUse" && args[0].macroPass === "postActiveEffects") {
    if (workflow.activity?.identifier === "attach-detach") {
      await handleAttachPostActiveEffects(workflow, token, scope.macroItem, debug);
    }
  }
}

/**
 * Handles the tpr.isHit pre macro of the Guardian Emblem item in the triggering midi-qol workflow.
 * Validates that the emblem is attached to an item and that this item is equipped.
 *
 * @param {Item} sourceItem - The Guardian Emblem item.
 * @param {boolean} debug - Whether to display debug information.
 * @returns {object} undefined when all conditions are met, an object with skip attribute to true if the reaction must be skipped.
 */
function handleTargetOnUseIsHitPre(sourceItem, debug) {
  const attachedItem = sourceItem.actor?.items.find(
    (i) => i.getFlag(MODULE_ID, ATTACHMENT_ORIGIN_FLAG) === sourceItem.uuid,
  );
  if (!attachedItem) {
    if (debug) {
      console.warn(`${DEFAULT_ITEM_NAME} | Could not find attached item for: ${sourceItem.uuid}.`);
    }
    return { skip: true };
  }
  if (!attachedItem?.system.equipped) {
    if (debug) {
      console.warn(`${DEFAULT_ITEM_NAME} | Attached item is not equipped.`, attachedItem);
    }
    return { skip: true };
  }
}

/**
 * Handles the tpr.isHit post macro of the Guardian Emblem item in the triggering midi-qol workflow.
 * If the reaction was used and completed successfully, converts a critical hit on the target into a normal hit.
 *
 * @param {MidiQOL.Workflow} workflow - The current midi-qol workflow.
 * @param {Item} sourceItem - The Guardian Emblem item.
 * @param {object} thirdPartyReactionResult - The third party reaction result.
 * @param {boolean} debug - Whether to display debug information.
 * @return {Promise<void>} returns a promise that resolves when the function completes.
 */
async function handleTargetOnUseIsHitPost(workflow, sourceItem, thirdPartyReactionResult, debug) {
  if (debug) {
    console.warn(DEFAULT_ITEM_NAME + " | reaction result", { thirdPartyReactionResult });
  }
  if (sourceItem.system.activities?.some((a) => a.uuid === thirdPartyReactionResult?.uuid)) {
    // Convert critical hits into normal hit
    await elwinHelpers.convertCriticalToNormalHit(workflow);
  }
}

/**
 * Handles the postActiveEffects of the Guardian Emblem - Attach/Detach feat.
 * If the emblem is not attached:
 *   Prompts a dialog to choose from a list of shield or armors and attach the emblem
 *   on the selected item. This is done through an enchantment (dnd5e v3.2+) or using a mutation (dnd5e < v3.2),
 *   then enables the item's third party reaction effect.
 * If the emblem is attached:
 *   Delete the "attached" enchantment (dnd5e v3.2+) or revert the mutation (dnd5e < v3.2),
 *   then disables the item's third party reaction effect.
 *
 * @param {MidiQOL.Workflow} workflow - The current midi-qol workflow.
 * @param {Token} sourceToken - The token owner of the Guardian Emblem item.
 * @param {Item} sourceItem - The Guardian Emblem item.
 * @param {boolean} debug - Whether to display debug information.
 * @returns {Promise<void>} returns a promise that resolves when the function completes.
 */
async function handleAttachPostActiveEffects(workflow, sourceToken, sourceItem, debug) {
  let attachedItems;
  // Get applied enchantements for this item
  attachedItems = elwinHelpers.getAppliedEnchantments(workflow.activity.uuid);

  if (attachedItems?.length) {
    // Detach emblem
    // Remove enchantment
    await elwinHelpers.deleteAppliedEnchantments(workflow.activity.uuid);
    // Find third party reaction effect to disable it
    await activateThirdPartyReaction(sourceItem, false, debug);

    // Add message about detachment
    const infoMsg = `<p>The emblem was detached from ${attachedItems[0]?.parent.name ?? "unknown"}.</p>`;
    await elwinHelpers.insertTextIntoMidiItemCard("beforeButtons", workflow, infoMsg);
  } else {
    // Choose armor and attach emblem
    const armorChoices = sourceToken.actor.itemTypes.equipment.filter(
      (i) => i.isArmor && !i.getFlag(MODULE_ID, ATTACHMENT_ORIGIN_FLAG),
    );

    if (debug) {
      console.warn(`${DEFAULT_ITEM_NAME} | armorChoices`, armorChoices);
    }

    const selectedArmor = await elwinHelpers.ItemSelectionDialog.createDialog(
      `⚔️ ${sourceItem.name}: Choose an Armor or Shield`,
      armorChoices,
      null,
    );
    if (!selectedArmor) {
      console.error(`${DEFAULT_ITEM_NAME} | Armor or shield selection was cancelled.`);
      return;
    }
    const originalName = selectedArmor.name;
    const enchantmentEffectData = elwinHelpers.getAutomatedEnchantmentSelectedProfile(workflow)?.effect.toObject();
    if (!enchantmentEffectData) {
      console.error(`${sourceItem.name} | Missing enchantment effect`, { sourceItem, workflow });
      return;
    }
    enchantmentEffectData.changes.push({
      key: `flags.${MODULE_ID}.${ATTACHMENT_ORIGIN_FLAG}`,
      mode: CONST.ACTIVE_EFFECT_MODES.OVERRIDE,
      value: sourceItem.uuid,
      priority: 20,
    });

    // Add enchantment to armor or shield
    const enchantmentEffect = await elwinHelpers.applyEnchantmentToItem(workflow, enchantmentEffectData, selectedArmor);
    if (!enchantmentEffect) {
      console.error(`${DEFAULT_ITEM_NAME} | Enchantment effect could not be created.`, enchantmentEffectData);
      return;
    }
    // Find third party reaction effect to enable it
    await activateThirdPartyReaction(sourceItem, true, debug);

    // Add message about attachment
    const infoMsg = `<p>The emblem was attached to ${originalName}.</p>`;
    await elwinHelpers.insertTextIntoMidiItemCard("beforeButtons", workflow, infoMsg);
  }
}

/**
 * Enables or disables the third party reaction effect.
 *
 * @param {Item5e} sourceItem - The Guardian Emblem item.
 * @param {boolean} activate - Flag to indicate if the third party reaction effect must be activate or deactivated.
 * @param {boolean} debug - Whether to display debug information.
 * @returns {Promise<void>} returns a promise that resolves when the function completes.
 */
async function activateThirdPartyReaction(sourceItem, activate, debug) {
  // Find third party reaction effect to enable it
  const sourceActor = sourceItem.actor;
  if (!sourceActor) {
    if (debug) {
      console.error(`${DEFAULT_ITEM_NAME} | Missing source item actor.`, sourceItem);
    }
    return;
  }
  let tprEffect = undefined;
  const aePredicate = (ae) =>
    ae.transfer &&
    ae.parent?.uuid === sourceItem.uuid &&
    ae.changes.some((c) => c.key === "flags.midi-qol.onUseMacroName" && c.value.includes("tpr.isHit"));

  if (activate) {
    tprEffect = [...sourceActor.allApplicableEffects()].find(aePredicate);
    if (!tprEffect) {
      console.error(`${DEFAULT_ITEM_NAME} | Third party reaction effect not found.`);
      return;
    }
  } else {
    tprEffect = sourceActor.appliedEffects?.find(aePredicate);
    if (!tprEffect) {
      console.warn(`${DEFAULT_ITEM_NAME} | Third party reaction effect not active.`);
      return;
    }
  }
  await tprEffect.update({ disabled: !activate });
}
