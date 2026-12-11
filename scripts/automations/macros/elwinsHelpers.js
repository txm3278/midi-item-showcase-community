/** ##################################################################################################
// Read First!!!!
// World Scripter Macro.
// Mix of helper functions for macros.
// v3.6.3
// Dependencies:
//  - MidiQOL
//
// Usage:
// Add this macro to the World Scripter compendium or macro folder, or in your own world script.
//
// Description:
// This macro exposes mutiple utility functions used by different item macros.
// Exported functions (see each function for documentation):
// - elwinHelpers.isDebugEnabled
// - elwinHelpers.setDebugEnabled
// - elwinHelpers.getTargetDivs
// - elwinHelpers.hasItemProperty
// - elwinHelpers.reduceAppliedDamage
// - elwinHelpers.calculateAppliedDamage
// - elwinHelpers.insertTextIntoMidiItemCard
// - elwinHelpers.requirementsSatisfied
// - elwinHelpers.selectTargetsWithinX
// - elwinHelpers.isWeapon
// - elwinHelpers.isMeleeWeapon
// - elwinHelpers.isRangedWeapon
// - elwinHelpers.isRangedAttack
// - elwinHelpers.isRangedWeaponAttack
// - elwinHelpers.isMeleeAttack
// - elwinHelpers.isMeleeWeaponAttack
// - elwinHelpers.isMidiHookStillValid
// - elwinHelpers.getTokenName
// - elwinHelpers.getTokenImage
// - elwinHelpers.getActorSizeValue
// - elwinHelpers.getSizeValue
// - elwinHelpers.buttonDialog
// - elwinHelpers.remoteButtonDialog
// - elwinHelpers.getAttackSegment
// - elwinHelpers.getMoveTowardsPosition
// - elwinHelpers.findMovableSpaceNearDest
// - elwinHelpers.convertCriticalToNormalHit
// - elwinHelpers.adjustAttackRollTargetAC
// - elwinHelpers.getDamageRollOptions
// - elwinHelpers.getAppliedEnchantments
// - elwinHelpers.deleteAppliedEnchantments
// - elwinHelpers.disableManualEnchantmentPlacingOnUsePreItemRoll
// - elwinHelpers.toggleSelfEnchantmentOnUsePostActiveEffects
// - elwinHelpers.getAutomatedEnchantmentSelectedProfile
// - elwinHelpers.applyEnchantmentToItem
// - elwinHelpers.applyEnchantmentToItemFromOtherActivity
// - elwinHelpers.getEquippedWeapons
// - elwinHelpers.getEquippedMeleeWeapons
// - elwinHelpers.getEquippedRangedWeapons
// - elwinHelpers.getRules
// - elwinHelpers.registerWorkflowHook
// - elwinHelpers.damageConfig.updateBasic
// - elwinHelpers.damageConfig.updateCustom
// - elwinHelpers.attachToToken
// - elwinHelpers.detachFromToken
// - elwinHelpers.attachToTemplate
// - elwinHelpers.detachFromTemplate
// - elwinHelpers.attachAmbientLightToTemplate
// - elwinHelpers.getEffectiveDamage
// - elwinHelpers.getReactionFlavor
// - elwinHelpers.getReactionSetting
// - elwinHelpers.enchantItemTemporarily
// - elwinHelpers.stabilize
// - elwinHelpers.getItemData
// - elwinHelpers.getOriginItemSync
// - elwinHelpers.getRegionPosition
// - elwinHelpers.ItemSelectionDialog
// - elwinHelpers.TokenSelectionDialog
//
// Third party reaction framework:
// To use this new third party reaction framework you need to define an active effect (usually a transfer effect) using the following key and value:
//   Key: flags.midi-qol.onUseMacroName
//   Change Mode: Custom
//   Value: <macroRef>,<thirdPartyReactionTrigger>|<thirdPartyReactionOptions>
//
// The value is composed of three parts, the first two are similar to those used by normal MidiQOL onUseMacroName.
//   - macroRef: this can be an item macro, a macro, or a function, it uses the same syntax MidiQOL uses.
//   - thirdPartyReactionTrigger: currently supported values
//     - tpr.isTargeted: this is called in the "midi-qol.preValidateRoll" hook, which is just before it validates a target’s range from the attacker.
//     - tpr.isPreAttacked: this is called in the "midi-qol.preAttackRoll" hook, which is called before the attacker’s d20 roll.
//     - tpr.isAttacked: this is called in the "midi-qol.preCheckHits" hook, which is called after the attacker’s d20 roll but before validating if a target was hit or missed.
//     - tpr.isHit: this is called in the "midi-qol.hitsChecked" hook, which is called after MidiQOL validated that a target was hit.
//     - tpr.isMissed: this is called in the "midi-qol.hitsChecked" hook, which is called after MidiQOL validated that a target was missed.
//     - tpr.isPreDamaged: this is called in the "midi-qol.preDamageRoll" hook, which is called before the attacker's damage roll.
//     - tpr.isDamaged: this is called in the "midi-qol.preTargetDamageApplication", which is called after MidiQOL computed the damage to be dealt to a target but before it is applied.
//     - tpr.isHealed: this is called in the "midi-qol.preTargetDamageApplication", which is called after MidiQOL computed the healing to be done to a target but before it is applied.
//     - tpr.isPreCheckSave: this is called in the "midi-qol.preCheckSaves", which is called just before a saving throw check is asked from the target.
//     - tpr.isPostCheckSave: this is called in the "midi-qol.postCheckSaves", which is called after a saving throw check is asked from the target but before it is displayed.
//   - thirdPartyReactionOptions: The options consist of a list of parameter/value pairs separated by `;`. The parameter and its value is separated by a `=`.
//     - ignoreSelf: true or false to indicate if the owner being a target must not trigger the reaction. [default false]
//     - onlySelf: true or false to indicate if only the owner being a target must trigger the reaction or not. [default false]
//     - triggerSource: target or attacker, determines to whom the canSee option, the item’s range and target applies. [default target]
//     - canSee: true or false, if the trigger source must be seen or not by the owner. [default false]
//     - pre: true or false, indicates if a pre reaction macro should be called, its targetOnUse value will be the reaction trigger phase with a `.pre` suffix,
//            e.g.: `tpr.isHit.pre`. This macro is called in the triggering workflow (not supported when reactionNone is true). [default false]
//     - post: true or false, indicates if a post reaction macro should be called, its targetOnUse value will be the reaction trigger phase with a `.post` suffix,
//            e.g.: `tpr.isHit.post`. This macro is called in the triggering workflow (not supported when reactionNone is true). [default false]
//     - reactionNone: true or false, indicates that no reaction activity is associated and that only a macro should be called,
//            its targetOnUse value will be the reaction trigger phase,
//            e.g.: `tpr.isHit`. This macro is called in the triggering workflow. [default false]
//     - range: The maximum range between the owner and the triggering source allowed to trigger the reaction, only used if reactionNone is true.
//     - wallsBlock: true of false, indicates if wallsBlock, only used if reactionNone is true.
//     - disposition: relative disposition of the triggering source compared to the owner, only used if reactionNone is true.
//     - condition: condition to evaluate to trigger the reaction, only used if reactionNone is true.
//
// Example: `ItemMacro,tpr.isDamaged|ignoreSelf=true;canSee=true;pre=true;post=true`
//
// When reactionNone is not true:
// TPR pre macro: It is always called before prompting, it is used to set things or cleanup things, it can also be used to add complex activation condition,
//                if it returnes the object {skip: true}, this reaction will not be prompted. This is called before the prompt in the workflow of the attacker.
// TPR post macro: It is always called after the prompt and execution of the selected reaction even it it was cancelled or a reaction was aborted.
//                 It should be used to cleanup and apply affects on the attacker's workflow if the proper reaction was chosen and was successful.
// Note: if pre and post are false, and no ItemMacro on your item, and you must either use ItemMacro and add an ItemMacro to your item with only a comment line, 
//       e.g.: `// Not used but needed for TPR without pre or post macro`, or use function.<any value>, the name does not matter in this case, 
//       because it will never be called and midi-qol does not validate if the function exists, e.g.: `function.noop`.
// 
// When reactionNone is true:
// TPR macro: It should be used to apply affects on the attacker's workflow.
// The pre, post, and reactionNone macros are called in the item use workflow, it means that any changes to the MidiQOL workflow are live. 
// The macro parameters are the same as any macro call with an args[0].tag value of ‘TargetOnUse’.
//
// The TPR pre, reaction and TPR post or TPR reactionNone are all executed in the same phase of the attacker's workflow. For example if tpr.isAttacked,
// they are executed after attack roll but before its evaluation for hit or miss.
//
// When the tpr reaction is called, the following attributes in options are available:
//   options.thirdPartyReaction.trigger: name of the tpr trigger, e.g.: tpr.isDamaged
//   options.thirdPartyReaction.itemUuids: array of reaction uuids that were prompted on a trigger for an actor owner of TPR reactions.
//   options.thirdPartyReaction.triggerSource: target or attacker, this depends on the value configured on the thirdPartyReactionOptions of the TPR active effect
//   options.thirdPartyReaction.targetUuid: UUID of the target of the item that triggered the TPR, only set if the triggerSource is attacker.
//   options.thirdPartyReaction.attackerUuid: UUID of the actor that used the item that triggered the TPR, only set if the triggerSource is target.
//
// The reaction condition data is augmented for third party reactions. The following extra attributes are available:
//   - tpr.item: reaction item roll data.
//   - tpr.actor: reaction item owner’s roll data.
//   - tpr.actorId: actor id of the reaction item owner’s.
//   - tpr.actorUuid: actor UUID of the reaction item owner’s.
//   - tpr.tokenId: token id associated with the reaction item owner’s.
//   - tpr.tokenUuid: token UUID associated with the reaction item owner’s.
//   - tpr.canSeeTriggerSource: boolean to indicate if the owner canSee the triggerSource, usually the target but in some cases the attacker.
//   - tpr.isMeleeAttack: boolean to indicate if the item that triggered the reaction is a melee attack.
//   - tpr.isMeleeWeaponAttack: boolean to indicate if the item that triggered the reaction is a melee weapon attack.
//   - tpr.isRangedAttack: boolean to indicate if the item that triggered the reaction is a ranged attack.
//   - tpr.isRangedWeaponAttack: boolean to indicate if the item that triggered the reaction is a ranged weapon attack.
//
// ###################################################################################################
**/

export function runElwinsHelpers() {
  const VERSION = "3.6.3";
  const MACRO_NAME = "elwin-helpers";
  const WORLD_MODULE_ID = "world";
  const MISC_MODULE_ID = "midi-item-showcase-community";
  const active = true;
  const WORKFLOWS = new Map();
  // Note: Needs to be var otherwise its value is not available in the isDebugEnabled function.
  var debug = false;
  let depReqFulfilled = false;

  const TPR_OPTIONS = [
    "triggerSource",
    "ignoreSelf",
    "onlySelf",
    "canSee",
    "pre",
    "post",
    "reactionNone",
    "range",
    "wallsBlock",
    "disposition",
    "condition",
  ];

  /**
   * Third party reaction options.
   * @typedef {object} TprOptions
   * @property {string} [triggerSource] - The trigger source, allowed values are attacker or target.
   * @property {boolean} [ignoreSelf] - Flag to indicate if the owner beeing a target, can trigger the reaction or not.
   * @property {boolean} [onlySelf] - Flag to indicate if only the owner beeing a target, can trigger the reaction or not.
   * @property {boolean} [canSee] - Flag to indidate if the owner must see the trigger source or not.
   * @property {boolean} [pre] - Flag to indicate if a pre macro most be called before prompting for reactions, only used if reactionNone is false.
   * @property {boolean} [post] - Flag to indicate if a post macro most be called after prompting for reactions, only used if reactionNone is false.
   * @property {boolean} [reactionNone] - Indicates that no reaction activity is associated.
   * @property {number} [range] - The maximum range between the owner and the triggering source allowed to trigger the reaction, only used if reactionNone is true.
   * @property {boolean} [wallsBlock] - Flag to indicate if wallsBlock, only used if reactionNone is true.
   * @property {number} [disposition] - Relative disposition of the triggering source compared to the owner, only used if reactionNone is true.
   * @property {string} [condition] - Condition to evaluate to trigger the reaction, only used if reactionNone is true.
   */

  /**
   * Token third party reactions info.
   * @typedef {object} TokenReactionsInfo
   * @property {ReactionData[]} reactions - List of reaction data associated to a token.
   * @property {boolean} canSeeAttacker - Flag to indicate of the owner of the reaction canSee the attacker.
   * @property {Map<string, boolean>} canSeeTargets - Map of flags mapped by token UUID to indicate if the owner of the reaction canSee a target.
   */

  /**
   * Token Third party reaction data.
   * @typedef {object} ReactionData
   * @property {Token} token - The token having the third party reaction.
   * @property {Item} item - The third party reaction item.
   * @property {Activity[]} activities - The third party reaction activities.
   * @property {Activity[]} allowedActivities - The third party reaction activities allowed for the current trigger,
   *                                            this is overwritten at each trigger execution.
   * @property {string} macroName - The name of the macro or function to be called for pre/post macros.
   * @property {string} targetOnUse - The target on use that triggers this reaction.
   * @property {string} triggerSource - The trigger source, allowed values are attacker or target.
   * @property {boolean} canSee - Flag to indidate if the owner must see the trigger source or not.
   * @property {boolean} ignoreSelf - Flag to indicate if the owner beeing a target, can trigger the reaction or not.
   * @property {boolean} onlySelf - Flag to indicate if only the owner beeing a target, can trigger the reaction or not.
   * @property {boolean} preMacro - Flag to indicate if a pre macro most be called before prompting for reactions, only used if reactionNone is false.
   * @property {boolean} postMacro - Flag to indicate if a post macro most be called after prompting for reactions, only used if reactionNone is false.
   * @property {boolean} reactionNone - Indicates that no reaction activity is associated and only a macro most be called.
   * @property {number} range - The maximum range between the owner and the triggering source allowed to trigger the reaction, only used if reactionNone is true.
   * @property {boolean} wallsBlock - Flag to indicate if wallsBlock, only used if reactionNone is true.
   * @property {number} disposition - Relative disposition of the triggering source compared to the owner, only used if reactionNone is true.
   * @property {string} condition - Condition to evaluate to trigger the reaction, only used if reactionNone is true.
   */

  const dependencies = ["midi-qol"];
  if (
    requirementsSatisfied(MACRO_NAME, dependencies) &&
    foundry.utils.isNewerVersion(game.modules.get("midi-qol")?.version, "13.0.38")
  ) {
    if (!active && game.modules.get(MISC_MODULE_ID)?.active && game.settings.get(MISC_MODULE_ID, "Elwin Helpers")) {
      return;
    }

    depReqFulfilled = true;

    // Set a version to facilitate dependency check
    exportIdentifier("elwinHelpers.version", VERSION);

    setHook("midi-qol.postStart", "handlePostStart", handlePostStart);
    setHook("midi-qol.preValidateRoll", "handlePreValidateRollId", handlePreValidateRoll);
    setHook("midi-qol.preAttackRoll", "handlePreAttackRollId", handlePreAttackRoll);
    setHook("midi-qol.preCheckHits", "handlePreCheckHitsId", handlePreCheckHits);
    setHook("midi-qol.hitsChecked", "handleHitsCheckedId", handleHitsChecked);
    setHook("midi-qol.preDamageRoll", "handlePreDamageRollId", handlePreDamageRoll);
    setHook("midi-qol.preTargetDamageApplication", "handlePreTargetDamageApplId", handlePreTargetDamageApplication);
    setHook("midi-qol.preCheckSaves", "handlePreCheckSavesId", handlePreCheckSaves);
    setHook("midi-qol.postCheckSaves", "handlePostCheckSavesId", handlePostCheckSaves);
    setHook(
      "midi-qol.dnd5ePreCalculateDamage",
      "handleMidiDnd5ePreCalculateDamageId",
      handleMidiDnd5ePreCalculateDamage,
    );
    setHook("midi-qol.dnd5eCalculateDamage", "handleMidiDnd5eCalculateDamageId", handleMidiDnd5eCalculateDamage);
    setHook("dnd5e.canEnchant", "handleDnd5eCanEnchant", handleDnd5eCanEnchant);
    setHook(
      "deleteChatMessage",
      "handleDeleteChatMessageForRegisteredWorkflowHooks",
      handleDeleteChatMessageForRegisteredWorkflowHooks,
    );
    setHook("midi-qol.postCleanup", "cleanupRegisteredWorkflowHooks", cleanupRegisteredWorkflowHooks);
    setHook("moveToken", "handleMoveToken", handleMoveToken);
    if (game.release.generation >= 14) {
      setHook("updateRegion", "handleUpdateRegion", handleUpdateRegion);
    } else {
      setHook("updateMeasuredTemplate", "handleUpdateMeasuredTemplate", handleUpdateMeasuredTemplate);
    }
    if (foundry.utils.isNewerVersion(game.modules.get("midi-qol")?.version ?? "0.0.0", "14.6")) {
      setHook("dnd5e.renderChatMessage", "handleDnd5eRenderChatMessage", handleDnd5eRenderChatMessage);
    }
    // TODO remove if dnd5e or midi supports this
    setHook("preUpdateActiveEffect", "handlePreUpdateActiveEffect", (activeEffect, _, options, __) => {
      options.previousDependentOn = activeEffect.getFlag("dnd5e", "dependentOn");
    });
    setHook("updateActiveEffect", "handleUpdateActiveEffect", (activeEffect, _, options, __) => {
      const currentDependentOn = activeEffect.getFlag("dnd5e", "dependentOn");
      if (options.previousDependentOn && options.previousDependentOn !== currentDependentOn) {
        dnd5e.registry.dependents.untrack(options.previousDependentOn, activeEffect);
      }
      if (currentDependentOn && options.previousDependentOn !== currentDependentOn) {
        dnd5e.registry.dependents.track(currentDependentOn, activeEffect);
      }
    });

    exportIdentifier("elwinHelpers.isDebugEnabled", isDebugEnabled);
    exportIdentifier("elwinHelpers.setDebugEnabled", setDebugEnabled);

    // Note: keep this name to be backward compatible
    exportIdentifier("elwinHelpers.getTargetDivs", getTargetDivs);
    exportIdentifier("elwinHelpers.hasItemProperty", hasItemProperty);
    exportIdentifier("elwinHelpers.reduceAppliedDamage", reduceAppliedDamage);
    exportIdentifier("elwinHelpers.calculateAppliedDamage", calculateAppliedDamage);
    exportIdentifier("elwinHelpers.insertTextIntoMidiItemCard", insertTextIntoMidiItemCard);
    exportIdentifier("elwinHelpers.requirementsSatisfied", requirementsSatisfied);
    exportIdentifier("elwinHelpers.selectTargetsWithinX", selectTargetsWithinX);
    exportIdentifier("elwinHelpers.isWeapon", isWeapon);
    exportIdentifier("elwinHelpers.isMeleeWeapon", isMeleeWeapon);
    exportIdentifier("elwinHelpers.isRangedWeapon", isRangedWeapon);
    exportIdentifier("elwinHelpers.isRangedAttack", isRangedAttack);
    exportIdentifier("elwinHelpers.isRangedWeaponAttack", isRangedWeaponAttack);
    exportIdentifier("elwinHelpers.isMeleeAttack", isMeleeAttack);
    exportIdentifier("elwinHelpers.isMeleeWeaponAttack", isMeleeWeaponAttack);
    exportIdentifier("elwinHelpers.isMidiHookStillValid", isMidiHookStillValid);
    exportIdentifier("elwinHelpers.getTokenName", getTokenName);
    exportIdentifier("elwinHelpers.getTokenImage", getTokenImage);
    exportIdentifier("elwinHelpers.getActorSizeValue", getActorSizeValue);
    exportIdentifier("elwinHelpers.getSizeValue", getSizeValue);
    exportIdentifier("elwinHelpers.buttonDialog", buttonDialog);
    exportIdentifier("elwinHelpers.remoteButtonDialog", remoteButtonDialog);
    exportIdentifier("elwinHelpers.getAttackSegment", getAttackSegment);
    exportIdentifier("elwinHelpers.getMoveTowardsPosition", getMoveTowardsPosition);
    exportIdentifier("elwinHelpers.findMovableSpaceNearDest", findMovableSpaceNearDest);
    exportIdentifier("elwinHelpers.convertCriticalToNormalHit", convertCriticalToNormalHit);
    exportIdentifier("elwinHelpers.adjustAttackRollTargetAC", adjustAttackRollTargetAC);
    exportIdentifier("elwinHelpers.getDamageRollOptions", getDamageRollOptions);
    exportIdentifier("elwinHelpers.getAppliedEnchantments", getAppliedEnchantments);
    exportIdentifier("elwinHelpers.deleteAppliedEnchantments", deleteAppliedEnchantments);
    exportIdentifier(
      "elwinHelpers.disableManualEnchantmentPlacingOnUsePreItemRoll",
      disableManualEnchantmentPlacingOnUsePreItemRoll,
    );
    exportIdentifier(
      "elwinHelpers.toggleSelfEnchantmentOnUsePostActiveEffects",
      toggleSelfEnchantmentOnUsePostActiveEffects,
    );
    exportIdentifier("elwinHelpers.getAutomatedEnchantmentSelectedProfile", getAutomatedEnchantmentSelectedProfile);
    exportIdentifier("elwinHelpers.applyEnchantmentToItem", applyEnchantmentToItem);
    exportIdentifier("elwinHelpers.applyEnchantmentToItemFromOtherActivity", applyEnchantmentToItemFromOtherActivity);
    exportIdentifier("elwinHelpers.getEquippedWeapons", getEquippedWeapons);
    exportIdentifier("elwinHelpers.getEquippedMeleeWeapons", getEquippedMeleeWeapons);
    exportIdentifier("elwinHelpers.getEquippedRangedWeapons", getEquippedRangedWeapons);
    exportIdentifier("elwinHelpers.getRules", getRules);
    exportIdentifier("elwinHelpers.registerWorkflowHook", registerWorkflowHook);
    exportIdentifier("elwinHelpers.damageConfig.updateBasic", updateDamageConfigBasic);
    exportIdentifier("elwinHelpers.damageConfig.updateCustom", updateDamageConfigCustom);
    exportIdentifier("elwinHelpers.attachToToken", attachToToken);
    exportIdentifier("elwinHelpers.detachFromToken", detachFromToken);
    exportIdentifier("elwinHelpers.attachToTemplate", attachToTemplate);
    exportIdentifier("elwinHelpers.detachFromTemplate", detachFromTemplate);
    exportIdentifier("elwinHelpers.attachAmbientLightToTemplate", attachAmbientLightToTemplate);
    exportIdentifier("elwinHelpers.getEffectiveDamage", getEffectiveDamage);
    exportIdentifier("elwinHelpers.getReactionFlavor", getReactionFlavor);
    exportIdentifier("elwinHelpers.getReactionSetting", getReactionSetting);
    exportIdentifier("elwinHelpers.enchantItemTemporarily", enchantItemTemporarily);
    exportIdentifier("elwinHelpers.stabilize", stabilize);
    exportIdentifier("elwinHelpers.stableConditionExpiration", stableConditionExpiration);
    exportIdentifier("elwinHelpers.getItemData", getItemData);
    exportIdentifier("elwinHelpers.getOriginItemSync", getOriginItemSync);
    exportIdentifier("elwinHelpers.getRegionPosition", getRegionPosition);

    // Note: classes need to be exported after they are declared...

    registerRemoteFunctions();
  }

  /**
   * Returns the debug flag value. When true, items made by Elwin will output debug info.
   * @returns {boolean} the current debug flag value.
   */
  function isDebugEnabled() {
    return debug;
  }

  /**
   * Sets the debug flag value.
   * @param {boolean} Enabled - The new debug flag value.
   */
  function setDebugEnabled(enabled) {
    debug = enabled;
  }

  /**
   * If the requirements are met, returns true, false otherwise.
   *
   * @param {string} name - The name of the item for which to check the dependencies.
   * @param {string[]} dependencies - The array of module ids which are required.
   *
   * @returns {boolean} true if the requirements are met, false otherwise.
   */
  function requirementsSatisfied(name, dependencies) {
    let missingDep = false;
    dependencies.forEach((dep) => {
      if (!game.modules.get(dep)?.active) {
        const errorMsg = `${name} | ${dep} must be installed and active.`;
        ui.notifications.error(errorMsg);
        console.warn(errorMsg);
        missingDep = true;
      }
    });
    return !missingDep;
  }

  /**
   * Removes the previous hook is defined and register a new hook if the macro is active.
   *
   * @param {string} hookName the name of the hook event on which to register the function.
   * @param {string} hookNameId the name of the hook, used for saving a reference to the registered hook.
   * @param {function} hookFunction the function to register on the hook event.
   */
  function setHook(hookName, hookNameId, hookFunction) {
    const hookId = foundry.utils.getProperty(globalThis, `${MACRO_NAME}.${hookNameId}`);
    if (hookId) {
      Hooks.off(hookName, hookId);
    }
    if (active) {
      foundry.utils.setProperty(globalThis, `${MACRO_NAME}.${hookNameId}`, Hooks.on(hookName, hookFunction));
    }
  }

  /**
   * Removes a previously exported function or variable and exports the specifed function or variable if the macro is active.
   *
   * @param {string} exportedIdentifierName the name of the exported function.
   * @param {function} exportedValue the function or variable to export.
   */
  function exportIdentifier(exportedIdentifierName, exportedValue) {
    if (foundry.utils.getProperty(globalThis, exportedIdentifierName)) {
      const lastIndex = exportedIdentifierName.lastIndexOf(".");
      if (lastIndex < 0) {
        delete globalThis[exportedIdentifierName];
      } else {
        delete foundry.utils.getProperty(globalThis, exportedIdentifierName.substring(0, lastIndex))[
          exportedIdentifierName.substring(lastIndex + 1)
        ];
      }
    }
    if (active) {
      foundry.utils.setProperty(globalThis, exportedIdentifierName, exportedValue);
    }
  }

  /**
   * Registers all the third party reactions from all the current tokens on the scene.
   * @param {MidiQOL.Workflow} workflow - The current MidiQOL workflow.
   */
  async function handlePostStart(workflow) {
    if (debug) {
      console.warn(`${MACRO_NAME} | handlePostStart.`, workflow);
    }
    for (let token of canvas?.tokens.placeables ?? []) {
      const actorOnUseMacros = foundry.utils.getProperty(token.actor ?? {}, "flags.midi-qol.onUseMacroParts");
      if (!actorOnUseMacros) {
        // Skip this actor does not have any on use macros
        continue;
      }
      await registerThirdPartyReactions(
        workflow,
        token,
        actorOnUseMacros.items.filter((m) => m.option.startsWith("tpr.")),
      );
    }
  }

  /**
   * Triggers isTargeted third party reactions.
   * @param {MidiQOL.Workflow} workflow - The current MidiQOL workflow.
   */
  async function handlePreValidateRoll(workflow) {
    if (debug) {
      console.warn(`${MACRO_NAME} | handlePreValidateRoll.`, workflow);
    }

    await handleThirdPartyReactions(workflow, ["isTargeted"]);
  }

  /**
   * Triggers isPreAttacked third party reactions.
   * @param {MidiQOL.Workflow} workflow - The current MidiQOL workflow.
   */
  async function handlePreAttackRoll(workflow) {
    if (debug) {
      console.warn(`${MACRO_NAME} | handlePreAttackRoll.`, workflow);
    }

    await handleThirdPartyReactions(workflow, ["isPreAttacked"]);
  }

  /**
   * Triggers isAttacked third party reactions.
   * @param {MidiQOL.Workflow} workflow - The current MidiQOL workflow.
   */
  async function handlePreCheckHits(workflow) {
    if (debug) {
      console.warn(`${MACRO_NAME} | handlePreCheckHits.`, { workflow });
    }

    await handleThirdPartyReactions(workflow, ["isAttacked"]);
  }

  /**
   * Triggers isHit and isMissed third party reactions.
   * @param {MidiQOL.Workflow} workflow - The current MidiQOL workflow.
   */
  async function handleHitsChecked(workflow) {
    if (debug) {
      console.warn(`${MACRO_NAME} | handleHitsChecked.`, { workflow });
    }

    await handleThirdPartyReactions(workflow, ["isHit", "isMissed"]);
  }

  /**
   * Triggers isPreDamaged third party reactions.
   * @param {MidiQOL.Workflow} workflow - The current MidiQOL workflow.
   */
  async function handlePreDamageRoll(workflow) {
    if (debug) {
      console.warn(`${MACRO_NAME} | handlePreDamageRoll.`, workflow);
    }

    await handleThirdPartyReactions(workflow, ["isPreDamaged"]);
  }

  /**
   * Triggers isDamaged or isHealed third party reactions.
   *
   * @param {Token|TokenDocument} target - The target that is damaged/healed.
   * @param {object} options - Options passed by midi qol.
   */
  async function handlePreTargetDamageApplication(target, options) {
    if (debug) {
      console.warn(`${MACRO_NAME} | handlePreTargetDamageApplication.`, { target, options });
    }
    const damageItem = options?.damageItem;
    // A creature at 0 HP loses no hit points but is still damaged (e.g. ends Stable).
    const damagedAtZero =
      (damageItem.oldHP ?? 1) <= 0 && (damageItem.totalDamage ?? 0) > 0 && (damageItem.hpDamage ?? 0) >= 0;
    if (
      (damageItem.hpDamage !== 0 || damageItem.tempDamage > 0 || damagedAtZero) &&
      (options.workflow.hitTargets.has(target) || options.workflow.hitTargetsEC.has(target) || options.workflow.hasSave)
    ) {
      const conditionAttr = "workflow.damageItem?.hpDamage";
      if (damageItem.hpDamage >= 0) {
        await handleThirdPartyReactions(options.workflow, ["isDamaged"], {
          item: options?.item,
          target,
          extraActivationCond: `${conditionAttr} >= 0`,
          reactionOptions: {
            damageItem: options?.damageItem,
          },
        });
      } else {
        await handleThirdPartyReactions(options.workflow, ["isHealed"], {
          item: options?.item,
          target,
          extraActivationCond: `${conditionAttr} < 0`,
        });
      }
    }
  }

  /**
   * Triggers isPreCheckSave third party reactions.
   * @param {MidiQOL.Workflow} workflow - The current MidiQOL workflow.
   */
  async function handlePreCheckSaves(workflow) {
    if (debug) {
      console.warn(`${MACRO_NAME} | handlePreCheckSaves.`, { workflow });
    }

    await handleThirdPartyReactions(workflow, ["isPreCheckSave"]);
  }

  /**
   * Triggers isPostCheckSave third party reactions.
   * @param {MidiQOL.Workflow} workflow - The current MidiQOL workflow.
   */
  async function handlePostCheckSaves(workflow) {
    if (debug) {
      console.warn(`${MACRO_NAME} | handlePostCheckSaves.`, { workflow });
    }

    await handleThirdPartyReactions(workflow, ["isPostCheckSave"]);
  }

  /**
   * Handles the midi pre calculate damage hook event to cleanup any custom damage details before computing damage.
   *
   * @param {Actor} actor - The actor being damaged.
   * @param {DamageDescription[]} damages - Damage descriptions.
   * @param {DamageApplicationOptions} options - Additional damage application options.
   * @returns {boolean} Explicitly return `false` to prevent damage application.
   *
   */
  function handleMidiDnd5ePreCalculateDamage(actor, damages, options) {
    // Remove any custom damage prevention
    // TODO remove check and property when bug fixed in midi
    if (options.elwinHelpers?.preDamagePreventionCalled) {
      return true;
    }
    while (
      damages.find((di, idx) => {
        if (di.type === "none" && di.active?.DP) {
          damages.splice(idx, 1);
          return true;
        }
        return false;
      })
    );
    foundry.utils.setProperty(options, "elwinHelpers.preDamagePreventionCalled", true);
    return true;
  }

  /**
   * Handles the midi calculate damage hook event to process damagePrevention option.
   *
   * @param {Actor} actor - The actor being damaged.
   * @param {DamageDescription[]} damages - Damage descriptions.
   * @param {DamageApplicationOptions} options - Additional damage application options.
   * @returns {boolean} Explicitly return `false` to prevent damage application.
   */
  function handleMidiDnd5eCalculateDamage(actor, damages, options) {
    if (!(options.elwinHelpers?.damagePrevention?.value > 0) && !options.elwinHelpers?.damagePrevention?.special) {
      // No damage prevention or not valid
      return true;
    }
    // Note: remove when bug in midi is fixed
    if (!options.elwinHelpers?.preDamagePreventionCalled) {
      handleMidiDnd5ePreCalculateDamage(actor, damages, options);
    }
    // compute total damage applied to target
    let { healingAdjustedTotalDamage } = getEffectiveDamage(damages);

    if (healingAdjustedTotalDamage <= 0) {
      // No damage to prevent, do nothing
      return true;
    }
    if (options.elwinHelpers.damagePrevention.special === "ALL") {
      damages.push({
        type: "none",
        value: -healingAdjustedTotalDamage,
        active: { DP: true, multiplier: 1 },
        // TODO needed for dnd5e 6.1+
        potential: { multiplier: 1 },
        properties: new Set(),
      });
      return true;
    }
    let damagePrevention = Math.min(options.elwinHelpers.damagePrevention.value, healingAdjustedTotalDamage);
    if (options.elwinHelpers.damagePrevention.special === "1HP") {
      // check effective damage if current dmg prevention greater use it otherwise use 1HP
      const damageItem = { damageDetail: damages, actorUuid: actor?.uuid };
      calculateAppliedDamage(damageItem);
      const specialDmgPrev = healingAdjustedTotalDamage - (damageItem.tempDamage ?? 0) - (damageItem.hpDamage ?? 0) + 1;
      if (specialDmgPrev >= damagePrevention) {
        damagePrevention = specialDmgPrev;
      }
    }
    if (damagePrevention) {
      damages.push({
        type: "none",
        value: -damagePrevention,
        active: { DP: true, multiplier: 1 },
        // TODO needed for dnd5e 6.1+
        potential: { multiplier: 1 },
        properties: new Set(),
      });
    }
    return true;
  }

  /**
   * Handles the dnd5e can enchant hook. It allows to check extra conditions not supported by dnd5e enchantment restrictions.
   *
   * @param {Activity} activity - The enchantment activity.
   * @param {Item} item - The item being enchanted.
   * @param {object[]} errors - The errors.
   */
  function handleDnd5eCanEnchant(activity, item, errors) {
    if (debug) {
      console.warn(`${MACRO_NAME} | handleDnd5eCanEnchant`, { activity, item, errors });
    }
    const effectData = activity.effects?.[0];
    if (!effectData) {
      return;
    }
    // 1. Direct synchronous lookup on the parent item (what .effect used to do internally)
    let enchantmentEffect = activity.item?.effects.get(effectData._id);

    // 2. Optional fallback for non-compendium UUIDs (e.g., world items/actors)
    if (!enchantmentEffect && effectData.uuid && !effectData.uuid.startsWith("Compendium.")) {
      const resolved = fromUuidSync(effectData.uuid);
      if (resolved instanceof ActiveEffect) {
        enchantmentEffect = resolved;
      }
    }

    // If still not resolved synchronously (e.g., an unloaded compendium effect), do nothing
    if (!enchantmentEffect) {
      return;
    }
    const extraRestictions = getEchantmentEffectExtraRestrictions(enchantmentEffect);
    if (!extraRestictions?.length) {
      return;
    }
    const conditionData = MidiQOL.createConditionData({ item });
    for (let extraRestiction of extraRestictions) {
      const returnValue = MidiQOL.evalCondition(extraRestiction.condition, conditionData, {
        errorReturn: false,
        async: false,
      });
      if (!returnValue) {
        errors.push(
          new game.system.dataModels.item.EnchantmentError(extraRestiction.conditionMsg ?? extraRestiction.condition),
        );
        if (debug) {
          console.warn(`${MACRO_NAME} | Extra enchantment restriction condition was not fulfilled.`, {
            condition: extraRestiction.condition,
            conditionData,
            returnValue,
          });
        }
      }
    }
  }

  /**
   * Handles the moveToken hook. Updates position of attached entities when the token is moved.
   *
   * @param {TokenDocument} tokenDocument - The existing Token Document which was moved.
   * @param {object} movement - The movement data.
   * @param {Partial<DatabaseUpdateOperation>} options - Additional options which modified the move token.
   * @param {User} user -The User who triggered the move.
   */
  async function handleMoveToken(tokenDocument, movement, options, user) {
    if (!game.user.isActiveGM) {
      return;
    }
    if (!tokenDocument.actor) {
      return;
    }
    if (tokenDocument.actor.type === "group") {
      return;
    }
    if (tokenDocument.parent.id != canvas.scene.id) {
      return;
    }
    const previousCoords = foundry.utils.duplicate(movement.origin);
    const coords = foundry.utils.duplicate(movement.destination);
    if (!previousCoords) {
      return;
    }
    if (debug) {
      console.warn(`${MACRO_NAME} | handleMoveToken`, { tokenDocument, movement, options, user });
    }

    const delta = {
      x: coords.x - previousCoords.x,
      y: coords.y - previousCoords.y,
      elevation: coords.elevation - previousCoords.elevation,
    };

    let moduleId = WORLD_MODULE_ID;
    let attachedEntityUuids = tokenDocument.flags[moduleId]?.attached?.attachedEntityUuids ?? [];
    if (!attachedEntityUuids.length) {
      moduleId = MISC_MODULE_ID;
      attachedEntityUuids = tokenDocument.flags[moduleId]?.attached?.attachedEntityUuids ?? [];
    }
    if (!attachedEntityUuids.length) {
      return;
    }
    let removedEntityUuids = [];
    await Promise.all(
      attachedEntityUuids.map(async (entityUuid) => {
        let entity = await fromUuid(entityUuid);
        if (!entity) {
          removedEntityUuids.push(entityUuid);
        } else {
          if (entity instanceof RegionDocument) {
            const shapes = foundry.utils.deepClone(entity.shapes);
            shapes.forEach((shape) => {
              shape.base.x += delta.x;
              shape.base.y += delta.y;
            });
            await entity.update({
              shapes,
              elevation: {
                bottom: entity.elevation.bottom + delta.elevation,
                top: entity.elevation.top + delta.elevation,
              },
            });
          } else {
            await entity.update({
              x: entity.x + delta.x,
              y: entity.y + delta.y,
              elevation: entity.elevation + delta.elevation,
            });
          }
        }
      }),
    );
    if (removedEntityUuids.length) {
      await tokenDocument.setFlag(
        moduleId,
        "attached.attachedEntityUuids",
        attachedEntityUuids.filter((i) => !removedEntityUuids.includes(i)),
      );
    }
  }

  /**
   * Handles the updateMeasuredTemplate hook. Updates position of attached entities when the template is moved.
   *
   * @param {MeasuredTemplateDocument} templateDocument - The existing Template Document which was updated.
   * @param {object} changed - The changes applied.
   * @param {Partial<DatabaseUpdateOperation>} options - Additional options which modified the template.
   * @param {string} userId -The User ID who triggered the update.
   */
  async function handleUpdateMeasuredTemplate(templateDocument, changed, options, userId) {
    if (!game.user.isActiveGM) {
      return;
    }
    if (
      !(
        Object.hasOwn(changed, "x") ||
        Object.hasOwn(changed, "y") ||
        Object.hasOwn(changed, "elevation") ||
        Object.hasOwn(changed, "rotation") ||
        Object.hasOwn(changed, "distance")
      )
    ) {
      return;
    }
    if (templateDocument.t !== "circle") {
      // For now we only support attachment to circle templates
      return;
    }
    if (debug) {
      console.warn(`${MACRO_NAME} | updateMeasuredTemplate`, { templateDocument, changed, options, userId });
    }

    let moduleId = WORLD_MODULE_ID;
    let attachedEntityUuids = templateDocument.flags[moduleId]?.attached?.attachedEntityUuids ?? [];
    let synchedEntityUuids = templateDocument.flags[moduleId]?.attached?.synchedEntityUuids ?? [];
    if (!attachedEntityUuids.length) {
      moduleId = MISC_MODULE_ID;
      attachedEntityUuids = templateDocument.flags[moduleId]?.attached?.attachedEntityUuids ?? [];
      synchedEntityUuids = templateDocument.flags[moduleId]?.attached?.synchedEntityUuids ?? [];
    }
    if (!attachedEntityUuids.length) {
      return;
    }
    let removedEntityUuids = [];
    await Promise.all(
      attachedEntityUuids.map(async (entityUuid) => {
        let entity = await fromUuid(entityUuid);
        if (!entity) {
          removedEntityUuids.push(entityUuid);
        } else {
          const updates = {
            x: templateDocument.x,
            y: templateDocument.y,
            elevation: templateDocument.elevation,
            rotation: templateDocument.rotation,
          };
          if (synchedEntityUuids.includes(entityUuid)) {
            if (entity instanceof AmbientLightDocument) {
              if (entity.config.dim > 0) {
                foundry.utils.setProperty(updates, "config.dim", templateDocument.distance);
                if (entity.config.bright > 0) {
                  foundry.utils.setProperty(
                    updates,
                    "config.bright",
                    (entity.config.bright / entity.config.dim) * templateDocument.distance,
                  );
                }
              } else if (entity.config.bright > 0) {
                foundry.utils.setProperty(updates, "config.bright", templateDocument.distance);
              }
            }
          }
          await entity.update(updates);
        }
      }),
    );
    if (removedEntityUuids.length) {
      await templateDocument.setFlag(moduleId, "attached", {
        attachedEntityUuids: attachedEntityUuids.filter((i) => !removedEntityUuids.includes(i)),
        synchedEntityUuids: synchedEntityUuids.filter((i) => !removedEntityUuids.includes(i)),
      });
    }
  }

  /**
   * Handles the updateRegion hook. Updates position of attached entities when the region is moved.
   *
   * @param {RegionDocument} regionDocument - The existing Region Document which was updated.
   * @param {object} changed - The changes appied
   * @param {Partial<DatabaseUpdateOperation>} options - Additional options which modified the template.
   * @param {string} userId -The User ID who triggered the update.
   */
  async function handleUpdateRegion(regionDocument, changed, options, userId) {
    if (game.user.id !== userId) {
      return;
    }
    if (!foundry.utils.hasProperty(changed, "shapes")) {
      return;
    }
    if (!["emanation", "circle", "ring"].includes(regionDocument.shapes[0]?.type)) {
      // For now only support emanation, circle and ring
      console.error(`${MACRO_NAME} | Only emanation, circle and ring shapes are supported.`);
      return undefined;
    }

    if (debug) {
      console.warn(`${MACRO_NAME} | handleUpdateRegion`, { regionDocument, changed, options, userId });
    }

    let moduleId = WORLD_MODULE_ID;
    let attachedEntityUuids = regionDocument.flags[moduleId]?.attached?.attachedEntityUuids ?? [];
    let synchedEntityUuids = regionDocument.flags[moduleId]?.attached?.synchedEntityUuids ?? [];
    if (!attachedEntityUuids.length) {
      moduleId = MISC_MODULE_ID;
      attachedEntityUuids = regionDocument.flags[moduleId]?.attached?.attachedEntityUuids ?? [];
      synchedEntityUuids = regionDocument.flags[moduleId]?.attached?.synchedEntityUuids ?? [];
    }
    if (!attachedEntityUuids.length) {
      return;
    }
    // TODO v14 convert to batch update
    const pos = getRegionPosition(regionDocument);
    let removedEntityUuids = [];
    await Promise.all(
      attachedEntityUuids.map(async (entityUuid) => {
        let entity = await fromUuid(entityUuid);
        if (!entity) {
          removedEntityUuids.push(entityUuid);
        } else {
          const updates = {
            x: pos.x,
            y: pos.y,
            elevation: pos.elevation ?? 0,
            rotation: pos.rotation,
          };
          if (synchedEntityUuids.includes(entityUuid)) {
            const distance = ((regionDocument.shapes[0]?.radius ?? 0) / canvas.grid.size) * canvas.grid.distance;
            if (entity instanceof AmbientLightDocument) {
              if (entity.config.dim > 0) {
                foundry.utils.setProperty(updates, "config.dim", distance);
                if (entity.config.bright > 0) {
                  foundry.utils.setProperty(
                    updates,
                    "config.bright",
                    (entity.config.bright / entity.config.dim) * distance,
                  );
                }
              } else if (entity.config.bright > 0) {
                foundry.utils.setProperty(updates, "config.bright", distance);
              }
            }
          }
          await entity.update(updates);
        }
      }),
    );
    if (removedEntityUuids.length) {
      await regionDocument.setFlag(moduleId, "attached", {
        attachedEntityUuids: attachedEntityUuids.filter((i) => !removedEntityUuids.includes(i)),
        synchedEntityUuids: synchedEntityUuids.filter((i) => !removedEntityUuids.includes(i)),
      });
    }
  }

  /**
   * Returns the position of a region document. If the region has multiple shapes, the position is the center of the bounding box.
   * If the region has a single shape, the position is the center of that shape.<br>
   * Note: inspired from Sequencer get_object_position function.
   *
   * @param {RegionDocument} regionDocument - The region document to get the position of.
   * @returns {{x: number, y: number, rotation: number, [elevation]: number}} The position of the region document, with x, y, rotation and elevation properties.<br>
   *    Note: elevation is optional and may be undefined if the region has infinite or no elevation.
   */
  function getRegionPosition(regionDocument) {
    let pos = { x: 0, y: 0, rotation: 0 };
    if (regionDocument.shapes.length > 1) {
      pos.x = regionDocument.bounds.x + regionDocument.bounds.width / 2;
      pos.y = regionDocument.bounds.y + regionDocument.bounds.height / 2;
      // TODO how to support rotation on multiple shapes
      pos.rotation = 0;
    } else {
      let firstShape = regionDocument.shapes[0];
      pos.rotation = firstShape.rotation ?? 0;
      switch (firstShape.type) {
        case "cone":
        case "line":
          pos.x = firstShape.measuredSegments[0].ray.A.x;
          pos.y = firstShape.measuredSegments[0].ray.A.y;
          break;
        default:
          pos.x = firstShape.center.x;
          pos.y = firstShape.center.y;
      }
    }
    if (regionDocument.attachment?.token) {
      pos.elevation = regionDocument.attachment.token.elevation;
    } else if (
      Number.isFinite(regionDocument.elevation?.top ?? 0) &&
      Number.isFinite(regionDocument.elevation?.bottom ?? 0)
    ) {
      pos.elevation = (regionDocument.elevation.top + regionDocument.elevation.bottom) / 2;
    } else {
      // TODO how to support elevation when at least top or bottom is +-Infinity
    }
    return pos;
  }

  /**
   * Handles the rendering of a D&D 5e chat message.
   * @param {ChatMessage} chatMessage - The chat message to render.
   * @param {HTMLElement} html - The HTML element to render the message into.
   */
  function handleDnd5eRenderChatMessage(chatMessage, html) {
    if (debug) {
      console.warn(`${MACRO_NAME} | Rendering additional text to midi chat message.`, { chatMessage, html });
    }
    let elwinExtraText = chatMessage.getFlag(MISC_MODULE_ID, "elwinMidiChatCardExtraText") ?? {};
    if (elwinExtraText.position && elwinExtraText.text) {
      renderTextIntoMidiChatMessage(html, elwinExtraText);
    }
    elwinExtraText = chatMessage.getFlag(WORLD_MODULE_ID, "elwinMidiChatCardExtraText") ?? {};
    if (elwinExtraText.position && elwinExtraText.text) {
      renderTextIntoMidiChatMessage(html, elwinExtraText);
    }
  }

  /**
   * Returns the extra restrictions condition and message.
   * @param {ActiveEffect} enchantmentEffect
   * @returns {{condition: string, conditionMSg: string}} the condition and associated condition message.
   */
  function getEchantmentEffectExtraRestrictions(enchantmentEffect) {
    const partialFlag = "elwinHelpers.extraEnchantRestrictions";
    const conditionKeyRex = new RegExp(
      `^flags.(${WORLD_MODULE_ID}|${MISC_MODULE_ID}).${partialFlag}.(?<position>\\d{1,2}).condition$`,
    );
    const conditionMsgKeyRex = new RegExp(
      `^flags.(${WORLD_MODULE_ID}|${MISC_MODULE_ID}).${partialFlag}.(?<position>\\d{1,2}).conditionMsg$`,
    );
    const extraRestrictions = new Map();

    for (let change of enchantmentEffect?.changes ?? []) {
      let match = conditionKeyRex.exec(change.key);
      if (match?.groups?.position) {
        const index = Number(match?.groups?.position);
        const condition = change.value;
        if (!extraRestrictions.get(index)) {
          extraRestrictions.set(index, { condition });
        } else {
          extraRestrictions.get(index).condition = condition;
        }
      } else {
        match = conditionMsgKeyRex.exec(change.key);
        if (match?.groups?.position) {
          const index = Number(match?.groups?.position);
          const conditionMsg = change.value;
          if (!extraRestrictions.get(index)) {
            extraRestrictions.set(index, { conditionMsg });
          } else {
            extraRestrictions.get(index).conditionMsg = conditionMsg;
          }
        }
      }
    }
    const sortKeys = (a, b) => a[0] - b[0];
    return [...extraRestrictions.entries()]
      .filter((entry) => entry[1]?.condition !== undefined)
      .sort(sortKeys)
      .map((entry) => entry[1]);
  }

  /**
   * Returns the reaction flavor for the reaction dialog.
   * @param {object} data - The parameters for the reaction flavor.
   * @param {User} data.user - The user to which the reaction dialog will be displayed.
   * @param {string} data.reactionTriggerName - Name of the TargetOnUse macroPass on which the reaction that was triggered.
   * @param {Token|TokenDocument} data.triggerToken - The token or token document which initiated the third party reaction, usually the target of an attack (options.token).
   * @param {Item} data.triggerItem - The item that triggered the reaction, usually the item used (workflow.item).
   * @param {Token|TokenDocument} data.reactionToken - The token or token document for which the reaction dialog will be displayed.
   * @param {Roll} data.roll - Current D20 roll (attack roll, saving throw or ability test).
   * @param {boolean|undefined} data.showReactionAttackRoll - Option of what detail of the roll should be shown for the reaction,
   *                                                          if undefined the midi setting is used.
   *
   * @returns {string} the flavor for the reaction trigger.
   */
  function getReactionFlavor(data) {
    const { user, reactionTriggerName, triggerToken, triggerItem, reactionToken, roll, showReactionAttackRoll } = data;

    const reactionOnSelf =
      (triggerToken?.uuid ?? triggerToken?.document.uuid) === (reactionToken?.uuid ?? reactionToken?.document.uuid);
    let reactionFlavor = "Unknow reaction trigger!";
    switch (reactionTriggerName) {
      case "isPreAttacked":
      case "preAttack":
        reactionFlavor = `{actorName} is about to be attacked by {itemName} and ${
          reactionOnSelf ? "they" : "{reactionActorName}"
        } can use a reaction`;
        break;
      case "isAttacked":
        reactionFlavor = `{actorName} is attacked by {itemName} and ${
          reactionOnSelf ? "they" : "{reactionActorName}"
        } can use a reaction`;
        break;
      case "isPreDamaged":
        reactionFlavor = `{actorName} is about to be damaged by {itemName} and ${
          reactionOnSelf ? "they" : "{reactionActorName}"
        } can use a reaction`;
        break;
      case "isDamaged":
      case "preTargetDamageApplication":
        reactionFlavor = `{actorName} is damaged by {itemName} and ${
          reactionOnSelf ? "they" : "{reactionActorName}"
        } can use a reaction`;
        break;
      case "isHealed":
        reactionFlavor = `{actorName} is healed by {itemName} and ${
          reactionOnSelf ? "they" : "{reactionActorName}"
        } can use a reaction`;
        break;
      case "isTargeted":
      case "prePreambleComplete":
        reactionFlavor = `{actorName} is targeted by {itemName} and ${
          reactionOnSelf ? "they" : "{reactionActorName}"
        } can use a reaction`;
        break;
      case "isMissed":
        reactionFlavor = `{actorName} is missed by {itemName} and ${
          reactionOnSelf ? "they" : "{reactionActorName}"
        } can use a reaction`;
        break;
      case "isCriticalHit":
        reactionFlavor = `{actorName} is critically hit by {itemName} and ${
          reactionOnSelf ? "they" : "{reactionActorName}"
        } can use a reaction`;
        break;
      case "isFumble":
        reactionFlavor = `{actorName} is attacked by {itemName} which fumbled and ${
          reactionOnSelf ? "they" : "{reactionActorName}"
        } can use a reaction`;
        break;
      case "preTargetSave":
      case "isAboutToSave":
      case "isPreCheckSave":
      case "isPostCheckSave":
        reactionFlavor = `{actorName} must save because of {itemName} and ${
          reactionOnSelf ? "they" : "{reactionActorName}"
        } can use a reaction`;
        break;
      case "isSaveSuccess":
        reactionFlavor = `{actorName} succeeded on a save because of {itemName} and ${
          reactionOnSelf ? "they" : "{reactionActorName}"
        } can use a reaction`;
        break;
      case "isSaveFailure":
        reactionFlavor = `{actorName} failed on a save because of {itemName} and ${
          reactionOnSelf ? "they" : "{reactionActorName}"
        } can use a reaction`;
        break;
      case "isMoved":
        reactionFlavor = `{actorName} is moved and ${reactionOnSelf ? "they" : "{reactionActorName}"} can use a reaction`;
        break;
      case "postTargetEffectApplication":
        reactionFlavor = `{actorName} has been applied effects because of {itemName} and ${
          reactionOnSelf ? "they" : "{reactionActorName}"
        } can use a reaction`;
        break;
      case "isHit":
      default:
        reactionFlavor = `{actorName} is hit by {itemName} and ${
          reactionOnSelf ? "they" : "{reactionActorName}"
        } can use a reaction`;
        break;
    }

    const replacementData = {
      itemName: triggerItem?.name ?? "unknown",
      actorName: MidiQOL.getTokenPlayerNameForUser(user, triggerToken, user?.isGM),
      reactionActorName: reactionToken?.name ?? "unknown",
    };
    reactionFlavor = reactionFlavor.replace(/{[^}]+}/g, (k) => replacementData[k.slice(1, -1)]);

    // TODO revise this for dnd5e 6.0+
    //{none: 'Attack Hits', d20: 'd20 roll only', all: 'Attack Roll Total', allCrit: 'Attack Roll Total + Critical'}
    if (["isHit", "isMissed", "isCrit", "isFumble", "isAttacked"].includes(reactionTriggerName)) {
      const showAttackRoll = showReactionAttackRoll ?? MidiQOL.configSettings().showReactionAttackRoll;
      const rollOptions = getI18nOptions("ShowReactionAttackRollOptions");
      switch (showAttackRoll) {
        case "all":
          reactionFlavor = `${reactionFlavor} - ${rollOptions.all} ${roll?.total ?? ""}`;
          break;
        case "allCrit": {
          const criticalString = roll?.isCritical
            ? `<span style="color: green">(${getI18n("DND5E.Critical")})</span>`
            : "";
          reactionFlavor = `${reactionFlavor} - ${rollOptions.all} ${roll?.total ?? ""} ${criticalString}`;
          break;
        }
        case "d20": {
          const theRoll = roll?.terms[0]?.results
            ? (roll.terms[0].results.find((r) => r.active)?.result ?? roll.terms[0]?.total ?? "")
            : (roll?.terms[0]?.total ?? "");
          reactionFlavor = `${reactionFlavor} ${rollOptions.d20} ${theRoll}`;
          break;
        }
        default:
      }
    }
    if (["isPostCheckSave"].includes(reactionTriggerName)) {
      // Note: we use the same config as the attack to determine is the TPR owner can see of the Roll.
      const showAttackRoll = showReactionAttackRoll ?? MidiQOL.configSettings().showReactionAttackRoll;
      // TODO define localization to remove attack from roll options or ask midi to add it
      const rollOptions = getI18nOptions("ShowReactionAttackRollOptions");
      switch (showAttackRoll) {
        case "all":
        case "allCrit":
          reactionFlavor = `${reactionFlavor} - ${rollOptions.all} ${roll?.total ?? ""}`;
          break;
        case "d20": {
          const theRoll = roll?.terms[0]?.results
            ? (roll.terms[0].results.find((r) => r.active)?.result ?? roll.terms[0]?.total ?? "")
            : (roll?.terms[0]?.total ?? "");
          reactionFlavor = `${reactionFlavor} ${rollOptions.d20} ${theRoll}`;
          break;
        }
        default:
      }
    }

    return reactionFlavor;
  }

  /**
   * Handles third party reactions for the specied triggers.
   *
   * @param {MidiQOL.Workflow} workflow - The current MidiQOL workflow.
   * @param {string[]} triggerList - List of reaction triggers needing to be handled.
   * @param {object} options - Options to override some defaults or change the execution behavior.
   */
  async function handleThirdPartyReactions(workflow, triggerList, options) {
    options ??= {};
    if (!workflow || !(MidiQOL.configSettings().allowUseMacro && !workflow.workflowOptions?.noTargetOnuseMacro)) {
      return;
    }

    for (let trigger of triggerList) {
      // Add Third Party Reactions trigger prefix
      trigger = "tpr." + trigger;
      for (let tokenUuid of Object.keys(workflow.thirdPartyReactions ?? {})) {
        const tokenReactionsInfo = workflow.thirdPartyReactions[tokenUuid];
        await handleThirdPartyReactionsForToken(workflow, trigger, tokenUuid, tokenReactionsInfo, options);
      }
    }
  }

  /**
   * Handles the evaluation and execution of reactions, if the conditions are met, associated to the specified token uuid.
   *
   * @param {MidiQOL.Workflow} workflow - The current MidiQOL workflow.
   * @param {string} trigger - The current trigger for which to evaluate possible reaction executions.
   * @param {string} reactionTokenUuid - The token uuid of the reaction's owner.
   * @param {TokenReactionsInfo} tokenReactionsInfo - Contains the reactions info associated to the reaction token uuid.
   * @param {object} options - Options used for the evaluation and execution of the third party reactions.
   */
  async function handleThirdPartyReactionsForToken(
    workflow,
    trigger,
    reactionTokenUuid,
    tokenReactionsInfo,
    options = {},
  ) {
    // TODO filter out all activities for the same item?
    let filteredReactions = tokenReactionsInfo.reactions.filter(
      (reactionData) => trigger === reactionData.targetOnUse && reactionData.item.uuid !== workflow.itemUuid,
    );
    if (!filteredReactions.length) {
      return;
    }

    // TODO is it ok if no drawn token in dnd5e 6.0+
    const reactionToken = fromUuidSync(reactionTokenUuid)?.object;
    if (!reactionToken) {
      console.warn(`${MACRO_NAME} | Missing reaction token.`, reactionTokenUuid);
      return;
    }

    const reactionActor = reactionToken.actor;
    if (!reactionActor?.flags) {
      console.warn(`${MACRO_NAME} | Missing reaction actor or actor flags.`, reactionToken);
      return;
    }

    const atLeastOneReactionNone = filteredReactions.some((reactionData) => reactionData.reactionNone);

    // TODO dnd5e 6.1+ check if the actor has the No Reactions effect
    // Check and terminate early for this actor, but only if there aren't any reactionNone
    if (!atLeastOneReactionNone && MidiQOL.checkRule("incapacitated") && MidiQOL.checkIncapacitated(reactionActor)) {
      if (debug) {
        console.warn(`${MACRO_NAME} | Actor is incapacitated.`, reactionActor);
      }
      return;
    }

    // Check and terminate early for this actor, but only if there aren't any reactionNone
    // If the target is associated to a GM user roll item in this client, otherwise send the item roll to user's client
    let player = MidiQOL.playerForActor(reactionActor);
    if (!atLeastOneReactionNone && getReactionSetting(player) === "none") {
      if (debug) {
        console.warn(`${MACRO_NAME} | Reaction settings set to none for player.`, player);
      }
      return;
    }

    if (!player?.active) {
      // Find first active GM player
      player = game.users?.activeGM;
    }
    if (!player?.active) {
      console.warn(`${MACRO_NAME} | No active player or GM for actor.`, reactionActor);
      return;
    }

    const regTrigger = trigger.replace("tpr.", "");
    const maxCastLevel = maxReactionCastLevel(reactionActor);

    let targets;
    let triggerItem = workflow.item;
    let roll = workflow.attackRoll;

    switch (regTrigger) {
      case "isHealed":
      case "isDamaged":
        targets = options.target ? [options.target] : [];
        break;
      case "isHit":
      case "isPreDamaged":
      case "isPreCheckSave":
      case "isPostCheckSave":
        targets = [...workflow.hitTargets, ...workflow.hitTargetsEC];
        break;
      case "isMissed":
        targets = [...workflow.targets.difference(workflow.hitTargets).difference(workflow.hitTargetsEC)];
        break;
      case "isTargeted":
      case "isPreAttacked":
      case "isAttacked":
      default:
        targets = [...workflow.targets];
        break;
    }
    // TODO
    //if (["preTargetSave"???, "isAboutToSave", "isSaveSuccess", "isSaveFailure"].includes(regTrigger)) {
    //  triggerItem = workflow.saveItem;
    //}

    let first = true;
    for (let target of targets) {
      // TODO is it possible??
      if (!target) {
        console.warn(`${MACRO_NAME} | Invalid target in targets`, { targets });
        continue;
      }
      // Check and terminate early for this actor, but only if there aren't any reactionNone
      // Check each call after first in case the status changed or the reaction was used
      let reactionUsed = MidiQOL.hasUsedReaction(reactionActor);
      if (!first && !atLeastOneReactionNone) {
        if (MidiQOL.checkRule("incapacitated") && MidiQOL.checkIncapacitated(reactionActor)) {
          if (debug) {
            console.warn(`${MACRO_NAME} | Actor is incapacitated.`, reactionActor);
          }
          return;
        }
      }
      if (["isPostCheckSave"].includes(regTrigger)) {
        // TODO revise after MidiQOL 14.9+
        roll = workflow.tokenSaves?.[target.uuid ?? target.document.uuid];
      }
      const tmpFilteredReactions = [];
      for (let reactionData of filteredReactions) {
        const allowedActivities = [];
        let skipReactionActivities = false;
        // Check conditions that were skipped due to having at least one reactionNone
        // This will allow to only skip activities
        if (atLeastOneReactionNone) {
          if (MidiQOL.checkRule("incapacitated") && MidiQOL.checkIncapacitated(reactionActor)) {
            if (debug) {
              console.warn(`${MACRO_NAME} | Actor is incapacitated.`, reactionActor);
            }
            skipReactionActivities = true;
          }
          if (getReactionSetting(player) === "none") {
            if (debug) {
              console.warn(`${MACRO_NAME} | Reaction settings set to none for player.`, player);
            }
            skipReactionActivities = true;
          }
        }
        for (let activity of skipReactionActivities ? [] : reactionData.activities) {
          if (
            await canTriggerReactionActivity(
              workflow,
              triggerItem,
              reactionToken,
              tokenReactionsInfo,
              target,
              reactionData,
              activity,
              reactionUsed,
              maxCastLevel,
              options,
            )
          ) {
            allowedActivities.push(activity);
          }
        }
        reactionData.allowedActivities = allowedActivities;
        let reactionDataAllowed = !!reactionData.allowedActivities.length;
        if (reactionData.reactionNone) {
          reactionDataAllowed = await canTriggerReactionActivity(
            workflow,
            triggerItem,
            reactionToken,
            tokenReactionsInfo,
            target,
            reactionData,
            null,
            reactionUsed,
            maxCastLevel,
            options,
          );
        }
        if (reactionDataAllowed) {
          tmpFilteredReactions.push(reactionData);
        }
      }
      filteredReactions = tmpFilteredReactions;
      await callReactionsForToken(workflow, reactionToken, player, trigger, target, filteredReactions, roll, options);
      first = false;
    }
  }

  /**
   * Validates if a reaction should be triggered. Some of the validation are the range and disposition between the reaction owner's
   * and the trigger source, and the reaction activation condition.
   *
   * @param {MidiQOL.Workflow} workflow - The current MidiQOL workflow.
   * @param {Item} triggerItem - The item that triggered a possible reaction.
   * @param {Token|TokenDocument} reactionToken - The token or token document of the reaction's owner.
   * @param {TokenReactionsInfo} tokenReactionsInfo - Contains the reactions info associated to the reaction token uuid.
   * @param {Token|TokenDocument} target - The target of the trigger item.
   * @param {ReactionData} reactionData - The reaction data of the possible reaction.
   * @param {Activity} activity - The activity from the reaction data to test, null if reactionData.reactionNone is true.
   * @param {boolean} reactionUsed - If the actor has already used a reaction.
   * @param {number} maxCastLevel - Maximum cast level allowed for reaction spells.
   * @param {object} options - Options that can be used in the different validations.
   * @param {string} options.extraActivationCond - Extra activation condition to be evaluated.
   *
   * @returns Promise<{boolean}> true if the reaction can be triggered, false otherwise.
   */
  async function canTriggerReactionActivity(
    workflow,
    triggerItem,
    reactionToken,
    tokenReactionsInfo,
    target,
    reactionData,
    activity,
    reactionUsed,
    maxCastLevel,
    options = {},
  ) {
    const targetUuid = target.uuid ?? target.document?.uuid;
    const self = (reactionToken.uuid ?? reactionToken.document?.uuid) === targetUuid;

    // Check self conditions
    if (reactionData.ignoreSelf && self) {
      if (debug) {
        console.warn(`${MACRO_NAME} | canTriggerReaction- ${reactionData.item.name}: self not allowed.`);
      }
      return false;
    }
    if (reactionData.onlySelf && !self) {
      if (debug) {
        console.warn(`${MACRO_NAME} | canTriggerReaction- ${reactionData.item.name}: only self allowed.`);
      }
      return false;
    }

    const triggerToken = reactionData.triggerSource === "attacker" ? workflow.token : target;

    // Check allowed disposition condition
    let allowedDisposition;
    const disposition = getReactionDisposition(reactionData, activity);
    if (disposition) {
      allowedDisposition = (reactionToken.disposition ?? reactionToken.document.disposition) * disposition;
    }
    if (disposition && allowedDisposition !== (triggerToken.disposition ?? triggerToken.document.disposition)) {
      if (debug) {
        console.warn(
          `${MACRO_NAME} | canTriggerReactionActivity - ${reactionData.item.name}-${
            activity?.name ?? ""
          }: disposition not allowed.`,
          {
            allowedDisposition,
            triggerTokenDisp: triggerToken.disposition ?? triggerToken.document.disposition,
          },
        );
      }
      return false;
    }

    // Check range condition
    const range = getReactionRange(reactionData, activity);
    if (range) {
      const v14 = game.release.generation >= 14;
      const tmpDist = v14
        ? MidiQOL.getDistance(reactionToken, triggerToken, { wallsBlock: range.wallsBlock })
        : MidiQOL.computeDistance(reactionToken, triggerToken, { wallsBlock: range.wallsBlock });
      if (!Number.isFinite(tmpDist) || tmpDist < 0 || tmpDist > range.value) {
        if (debug) {
          console.warn(
            `${MACRO_NAME} | canTriggerReaction - ${reactionData.item.name}-${activity?.name ?? ""}: invalid distance.`,
            {
              distance: tmpDist,
              allowedDistance: range,
            },
          );
        }
        return false;
      }
    }

    // Check visibility condition
    // Cache canSee results in reactionsInfo
    let canSeeTriggerSource;
    if (reactionData.triggerSource === "attacker") {
      canSeeTriggerSource = tokenReactionsInfo.canSeeAttacker ??= MidiQOL.canSee(
        reactionToken,
        workflow.token ?? workflow.tokenDocument,
      );
    } else {
      if (!tokenReactionsInfo.canSeeTargets?.has(targetUuid)) {
        (tokenReactionsInfo.canSeeTargets ??= new Map()).set(targetUuid, MidiQOL.canSee(reactionToken, target));
      }
      canSeeTriggerSource = tokenReactionsInfo.canSeeTargets.get(targetUuid);
    }

    if (!self && reactionData.canSee && !canSeeTriggerSource) {
      if (debug) {
        console.warn(
          `${MACRO_NAME} | canTriggerReaction - ${reactionData.item.name}-${
            activity?.name ?? ""
          }: can't see trigger token.`,
        );
      }
      return false;
    }

    if (!reactionData.reactionNone && !(await checkActivityUsage(activity, maxCastLevel, reactionUsed))) {
      return false;
    }

    let reactionCondition = reactionData.reactionNone ? reactionData.condition : activity?.reactionCondition;
    // For cast activities, also check the spell's reaction condition from the activity that will be used
    if (!reactionData.reactionNone && activity?.type === "cast" && activity?.cachedSpell) {
      const spell = activity.cachedSpell;
      // Get the first usable activity - this is what spell.use() will use
      const spellActivity = spell.system?.activities?.filter((a) => a.canUse)?.[0];
      const spellCondition = spellActivity?.reactionCondition || "";
      if (reactionCondition && spellCondition) {
        reactionCondition = `(${reactionCondition}) && (${spellCondition})`;
      } else {
        reactionCondition = reactionCondition || spellCondition;
      }
    }
    // A forward (dnd5e's free casting of a granted spell) is checked as the activity it forwards to
    const forwarded =
      !reactionData.reactionNone && activity?.type === "forward"
        ? reactionData.item?.system.activities.get(activity.activity?.id)
        : undefined;
    if (forwarded?.reactionCondition) {
      reactionCondition = reactionCondition
        ? `(${reactionCondition}) && (${forwarded.reactionCondition})`
        : forwarded.reactionCondition;
    }

    if (!reactionCondition && !options?.extraActivationCond) {
      return true;
    }

    const extraData = {
      reaction: reactionData.targetOnUse,
      tpr: {
        item: reactionData.item?.getRollData()?.item ?? {},
        activity: activity,
        actor: reactionToken?.actor.getRollData() ?? {},
        actorId: reactionToken?.actor?.id,
        actorUuid: reactionToken?.actor?.uuid,
        tokenId: reactionToken?.id,
        tokenUuid: reactionToken?.uuid ?? reactionToken?.document?.uuid,
        canSeeTriggerSource,
        get isMeleeAttack() {
          return isMeleeAttack(
            workflow.activity,
            workflow.token ?? workflow.tokenDocument,
            target,
            workflow.attackMode,
          );
        },
        get isMeleeWeaponAttack() {
          return isMeleeWeaponAttack(
            workflow.activity,
            workflow.token ?? workflow.tokenDocument,
            target,
            workflow.attackMode,
          );
        },
        get isRangedAttack() {
          return isRangedAttack(
            workflow.activity,
            workflow.token ?? workflow.tokenDocument,
            target,
            workflow.attackMode,
          );
        },
        get isRangedWeaponAttack() {
          return isRangedWeaponAttack(
            workflow.activity,
            workflow.token ?? workflow.tokenDocument,
            target,
            workflow.attackMode,
          );
        },
      },
    };

    // Add extra activation condition for this trigger
    if (options?.extraActivationCond) {
      if (reactionCondition) {
        reactionCondition = `(${options.extraActivationCond}) && (${reactionCondition})`;
      } else {
        reactionCondition = options.extraActivationCond;
      }
    }
    // Check reaction activation condition
    if (reactionCondition) {
      if (debug) {
        console.warn(
          `${MACRO_NAME} | canTriggerReaction - Filter reaction for ${reactionToken.name} ${reactionData.item.name}-${
            activity?.name ?? ""
          } using condition ${reactionCondition}`,
          { extraData },
        );
      }

      if (
        !evalReactionActivationCondition(workflow, reactionCondition, target, {
          item: triggerItem,
          extraData,
        })
      ) {
        if (debug) {
          console.warn(
            `${MACRO_NAME} | canTriggerReaction - ${reactionData.item.name}-${
              activity?.name ?? ""
            }: reaction condition not met.`,
            reactionCondition,
          );
        }
        return false;
      }
    }
    return true;
  }

  /**
   * Returns the reaction setting for the specified user.
   * <b>Note:</b> Copied from midi-qol because this utility function is not exposed.
   *
   * @param {User} user - The user for which the get the setting.
   * @returns {string} the reaction setting for the specified user.
   */
  function getReactionSetting(user) {
    if (!user) {
      return "none";
    }
    return user.isGM ? MidiQOL.configSettings().gmDoReactions : MidiQOL.configSettings().doReactions;
  }

  /**
   * Returns the disposition if any found for the specified activity.
   *
   * @param {ReactionData} reactionData - The reaction data for which to retrieve the disposition.
   * @param {Activity} activity - The activity for which to retrieve the disposition.
   *
   * @returns {number} the relative disposition compared to the trigger source.
   */
  function getReactionDisposition(reactionData, activity) {
    if (reactionData.reactionNone) {
      return reactionData.disposition;
    }
    const targetType = foundry.utils.getProperty(activity, "target.affects.type");
    if (targetType === "ally") {
      return CONST.TOKEN_DISPOSITIONS.FRIENDLY;
    } else if (targetType === "enemy") {
      return CONST.TOKEN_DISPOSITIONS.HOSTILE;
    }
    return undefined;
  }

  /**
   * Returns the range data if any found for the specified activity.
   *
   * @param {ReactionData} reactionData - The reaction data for which to retrieve the range.
   * @param {Activity} activity - The activity for which to retrieve the range.
   *
   * @returns {{value: number, wallsBlock: {boolean}}} range data for the specified activity,
   * the data is composed of a value which is the range and wallsBlock, a boolean to indicate
   * if walls should block or not the distance computation.
   */
  function getReactionRange(reactionData, activity) {
    const range = {};
    if (reactionData.reactionNone) {
      range.value = reactionData.range;
      const defaultUnits = getDefaultLengthUnits();
      const units = reactionData.rangeUnits ?? defaultUnits;
      const dnd61 = foundry.utils.isNewerVersion(game.system.version, "6.1");
      range.value =
        range.value !== undefined
          ? dnd61
            ? dnd5e.utils.convertLength(range.value, units, { to: canvas.grid.units, legacy: false, strict: false })
                ?.value
            : dnd5e.utils.convertLength(range.value, units, canvas.grid.units, { strict: false })
          : undefined;

      range.wallsBlock = reactionData.wallsBlock;
    } else {
      range.value = getRangeFromActivity(activity);
      range.wallsBlock = !foundry.utils.getProperty(activity, "midiProperties.ignoreFullCover");
    }
    return range?.value !== undefined || range?.value == null ? range : undefined;
  }

  /**
   * Returns the range data if any found for the specified activity.
   *
   * Note: the code was inspired from the checkRange function from midi-qol utils.ts.
   *
   * @param {Activity} activity - The activity for which to retrieve the range data.
   *
   * @returns {number} range for the specified activity converted in the canvas scene grid units if possible,
   */
  function getRangeFromActivity(activity) {
    if (activity?.range?.value === null || activity?.range?.value === undefined || activity?.range?.value === "") {
      return undefined;
    }
    let range = activity.range.value;
    const defaultUnits = getDefaultLengthUnits();
    const rangeUnits = activity.range.units ?? defaultUnits;
    if (range) {
      const dnd61 = foundry.utils.isNewerVersion(game.system.version, "6.1");
      return dnd61
        ? dnd5e.utils.convertLength(range, rangeUnits, { to: canvas.grid.units, legacy: false, strict: false })?.value
        : dnd5e.utils.convertLength(range, rangeUnits, canvas.grid.units, { strict: false });
    }
    return range;
  }

  /**
   * Evaluates a reaction activation condition.
   *
   * @param {MidiQOL.Workflow} workflow - the current MidiQOL workflow.
   * @param {string} condition - the condition to evaluate.
   * @param {Token|TokenDocument} target - the target
   * @param {object} options - options for the condition evaluation.
   *
   * @returns {boolean} true if the condition evaluates to true, false otherwise.
   */
  function evalReactionActivationCondition(workflow, condition, target, options = {}) {
    if (options.errorReturn === undefined) {
      options.errorReturn = false;
    }
    return evalActivationCondition(workflow, condition, target, options);
  }

  /**
   * Evaluates an activation condition.
   *
   * @param {MidiQOL.Workflow} workflow - the current MidiQOL workflow.
   * @param {string} condition - the condition to evaluate.
   * @param {Token|TokenDocument} target - the target
   * @param {object} options - options for the condition evaluation.
   *
   * @returns {boolean} true if the condition evaluates to true, false otherwise.
   */
  function evalActivationCondition(workflow, condition, target, options = {}) {
    if (condition === undefined || condition === "") {
      return true;
    }
    MidiQOL.createConditionData({
      workflow,
      target,
      actor: workflow.actor,
      extraData: options?.extraData,
      item: options.item,
    });
    options.errorReturn ??= true;
    const returnValue = MidiQOL.evalCondition(condition, workflow.conditionData, options);
    return returnValue;
  }

  /**
   * Returns the disposition value for the specified disposition string.
   *
   * @param {string} disposition - the disposition to convert to its value.
   *
   * @returns {number} the disposition value.
   */
  function getDispositionFor(disposition) {
    if (/^-?\d+$/.test(disposition)) {
      return Number(disposition);
    }
    switch (disposition.toLocaleLowerCase()) {
      case "SECRET".toLocaleLowerCase():
        return CONST.TOKEN_DISPOSITIONS.SECRET;
      case "HOSTILE".toLocaleLowerCase():
        return CONST.TOKEN_DISPOSITIONS.HOSTILE;
      case "NEUTRAL".toLocaleLowerCase():
        return CONST.TOKEN_DISPOSITIONS.NEUTRAL;
      case "FRIENDLY".toLocaleLowerCase():
        return CONST.TOKEN_DISPOSITIONS.FRIENDLY;
      case "all":
        return null;
    }
    const validStrings = ["-2", "-1", "0", "1", "FRIENDLY", "HOSTILE", "NEUTRAL", "SECRET", "all"];
    throw new Error(
      `${MACRO_NAME} | Disposition ${disposition} is invalid. Disposition must be one of "${validStrings}"`,
    );
  }

  /**
   * Calls MidiQOL remote chooseReactions for a token having third party reactions for the trigger.
   * Calls the associated pre macro if defined for each triggered reaction, then calls the remote chooseReactions and
   * finally calls the associated post macro if defined.
   *
   * @param {MidiQOL.Workflow} workflow - the current MidiQOL workflow.
   * @param {Token|TokenDocument} reactionToken - the token or token document having third party reactions.
   * @param {User} user - the user associated to the reaction token, or the GM is none active.
   * @param {string} reactionTrigger - the third party reaction trigger.
   * @param {Token|TokenDocument} target - the target of the third party reaction trigger.
   * @param {ReactionData[]} reactions - list of reaction data with their allowed activities from which the reaction token can choose to activate.
   * @param {Roll} roll - The D20 roll of the attack, saving throw or ability test.
   * @param {object} options - options to pass to macros.
   * @return Promise<void> that resolves when the reactions have been processed.
   */
  async function callReactionsForToken(
    workflow,
    reactionToken,
    user,
    reactionTrigger,
    target,
    reactions,
    roll,
    options = {},
  ) {
    if (!reactions?.length) {
      return;
    }
    const reactionsByTriggerSources = [];
    const reactionsByAttacker = reactions.filter((reactionData) => reactionData.triggerSource === "attacker");
    if (reactionsByAttacker.length) {
      reactionsByTriggerSources.push(reactionsByAttacker);
    }
    const reactionsByTarget = reactions.filter((reactionData) => reactionData.triggerSource === "target");
    if (reactionsByTarget.length) {
      reactionsByTriggerSources.push(reactionsByTarget);
    }

    for (let reactionsByTriggerSource of reactionsByTriggerSources) {
      const triggerSource = reactionsByTriggerSource[0]?.triggerSource;
      const validReactionActivities = [];
      const preReactionOptions = foundry.utils.mergeObject(
        { actor: target.actor, token: target },
        options?.reactionOptions ?? {},
      );
      for (let reactionData of reactionsByTriggerSource) {
        try {
          // TODO allow return values to pass options to reaction?
          if (reactionData.macroName && reactionData.preMacro) {
            if (debug) {
              console.warn(`${MACRO_NAME} | calling Third Party Reaction pre macro.`, {
                workflow,
                reactionData,
                reactionTrigger,
                preReactionOptions,
              });
            }
            preReactionOptions.thirdPartyReactionActivities = reactionData.allowedActivities.map((a) => a.uuid);

            let [result] = await workflow.callMacros(
              workflow.item,
              reactionData.macroName,
              "TargetOnUse",
              reactionTrigger + ".pre",
              preReactionOptions,
            );
            if (result?.skip) {
              if (result.activities?.length) {
                const toRemove = new Set(result.activities);
                validReactionActivities.push(...reactionData.allowedActivities.filter((a) => !toRemove.has(a)));
              }
            } else {
              validReactionActivities.push(...reactionData.allowedActivities);
            }
          } else {
            validReactionActivities.push(...reactionData.allowedActivities);
          }
        } catch (error) {
          console.error(`${MACRO_NAME} | error in preReaction.`, error);
        }
      }

      let result = { name: "None", uuid: undefined };
      let postActionData;
      try {
        if (!validReactionActivities.length) {
          continue;
        }
        // Note: there is a bug in utils.js that put targetConfirmation but not at the workflowOptions level, remove when fixed (see reactionDialog)
        const reactionActivityUuids = validReactionActivities.map((a) => a.uuid);
        const reactionOptions = foundry.utils.mergeObject(
          {
            itemUuid: options?.item?.uuid ?? workflow.itemUuid,
            thirdPartyReaction: {
              trigger: reactionTrigger,
              activityUuids: reactionActivityUuids,
            },
            workflowOptions: { targetConfirmation: "none" },
          },
          options?.reactionOptions ?? {},
        );
        let reactionTargetUuid;
        foundry.utils.setProperty(reactionOptions.thirdPartyReaction, "triggerSource", triggerSource);
        if (triggerSource === "attacker") {
          foundry.utils.setProperty(
            reactionOptions.thirdPartyReaction,
            "targetUuid",
            target.uuid ?? target.document.uuid,
          );
          reactionTargetUuid = workflow.tokenUuid;
        } else {
          foundry.utils.setProperty(reactionOptions.thirdPartyReaction, "attackerUuid", workflow.tokenUuid);
          reactionTargetUuid = target.uuid ?? target.document.uuid;
        }

        const data = {
          tokenUuid: reactionToken.uuid ?? reactionToken.document.uuid,
          reactionActivityList: reactionActivityUuids,
          triggerTokenUuid: reactionTargetUuid,
          reactionFlavor: getReactionFlavor({
            user,
            reactionTriggerName: reactionTrigger.replace("tpr.", ""),
            triggerToken: target,
            triggerItem: workflow.item,
            reactionToken,
            roll,
          }),
          triggerType: "reaction",
          options: reactionOptions,
        };
        postActionData = {
          reactionActivities: validReactionActivities,
          reactionToken,
          reactionTargetUuid,
        };
        result = await MidiQOL.socket().executeAsUser("chooseReactions", user.id, data);
      } finally {
        const postReactionOptions = foundry.utils.mergeObject(
          {
            actor: target.actor,
            token: target,
            thirdPartyReactionResult: result,
          },
          options?.reactionOptions ?? {},
        );
        await handleGenericPostMacro(workflow, postActionData, postReactionOptions);
        for (let reactionData of reactionsByTriggerSource) {
          try {
            // TODO only call if reaction chosen or has preMacro or reactionNone
            if (reactionData.macroName && (reactionData.postMacro || reactionData.reactionNone)) {
              if (debug) {
                console.warn(`${MACRO_NAME} | calling Third Party Reaction post or reactionNone macro.`, {
                  workflow,
                  reactionData,
                  reactionTrigger,
                  postReactionOptions,
                });
              }
              await workflow.callMacros(
                workflow.item,
                reactionData.macroName,
                "TargetOnUse",
                reactionTrigger + (!reactionData.reactionNone ? ".post" : ""),
                postReactionOptions,
              );
            }
          } catch (error) {
            console.error(`${MACRO_NAME} | error in postReaction.`, error);
          }
        }
      }
    }
  }

  /**
   * Executes generic post macro actions.
   *
   * @param {MidiQOL.Workflow} workflow - the current MidiQOL workflow.
   * @param {object} postActionData - Post actions data.
   * @param {Activity[]} [postActionData.reactionActivities] - Reaction activities that were prompted.
   * @param {Token|TokenDocument} [postActionData.reactionToken] - Token or token document for which reactions were prompted.
   * @param {string} [postActionData.reactionTargetUuid] - UUID of the target token.
   * @param {object} options - Reaction options
   * @param {Actor} [options.actor] - Reaction target actor
   * @param {Token|TokenDocument} [options.target] - Target actor
   * @param {object} [options.thirdPartyReactionResult] - Result of the reaction execution.
   * @returns {Promise<void>} The promise that resolves when the post macro actions have been executed.
   */
  async function handleGenericPostMacro(workflow, postActionData, options) {
    if (!options?.thirdPartyReactionResult?.uuid) {
      return;
    }
    const reactionActivity = postActionData.reactionActivities.find(
      (a) => a.uuid === options.thirdPartyReactionResult.uuid,
    );
    if (!reactionActivity) {
      return;
    }
    // Analyze target flags for post actions
    const reactionToken = postActionData.reactionToken;
    if (!reactionToken) {
      return;
    }

    let tprPostActions = reactionToken.actor?.getFlag(
      MISC_MODULE_ID,
      `elwinHelpers.tprPostActions.${reactionActivity.item.identifier}.${reactionActivity.identifier}`,
    );
    if (!tprPostActions) {
      return;
    }
    if (!(tprPostActions instanceof Array)) {
      tprPostActions = [tprPostActions];
    }
    // Parse TPR postActions
    for (let action of tprPostActions) {
      switch (action.name) {
        case "calculateAppliedDamage":
          elwinHelpers.calculateAppliedDamage(workflow.damageItem);
          break;
        case "reduceAppliedDamage": {
          let preventedDamage = action.preventedDamage;
          if (["ALL", "1HP"].includes(action.preventedDamage)) {
            preventedDamage = action.preventedDamage;
          } else if (Number.isNumeric(action.preventedDamage)) {
            preventedDamage = Number(action.preventedDamage);
          } else if (action.preventedDamage?.includes("@")) {
            // Replace formula data
            const rollData =
              workflow.activity?.getRollData() ?? workflow.item?.getRollData() ?? workflow.actor?.getRollData();
            preventedDamage = dnd5e.utils.simplifyBonus(action.preventedDamage, rollData);
          }
          elwinHelpers.reduceAppliedDamage(workflow.damageItem, preventedDamage, reactionActivity.item);
          break;
        }
      }
    }
  }

  /**
   * Returns a string containing two midi target divs, one to be displayed to GM and another one to be displayed to players.
   *
   * @param {Token|TokenDocument} target - The token or token document for which to display the name.
   * @param {string} textTemplate - The text template which should contain the target variable (${tokenName}) to replaced by the proper one.
   *
   * @returns {string} Div texts for GM and non GM player.
   */
  function getTargetDivs(target, textTemplate) {
    if (foundry.utils.isNewerVersion(game.modules.get("midi-qol")?.version ?? "0.0.0", "14.6")) {
      const targetUuid = target?.uuid ?? target?.document?.uuid;
      const tokenData = targetUuid ? `data-token-uuid="${targetUuid}"` : "";
      return textTemplate.replace(
        "${tokenName}",
        `<span class="elwin-target-name" ${tokenData}>${getTokenName(target)}</span>`,
      );
    } else {
      const gmText = textTemplate.replace("${tokenName}", getTokenName(target));
      const targetName = MidiQOL.getTokenPlayerName(target);
      const playerText = textTemplate.replace("${tokenName}", targetName);
      return `<div class="midi-qol-gmTokenName">${gmText}</div><div class="midi-qol-playerTokenName">${playerText}</div>`;
    }
  }

  /**
   * Returns true if the item has the property.
   *
   * @param {Item} item - Item to test for a property
   * @param {string} propName - Name of the property to test.
   *
   * @returns {boolean} true if the item has the property, false otherwise.
   */
  function hasItemProperty(item, propName) {
    return item?.system?.properties?.has(propName);
  }

  /**
   * Reduces the applied damage from the damageItem by preventedDmg.
   *
   * @param {object} damageItem - The MidiQOL damageItem to be updated.
   * @param {number|string} preventedDmg - The amount of damage prevented or one of the special values: ALL, 1HP.
   * @param {Item} sourceItem - Source item of the damage prevention. (optional)
   */
  function reduceAppliedDamage(damageItem, preventedDmg, sourceItem) {
    if (!(Number.isNumeric(preventedDmg) && Number(preventedDmg) > 0) && !["ALL", "1HP"].includes(preventedDmg)) {
      // Only values greater than 0 are applied or special values ALL or 1HP.
      console.warn(
        `${MACRO_NAME} | Only greater than 0 damage prevention or special values ALL or 1HP are supported.`,
        {
          damageItem,
          preventedDmg,
          sourceItem,
        },
      );
      return;
    }
    let currentDamagePrevention = foundry.utils.getProperty(
      damageItem.calcDamageOptions,
      "elwinHelpers.damagePrevention",
    ) ?? { value: 0, special: null };
    if (Number.isNumeric(preventedDmg)) {
      currentDamagePrevention.value += Number(preventedDmg);
    } else {
      if (!currentDamagePrevention.special) {
        currentDamagePrevention.special = preventedDmg;
      } else if (currentDamagePrevention.special === "1HP") {
        if (preventedDmg === "ALL") {
          currentDamagePrevention.special = "ALL";
        }
      }
    }
    foundry.utils.setProperty(damageItem.calcDamageOptions, "elwinHelpers.damagePrevention", currentDamagePrevention);

    const actor = fromUuidSync(damageItem.actorUuid);
    damageItem.damageDetail = actor?.calculateDamage(damageItem.rawDamageDetail, damageItem.calcDamageOptions);
    calculateAppliedDamage(damageItem);
    if (sourceItem && damageItem.details) {
      damageItem.details.push(`${sourceItem.name} - DP`);
    }
  }

  /**
   * Calculates the applied damage from the damageItem.
   *
   * @param {object} damageItem - The MidiQOL damageItem to be updated.
   */
  function calculateAppliedDamage(damageItem) {
    if (!damageItem?.damageDetail) {
      if (debug) {
        console.warn(`${MACRO_NAME} | Missing damaged item.`, { damageItem });
      }
      return;
    }
    let { totalDamage, temp, healingAdjustedTotalDamage, tempMax } = getEffectiveDamage(damageItem?.damageDetail);

    const actor = fromUuidSync(damageItem.actorUuid);
    const hp = actor?.system.attributes?.hp;
    if (!hp) {
      if (debug) {
        console.warn(`${MACRO_NAME} | Missing damaged actor or hp attribute.`, { damageItem });
      }
      return;
    }

    const oldTemp = hp.temp ?? 0;
    const deltaTemp = healingAdjustedTotalDamage > 0 ? Math.min(oldTemp, healingAdjustedTotalDamage) : 0;
    // A positive tempMax lowers the maximum, which can force the current value down.
    const deltaHP = Math.clamp(healingAdjustedTotalDamage - deltaTemp, -hp.damage + tempMax, hp.value - tempMax);
    const newTempHP = Math.max(oldTemp - deltaTemp, temp);

    damageItem.oldHP = hp.value;
    damageItem.newHP = hp.value - deltaHP;
    damageItem.oldTempHP = oldTemp;
    damageItem.newTempHP = newTempHP;
    damageItem.hpDamage = deltaHP;
    damageItem.tempDamage = deltaTemp;
    damageItem.totalDamage = totalDamage;
    damageItem.oldTempMax = hp.tempmax ?? 0;
    damageItem.newTempMax = tempMax !== 0 ? damageItem.oldTempMax - tempMax : damageItem.oldTempMax;
    // TODO in dnd5e 6.1+ this it not part of damageItem anymore
    damageItem.healingAdjustedTotalDamage = healingAdjustedTotalDamage;
  }

  /**
   * Calculates the effective damage totals by categories from a list of damages.
   * @param {object[]} damages - Array of damage details.
   * @returns {{ totalDamage: number, temp: number, healing: number, vitality: number, tempMax: number, healingAdjustedTotalDamage:number }} The damage totals, split in categories
   */
  function getEffectiveDamage(damages) {
    if (!damages) {
      return {
        totalDamage: undefined,
        temp: undefined,
        healing: undefined,
        vitality: undefined,
        tempMax: undefined,
        healingAdjustedTotalDamage: undefined,
      };
    }
    const detailHeals = function (d) {
      return d.type === "healing" || !!d.active?.absorption || !!d.active?.type?.absorption;
    };

    let { totalDamage, temp, healing, vitality, tempMax } = damages.reduce(
      (acc, d) => {
        if (d.type === "temphp") acc.temp += d.value;
        else if (d.type === "vitality")
          acc.vitality += d.value; // Vitality damage (positive) or healing (negative)
        else if (d.type === "maximum") acc.tempMax += d.value;
        else if (detailHeals(d)) acc.healing += d.value;
        else if (d.type !== "midi-none") acc.totalDamage += d.value;
        return acc;
      },
      { totalDamage: 0, temp: 0, healing: 0, vitality: 0, tempMax: 0 },
    );

    // Adjust damage
    totalDamage = Math.max(0, totalDamage);
    tempMax = Math.trunc(tempMax);
    let change = totalDamage + healing;
    change = change > 0 ? Math.floor(change) : Math.ceil(change);
    return { totalDamage, temp, healing, vitality, tempMax, healingAdjustedTotalDamage: change };
  }

  /**
   * Returns true if the item is a ramged weapon.
   *
   * @param {Item} item - The item used.
   *
   * @returns {boolean} true if the item is a ranged weapon, false otherwise.
   */
  function isWeapon(item) {
    return item?.type === "weapon" && ["simpleM", "martialM", "simpleR", "martialR"].includes(item?.system.type?.value);
  }

  /**
   * Returns true if the item is a melee weapon.
   *
   * @param {Item} item - The item used.
   *
   * @returns {boolean} true if the item is a melee weapon, false otherwise.
   */
  function isMeleeWeapon(item) {
    return item?.type === "weapon" && ["simpleM", "martialM"].includes(item?.system.type?.value);
  }

  /**
   * Returns true if the item is a ramged weapon.
   *
   * @param {Item} item - The item used.
   *
   * @returns {boolean} true if the item is a ranged weapon, false otherwise.
   */
  function isRangedWeapon(item) {
    return item?.type === "weapon" && ["simpleR", "martialR"].includes(item?.system.type?.value);
  }

  /**
   * Returns true if the attack is a melee attack. It also handle the case of weapons with the thrown property or monsters' ranged weapons.
   *
   * @param {Activity|Item} activityOrItem - The activity or item used to attack.
   * @param {Token|TokenDocument} source - The attacker's token or token document.
   * @param {Token|TokenDocument} target - The target's token or token document.
   * @param {string} attackMode - The attack mode selected for the attack activity, if empty uses activity's default.
   * @param {boolean} checkThrownWeapons - Flag to indicate if the distance must be validated for thrown/ranged weapons.
   *
   * @returns {boolean} true if the attack is a melee weapon attack, false otherwise.
   */
  function isMeleeAttack(activityOrItem, source, target, attackMode = "", checkThrownWeapons = true) {
    return isMeleeAttackByClassification(null, null, activityOrItem, source, target, attackMode, checkThrownWeapons);
  }

  /**
   * Returns true if the attack is a melee weapon attack. It also handle the case of weapons with the thrown property or monsters' ranged weapons.
   *
   * @param {Activity|Item} activityOrItem - The activity or item used to attack.
   * @param {Token|TokenDocument} source - The attacker's token or token document.
   * @param {Token|TokenDocument} target - The target's token or token document.
   * @param {string} attackMode - The attack mode selected for the attack activity, if empty uses activity's default.
   * @param {boolean} checkThrownWeapons - Flag to indicate if the distance must be validated for thrown/ranged weapons.
   *
   * @returns {boolean} true if the attack is a melee weapon attack, false otherwise.
   */
  function isMeleeWeaponAttack(activityOrItem, source, target, attackMode = "", checkThrownWeapons = true) {
    return isMeleeAttackByClassification(null, "wak", activityOrItem, source, target, attackMode, checkThrownWeapons);
  }

  /**
   * Returns true if the attack is melee attack. It also handle the case of weapons with the thrown property or monsters' ranged weapons.
   *
   * @param {string[]|null} classifications - Array of supported attack classifications.
   * @param {string} subActionType - The allowed sub action type of the activity.
   * @param {Activity|Item} activityOrItem - The activity or item the used for the attack.
   * @param {Token|TokenDocument} source - The attacker's token or token document.
   * @param {Token|TokenDocument} target - The target's token or token document.
   * @param {string} attackMode - The attack mode selected for the attack activity, if empty uses activity's default.
   * @param {boolean} checkThrownWeapons - Flag to indicate if the distance must be validated for thrown/ranged weapons.
   * @returns {boolean} true if the attack is a ranged weapon attack, false otherwise.
   */
  function isMeleeAttackByClassification(
    classifications,
    subActionType,
    activityOrItem,
    source,
    target,
    attackMode = "",
    checkThrownWeapons = true,
  ) {
    let activity = activityOrItem;
    if (activityOrItem instanceof Item) {
      activity = activityOrItem?.system?.activities?.getByType("attack")?.[0];
    }
    if (!activity || !activity.item) {
      return false;
    }
    if (activity?.type !== "attack" || activity?.attack?.type?.value !== "melee") {
      return false;
    }

    if (classifications !== null && !classifications.includes(activity.attack.type.classification)) {
      return false;
    }

    let actionType = activity.getActionType(attackMode);
    if (!actionType?.startsWith("m")) {
      return false;
    }
    if (subActionType !== null && !actionType?.endsWith(subActionType)) {
      return false;
    }
    if (!checkThrownWeapons || activity.item.type !== "weapon" || !activity.item.system.hasRange) {
      return true;
    }

    const v14 = game.release.generation >= 14;
    const gridUnits = canvas.grid.units;
    const distance = v14
      ? MidiQOL.getDistance(source, target, { wallsBlock: true })
      : MidiQOL.computeDistance(source, target, { wallsBlock: true });
    // Note: reach on activities is set from melee weapon item range if not overriden.
    const defaultUnits = getDefaultLengthUnits();
    const dnd61 = foundry.utils.isNewerVersion(game.system.version, "6.1");
    const defaultReach = dnd61
      ? dnd5e.utils.convertLength(5, "ft", { to: gridUnits, legacy: false, strict: false })?.value
      : dnd5e.utils.convertLength(5, "ft", gridUnits, { strict: false });
    const activityRange = {
      reach: activity.range?.reach ?? activity.item?.system.range?.reach,
      units: activity.range?.units ?? defaultUnits,
    };
    const meleeDistance = activityRange.reach
      ? dnd61
        ? dnd5e.utils.convertLength(activityRange.reach, activityRange.units, {
            to: gridUnits,
            legacy: false,
            strict: false,
          })?.value
        : dnd5e.utils.convertLength(activityRange.reach, activityRange.units, gridUnits, { strict: false })
      : defaultReach;
    return distance >= 0 && distance <= meleeDistance;
  }

  /**
   * Returns true if the attack is a ranged attack. It also handle the case of weapons with the thrown property.
   *
   * @param {Activity|Item} activityOrItem - The activity or item used to attack.
   * @param {Token|TokenDocument} source - The attacker's token or token document.
   * @param {Token|TokenDocument} target - The target's token or token document.
   * @param {string} attackMode - The attack mode selected for the attack activity, if empty uses activity's default.
   * @param {boolean} checkThrownWeapons - Flag to indicate if the distance must be validated for thrown/ranged weapons.
   *
   * @returns {boolean} true if the attack is a ranged weapon attack, false otherwise.
   */
  function isRangedAttack(activityOrItem, source, target, attackMode = "", checkThrownWeapons = true) {
    return isRangedAttackByClassification(null, null, activityOrItem, source, target, attackMode, checkThrownWeapons);
  }

  /**
   * Returns true if the attack is a ranged weapon attack. It also handle the case of weapons with the thrown property.
   *
   * @param {Activity|Item} activity - The activity or item used to attack.
   * @param {Token|TokenDocument} source - The attacker's token or token document.
   * @param {Token|TokenDocument} target - The target's token or token document.
   * @param {string} attackMode - The attack mode selected for the attack activity, if empty uses activity's default.
   * @param {boolean} checkThrownWeapons - Flag to indicate if the distance must be validated for thrown/ranged weapons.
   *
   * @returns {boolean} true if the attack is a ranged weapon attack, false otherwise.
   */
  function isRangedWeaponAttack(activityOrItem, source, target, attackMode = "", checkThrownWeapons = true) {
    return isRangedAttackByClassification(null, "wak", activityOrItem, source, target, attackMode, checkThrownWeapons);
  }

  /**
   * Returns true if the attack is ranged attack. It also handle the case of weapons with the thrown property or monsters' ranged weapons.
   *
   * @param {string[]|null} classifications - Array of supported attack classifications.
   * @param {string} subActionType - The allowed sub action type of the activity.
   * @param {Activity|Item} activityOrItem - The activity or item the used for the attack.
   * @param {Token|TokenDocument} source - The attacker's token or token document.
   * @param {Token|TokenDocument} target - The target's token or token document.
   * @param {string} attackMode - The attack mode selected for the attack activity, if empty uses activity's default.
   * @param {boolean} checkThrownWeapons - Flag to indicate if the distance must be validated for thrown/ranged weapons.
   * @returns {boolean} true if the attack is a ranged weapon attack, false otherwise.
   */
  function isRangedAttackByClassification(
    classifications,
    subActionType,
    activityOrItem,
    source,
    target,
    attackMode = "",
    checkThrownWeapons = true,
  ) {
    let activity = activityOrItem;
    if (activityOrItem instanceof Item) {
      activity = activityOrItem?.system?.activities?.getByType("attack")?.[0];
    }
    if (!activity || !activity.item) {
      return false;
    }

    if (activity?.type !== "attack" || !activity.attack?.type) {
      return false;
    }

    if (classifications !== null && !classifications.includes(activity.attack.type.classification)) {
      return false;
    }

    let actionType = activity.getActionType(attackMode);
    if (subActionType != null && !actionType?.endsWith(subActionType)) {
      return false;
    }
    if (actionType?.startsWith("r")) {
      return true;
    }

    if (!checkThrownWeapons || activity.item.type !== "weapon" || !activity.item.system.hasRange) {
      return false;
    }

    const v14 = game.release.generation >= 14;
    const distance = v14
      ? MidiQOL.getDistance(source, target, { wallsBlock: true })
      : MidiQOL.computeDistance(source, target, { wallsBlock: true });
    // Note: reach on activities is set from melee weapon item range if not overriden.
    const gridUnits = canvas.grid.units;
    const defaultUnits = getDefaultLengthUnits();
    const dnd61 = foundry.utils.isNewerVersion(game.system.version, "6.1");
    const defaultReach = dnd61
      ? dnd5e.utils.convertLength(5, "ft", { to: gridUnits, legacy: false, strict: false })?.value
      : dnd5e.utils.convertLength(5, "ft", gridUnits, { strict: false });
    const activityRange = {
      reach: activity.range?.reach ?? activity.item?.system.range?.reach,
      units: activity.range?.units ?? defaultUnits,
    };
    const meleeDistance = activityRange.reach
      ? dnd61
        ? dnd5e.utils.convertLength(activityRange.reach, activityRange.units, {
            to: gridUnits,
            legacy: false,
            strict: false,
          })?.value
        : dnd5e.utils.convertLength(activityRange.reach, activityRange.units, gridUnits, { strict: false })
      : defaultReach;
    return distance > meleeDistance;
  }

  /**
   * Returns the default length units for the current game system.
   * @returns {string} The default length units.
   */
  function getDefaultLengthUnits() {
    return dnd5e.utils.defaultUnits("length") ?? "ft";
  }

  /**
   * Selects all the tokens that are within X distance of the source token for the current game user.
   *
   * @param {Token|TokenDocument} source - The reference token or token document from which to compute the distance.
   * @param {number} distance - The distance from the reference token.
   * @param {object} options - Optional parameters.
   * @param {number} [options.disposition=null] - The disposition of tokens: same(1), opposite(-1), neutral(0), ignore(null).
   * @param {boolean} [options.includeSource=false] - Flag to indicate if the reference token should be included or not in the selected targets.
   * @param {boolean} [options.updateSelected=true] - Flag to indicate if the user's target selection should be updated.
   * @param {boolean} [options.isSeen=false] - Flag to indicate if the targets must be sensed by the source token.
   *
   * @returns {Token[]} An array of Token instances that were selected.
   */
  function selectTargetsWithinX(
    source,
    distance,
    options = { disposition: null, includeSource: false, updateSelected: true, isSeen: false },
  ) {
    options.disposition ??= null;
    options.includeSource ??= false;
    options.updateSelected ??= true;
    options.isSeen ??= false;

    let aoeTargets = MidiQOL.findNearby(options.disposition, source, distance, {
      isSeen: options.isSeen,
      includeToken: options.includeSource,
    });

    const aoeTargetIds = aoeTargets.map((t) => t.document.id);
    if (options.updateSelected) {
      canvas.tokens?.setTargets(aoeTargetIds);
    }
    return aoeTargets;
  }

  /**
   * Inserts text into a Midi item chat message before the card buttons div and updates it.
   *
   * @param {string} position - The position where to insert the text, supported values: beforeButtons, beforeHitsDisplay, afterSavesDisplay.
   * @param {ChatMessage} chatMessage - The MidiQOL item chat message to update
   * @param {string} text - The text to insert in the chat message.
   * @param {object} options - Optional parameters.
   * @param {string[]} [options.targetUuids=null] - The UUIDs of the target tokens which names are contained in the text.
   * @returns {Promise<void>} Promise that resolves when the chat message has been updated.
   */
  async function insertTextIntoMidiItemChatMessage(position, chatMessage, text, options = {}) {
    if (foundry.utils.isNewerVersion(game.modules.get("midi-qol")?.version ?? "0.0.0", "14.6")) {
      const moduleId = game.modules.get(MISC_MODULE_ID)?.active ? MISC_MODULE_ID : WORLD_MODULE_ID;
      await chatMessage.setFlag(moduleId, "elwinMidiChatCardExtraText", {
        position,
        text,
        targetUuids: options?.targetUuids ?? null,
      });
    } else {
      let content = foundry.utils.deepClone(chatMessage.content);
      let searchRegex = undefined;
      let replaceString = `$1\n${text}<span class="elwin-insert-before"></span>\n$2`;
      switch (position) {
        case "beforeHitsDisplay":
          searchRegex = /(<\/div>)(\s*<div class="midi-qol-hits-display(?: [\w-]+)*">)/m;
          break;
        case "afterSavesDisplay":
          searchRegex = /(<div class="end-midi-qol-saves-display">\s*<\/div>)(\s*<\/div>)/m;
        case "beforeButtons":
        default:
          searchRegex =
            /(<\/section>|<span class="elwin-insert-before"><\/span>)(\s*<div class="card-buttons midi-buttons">|\s*<ul class="card-footer pills unlist">|\s*<div class="card-buttons">)/m;
          break;
      }
      content = content.replace(searchRegex, replaceString);
      await chatMessage.update({ content: content });
    }
  }

  /**
   * Renders extra text into a Midi item chat message.
   *
   * @param {HTMLElement} html - The HTML element to render the message into.
   * @param {object} extraText - The extra text to render into the chat message.
   * @param {string} extraText.position - The position where to insert the text, supported values: beforeButtons, beforeHitsDisplay.
   * @param {string} extraText.text - The text to insert in the chat message.
   */
  function renderTextIntoMidiChatMessage(html, extraText) {
    let elwinText = html.querySelector(".elwin-extra-text");
    let before = true;
    if (elwinText) {
      elwinText.innerHTML = extraText.text;
    } else {
      let insertAt;
      switch (extraText.position) {
        case "beforeHitsDisplay":
          insertAt = html.querySelector(".midi-qol-hits-display");
          break;
        case "beforeButtons":
          insertAt = html.querySelector(".card-buttons.midi-buttons, .card-buttons, .card-footer.pills.unlist");
          break;
        case "afterSavesDisplay":
          insertAt = html.querySelector(".end-midi-qol-saves-display");
          before = false;
          break;
      }
      if (insertAt) {
        elwinText = document.createElement("span");
        elwinText.classList.add("elwin-extra-text");
        elwinText.innerHTML = extraText.text;
        if (before) {
          insertAt.parentNode.insertBefore(elwinText, insertAt);
        } else {
          insertAt.after(elwinText);
        }
      }
    }
    elwinText.querySelectorAll(".elwin-target-name").forEach((span) => {
      const targetName = span.textContent;
      const tokenUuid = span.getAttribute("data-token-uuid");
      let targetNameForUser = MidiQOL.getTokenPlayerNameForUser(game.user, fromUuidSync(tokenUuid), true);
      if (targetName !== targetNameForUser) {
        span.textContent = targetNameForUser;
      }
    });
  }

  /**
   * Inserts text into a Midi item chat message before the card buttons div and updates it.
   *
   * @param {string} position - The position where to insert the text, supported values: beforeButtons, beforeHitsDisplay, afterSavesDisplay.
   * @param {MidiQOL.Workflow} workflow - The current MidiQOL workflow for which to update the item card.
   * @param {string} text - The text to insert in the MidiQOL item card.
   * @param {object} [options] - Optional parameters.
   * @param {string[]} [options.targetUuids=null] - The UUIDs of the target tokens which names are contained in the text.
   * @returns {Promise<void>} Promise that resolves when the chat message has been updated.
   */
  async function insertTextIntoMidiItemCard(position, workflow, text, options = {}) {
    const chatMessage = MidiQOL.getCachedChatMessage(workflow.itemCardUuid);
    if (!chatMessage) {
      console.error(`${MACRO_NAME} | Could not find workflow item card`, { workflow });
      return;
    }
    await insertTextIntoMidiItemChatMessage(position, chatMessage, text, options);
  }

  /**
   * Validates the workflow on which a Midi hook was registered is the same as the one when it is called
   * and that the workflow was not aborted.
   *
   * @param {string} itemName - The name of the item which registered the hook.
   * @param {string} hookName - The name of the Midi hook.
   * @param {string} actionName - The name of the item to be called in the hook.
   * @param {MidiQOL.Workflow} originWorkflow - The workflow during which the hook was registered.
   * @param {MidiQOL.Workflow} currentWorkflow - The workflow when the hook is called.
   * @param {boolean} [debug=false] - Flag to indicate if debug info must be written to the console.
   *
   * @returns {boolean} true is the hook is still valid, false otherwise.
   */
  function isMidiHookStillValid(itemName, hookName, actionName, originWorkflow, currentWorkflow, debug = false) {
    if (originWorkflow !== currentWorkflow) {
      if (debug) {
        // Not same workflow do nothing
        console.warn(`${itemName} | ${hookName} hook called from a different workflow.`);
      }
      return false;
    }
    if (currentWorkflow.aborted) {
      if (debug) {
        // Workflow was aborted do not trigger action
        console.warn(`${itemName} | workflow was aborted, ${actionName} is also cancelled.`);
      }
      return false;
    }
    return true;
  }

  /**
   * Converts a workflow's critical into a normal hit.
   *
   * @param {MidiQOL.Workflow} workflow - The current MidiQOL workflow.
   * @returns {Promise<void>} Promise that resolves when the workflow has been updated.
   */
  async function convertCriticalToNormalHit(workflow) {
    if (!workflow.isCritical) {
      // Not a critical hit, do nothing
      return;
    }

    workflow.isCritical = false;
    // Set flag for other feature to not put back a critical or least consider it...
    workflow.workflowOptions.noCritical = true;

    const configSettings = MidiQOL.configSettings();
    // TODO revise when MidiQOL 14.9+ can use has() with token uuid
    for (let tokenUuid of Object.keys(workflow.hitDisplayData)) {
      if (
        !workflow.hitTargets.some((t) => (t.uuid ?? t.document?.uuid) === tokenUuid) &&
        !workflow.hitTargetsEC.some((t) => (t.uuid ?? t.document?.uuid) === tokenUuid)
      ) {
        // Skip targets that are not hit.
        continue;
      }
      const hitDisplay = workflow.hitDisplayData[tokenUuid];
      // TODO remove? seems to not be used anymore...
      hitDisplay.hitResultNumeric = workflow.useActiveDefence
        ? ""
        : `${workflow.attackTotal}/${hitDisplay.ac ? Math.abs(workflow.attackTotal - hitDisplay.ac) : "-"}`;

      if (game.user?.isGM && ["hitDamage", "all"].includes(configSettings.hideRollDetails)) {
        hitDisplay.hitSymbol = "fa-tick";
      } else {
        hitDisplay.hitSymbol = "fa-check";
      }
    }
    // Redisplay roll and hits with the new data
    if (debug) {
      console.warn(`${MACRO_NAME} | Hit display data after updates.`, { hitDisplayData: workflow.hitDisplayData });
    }

    if (workflow.attackRoll?.options) {
      workflow.attackRoll.options.criticalSuccess = 999;
    }
    if (workflow.attackRoll?.dice[0]?.options) {
      workflow.attackRoll.dice[0].options.criticalSuccess = 999;
    }

    await workflow.displayAttackRoll(configSettings.mergeCard);
    await workflow.displayHits(workflow.whisperAttackCard, configSettings.mergeCard);
  }

  /**
   * Adjust the workflow attack roll target AC, it is used by dnd5e chat message to display the attack result.
   *
   * @param {MidiQOL.Workflow} workflow - The current MidiQOL workflow.
   */
  function adjustAttackRollTargetAC(workflow) {
    // TODO remove if midi-qol fixes this in checkHits or displayAttackRoll
    const targets = workflow.targets;
    if (workflow.attackRoll?.dice.length) {
      const target = targets.first();
      const targetUuid = target?.uuid ?? target?.document?.uuid;
      const targetAC = targets.size === 1 ? workflow.hitDisplayData[targetUuid].ac : null;
      workflow.attackRoll.options.target = targetAC;
      workflow.attackRoll.dice[0].options.target = targetAC;
    }
    const chatMessage = workflow.chatCard;
    let content = chatMessage && foundry.utils.duplicate(chatMessage.content);
    if (chatMessage) {
      // Remove sucesss/failure from attack otherwise dnd5e will add them without removing the previous result
      content = content.replace(/class="dice-total[^"]*"/, 'class="dice-total"');
      chatMessage.content = content;
    }
  }

  /**
   * Returns the damage roll options based on the options set on the first damage roll of the worflow.
   *
   * @param {MidiQOL.Workflow} worflow - The MidiQOL workflow from which to get the first damage roll options.
   *
   * @returns {object} The damage roll options based on the ones set on the first damage roll of the worflow.
   */
  function getDamageRollOptions(workflow) {
    const dmgRollOptions = workflow.damageRolls?.[0]?.options ?? {};
    const options = {
      isCritical: dmgRollOptions.isCritical ?? workflow.isCritical,
      critical: dmgRollOptions.critical ? foundry.utils.deepClone(dmgRollOptions.critical) : {},
    };
    // Remove allow flag to let default for another roll to be used
    if (options.critical.allow) {
      delete options.critical.allow;
    }
    return options;
  }

  /**
   * Gets the applied enchantments for the specified item or activity uuid if any exist.
   *
   * @param {string} entityUuid - The UUID of the item or activity for which to find associated enchantments.
   * @returns {ActiveEffect5e[]} list of applied enchantments.
   */
  function getAppliedEnchantments(entityUuid) {
    return dnd5e.registry.enchantments.applied(entityUuid);
  }

  /**
   * Deletes the applied enchantments for the specified item or activity uuid.
   *
   * @param {string} entityUuid - The UUID of the item or activity for which to delete the associated enchantments.
   * @returns {Promise<ActiveEffect5e[]>} the list of applied enchantments that was deleted.
   */
  async function deleteAppliedEnchantments(entityUuid) {
    if (debug) {
      console.warn(`${MACRO_NAME} | deleteAppliedEnchantments`, arguments);
    }
    const appliedEnchantments = getAppliedEnchantments(entityUuid);
    for (let activeEffect of appliedEnchantments) {
      if (!activeEffect.testUserPermission(game.user, CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER)) {
        await globalThis.elwinHelpers.socket.executeAsGM("elwinHelpers.remoteDeleteEnchantment", activeEffect.uuid);
      } else {
        await activeEffect.delete();
      }
    }
    return appliedEnchantments;
  }

  /**
   * Disables manual enchantment placing and configuration dialog if enchantment already exists.
   * This prevents the drop area that allows to select or remove the item to which an enchantment is applied.
   *
   * **Note:** By default dialog configuration is disabled if an enchantment is already applied, unless *workflow.elwinOptions.disableConfigDialogIfEnchantExists* is false.
   *
   * @param {object} parameters - The MidiQOL function macro parameters.
   */
  function disableManualEnchantmentPlacingOnUsePreItemRoll({ workflow, args }) {
    if (debug) {
      console.warn(
        `${MACRO_NAME} | disableManualEnchantmentPlacingOnUsePreItemRoll`,
        { phase: args[0].tag ? `${args[0].tag}-${args[0].macroPass}` : args[0] },
        arguments,
      );
    }
    if (workflow.activity?.type !== "enchant") {
      // Skip activities that are not enchantments.
      return;
    }

    // Disables dialog configuration
    const enchantments = elwinHelpers.getAppliedEnchantments(workflow.activity?.uuid);
    if (enchantments?.length) {
      if (!workflow.activity?.enchant?.self) {
        if (workflow.elwinOptions?.disableConfigDialogIfEnchantExists ?? true) {
          Hooks.once("dnd5e.preUseActivity", (activity, usageConfig, dialogConfig, __) => {
            const activityWorkflow = usageConfig.worflow;
            if (
              !elwinHelpers.isMidiHookStillValid(
                activity.item?.name,
                "dnd5e.preUseActivity",
                activity.name,
                workflow,
                activityWorkflow,
                debug,
              )
            ) {
              return;
            }

            // Disable dialog configuration
            dialogConfig.configure = false;
          });
        }
      } else {
        foundry.utils.setProperty(
          workflow.workflowOptions,
          "elwinOptions.previousEnchantments",
          enchantments.map((e) => e.toObject(false)),
        );
      }
    }

    // Disables enchantment drop area, but keep selected profile
    Hooks.once("dnd5e.preCreateUsageMessage", (activity, messageConfig) => {
      if (activity.uuid !== workflow.activity?.uuid) {
        if (debug) {
          console.warn(`${activity.item.name} | dnd5e.preCreateUsageMessage hook called for a different activity.`);
        }
        return;
      }
      // Keep selected profile in workflow
      const enchantmentProfile = foundry.utils.getProperty(
        messageConfig,
        `data.flags.${game.system.id}.use.enchantmentProfile`,
      );
      if (workflow) {
        foundry.utils.setProperty(workflow.workflowOptions, "elwinOptions.enchantmentProfile", enchantmentProfile);
      }
      // Clear profile from message to prevent drop area.
      foundry.utils.setProperty(messageConfig, `data.flags.${game.system.id}.use.enchantmentProfile`, null);
    });
  }

  /**
   * Applies or removes an enchantment to/from the item of the used enchantment activity.
   * If no enchantments are active, apply the selected enchantment profile to itself, otherwise delete the applied enchantments.
   *
   * @param {object} parameters - The MidiQOL function macro parameters.
   */
  async function toggleSelfEnchantmentOnUsePostActiveEffects({ workflow, args }) {
    if (debug) {
      console.warn(
        `${MACRO_NAME} | toggleSelfEnchantmentOnUsePostActiveEffects`,
        { phase: args[0].tag ? `${args[0].tag}-${args[0].macroPass}` : args[0] },
        arguments,
      );
    }
    if (workflow.activity?.type !== "enchant") {
      // Skip activities that are not enchantments.
      return;
    }

    let enchantmentEffect = null;

    // If this activity is a dependency of an applied enchantment, we will also add the enchantment to create as a dependency.
    const metaEchantmentEffect = workflow.activity.item?.effects?.find(
      (ae) => ae.isAppliedEnchantment && ae.getDependents()?.some((d) => d.uuid === workflow.activity.uuid),
    );

    // Get applied enchantments for this item
    if (!workflow.activity.enchant?.self) {
      console.warn(
        `${MACRO_NAME} | toggleSelfEnchantmentOnUsePostActiveEffects on activities without 'Automatically Enchant Self' is deprecated, it will be removed in a future version.`,
      );
      const enchantments = getAppliedEnchantments(workflow.activity.uuid);
      if (enchantments?.length) {
        // Remove enchantment
        await deleteAppliedEnchantments(workflow.activity.uuid);

        // Add message about deactivation
        const infoMsg = getSelfEnchantmentActivationMessage(enchantments[0], false);
        if (infoMsg) {
          await insertTextIntoMidiItemCard("beforeButtons", workflow, infoMsg);
        }
      }
      if (
        enchantments[0]?.flags.dnd5e?.enchantmentProfile === workflow.workflowOptions?.elwinOptions?.enchantmentProfile
      ) {
        // Enchantment was deactivated and no other was selected
        return;
      }
      const enchantmentEffectData = getAutomatedEnchantmentSelectedProfile(workflow)?.effect.toObject();
      if (!enchantmentEffectData) {
        console.error(`${MACRO_NAME} | Missing enchantment effect`, { workflow });
        return;
      }
      // Validate against the enchantment's restraints on the origin item
      const errors = workflow.activity.canEnchant(workflow.item);
      if (errors?.length) {
        errors.forEach((err) => ui.notifications.error(err.message, { console: false }));
        return;
      }

      // Make the enchantment dependent on meta enchantment.
      if (metaEchantmentEffect) {
        foundry.utils.setProperty(enchantmentEffectData, "flags.dnd5e.dependentOn", metaEchantmentEffect.uuid);
      }

      // Add enchantment to self
      enchantmentEffect = await applyEnchantmentToItem(workflow, enchantmentEffectData, workflow.item);
      if (!enchantmentEffect) {
        console.error(`${MACRO_NAME} | Enchantment effect could not be created.`, enchantmentEffectData);
        return;
      }
    } else {
      const enchantments = foundry.utils.getProperty(workflow.workflowOptions, "elwinOptions.previousEnchantments");
      const appliedEnchantments = getAppliedEnchantments(workflow.activity.uuid);
      if (enchantments?.length) {
        // Add message about deactivation
        const infoMsg = getSelfEnchantmentActivationMessage(enchantments[0], false);
        if (infoMsg) {
          ui.notifications.info(`${workflow.item._source.name} - ${infoMsg}`);
        }
      }
      if (!appliedEnchantments?.length) {
        // Enchantment was deactivated and no other was selected
        return;
      }
      enchantmentEffect = appliedEnchantments[0];

      // Make the enchantment dependent on meta enchantment.
      if (metaEchantmentEffect) {
        await enchantmentEffect.setFlag("dnd5e", "dependentOn", metaEchantmentEffect.uuid);
      }
    }

    // Get effects to apply on actor
    const effectIds = getSelfEnchantmentActorEffects(enchantmentEffect);
    const effectsToApply = effectIds?.length
      ? (workflow.item?.effects
          .filter(
            (ae) =>
              !ae.transfer && ae.type !== "enchantment" && (effectIds.includes(ae._id) || effectIds.includes(ae.name)),
          )
          .map((ae) => {
            const data = ae.toObject();
            data.origin = ae.uuid;
            // Add enchantment to be deleted, this allows to auto delete the enchantment if the actor effect is deleted
            data.changes.push({ key: "flags.dae.deleteUuid", value: enchantmentEffect.uuid });
            // Make effect dependent on enchantment
            foundry.utils.setProperty(data, "flags.dnd5e.dependentOn", enchantmentEffect.uuid);
            return data;
          }) ?? [])
      : [];
    if (effectsToApply?.length) {
      const effectsCreated = await workflow.actor.createEmbeddedDocuments("ActiveEffect", effectsToApply);
    }

    // Add message about activation
    const infoMsg = getSelfEnchantmentActivationMessage(enchantmentEffect, true);
    if (infoMsg) {
      await insertTextIntoMidiItemCard("beforeButtons", workflow, infoMsg);
    }
  }

  /**
   * Returns the self enchantment effects to apply on actor at the same time.
   *
   * @param {ActiveEffect} enchantmentEffect - The self enchantment AE.
   * @returns {string[]} The list of active effects to apply on the actor.
   */
  function getSelfEnchantmentActorEffects(enchantmentEffect) {
    const partialFlag = "elwinHelpers.selfEnchant.effects";
    const keys = [`flags.${WORLD_MODULE_ID}.${partialFlag}`, `flags.${MISC_MODULE_ID}.${partialFlag}`];
    return (enchantmentEffect?.changes?.find((c) => keys.includes(c.key))?.value?.split(/\s*,\s*/) ?? []).map((u) =>
      u?.trim(),
    );
  }

  /**
   * Returns the self enchantment activation message from the enchantment AE.
   *
   * @param {ActiveEffect} enchantmentEffect - The self enchantment AE.
   * @param {boolean} activation - Flag to indicate which version fo the message to get.
   * @returns {string|undefined} The activation or deactivation message for this enchantment if any is specified.
   */
  function getSelfEnchantmentActivationMessage(enchantmentEffect, activation) {
    const partialFlag = `elwinHelpers.selfEnchant.msg.${activation ? "activation" : "deactivation"}`;
    const keys = [`flags.${WORLD_MODULE_ID}.${partialFlag}`, `flags.${MISC_MODULE_ID}.${partialFlag}`];
    return enchantmentEffect?.changes?.find((c) => keys.includes(c.key))?.value;
  }

  /**
   * Returns the selected enchantment profile for automated enchantment application.
   * To be used when disableManualEnchantmentPlacingOnUsePreItemRoll is set on the item.
   *
   * @param {MidiQOL.Workflow} workflow - The current MidiQOL workflow.
   */
  function getAutomatedEnchantmentSelectedProfile(workflow) {
    if (workflow.activity?.type !== "enchant") {
      return undefined;
    }
    const enchantmentProfile = workflow.workflowOptions?.elwinOptions?.enchantmentProfile;
    return enchantmentProfile
      ? workflow.activity?.effects.find((e) => e._id === enchantmentProfile)
      : workflow.activity?.effects?.[0];
  }

  /**
   * Applies programmatically an enchantment to the specified item.
   * @param {MidiQOL.Workflow} workflow - The current MidiQOL workflow.
   * @param {object} enchantmentEffectData - The enchantment effect data to apply.
   * @param {Item} itemToEnchant- The item to enchant.
   * @param {boolean} deleteExisting=true - Deletes any existing enchantment having workflow.activity.uuid as origin.
   * @returns Promise<{ActiveEffect5e}> The applied enchantment effect.
   */
  async function applyEnchantmentToItem(workflow, enchantmentEffectData, itemToEnchant, deleteExisting = true) {
    if (debug) {
      console.warn(`${MACRO_NAME} | applyEnchantmentToItem`, arguments);
    }
    // Removes previous enchantment if it exists
    if (deleteExisting) {
      await elwinHelpers.deleteAppliedEnchantments(workflow.activity.uuid);
    }

    // Set current activity has the origin
    enchantmentEffectData.origin = workflow.activity.uuid;
    foundry.utils.setProperty(enchantmentEffectData, "flags.dnd5e.enchantmentProfile", enchantmentEffectData._id);
    // Needed for dnd5e v6
    if (foundry.utils.isNewerVersion(game.system.version, "6.0")) {
      enchantmentEffectData.disabled = false;
      enchantmentEffectData.transfer = true;
    }

    // Add enchantment to item
    const itemCard = game.messages.get(workflow.itemCardId);
    if (!itemCard) {
      console.error(`${MACRO_NAME} | Item chat message could not be found.`, { workflow });
      return;
    }
    const effectOptions = { parent: itemToEnchant, keepOrigin: true, chatMessageOrigin: workflow.itemCardId };

    if (!itemToEnchant.testUserPermission(game.user, CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER)) {
      effectOptions.parentUuid = effectOptions.parent.uuid;
      delete effectOptions.parent;
      const effectUuid = await globalThis.elwinHelpers.socket.executeAsGM(
        "elwinHelpers.remoteCreateEnchantment",
        enchantmentEffectData,
        effectOptions,
      );
      return fromUuidSync(effectUuid);
    } else {
      return await createEnchantment(enchantmentEffectData, effectOptions);
    }
  }

  /**
   * Creates an enchantment effect on the specified item.
   *
   * @param {object} enchantmentEffectData
   * @param {object} [options] - Dnd5e enchantment options.
   * @returns Promise<ActiveEffect5e> The created enchantment effect.
   */
  async function createEnchantment(enchantmentEffectData, options) {
    if (debug) {
      console.warn(`${MACRO_NAME} | createEnchantment`, arguments);
    }
    const itemCard = game.messages.get(options.chatMessageOrigin);
    // We need set temporarely the profile just to allow the enchantment to be properly created with riders,
    // it's the only way to make it work with items that are destroyed, we cannot leave it, otherwise the drop
    // area will be displayed.
    if (itemCard) {
      foundry.utils.setProperty(itemCard, "flags.dnd5e.use.enchantmentProfile", enchantmentEffectData._id);
    }
    try {
      return await ActiveEffect.implementation.create(enchantmentEffectData, options);
    } finally {
      if (itemCard) {
        foundry.utils.setProperty(itemCard, "flags.dnd5e.use.enchantmentProfile", null);
        // Force message ui update, because it can happen that an update of the the item card occurs during the time
        // the enchantmentProfile is set, which renders the enchantmentEnricher (drop area), this forces it to be removed.
        await ui.chat.updateMessage(itemCard);
      }
    }
  }

  /**
   * Applies programmatically an enchantment to the specified item from an enchant activity different
   * than the one from the workflow.<br>
   * <b>Note:</b> This does not work with activities that belongs an item that destroys itself on empty.
   *
   * @param {MidiQOL.Workflow} workflow - The current MidiQOL workflow.
   * @param {Activity} activity - The enchant activity to which the enchantment belongs.
   * @param {object} enchantmentEffectData - The enchantment effect data to apply.
   * @param {Item} itemToEnchant- The item to enchant.
   * @param {boolean} deleteExisting=true - Deletes any existing enchantment having workflow.activity.uuid as origin.
   * @returns {Promise<ActiveEffect5e>} The applied enchantment effect.
   */
  async function applyEnchantmentToItemFromOtherActivity(
    workflow,
    activity,
    enchantmentEffectData,
    itemToEnchant,
    deleteExisting = true,
  ) {
    if (debug) {
      console.warn(`${MACRO_NAME} | applyEnchantmentToItemFromOtherActivity`, arguments);
    }
    // Removes previous enchantment if it exists
    if (deleteExisting) {
      await elwinHelpers.deleteAppliedEnchantments(activity.uuid);
    }

    // Set current activity has the origin
    enchantmentEffectData.origin = activity.uuid;
    // Needed for dnd5e v6
    if (foundry.utils.isNewerVersion(game.system.version, "6.0")) {
      enchantmentEffectData.disabled = false;
      enchantmentEffectData.transfer = true;
    }

    const effectOptions = {
      parent: itemToEnchant,
      keepOrigin: true,
      dnd5e: { enchantmentProfile: enchantmentEffectData._id, activityId: activity.id },
    };

    if (!itemToEnchant.testUserPermission(game.user, CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER)) {
      effectOptions.parentUuid = effectOptions.parent.uuid;
      delete effectOptions.parent;
      const effectUuid = await globalThis.elwinHelpers.socket.executeAsGM(
        "elwinHelpers.remoteCreateEnchantment",
        enchantmentEffectData,
        effectOptions,
      );
      return fromUuidSync(effectUuid);
    } else {
      return await createEnchantment(enchantmentEffectData, effectOptions);
    }
  }

  /**
   * Returns a list of equipped weapons for a specified actor.
   *
   * @param {Actor} sourceActor - Actor for which to list equipped weapons.
   * @returns {Item[]} A list of equipped weapons.
   */
  function getEquippedWeapons(sourceActor) {
    return (
      sourceActor?.itemTypes.weapon.filter(
        (w) =>
          w.system.equipped &&
          isWeapon(w) &&
          w.system.activities?.getByType("attack").some((a) => a.attack.type.classification === "weapon"),
      ) ?? []
    );
  }

  /**
   * Returns a list of equipped melee weapons for a specified actor.
   *
   * @param {Actor} sourceActor - Actor for which to list equipped melee weapons.
   * @returns {Item[]} A list of equipped melee weapons.
   */
  function getEquippedMeleeWeapons(sourceActor) {
    return (
      sourceActor?.itemTypes.weapon.filter(
        (w) =>
          w.system.equipped &&
          isMeleeWeapon(w) &&
          w.system.activities
            ?.getByType("attack")
            .some((a) => a.attack.type.value === "melee" && a.attack.type.classification === "weapon"),
      ) ?? []
    );
  }

  /**
   * Returns a list of equipped ranged weapons for a specified actor.
   *
   * @param {Actor} sourceActor - Actor for which to list equipped ranged weapons.
   * @returns {Item[]} A list of equipped ranged weapons.
   */
  function getEquippedRangedWeapons(sourceActor) {
    return (
      sourceActor?.itemTypes.weapon.filter(
        (w) =>
          w.system.equipped &&
          isRangedWeapon(w) &&
          w.system.activities
            ?.getByType("attack")
            .some((a) => a.attack.type.value === "ranged" && a.attack.type.classification === "weapon"),
      ) ?? []
    );
  }

  /**
   * Returns `modern` or `legacy` depending on the specified item rules version.
   *
   * @param {Item} item - The item for which to determine the rules version.
   * @returns {string} 'legacy' or 'modern' depending on the item's source rules.
   */
  function getRules(item) {
    return ["2014", ""].includes(item.system?.source?.rules ?? "") ? "legacy" : "modern";
  }

  /**
   * Cleanup hook callbacks that were registered on a workflow when its associated chat message is deleted.
   *
   * @param {object} message - The delete message.
   * @param {object} options - The delete options.
   * @param {User} user - The user deleting the message.
   */
  function handleDeleteChatMessageForRegisteredWorkflowHooks(message, options, user) {
    const workflow = WORKFLOWS.get(message.uuid);
    if (workflow) {
      cleanupRegisteredWorkflowHooks(workflow);
    }
  }

  /**
   * Cleanup hook callbacks that were registered on a workflow.
   *
   * @param {MidiQOL.Workflow} workflow - The current MidiQOL workflow.
   */
  function cleanupRegisteredWorkflowHooks(workflow) {
    const elwinHelpersHooks = foundry.utils.getProperty(workflow.workflowOptions, "elwinHelpers.hooks") ?? {};
    for (let tmpEvent of Object.keys(elwinHelpersHooks)) {
      for (let tmpMacroId of Object.keys(elwinHelpersHooks[tmpEvent])) {
        Hooks.off(tmpEvent, elwinHelpersHooks[tmpEvent][tmpMacroId]);
      }
    }
    delete foundry.utils.getProperty(workflow.workflowOptions, "elwinHelpers")?.hooks;
  }

  /**
   * Registers a callback on an event for the duration of the specified workflow.
   *
   * @param {MidiQOL.Workflow} workflow - The current MidiQOL workflow.
   * @param {string} event - Name of the event on which to hook the callback.
   * @param {function} callback - The function to be executed when the event is triggered.
   * @param {string} macroId - Identifier of the macro that registers a callback.
   */
  function registerWorkflowHook(workflow, event, callback, macroId) {
    if (!macroId) {
      // Use default, which may not always be the desired value,
      // but it's the safest value to not break existing items using this function.
      macroId = "default";
    }
    const elwinHelpersHooks = foundry.utils.getProperty(workflow.workflowOptions, "elwinHelpers.hooks") ?? {};
    if (elwinHelpersHooks[event]?.[macroId]) {
      // A hook for this event has already been registered for this workflow, remove previous
      Hooks.off(event, elwinHelpersHooks[event][macroId]);
    }
    elwinHelpersHooks[event] ??= {};
    elwinHelpersHooks[event][macroId] = Hooks.on(event, callback);
    foundry.utils.setProperty(workflow.workflowOptions, "elwinHelpers.hooks", elwinHelpersHooks);

    // Keep a reference to cleanup in case the chat message is deleted before the workflow is completed (used by delete message hook)
    WORKFLOWS.set(workflow.id, workflow);
  }

  /**
   * Updates the damage roll configuration by adding a damage bonus and or replacing the damage type of the rolls.
   *
   * @param {object} scope - The midi-qol macro calling scope.
   * @param {MidiQOL.Workflow} workflow - The current midi-qol workflow.
   * @param {object} [options] - The options to use for the updates.
   * @param {string} [options.damageBonus] - Damage bonus to be added (none added if undefined).
   * @param {DamageRollConfiguration} [options.damageBonusRoll] - Damage bonus roll to be added.
   *           If data is not provided, if will be set to the same one as the first roll config.
   *           If isCritical is not provided, if will be set to the same one as the first roll config is set.
   * @param {string} [options.newDamageType] - The new damage type to set (does nothing if undefined).
   * @param {string} [options.baseOnly] - Flag to indicate if only base damage rolls should be updated (all if undefined or false).
   * @param {string} [options.id] - Identifier of this change, this can be used to limit multiple calls, only the first will apply the changes.
   * @param {string} [options.flavor] - Text to be added under the modified roll to inform of the changes that were made.
   * @param {boolean} [options.debug] - Flag to indicate if debug information should be logged (if undefined uses the current debug value).
   */
  function updateDamageConfigBasic(scope, workflow, options = {}) {
    updateDamageConfigCustom(scope, workflow, options, (rollConfig, _, __) => {
      const updatedRollsIndexes = new Set();
      if (options.damageBonus && rollConfig.rolls[0]?.parts) {
        rollConfig.rolls[0].parts.push(options.damageBonus);
        updatedRollsIndexes.add(0);
      }
      if (options.damageBonusRoll) {
        if (options.damageBonusRoll.data === undefined && rollConfig.rolls[0]?.data) {
          options.damageBonusRoll.data = rollConfig.rolls[0].data;
        }
        if (options.damageBonusRoll.isCritical === undefined && rollConfig.rolls[0]?.isCritical != undefined) {
          options.damageBonusRoll.isCritical = rollConfig.rolls[0].isCritical;
        }
        rollConfig.rolls.push(options.damageBonusRoll);
        updatedRollsIndexes.add(rollConfig.rolls.length - 1);
      }
      if (options.newDamageType) {
        // When replacing damage types, only add flavor label on first damage roll
        replaceRollConfigDamage(rollConfig, options.newDamageType, options.baseOnly);
        updatedRollsIndexes.add(0);
      }
      return updatedRollsIndexes;
    });
  }

  /**
   * Updates the damage roll configuration by executing the specified callback function.
   *
   * @param {object} scope - The midi-qol macro calling scope.
   * @param {MidiQOL.Workflow} workflow - The current midi-qol workflow.
   * @param {object} [options] - The options to use for the updates.
   * @param {string} [options.flavor] - Text to be added under the modified roll to inform of the changes that were made.
   * @param {string} [options.id] - Identifier of this change, this can be used to limit multiple calls, only the first will apply the changes.
   * @param {boolean} [options.debug] - Flag to indicate if debug information should be logged (if undefined uses the current debug value).
   * @param {function(object, object, object):Set<number>} changeFunction - A callback to run in the 'dnd5e.preRollDamage' hook
   *            to apply changes to the damage roll config. It should returns a set of damage roll indexes for which to add the flavor label.
   */
  function updateDamageConfigCustom(scope, workflow, options = {}, changeFunction) {
    let { flavor, debug: effectiveDebug } = options;
    const itemName = scope.macroItem?.name ?? scope.macroActivity?.item.name;
    flavor ??= itemName;
    effectiveDebug ??= debug;

    Hooks.once("dnd5e.preRollDamage", (rollConfig, dialogConfig, messageConfig) => {
      if (effectiveDebug) {
        console.warn(`${itemName ?? MACRO_NAME} | dnd5e.preRollDamage`, {
          rollConfig,
          dialogConfig,
          messageConfig,
        });
      }
      if (
        options?.id &&
        foundry.utils.getProperty(workflow.workflowOptions, `elwinHelpers.damageConfig.${options.id}`)
      ) {
        // Do nothing, change was already applied
        return;
      }
      // Make sure it's the same workflow
      if (
        !elwinHelpers.isMidiHookStillValid(
          MACRO_NAME,
          "dnd5e.preRollDamageV2",
          `${itemName ?? MACRO_NAME} - Damage Config`,
          workflow,
          rollConfig.workflow,
          effectiveDebug,
        )
      ) {
        return;
      }
      if (rollConfig.subject?.uuid !== workflow.activity?.uuid) {
        if (effectiveDebug) {
          console.warn(`${itemName ?? MACRO_NAME} | dnd5e.preRollDamage damage is not from rolledActivity`, {
            rollConfig,
            dialogConfig,
            messageConfig,
          });
        }
        return;
      }
      // Call change function
      if (!changeFunction) {
        return;
      }
      const updatedIndexes = changeFunction(rollConfig, dialogConfig, messageConfig);
      if (dialogConfig.configure === false) {
        // Nothing else to do, no dialog shown
        return;
      }
      if (options?.id) {
        // Add indicator that the change was applied.
        foundry.utils.setProperty(workflow.workflowOptions, `elwinHelpers.damageConfig.${options.id}`, true);
      }

      // Register hook to add flavor text for the change.
      Hooks.once("renderDamageRollConfigurationDialog", (dialog, element) => {
        if (effectiveDebug) {
          console.warn(`${itemName ?? MACRO_NAME} | renderDamageRollConfigurationDialog`, { dialog, element });
        }
        if (options?.id) {
          // Remove indicator that the change was applied.
          foundry.utils.setProperty(workflow.workflowOptions, `elwinHelpers.damageConfig.${options.id}`, null);
        }

        // Make sure it's the same workflow
        if (
          !elwinHelpers.isMidiHookStillValid(
            MACRO_NAME,
            "renderDamageRollConfigurationDialog",
            `${itemName ?? MACRO_NAME} - Damage Bonus Flavor`,
            workflow,
            dialog.config?.workflow,
            effectiveDebug,
          )
        ) {
          return;
        }
        if (dialog.config?.subject?.uuid !== workflow.activity?.uuid) {
          if (effectiveDebug) {
            console.warn(
              `${itemName ?? MACRO_NAME} | renderDamageRollConfigurationDialog damage is not from rolledActivity`,
              { dialog, element },
            );
          }
          return;
        }
        for (let index of updatedIndexes ?? [0]) {
          const formulaLine = dialog.element.querySelector(
            `div.rolls > ul.formulas > li:nth-of-type(${index + 1}) > div.formula-line`,
          );
          const newDiv = dialog.element.ownerDocument.createElement("div");
          newDiv.innerHTML = `<span class='label'>${flavor}</span>`;
          formulaLine.after(newDiv);
          if (rollConfig.rolls[index].situational === false) {
            const situationalField = dialog.element.querySelector(
              `div.rolls > ul.formulas > li:nth-of-type(${index + 1}) > div.formula-line ~ div.form-group`,
            );
            situationalField?.classList?.add("hidden");
          }
        }
      });
    });
  }

  /**
   * Replaces the current damage roll config damage types with the value of newDamageType.
   *
   * @param {object} rollConfig - The current damage roll config.
   * @param {string} newDamageType - The new damage type to set.
   * @param {boolean} [baseOnly=false] - Flag to indicate if only base damage type should be converted.
   */
  function replaceRollConfigDamage(rollConfig, newDamageType, baseOnly = false) {
    // Change damage type of all rolls (or just base?)
    for (let roll of rollConfig.rolls ?? []) {
      if (baseOnly && !roll.base) {
        continue;
      }
      roll.options ??= {};
      roll.options.type = newDamageType;
      roll.options.types = [newDamageType];
      for (let i = 0; i < roll.parts.length; i++) {
        roll.parts[i] = getUpdatedPart(roll.parts[i]);
      }
    }
  }

  /**
   * Marks the specified UUIDs as attached to the specified token. When the token moves, the attached
   * entities, will be updated accordingly (x, y, elevation, rotation).
   *
   * @param {Token|TokenDocument} token - Token or token document on which to attach entities.
   * @param {string[]} entityUuids - Array of UUIDs of the entities to be attached to the token.
   * @returns {Promise<void>} Promise that resolves when the entities have been attached.
   */
  async function attachToToken(token, entityUuids) {
    if (debug) {
      console.warn(`${MACRO_NAME} | attachToToken`, { token, entityUuids });
    }
    const tokenDocument = token instanceof TokenDocument ? token : token.document;
    if (!tokenDocument) {
      console.error(`${MACRO_NAME} | attachToToken | Invalid token or token document`, { token });
      return;
    }
    let moduleId = WORLD_MODULE_ID;
    let attachedEntityUuids = tokenDocument.flags[moduleId]?.attached?.attachedEntityUuids ?? [];
    if (!attachedEntityUuids.length) {
      moduleId = MISC_MODULE_ID;
      attachedEntityUuids = tokenDocument.flags[moduleId]?.attached?.attachedEntityUuids ?? [];
    }
    await tokenDocument.setFlag(moduleId, "attached.attachedEntityUuids", attachedEntityUuids.concat(...entityUuids));
  }

  /**
   * Removes the specified UUIDs from the entities attached to the specified token.
   *
   * @param {Token|TokenDocument} token - Token or token document from which to detach entities.
   * @param {string[]} entityUuids - Array of UUIDs of the entities to be detached from the token.
   * @returns {Promise<void>} Promise that resolves when the entities have been detached.
   */
  async function detachFromToken(token, entityUuids) {
    if (debug) {
      console.warn(`${MACRO_NAME} | detachFromToken`, { token, entityUuids });
    }
    const tokenDocument = token instanceof TokenDocument ? token : token.document;
    if (!tokenDocument) {
      console.error(`${MACRO_NAME} | detachFromToken | Invalid token or token document`, { token });
      return;
    }
    let moduleId = WORLD_MODULE_ID;
    let attachedEntityUuids = tokenDocument.flags[moduleId]?.attached?.attachedEntityUuids ?? [];
    if (!attachedEntityUuids.length) {
      moduleId = MISC_MODULE_ID;
      attachedEntityUuids = tokenDocument.flags[moduleId]?.attached?.attachedEntityUuids ?? [];
    }
    await tokenDocument.setFlag(
      moduleId,
      "attached.attachedEntityUuids",
      attachedEntityUuids.filter((u) => !entityUuids.includes(u)),
    );
  }

  /**
   * Marks the specified UUIDs as attached to the specified template/region document.
   * When the template/region document is updated, the attached entities, will be updated accordingly (x, y, elevation, rotation).
   * <br>Note: Currently only attachments to circle templates are supported or emanation, circle and ring regions.
   *
   * @param {MeasuredTemplateDocument|RegionDocument} templateDocument - Template/region document on which to attach entities.
   * @param {string[]} entityUuids - Array of UUIDs of the entities to be attached to the template/region document.
   * @param {object} options - Attach options
   * @param {boolean} [options.sync] - Flag to indicate that when the size of the template/region changes,
   *    it must also be reflected on the attached entities in addition of the position attributes.
   *    Note: currently only synching AmbientLight is supported.
   * @returns {Promise<void>} Promise that resolves when the entities have been attached.
   */
  async function attachToTemplate(templateDocument, entityUuids, options) {
    if (debug) {
      console.warn(`${MACRO_NAME} | attachToTemplate`, { templateDocument, entityUuids });
    }
    const v14 = game.release.generation >= 14;
    if (v14) {
      if (!["emanation", "circle", "ring"].includes(templateDocument.shapes[0]?.type)) {
        // For now only support emanation, circle and ring
        console.error(`${MACRO_NAME} | Only emanation, circle and ring shapes are supported.`);
        return undefined;
      }
    } else {
      if (templateDocument?.t !== "circle") {
        // For now only support circle
        console.error(`${MACRO_NAME} | Only circle shape measured templates are supported.`);
        return;
      }
    }
    let moduleId = WORLD_MODULE_ID;
    let attachedEntityUuids = templateDocument.flags[moduleId]?.attached?.attachedEntityUuids ?? [];
    let synchedEntityUuids = templateDocument.flags[moduleId]?.attached?.synchedEntityUuids ?? [];
    if (!attachedEntityUuids.length) {
      moduleId = MISC_MODULE_ID;
      attachedEntityUuids = templateDocument.flags[moduleId]?.attached?.attachedEntityUuids ?? [];
      synchedEntityUuids = templateDocument.flags[moduleId]?.attached?.synchedEntityUuids ?? [];
    }
    await templateDocument.setFlag(moduleId, "attached", {
      attachedEntityUuids: attachedEntityUuids.concat(...entityUuids),
      synchedEntityUuids: options.sync ? synchedEntityUuids.concat(...entityUuids) : synchedEntityUuids,
    });
  }

  /**
   * Removes the specified UUIDs from the entities attached to the specified template/region document.
   *
   * @param {MeasuredTemplateDocument|RegionDocument} templateDocument - Template/region document from which to detach entities.
   * @param {string[]} entityUuids - Array of UUIDs of the entities to be detached from the template/region document.
   * @returns {Promise<void>} Promise that resolves when the entities have been detached.
   */
  async function detachFromTemplate(templateDocument, entityUuids) {
    if (debug) {
      console.warn(`${MACRO_NAME} | detachFromTemplate`, { templateDocument, entityUuids });
    }
    let moduleId = WORLD_MODULE_ID;
    let attachedEntityUuids = templateDocument.flags[moduleId]?.attached?.attachedEntityUuids ?? [];
    let synchedEntityUuids = templateDocument.flags[moduleId]?.attached?.synchedEntityUuids ?? [];
    if (!attachedEntityUuids.length) {
      moduleId = MISC_MODULE_ID;
      attachedEntityUuids = templateDocument.flags[moduleId]?.attached?.attachedEntityUuids ?? [];
      synchedEntityUuids = templateDocument.flags[moduleId]?.attached?.synchedEntityUuids ?? [];
    }
    await templateDocument.setFlag(moduleId, "attached", {
      attachedEntityUuids: attachedEntityUuids.filter((u) => !entityUuids.includes(u)),
      synchedEntityUuids: synchedEntityUuids.filter((u) => !entityUuids.includes(u)),
    });
  }

  /**
   * Enchants the specified item to change the activation type of its activities to special
   * for the specified activity types that matches its conditions, otherwise the activities are marked as automationOnly.
   *
   * @param {Item} item - The item to enchant.
   * @param {Item|Activity} source - The source of the enchantment.
   * @param {object} options - Options for the enchantment to be applied.
   * @param {string} [options.activationType] - New activation type, (default special).
   * @param {object[]} [options.changes] - Changes to apply to the source item in addition of activation type (default []).
   * @param {object[]} [options.activityRequirements] - Requirements an activity must met for its activation type to be must be changed to special,
   *     otherwise it's marked as automationOnly. (default CONFIG.DND5E.activityTypes with empty conditions).
   * @param {string} [options.activityRequirements.type] - Activity type, null or undefined for any type.
   * @param {object[]} [options.activityRequirements.conditions] - Conditions that an activity must met.
   * @param {string} [options.activityRequirements.conditions.key] - Path of the activity property to be validated.
   * @param {any} [options.activityRequirements.conditions.value] - Value which the activity property must match.
   *
   * @returns {Promise<ActiveEffect>} the created enchantment effect.
   */
  async function enchantItemTemporarily(item, source, options = {}) {
    const activationType = options.activationType ?? "special";
    const changes = options.changes ?? [];
    const activityRequirements = options.activityRequirements ?? CONFIG.DND5E.activityTypes.map((at) => ({ type: at }));
    // Change activation type to the specified one so it is not considered as its normal value
    const effectData = {
      name: source.name,
      img: "icons/magic/time/arrows-circling-green.webp",
      type: "enchantment",
      changes: [...changes],
      transfer: true,
      duration: game.release.generation >= 14 ? { expiry: "turnEnd" } : { turns: 1 },
      origin: source.uuid,
      "flags.dae.stackable": "noneName",
    };
    for (let activity of item.system.activities) {
      if (
        activityRequirements.some(
          (ar) =>
            (!ar.type || activity.type === ar.type) &&
            (!ar.conditions || ar.conditions.every((c) => foundry.utils.getProperty(activity, c.key) == c.value)),
        )
      ) {
        effectData.changes.push({
          key: `system.activities.${activity.id}.activation.type`,
          mode: CONST.ACTIVE_EFFECT_MODES.OVERRIDE,
          value: activationType,
          priority: 20,
        });
      } else if (!activity.midiProperties?.automationOnly) {
        effectData.changes.push(
          {
            key: `system.activities.${activity.id}.activation.type`,
            mode: CONST.ACTIVE_EFFECT_MODES.OVERRIDE,
            value: activationType,
            priority: 20,
          },
          {
            key: `system.activities.${activity.id}.midiProperties.automationOnly`,
            mode: CONST.ACTIVE_EFFECT_MODES.OVERRIDE,
            value: "true",
            priority: 20,
          },
        );
      }
    }
    let moduleId = game.modules.get(MISC_MODULE_ID)?.active ? MISC_MODULE_ID : WORLD_MODULE_ID;

    foundry.utils.setProperty(effectData, `flags.${moduleId}.identifier`, source.identifier);

    // Remove existing enchantments
    deleteAppliedEnchantments(source.uuid);
    const effectOptions = { parent: item, keepOrigin: true };

    return await ActiveEffect.implementation.create(effectData, effectOptions);
  }

  /**
   * Creates and attaches an ambient light source to the specified template/region document.
   * <br>Note: ambient light sources can only be attached to circle templates or enamation, circle and ring regions
   * and they are attached with the sync option true.
   *
   * @param {MeasuredTemplateDocument|RegionDocument} templateDocument - Template/Region document on which to attach an ambient light source.
   * @param {object} ambientLightData - Ambient light source data.
   * @returns Promise<AmbientLight> The created and attached ambient light source.
   */
  async function attachAmbientLightToTemplate(templateDocument, ambientLightData) {
    if (debug) {
      console.warn(`${MACRO_NAME} | attachAmbientLightToTemplate`, { templateDocument, ambientLightData });
    }
    const v14 = game.release.generation >= 14;
    if (v14) {
      if (!["emanation", "circle", "ring"].includes(templateDocument.shapes[0]?.type)) {
        // For now only support emanation, circle and ring
        console.error(`${MACRO_NAME} | Only emanation, circle and ring shapes are supported.`);
        return undefined;
      }
      // TODO set x, y, elevation, rotation here instead of caller
    } else {
      if (templateDocument?.t !== "circle") {
        // For now only support circle
        console.error(`${MACRO_NAME} | Only circle shape measured templates are supported.`);
        return undefined;
      }
    }

    if (game.user.isGM) {
      // Make ambient light dependent on template/region
      foundry.utils.setProperty(ambientLightData, "flags.dnd5e.dependentOn", templateDocument.uuid);
      const [lightSource] = await canvas.scene.createEmbeddedDocuments("AmbientLight", [ambientLightData]);
      await attachToTemplate(templateDocument, [lightSource.uuid], { sync: true });
      return lightSource;
    } else {
      const lightSourceUuid = await globalThis.elwinHelpers.socket.executeAsGM(
        "elwinHelpers.remoteAttachAmbientLightToTemplate",
        templateDocument.uuid,
        ambientLightData,
      );
      return fromUuidSync(lightSourceUuid);
    }
  }

  /**
   * Stabilizes an actor by applying the stable status effect and setting death saves successes and failures to 0.
   * The stable effect is removed when the actor is healed, damaged or expires after 1-4 hours.
   * When the target is healed or expires, the unconscious status effect is also removed, and when it expires the target also regains 1 HP.
   *
   * @param {Actor} actor - The actor to stabilize.
   * @param {Activity|Item} source - The activity or item causing the stabilization.
   * @returns {Promise<void>} Promise that resolves when the actor has been stabilized.
   */
  async function stabilize(actor, source) {
    // TODO revise to use MidiQOL generic action instead...
    if (!actor) {
      return;
    }
    await socketlib.modules.get("dae")?.executeAsGM("_updateActor", {
      actorUuid: actor.uuid,
      updates: { "system.attributes.death.success": 0, "system.attributes.death.failures": 0 },
    });
    const effect = await ActiveEffect.implementation.fromStatusEffect("stable");
    if (!effect) {
      console.error(`${MACRO_NAME} | Stable status effect not found in CONFIG.statusEffects.`);
      return;
    }
    const effectData = effect.toObject();
    // Add macro to be called add when the effect is deleted
    effectData.changes.push({
      key: "macro.execute",
      mode: CONST.ACTIVE_EFFECT_MODES.CUSTOM,
      value: "function.elwinHelpers.stableConditionExpiration",
      priority: 20,
    });
    effectData.origin = source?.uuid;
    // Make the effect end when the target is damaged or healed
    foundry.utils.setProperty(effectData, "flags.dae", { showIcon: true, specialDuration: ["isHealed", "isDamaged"] });
    // End the effect after 1-4 hours
    const duration = await new Roll("1d4").roll();
    effectData.duration = { seconds: duration.total * 60 * 60 };

    await MidiQOL.createEffects({ actorUuid: actor.uuid, effects: [effectData], options: { keepId: true } });
  }

  /**
   * Handles expiration of the stable condition.
   * The stable effect is removed when the actor is healed, damaged or expires after 1-4 hours.
   * When the target is healed or expires, the unconscious status effect is also removed, and when it expires the target also regains 1 HP.
   *
   * @param {object} options - Paramaters for the stabilize function, same as expected by a midi macro call or DAE macro call.
   * @param {object[]} options.args - The arguments passed to the macro
   * @param {Actor} options.actor - The actor doing the stabilization.
   * @param {object} options.scope - The scope of the macro call.
   * @returns {Promise<void>} Promise that resolves when the stable condition expiration has been handled.
   */
  async function stableConditionExpiration({ args, actor, scope }) {
    if (args[0] === "off") {
      if (
        ["midi-qol:isHealed", "times-up:expired", "duration-expired:updateWorldTime"].includes(
          scope.lastArgValue["expiry-reason"],
        )
      ) {
        if (
          scope.lastArgValue["expiry-reason"] === "times-up:expired" ||
          scope.lastArgValue["expiry-reason"] === "duration-expired:updateWorldTime"
        ) {
          // Give one HP
          await actor.update({ "system.attributes.hp.value": actor.system.attributes.hp.value + 1 });
        }
        await actor.toggleStatusEffect("unconscious", { active: false });
      }
    }
  }

  /**
   * Returns the item data for the specified item attributes, it looks first in the world's items, then in a MISC compendium.
   *
   * @param {string} rules - Rules version (legacy or modern).
   * @param {string} itemType - The item type of the item to find.
   * @param {string} identifier - The identifier of the item to find.
   * @param {object} options - The options to use for the search.
   * @param {string} [options.type] - The system type of the item to find.
   * @param {string} [options.subtype] - The system subtype of the item to find.
   * @param {string} [options.basePackageName] - The base package name of the compendium to search (may be modified depending on the rules of the sourceItem).
   * @param {string} [options.uuid] - The UUID of the item to find. If provided, the search will be done directly with the UUID without looking at item type, identifier, rules or compendium.
   * @returns {Promise<object|null>} An item data for the specified item attributes or null if none found.
   */
  async function getItemData(rules, itemType, identifier, { type, subtype, basePackageName, uuid } = {}) {
    // Lookup in world items
    let item = game.items.find(
      (i) =>
        i.type === itemType &&
        (!type || i.system.type?.value === type) &&
        (!subtype || i.system.subtype?.value === subtype) &&
        i.identifier === identifier &&
        elwinHelpers.getRules(i) === rules,
    );
    if (debug) {
      console.warn(`${MACRO_NAME} | ${identifier} from world items: `, item);
    }
    // Lookup wiht UUID
    if (!item && uuid) {
      item = await fromUuid(uuid);
      if (debug) {
        console.warn(`${MACRO_NAME} | ${identifier} from UUID ${uuid}: `, item);
      }
    }
    if (!item) {
      const compendiumIndex = await game.packs
        .get(`${MISC_MODULE_ID}.${basePackageName ?? "misc-items"}${rules === "legacy" ? "" : "-2024"}`)
        .getIndex({ fields: ["system.type", "system.source"] });
      const itemUuid = compendiumIndex.find(
        (id) =>
          id.type === itemType &&
          (!type || id.system.type?.value === type) &&
          (!subtype || id.system.type?.subtype === subtype) &&
          id.system.identifier === identifier &&
          elwinHelpers.getRules(id) === rules,
      )?.uuid;
      if (itemUuid) {
        item = await fromUuid(itemUuid);
      }
      if (debug) {
        console.warn(
          `${MACRO_NAME} | ${identifier} from MISC compendium ${basePackageName ?? "misc-items"}${rules === "legacy" ? "" : "-2024"}: `,
          item,
        );
      }
    }
    if (item) {
      return item.toObject();
    }
    return null;
  }

  /**
   * Retrieves the item from which the specified active effect originates.
   * @param {ActiveEffect} effect - The active effect for which to find the origin item.
   * @returns {Item|undefined} the origin item or undefined if not found.
   */
  function getOriginItemSync(effect) {
    // TODO dndv6 support system.origin instead of origin
    let origin = fromUuidSync(effect?.origin, { strict: false });
    if (!origin) {
      return undefined;
    }
    if (origin instanceof Item) {
      return origin;
    }
    if (origin.item) {
      return origin.item;
    }
    if (origin.parent instanceof Item) {
      return origin.parent;
    }
    origin = fromUuidSync(origin.origin, { strict: false });
    if (origin instanceof Item) {
      return origin;
    }
    return undefined;
  }

  /**
   * Replaces damage types contained in the specified part with newDamageType.
   *
   * @param {string} part - Damage part to be updated.
   * @param {string} newDamageType - The new damage type to set.
   * @returns {string} new damage part with damage types updated.
   */
  function getUpdatedPart(part, newDamageType) {
    if (!part) {
      return part;
    }
    let newPart = part;
    newPart = newPart.replace(/(\[)([^\]]+)(\])/g, `$1${newDamageType}$3`);
    return newPart;
  }

  /**
   * Utility dialog to select an item from a list of items.
   *
   * @example
   * const items = _token.actor.itemTypes.weapon;
   * const selectedItem = await ItemSelectionDialog.createDialog("Select a Weapon", items, items?.[0]);
   */
  class ItemSelectionDialog extends foundry.applications.api.DialogV2 {
    /** @inheritDoc */
    static DEFAULT_OPTIONS = {
      classes: ["dialog", "dnd5e2", "elwin-dialog", "themed"],
    };

    /**
     * Returns the html content for the dialog generated using the specified values.
     *
     * @param {Item[]} items - List of items
     * @param {Item} defaultItem - Default item, if null or not part of items, the first one is used.
     *
     * @returns {string} the html content to display in the dialog.
     */
    static getContent(items, defaultItem) {
      if (!defaultItem || !items.find((t) => t.id === defaultItem?.id)) {
        defaultItem = items[0];
      }
      let itemContent = "";
      for (let item of items) {
        if (!item?.id) {
          continue;
        }
        const ctx = {};
        ctx.selected = defaultItem && defaultItem.id === item.id ? " checked" : "";
        if (item.system.attunement) {
          ctx.attunement = item.system.attuned
            ? {
                cls: "active",
                tooltip: game.i18n.localize("DND5E.AttunementAttuned"),
              }
            : {
                cls: "",
                tooltip: game.i18n.localize(CONFIG.DND5E.attunementTypes[item.system.attunement]),
              };
        }
        if ("equipped" in item.system) {
          ctx.equip = {
            cls: item.system.equipped ? "active" : "",
            tooltip: game.i18n.localize(item.system.equipped ? "DND5E.Equipped" : "DND5E.Unequipped"),
          };
        }
        ctx.quantity = item.type === "consumable" ? `[${item.system.quantity}]` : "";
        ctx.subtitle = [item.system.type?.label, item.isActive ? item.labels.activation : null].filterJoin(" &bull; ");
        ctx.tags =
          item.labels.properties
            ?.filter((prop) => prop.icon)
            .map((prop) => `<span aria-label="${prop.label}"><dnd5e-icon src="${prop.icon}"></dnd5e-icon></span>`)
            .join(" ") ?? "";

        itemContent += `
      <li class="item">
      <div class="item-row">
        <input id="radio-${item.id}" type="radio" name="itemChoice" value="${item.id}"${ctx.selected}/>
        <label for="radio-${item.id}">
          <div class="item-name">
            <img class="item-image gold-icon" src="${item.img}" alt="${item.name}">
            <div class="name name-stacked">
              <span class="title">${item.name}${ctx.quantity}</span>
              <span class="subtitle">${ctx.subtitle}</span>
            </div>
            <div class="tags">
              ${ctx.tags}
            </div>
          </div>
          <div class="item-detail item-controls" style="padding-right: 0px;">
      `;
        if (ctx.attunement) {
          itemContent += `
            <a class="item-control ${ctx.attunement.cls}" data-tooltip="${ctx.attunement.tooltip}" aria-label="${ctx.attunement.tooltip}" aria-disabled="false">
              <i class="fa-solid fa-sun"></i>
            </a>
        `;
        }
        if (ctx.equip) {
          itemContent += `
            <a class="item-control ${ctx.equip.cls}" data-tooltip="${ctx.equip.tooltip}" aria-label="${ctx.equip.tooltip}" aria-disabled="false">
              <i class="fa-solid fa-shield-halved"></i>
            </a>
        `;
        }
        itemContent += `
          </div>
        </label>
      </div>
      </li>
      `;
      }
      const content = `
    <style>
      .scrollable-list-container {
        max-height: 300px; /* Set a maximum height */
        overflow-y: auto;  /* Add vertical scrollbar when content overflows */
        position: relative;
      }

      .scrollable-list-container ol {
        list-style: none; /* Remove default bullet points */
      }

      /* Override dnd5e dialog css */
      .dnd5e2.elwin-dialog .window-header .window-title {
        visibility: visible; 
      }

      /* Override dnd5e dialog css */
      .dnd5e2.elwin-dialog .window-content {
        overflow-y: inherit;
      }

      .dnd5e2 .items-section .item-row input {
        opacity: 0;
        position: absolute;
        z-index: -1;
      }

      .dnd5e2 .items-section .item-row label {
        display: flex;
        flex-direction: row;
        flex-grow: 1;
        align-items: stretch;
      }

      .dnd5e2 .items-section [type=radio]:checked + label {
        outline: 3px solid #f00;
      }
    </style>

    <div class="scrollable-list-container">
      <ol class="items-section unlist" style="margin: 4px;">
        ${itemContent}
      </ol>
    </div>
      `;
      const divContent = document.createElement("div");
      divContent.innerHTML = content;
      return divContent;
    }

    /**
     * A helper constructor function which displays the item selection dialog.
     *
     * @param {string} title - The title to display.
     * @param {Item[]} items - List of items from which to select an item.
     * @param {Item} defaultItem - If specified, item to be selected by default,
     *                                if null or not part of items, the first one is used.
     *
     * @returns {Promise<Item|null>}  Resolves with the selected item, if any.
     */
    static createDialog(title, items, defaultItem) {
      if (!(items?.length > 0)) {
        return null;
      }
      return ItemSelectionDialog.wait({
        window: { title },
        classes: [`theme-${game.settings.get("core", "uiConfig")?.colorScheme?.aplications ?? "dark"}`],
        content: this.getContent(items, defaultItem),
        modal: true,
        rejectClose: false,
        buttons: [
          {
            action: "select",
            label: "Select",
            icon: "fas fa-check",
            default: true,
            callback: (_, button, __) => {
              const selectedItemId = button.form.elements.itemChoice.value;
              return items.find((i) => i.id === selectedItemId);
            },
          },
        ],
      });
    }
  }

  // Export class
  if (depReqFulfilled) {
    exportIdentifier("elwinHelpers.ItemSelectionDialog", ItemSelectionDialog);
  }

  /**
   * Utility dialog to select a token from a list of tokens.
   *
   * @example
   * const targets = game.canvas.tokens.placeables;
   * const selectedTarget = await TokenSelectionDialog.createDialog("Select Target", targets, targets?.[0]);
   */
  class TokenSelectionDialog extends foundry.applications.api.DialogV2 {
    /**
     * Returns the html content for the dialog generated using the specified values.
     *
     * @param {Token[]} tokens - List of tokens
     * @param {Token} defaultToken - Default token, if null or not part of tokens, the first one is used.
     *
     * @returns {string} the html content to display in the dialog.
     * @returns {Promise<HTMLElement>} the html content to display in the dialog.
     */
    static async getContent(tokens, defaultToken) {
      let tokenContent = "";
      if (!defaultToken || !tokens.find((t) => t.id === defaultToken?.id)) {
        defaultToken = tokens[0];
      }
      for (let token of tokens) {
        if (!token?.id) {
          continue;
        }
        const selected = defaultToken && defaultToken.id === token.id ? " checked" : "";
        const tokenImg = await getTokenImage(token);
        const tokenName = MidiQOL.getTokenPlayerName(token, true);
        tokenContent += `<li><div class="token-row">
        <input id="radio-${token.id}" type="radio" name="token" value="${token.id}"${selected} />
        <label class="radio-label" for="radio-${token.id}">
          <img id="${token.document.uuid}" src="${tokenImg}" style="border:0px; width: 50px; height:50px;">
        ${tokenName}
      </label></div></li>`;
      }

      let content = `
    <style>
      .scrollable-list-container {
        max-height: 300px; /* Set a maximum height */
        overflow-y: auto;  /* Add vertical scrollbar when content overflows */
        position: relative;
      }

      .selectToken .form-group {
        display: flex;
        flex-wrap: wrap;
        width: 100%;
        align-items: flex-start;
      }

      .selectToken .unlist {
        list-style: none;
        padding: 0;
        margin: 0;
      }

      .selectToken .token-row {
        flex-grow: 1; 
      }

      .selectToken .token-row .radio-label {
        display: flex;
        flex-direction: row;
        align-items: center;
        margin: 4px;
        text-align: center;
        justify-items: center;
        flex: 1 0 25%;
        line-height: normal;
      }

      .selectToken .token-row input {
        opacity: 0;
        position: absolute;
        z-index: -1;
      }

      .selectToken .token-row img {
        border: 0px;
        width: 50px;
        height: 50px;
        flex: 0 0 50px;
        margin-right: 3px;
        cursor: pointer;
      }

      .selectToken .token-row [type=radio]:checked + label img {
        outline: 3px solid #f00;
      }
    </style>
    
    <div class="selectToken">
      <div class="form-group scrollable-list-container" id="tokens">
      <ol class="unlist">
          ${tokenContent}
      </ol>
      </div>
    </div>
`;
      const divContent = document.createElement("div");
      divContent.innerHTML = content;
      return divContent;
    }

    /** @inheritdoc */
    _onRender(_, __) {
      if (canvas) {
        let imgs = this.element.getElementsByTagName("img");
        for (let i of imgs) {
          i.style.border = "none";
          i.closest(".radio-label").addEventListener("click", async function () {
            const token = getToken(i.id);
            //@ts-expect-error .ping
            if (token) await canvas?.ping(token.center);
          });
          i.closest(".radio-label").addEventListener("mouseover", function () {
            const token = getToken(i.id);
            if (token) {
              //@ts-expect-error .ping
              token.hover = true;
              token.refresh();
            }
          });
          i.closest(".radio-label").addEventListener("mouseout", function () {
            const token = getToken(i.id);
            if (token) {
              //@ts-expect-error .ping
              token.hover = false;
              token.refresh();
            }
          });
        }
      }
    }

    /**
     * A helper constructor function which displays the token selection dialog.
     *
     * @param {string} title - The title to display.
     * @param {Token5e[]} tokens - List of tokens from which to select a token.
     * @param {Token5e} defaultToken - If specified, token to be selected by default,
     *                                 if null or not part of tokens, the first one is used.
     *
     * @returns {Promise<Token5e|null>}  Resolves with the selected token, if any.
     */
    static async createDialog(title, tokens, defaultToken) {
      if (!(tokens?.length > 0)) {
        return null;
      }
      const content = await this.getContent(tokens, defaultToken);
      return TokenSelectionDialog.wait({
        window: { title },
        content,
        rejectClose: false,
        buttons: [
          {
            action: "ok",
            label: "Select",
            icon: "fas fa-check",
            default: true,
            callback: (_, button, __) => {
              const selectedTokenId = button.form.elements.token.value;
              return tokens.find((t) => t.id === selectedTokenId);
            },
          },
        ],
      });
    }
  }

  // Export class
  if (depReqFulfilled) {
    exportIdentifier("elwinHelpers.TokenSelectionDialog", TokenSelectionDialog);
  }

  /**
   * Returns the numeric value of the specified actor's size value.
   *
   * @param {Actor} actor actor for which to get the size value.
   *
   * @returns {number} the numeric value of the specified actor's size value.
   */
  function getActorSizeValue(actor) {
    return getSizeValue(actor?.system?.traits?.size ?? "med");
  }

  /**
   * Returns the numeric value of the specified size.
   *
   * @param {string} size  the size name for which to get the size value.
   *
   * @returns {number} the numeric value of the specified size.
   */
  function getSizeValue(size) {
    return CONFIG.DND5E.actorSizes[size ?? "med"]?.numerical;
  }

  /**
   * Helper function to create a simple dialog with labeled buttons and associated data.
   *
   * @param {object} data - The dialog's data.
   * @param {{action: string, label: string, value: object}[]} [data.buttons] - Buttons to be displayed in the dialog.
   * @param {string} [data.title] - Dialog's title.
   * @param {string} [data.content] - Dialog's html content.
   * @param {object} [data.options] - Dialog's options.
   * @param {string} [direction = 'row'] - Controls layout direction of the dialog's buttons. 'column' or 'row' accepted.
   *
   * @returns Promise<{object}> the value associated to the selected button.
   */
  async function buttonDialog(data, direction) {
    const buttons = [];

    data.buttons.forEach((button) => {
      buttons.push({
        action: button.action ?? button.label,
        label: button.label,
        callback: () => button.value,
      });
    });

    return await foundry.applications.api.DialogV2.wait({
      window: { title: data.title ?? "", position: { height: "100%" } },
      content: data.content ?? "",
      rejectClose: false,
      buttons,
      render: (_, dialog) => {
        const footer = dialog.element.querySelector("footer");
        footer.style["flex-direction"] = direction;
      },
      options: data.options ?? {},
    });
  }

  /**
   * Helper function to create a simple remote dialog with labeled buttons and associated data displayed to the specified user.
   *
   * @param {object} data - The dialog's data.
   * @param {{label: string, value: object}[]} [data.buttons] - Buttons to be displayed in the dialog.
   * @param {string} [data.title] - Dialog's title.
   * @param {string} [data.content] - Dialog's html content.
   * @param {object} [data.options] - Dialog's options.
   * @param {string} [direction = 'row'] - Controls layout direction of the dialog's buttons. 'column' or 'row' accepted.
   *
   * @returns Promise<{object}> the value associated to the selected button.
   */
  async function remoteButtonDialog(userId, data, direction) {
    return globalThis.elwinHelpers.socket.executeAsUser("elwinHelpers.remoteButtonDialog", userId, data, direction);
  }

  /**
   * Returns the intersection point on the target token between the source token and target token and the ray used to compute the intersection.
   * The possible segments are computed using the same algo as MidiQOL uses to compute attack distances.
   *
   * @param {Token|TokenDocument} source - The source token or token document.
   * @param {Token|TokenDocument} target - The target token or token document.
   *
   * @returns {{point: {x: number, y: number}, segment:{x: number, y: number}[]}} the intersection point between the source token and target token and the ray used to compute the intersection.
   */
  function getAttackSegment(source, target) {
    // TODO revise to use v14 functions
    if (!canvas || !canvas.scene || !canvas.grid || !canvas.dimensions) {
      return undefined;
    }
    const sourceToken = source instanceof TokenDocument ? source.object : source;
    const targetToken = target instanceof TokenDocument ? target.object : target;
    if (!sourceToken || !targetToken) {
      return undefined;
    }

    const segments = getDistanceSegments(sourceToken, targetToken, true);
    if (debug) {
      console.warn(`${MACRO_NAME} | getAttackSegment (getDistanceSegments)`, {
        sourceToken,
        targetToken,
        segments,
      });
    }
    if (segments.length === 0) {
      return undefined;
    }
    const segmentDistances = simpleMeasureDistances(segments, { gridSpaces: true });
    if (MidiQOL.configSettings()?.optionalRules.distanceIncludesHeight) {
      const heightDifference = calculateTokeHeightDifference(sourceToken, targetToken);
      segmentDistances.forEach(
        (distance, index, arr) => (arr[index] = getDistanceAdjustedByVerticalDist(distance, heightDifference)),
      );
    }
    if (debug) {
      console.warn(`${MACRO_NAME} | getAttackSegment (simpleMeasureDistances)`, {
        segments,
        segmentDistances,
      });
    }
    const idxShortestSegment = segmentDistances.indexOf(Math.min(...segmentDistances));
    if (idxShortestSegment < 0) {
      return undefined;
    }
    const targetRect = new PIXI.Rectangle(targetToken.x, targetToken.y, targetToken.w, targetToken.h).getBounds();
    const targetSegment = segments[idxShortestSegment];
    const intersectSegments = targetRect.segmentIntersections(targetSegment[0], targetSegment[1]);
    if (debug) {
      console.warn(`${MACRO_NAME} | getAttackSegment (insersectSegments)`, {
        targetRect,
        targetSegment,
        intersectSegments,
      });
    }
    if (!intersectSegments?.length) {
      return undefined;
    }
    return { point: intersectSegments[0], segment: targetSegment };
  }

  /**
   * Get the distance segments between two objects. Based on midi-qol code used in getDistance.
   *
   * @param {Token} t1 - The first token.
   * @param {Token} t2 - The second token.
   * @param {boolean} wallBlocking - Whether to consider walls as blocking.
   *
   * @return {{x: number, y: number}[][]} an array of segments representing the distance between the two tokens.
   */
  function getDistanceSegments(t1, t2, wallBlocking = false) {
    // TODO revise to use v14 functions
    const actor = t1.actor;
    const ignoreWallsFlag = foundry.utils.getProperty(actor, "flags.midi-qol.ignoreWalls");
    if (ignoreWallsFlag) {
      wallBlocking = false;
    }

    const t1StartX = t1.document.width >= 1 ? 0.5 : t1.document.width / 2;
    const t1StartY = t1.document.height >= 1 ? 0.5 : t1.document.height / 2;
    const t2StartX = t2.document.width >= 1 ? 0.5 : t2.document.width / 2;
    const t2StartY = t2.document.height >= 1 ? 0.5 : t2.document.height / 2;

    let x, x1, y, y1;
    let segments = [];
    for (x = t1StartX; x < t1.document.width; x++) {
      for (y = t1StartY; y < t1.document.height; y++) {
        const origin = new PIXI.Point(
          //        ...canvas.grid.getCenter(
          Math.round(t1.document.x + canvas.dimensions.size * x),
          Math.round(t1.document.y + canvas.dimensions.size * y),
          //       )
        );
        for (x1 = t2StartX; x1 < t2.document.width; x1++) {
          for (y1 = t2StartY; y1 < t2.document.height; y1++) {
            const dest = new PIXI.Point(
              //            ...canvas.grid.getCenter(
              Math.round(t2.document.x + canvas.dimensions.size * x1),
              Math.round(t2.document.y + canvas.dimensions.size * y1),
              //          )
            );
            const segment = [origin, dest];
            if (wallBlocking) {
              const collisionCheck = CONFIG.Canvas.polygonBackends.move.testCollision(origin, dest, {
                mode: "any",
                type: "move",
              });
              if (debug) {
                console.warn(`${MACRO_NAME} | getDistanceSegments`, { segment, collisionCheck });
              }
              if (collisionCheck) {
                continue;
              }
            }
            segments.push(segment);
          }
        }
      }
    }
    return segments;
  }

  /**
   * Based on midi-qol measureDistances function.
   * Measure distances for given segments with optional grid spaces.
   *
   * @param {{x: number, y: number}[][]} segments - Array of segments to measure distances for.
   * @param {object} options - Optional object with grid spaces configuration.
   *
   * @return {number[]} Array of distances for each segment.
   */
  function simpleMeasureDistances(segments, options = {}) {
    // TODO revise to use v14 functions
    return segments.map((s) => {
      const result = canvas.grid.measurePath(s);
      return !options.gridSpaces ? result.euclidean : result.distance;
    });
  }

  /**
   * Calculate the height difference between two tokens based on their elevation and dimensions.
   *
   * @param {Token} t1 - The first token.
   * @param {Token} t2 - The second token.
   *
   * @return {number} the height difference between the two tokens
   */
  function calculateTokeHeightDifference(t1, t2) {
    // TODO revise to use v14 functions
    const t1Elevation = t1.document.elevation ?? 0;
    const t2Elevation = t2.document.elevation ?? 0;
    const t1TopElevation =
      t1Elevation + Math.max(t1.document.height, t1.document.width) * (canvas?.dimensions?.distance ?? 5);
    const t2TopElevation =
      t2Elevation + Math.min(t2.document.height, t2.document.width) * (canvas?.dimensions?.distance ?? 5); // assume t2 is trying to make itself small

    let heightDifference = 0;
    if (
      (t2Elevation > t1Elevation && t2Elevation < t1TopElevation) ||
      (t1Elevation > t2Elevation && t1Elevation < t2TopElevation)
    ) {
      //check if bottom elevation of each token is within the other token's elevation space, if so make the height difference 0
      heightDifference = 0;
    } else if (t1Elevation < t2Elevation) {
      // t2 above t1
      heightDifference = Math.max(0, t2Elevation - t1TopElevation) + (canvas?.dimensions?.distance ?? 5);
    } else if (t1Elevation > t2Elevation) {
      // t1 above t2
      heightDifference = Math.max(0, t1Elevation - t2TopElevation) + (canvas?.dimensions?.distance ?? 5);
    }

    return heightDifference;
  }

  /**
   * Returns the total measured distance for the specified horizDistance and vertDistance.
   *
   * @param {number} horizDistance - Horizontal distance.
   * @param {number} vertDistance - Vertical distance.
   *
   * @returns {number} the total measured distance including the vertical distance.
   */
  function getDistanceAdjustedByVerticalDist(horizDistance, vertDistance) {
    // TODO revise to use v14 functions
    const rule = canvas.grid.diagonalRule;
    let distance = horizDistance;
    if (["555", "5105"].includes(rule)) {
      let nd = Math.min(horizDistance, vertDistance);
      let ns = Math.abs(horizDistance - vertDistance);
      distance = nd + ns;
      let dimension = canvas?.dimensions?.distance ?? 5;
      if (rule === "5105") {
        distance = distance + Math.floor(nd / 2 / dimension) * dimension;
      }
    } else {
      distance = Math.sqrt(vertDistance * vertDistance + horizDistance * horizDistance);
    }
    return distance;
  }

  /**
   * Returns the position where to move the token so its border is next to the specified point.
   *
   * @param {Token|TokenDocument} token - The token or token document to be moved.
   * @param {{x: number, y: number}} point - The point next to which to move the token.
   * @param {object} options - Options
   * @param {boolean} [options.snapToGrid] - If the the returned position will be snapped to grid or not.
   *
   * @returns {{x: number, y: number}} the position where to move the token so its border is next to the specified point.
   */
  function getMoveTowardsPosition(token, point, options = { snapToGrid: true }) {
    const tokenObj = token instanceof TokenDocument ? token.object : token;
    if (!tokenObj) {
      if (debug) {
        console.warn(`${MACRO_NAME} | getMoveTowardsPosition no token object found`, { token });
      }
      return undefined;
    }
    const moveTowardsRay = new foundry.canvas.geometry.Ray(tokenObj.center, point);
    const tokenIntersects = tokenObj.bounds.segmentIntersections(moveTowardsRay.A, moveTowardsRay.B);
    if (!tokenIntersects?.length) {
      if (debug) {
        console.warn(`${MACRO_NAME} | getMoveTowardsPosition no segmentIntersections found`, {
          tokenBounds: tokenObj.bounds,
          moveTowardsRay,
        });
      }
      return undefined;
    }
    const centerToBounds = new foundry.canvas.geometry.Ray(moveTowardsRay.A, tokenIntersects[0]);

    const rayToCenter = foundry.canvas.geometry.Ray.towardsPoint(
      moveTowardsRay.A,
      moveTowardsRay.B,
      moveTowardsRay.distance - centerToBounds.distance,
    );
    const tokenPos = { x: rayToCenter.B.x - tokenObj.w / 2, y: rayToCenter.B.y - tokenObj.h / 2 };
    let tokenPosSnapped = undefined;
    if (options?.snapToGrid && canvas.grid.type !== CONST.GRID_TYPES.GRIDLESS) {
      const isTiny = tokenObj.document.width < 1 && tokenObj.document.height < 1;
      const mode = canvas.grid.isHexagonal
        ? CONST.GRID_SNAPPING_MODES.CORNER
        : isTiny
          ? CONST.GRID_SNAPPING_MODES.EDGE_MIDPOINT
          : CONST.GRID_SNAPPING_MODES.CORNER;
      tokenPosSnapped = canvas.grid.getSnappedPoint(tokenPos, { mode }, { token: tokenObj });
    }
    if (debug) {
      console.warn(`${MACRO_NAME} | getMoveTowardsPosition`, { tokenPos, tokenPosSnapped });
    }
    return tokenPosSnapped ? tokenPosSnapped : tokenPos;
  }

  /**
   * Returns a position near the specified destPos where the specified token can be moved.
   * There must be no collision betwen the token current position and the token destination position,
   * if the destination position is occupied an altenative position can be returned but there must be no
   * collision between the initial destination position and the new proposed one.
   * An unoccupied space will be prioritized over an occupied one. If a nearToken is specified
   * the position returned must be adjacent to this token.
   *
   * @param {Token|TokenDocument} token - The token or token document for which to find a space where it could be moved.
   * @param {{x: number, y: number}} destPos - The token's tentative destination position.
   * @param {Token|TokenDocument} nearToken - If defined, the final position of the token must be adjacent to this token.
   *
   * @returns {{pos: {x: number, y: number}, occupied: boolean}} the token's preferred final destination with a flag to indicate if its already occupied by another token.
   */
  function findMovableSpaceNearDest(token, destPos, nearToken) {
    // TODO revise to use v14 functions
    const tokenObj = token instanceof TokenDocument ? token.object : token;
    if (!tokenObj) {
      if (debug) {
        console.warn(`${MACRO_NAME} | findMovableSpaceNearDest no token object found`, { token });
      }
      return undefined;
    }
    const nearTokenObj = nearToken instanceof TokenDocument ? nearToken.object : nearToken;
    const tokenInitialDestBounds = new PIXI.Rectangle(destPos.x, destPos.y, tokenObj.w, tokenObj.h).getBounds();
    if (tokenObj.checkCollision(tokenInitialDestBounds.center, { type: "move", mode: "any" })) {
      if (debug) {
        console.warn(`${MACRO_NAME} | findMovableSpaceNearDest (wall collision initial destination)`, {
          tokenCenterPos: tokenObj.center,
          tokenDestCenterPos: tokenInitialDestBounds.center,
          wallCollision: true,
        });
      }
      return undefined;
    }

    const size = Math.max(tokenObj.document.width, tokenObj.document.height);
    const isTiny = size < 1;
    let mode = 0;
    let gridIncrement = 1;
    let gridDistance = size;
    if (canvas.grid.type !== CONST.GRID_TYPES.GRIDLESS) {
      mode = canvas.grid.isHexagonal
        ? CONST.GRID_SNAPPING_MODES.CORNER
        : isTiny
          ? CONST.GRID_SNAPPING_MODES.EDGE_MIDPOINT
          : CONST.GRID_SNAPPING_MODES.CORNER;
      gridIncrement = canvas.grid.isHexagonal || !isTiny ? 1 : size;
      gridDistance = isTiny ? 1 : size;
    }

    const posGen = nearbyPositionsGenerator(destPos, gridIncrement, gridDistance);

    let nearTokenShape = undefined;
    if (nearTokenObj) {
      if (canvas.grid.isHexagonal) {
        // Use padded poly otherwise overlaps does not work for certain adjacent grid spaces.
        const points = canvas.grid.getBorderPolygon(
          nearTokenObj.document.width,
          nearTokenObj.document.height,
          CONFIG.Canvas.objectBorderThickness,
        );
        nearTokenShape = new PIXI.Polygon(points).translate(nearTokenObj.x, nearTokenObj.y);
      } else {
        nearTokenShape = nearTokenObj.bounds;
      }
    }

    const quadtree = canvas.tokens.quadtree;
    let collisionTest = (o, r) => o.t.id !== tokenObj.id && o.r.intersects(r);
    if (canvas.grid.isHexagonal) {
      collisionTest = (o, _) => {
        if (o.t.id === tokenObj.id) {
          return false;
        }
        const points = canvas.grid.getBorderPolygon(
          o.t.document.width,
          o.t.document.height,
          -CONFIG.Canvas.objectBorderThickness,
        );
        const currentTokenShape = new PIXI.Polygon(points).translate(o.t.x, o.t.y);
        return currentTokenShape.overlaps(tokenObj.testCollisitionShape);
      };
    }
    let testIter = null;
    const unoccupiedDestinations = [];
    const occupiedDestinations = [];

    while (!(testIter = posGen.next()).done) {
      const testPos = testIter.value;
      const testPosSnapped = canvas.grid.getSnappedPoint(testPos, { mode }, { token: tokenObj });
      let adjTargetShape;
      let adjTargetForNeighborTestShape;

      if (canvas.grid.isHexagonal) {
        if (isTiny) {
          // For Tiny in hex grid we use a complete grid space to test touches near token
          const tmpPos = canvas.grid.getSnappedPoint({ testPos }, { mode });
          const tmpPoints = canvas.grid.getBorderPolygon(1, 1, 0);
          adjTargetForNeighborTestShape = new PIXI.Polygon(tmpPoints).translate(tmpPos.x, tmpPos.y);
        }
        const points = canvas.grid.getBorderPolygon(tokenObj.document.width, tokenObj.document.height, 0);
        adjTargetShape = new PIXI.Polygon(points).translate(testPosSnapped.x, testPosSnapped.y);
      } else {
        adjTargetShape = new PIXI.Rectangle(testPosSnapped.x, testPosSnapped.y, tokenObj.w, tokenObj.h).getBounds();
      }

      const paddedAdjTargetShape = adjTargetShape.clone().pad(-CONFIG.Canvas.objectBorderThickness);
      const paddedAdjTargetBounds =
        paddedAdjTargetShape instanceof PIXI.Rectangle ? paddedAdjTargetShape : paddedAdjTargetShape.getBounds();

      let touchesNearToken = true;
      let insideNearToken = false;
      if (nearTokenObj) {
        adjTargetForNeighborTestShape ??= adjTargetShape;
        touchesNearToken = nearTokenShape.overlaps(adjTargetForNeighborTestShape);
        insideNearToken = nearTokenShape.overlaps(paddedAdjTargetShape);
      }
      if (debug) {
        console.warn(`${MACRO_NAME} | findMovableSpaceNearDest iter`, {
          testPos,
          testPosSnapped,
          testGrid: canvas.grid.getOffset(testPosSnapped),
          touchesNearToken,
          insideNearToken,
          nearTokenShape,
          adjTargetShape,
          paddedAdjTargetShape,
        });
      }
      if (!touchesNearToken || insideNearToken) {
        continue;
      }
      const testPosCenter = paddedAdjTargetBounds.center;
      // Test if token can move from destPost to this new position
      const wallCollision = tokenObj.checkCollision(testPosCenter, {
        origin: tokenInitialDestBounds.center,
        type: "move",
        mode: "any",
      });
      if (wallCollision) {
        if (debug) {
          console.warn(`${MACRO_NAME} | findMovableSpaceNearDest (wall collision)`, {
            testPos,
            testPosCenter,
            origin: tokenObj.center,
            wallCollision,
          });
        }
        continue;
      }
      // Set shape on current token to be used by grid collision test
      tokenObj.testCollisitionShape = paddedAdjTargetShape;
      const overlappingTokens = quadtree.getObjects(paddedAdjTargetBounds, { collisionTest });
      if (debug) {
        console.warn(`${MACRO_NAME} | findMovableSpaceNearDest (token collision)`, {
          testPos,
          testPosSnapped,
          testPosCenter,
          origin: tokenObj.center,
          tokenCollision: !!overlappingTokens.size,
          overlappingTokens,
        });
      }
      if (overlappingTokens.size) {
        // Location occupied by other token keep it in case no other not blocked by wall found
        occupiedDestinations.push(testPosSnapped);
      } else {
        unoccupiedDestinations.push(testPosSnapped);
      }
    }

    if (debug) {
      console.warn(`${MACRO_NAME} | findMovableSpaceNearDest (destinations)`, {
        unoccupiedDestinations,
        occupiedDestinations,
      });
    }
    return unoccupiedDestinations.length
      ? { pos: unoccupiedDestinations[0], occupied: false }
      : occupiedDestinations.length
        ? { pos: occupiedDestinations[0], occupied: true }
        : undefined;
  }

  /**
   * Generator of positions that are around the specified startingPoint up to the specified grid distance.
   * Note: this was inspired by warpgate's PlaceableFit.
   *
   * @param {{x: number, y: number}} startingPoint - The starting position from which to find positions around the starting point.
   * @param {number} gridIncrement - The grid increment to use around the starting point to include in the iteration,
   *                                 fractions of grid distance is allowed but only for square grids, e.g.: 0.5.
   * @param {number} gridDistance - The maximum grid distance around the starting point to include in the iteration.
   *
   * @returns the generator function of positions around the specific startingPoint.
   */
  function* nearbyPositionsGenerator(startingPoint, gridIncrement, gridDistance) {
    // TODO revise to use v14 functions
    const gridLoc = canvas.grid.getOffset(startingPoint);
    // Adjust starting location for partial grid distance increment on square grids only
    if (gridIncrement < 1 && canvas.grid.type === CONST.GRID_TYPES.SQUARE) {
      const dim = canvas.dimensions.size;
      gridLoc.i += (startingPoint.y % dim) / dim;
      gridLoc.j += (startingPoint.x % dim) / dim;
    }
    // partial grid distance is not supported for types of Grid other than Square
    if (gridIncrement < 1 && canvas.grid.type !== CONST.GRID_TYPES.SQUARE) {
      gridIncrement = 1;
    }
    const positions = new Set();

    const seen = (position) => {
      const key = position.i + "." + position.j;
      if (positions.has(key)) {
        return true;
      }
      positions.add(key);
      return false;
    };

    seen(gridLoc);
    let queue = [gridLoc];
    let ring = 0;

    /* include seed point in iterator */
    yield { x: startingPoint.x, y: startingPoint.y, ring: -1 };

    while (queue.length > 0 && ring < gridDistance) {
      const next = queue.flatMap((loc) => getNeighbors(loc, gridIncrement));
      queue = next.filter((loc) => !seen(loc));

      for (const loc of queue) {
        const pos = canvas.grid.getTopLeftPoint(loc);
        pos.ring = ring;
        yield pos;
      }

      ring += gridIncrement;
    }

    return { x: null, y: null, ring: null };
  }

  /**
   * Returns an array of grid locations corresponding to the specified location neighbors.
   *
   * @param {{i: number, j: number}} loc - Grid location's a row and column.
   * @param {number} gridIncrement - The grid increment, should be 1 for small or larger creatures and 0.5 for tiny ones.
   *
   * @returns {{i: number, j: number}[]} array containing the grid locations' row and column of the specified loc neighbors.
   */
  function getNeighbors(loc, gridIncrement) {
    if (gridIncrement < 1 && canvas.grid.type === CONST.GRID_TYPES.SQUARE) {
      let offsets = [
        { i: -gridIncrement, j: -gridIncrement },
        { i: -gridIncrement, j: 0 },
        { i: -gridIncrement, j: gridIncrement },
        { i: 0, j: -gridIncrement },
        { i: 0, j: gridIncrement },
        { i: gridIncrement, j: -gridIncrement },
        { i: gridIncrement, j: 0 },
        { i: gridIncrement, j: gridIncrement },
      ];
      return offsets.map((o) => ({ i: loc.i + o.i, j: loc.j + o.j }));
    } else {
      return canvas.grid.getAdjacentOffsets(loc);
    }
  }

  /**
   * Registers third party reactions for the specified token.
   *
   * @param {MidiQOL.Workflow} workflow - The current MidiQL workflow.
   * @param {Token} reactionToken - The token for which to register third party reactions.
   * @param {OnUseMacros} onUseMacros - On use macros of the token matching the current trigger from which to extract the reaction data.
   */
  async function registerThirdPartyReactions(workflow, reactionToken, onUseMacros) {
    if (!onUseMacros?.length) {
      return;
    }
    if (debug) {
      console.warn(`${MACRO_NAME} | registerThirdPartyReactions.`, { workflow, reactionToken, onUseMacros });
    }
    for (let onUseMacro of onUseMacros) {
      const optionParts = onUseMacro.option.split(/\s*\|\s*/);
      let [targetOnUse, tprOptions] = optionParts;
      const options = {};
      if (tprOptions) {
        const tprOptionParts = tprOptions.split(/\s*;\s*/);
        for (let tprOptionPart of tprOptionParts) {
          const [name, value] = tprOptionPart.split(/\s*=\s*/);

          if (name && value) {
            if (!TPR_OPTIONS.includes(name)) {
              // Skip unknown options
              continue;
            }
            switch (name) {
              case "canSee":
              case "ignoreSelf":
              case "onlySelf":
              case "pre":
              case "post":
              case "reactionNone":
              case "wallsBlock":
                options[name] = /true/.test(value.trim());
                break;
              case "range":
              case "disposition":
                options[name] = Number(value.trim());
                break;
              default:
                options[name] = value.trim();
                break;
            }
          }
        }
      }
      await registerThirdPartyReaction(workflow, reactionToken, onUseMacro.macroName, targetOnUse, options);
    }
  }

  /**
   * Registers the reaction associated to macroName that can be triggered by the specified targetOnUse and token,
   * in the current workflow.
   *
   * @param {MidiQOL.Workflow} workflow - The current MidiQOL workflow.
   * @param {Token} reactionToken - The token for which to register third party reactions.
   * @param {string} macroName - The macroName
   * @param {string} targetOnUse - The targetOnUse trigger
   * @param {TprOptions} options - Options for the reaction registration.
   */
  async function registerThirdPartyReaction(workflow, reactionToken, macroName, targetOnUse, options = {}) {
    if (debug) {
      console.warn(`${MACRO_NAME} | registerThirdPartyReaction.`, {
        workflow,
        reactionToken,
        macroName,
        targetOnUse,
        options,
      });
    }
    if (!reactionToken?.actor) {
      console.warn(`${MACRO_NAME} | No actor for reaction token.`, reactionToken);
      return;
    }
    let { item: reactionItem, activity: reactionActivity } = await getItemOrActivityFromMacroName(
      workflow,
      macroName,
      reactionToken.actor,
    );
    if (options.activityUuid) {
      reactionActivity = await fromUuid(options.activityUuid);
      reactionItem = reactionActivity?.item;
    } else if (options.itemUuid) {
      reactionItem = await fromUuid(options.itemUuid);
      reactionActivity = undefined;
    }

    // Note: if the spell item is a proxy for a cast ativity skip
    if (reactionItem?.getFlag("dnd5e", "cachedFor")) {
      return false;
    }

    if (reactionActivity) {
      const activationType = reactionActivity.effectiveActivationType ?? reactionActivity.activation?.type;
      if (!reactionActivity?.item || activationType !== "reaction") {
        console.warn(
          `${MACRO_NAME} | Macro activity is not a reaction or does not have an item, skipping registration.`,
          {
            workflow,
            reactionToken,
            macroName,
            targetOnUse,
            options,
            reactionActivity,
          },
        );
        return;
      }
    }
    if (
      !options.reactionNone &&
      !reactionActivity &&
      !reactionItem?.system?.activities?.some(
        (activity) => (activity.effectiveActivationType ?? activity.activation?.type) === "reaction",
      )
    ) {
      console.warn(`${MACRO_NAME} | No supported reaction items found, skipping registration.`, {
        workflow,
        reactionToken,
        macroName,
        targetOnUse,
        options,
        reactionItem,
      });
      return;
    }

    workflow.thirdPartyReactions ??= {};
    const tokenReactionsInfo = (workflow.thirdPartyReactions[reactionToken.document.uuid] ??= {
      reactions: [],
    });
    const reactionInfo = {
      token: reactionToken,
      item: reactionItem,
      activities: options.reactionNone
        ? []
        : reactionActivity
          ? [reactionActivity]
          : reactionItem.system.activities.filter(
              (activity) => (activity.effectiveActivationType ?? activity.activation?.type) === "reaction",
            ),
      macroName,
      targetOnUse,
      triggerSource: options.triggerSource ?? "target",
      canSee: options.canSee ?? false,
      ignoreSelf: options.ignoreSelf ?? false,
      onlySelf: options.onlySelf ?? false,
      preMacro: (options.pre && !options.reactionNone) ?? false,
      postMacro: (options.post && !options.reactionNone) ?? false,
      reactionNone: options.reactionNone ?? false,
    };
    if (reactionInfo.reactionNone) {
      reactionInfo.range = options.range;
      reactionInfo.disposition = options.disposition;
      reactionInfo.wallsBlock = options.wallsBlock;
      reactionInfo.condition = options.condition;
    }
    tokenReactionsInfo.reactions.push(reactionInfo);
  }

  /**
   * Returns the item associated to the specifed macro name.
   *
   * Note: this uses the same logic has MidiQOL in Workflow.callMacro.
   *
   * @param {string} macroName - Name of the macro which should be associated to an item.
   * @param {Actor} actor - The current workflow actor.
   *
   * @returns Promise<{{Item} item, {Activity} activity}> the item or activity associated to the specified macroName.
   */
  async function getItemOrActivityFromMacroName(workflow, macroName, actor) {
    // Phase 1: Parse and resolve context
    const context = await parseCallMacroContext(workflow, macroName, { actor });
    if (!context) {
      return { item: undefined, activity: undefined };
    }
    const { name, actorToUse } = context;
    let resolved;

    let MQItemMacroLabel = getI18n("midi-qol.ItemMacroText");
    if (MQItemMacroLabel === "midi-qol.ItemMacroText") {
      MQItemMacroLabel = "ItemMacro";
    }
    let MQActivityMacroLabel = getI18n("midi-qol.ActivityMacroText");
    if (MQActivityMacroLabel === "midi-qol.ActivityMacroText") {
      MQActivityMacroLabel = "ActivityMacro";
    }

    // Phase 2: Resolve macro based on type
    if (name.startsWith("function.")) {
      resolved = resolveFunctionMacro(name, context);
    } else if (name.startsWith(MQItemMacroLabel) || name.startsWith("ItemMacro")) {
      resolved = await resolveItemMacroCall(name, context);
    } else if (name.startsWith(MQActivityMacroLabel) || name.startsWith("ActivityMacro")) {
      resolved = await resolveActivityMacroCall(name, context);
    } else {
      // World/compendium macro - show error if not found
      resolved = await resolveWorldMacro(name, context);
      if (!resolved) {
        return { item: undefined, activity: undefined };
      }
    }

    // ItemMacro/ActivityMacro may return undefined for expected reasons
    // (e.g., ActivityMacro-id not matching current activity)
    if (!resolved) {
      return { item: undefined, activity: undefined };
    }
    return { item: resolved.item, activity: resolved.activity };
  }

  /**
   * Checks if the specified activity can be used based on its activation cost, the max cast level,
   * if the actor's reaction was used and its consumption usage.
   *
   * @param {Activity} activity - The activity to check.
   * @param {number} maxCastLevel - The maximum cast level of the caster.
   * @param {boolean} usedReaction - Whether the actor's reaction was used.
   *
   * @returns {Promise<boolean>} Whether the activity can be used or not.
   */
  async function checkActivityUsage(activity, maxCastLevel, usedReaction) {
    if (!activity) {
      return false;
    }
    const item = activity.item;

    if ((activity.activation?.value ?? 1) > 0 && usedReaction) {
      if (debug) {
        console.warn(
          `${MACRO_NAME} | checkActivityUsage - ${item.name}-${activity.name}: reaction used and cost not zero.`,
        );
      }
      return false; // TODO can't specify 0 cost reactions in dnd5e 4.x - have to find another way
    }

    if (!item.system.attuned && item.system.attunement === "required") {
      if (debug) {
        console.warn(`${MACRO_NAME} | checkActivityUsage - ${item.name}-${activity.name}: item not attuned.`);
      }
      return false;
    }

    // A forward (dnd5e's free casting of a granted spell) is checked as the activity it forwards to
    const forwarded = activity.type === "forward" ? item.system.activities.get(activity.activity?.id) : undefined;
    if (activity.type === "forward" && !forwarded) {
      return false;
    }
    const isSpell = item.type === "spell";
    if (isSpell) {
      if (MidiQOL.configSettings().ignoreSpellReactionRestriction) {
        // No need to check usage
        return true;
      }
      // Filter out unprepared spells
      if (item.system.prepared === 0 && item.system.method === "spell") {
        if (debug) {
          console.warn(`${MACRO_NAME} | checkActivityUsage - ${item.name}-${activity.name}: spell not prepared.`);
        }
        return false;
      }
      // Filter spells that can't be cast due to no available slots of required level
      if (
        !forwarded &&
        item.system.level > 0 &&
        !["atwill", "innate"].includes(item.system.method) &&
        item.system.level > maxCastLevel
      ) {
        if (debug) {
          console.warn(
            `${MACRO_NAME} | checkActivityUsage - ${item.name}-${activity.name}: spell no available slots of required level.`,
          );
        }
        return false;
      }
    }

    // Use dnd5e's consumption checks for all items/spells
    // As dnd5e's forward use: the forwarded activity pays the forward's consumption, not its own
    const checked = forwarded ?? activity;
    const config = checked._prepareUsageConfig(
      forwarded
        ? { create: false, cause: { activity: activity.relativeUUID }, consume: { resources: false, spellSlot: false } }
        : { create: false },
    );
    if (isSpell) {
      foundry.utils.setProperty(config, "consume.spellSlot", false);
    }
    const canUse = await checked._prepareUsageUpdates(config, { returnErrors: true });
    if (canUse instanceof Array) {
      // insufficent uses available
      if (debug) {
        console.warn(`${MACRO_NAME} | checkActivityUsage - ${item.name}-${activity.name}: insufficent uses available.`);
      }
      return false;
    }
    return true;
  }

  //----------------------------------
  // Copied from midi-qol because its not exposed in the API
  function getI18n(key) {
    return game.i18n.localize(key);
  }

  function getI18nOptions(key) {
    const translations = game.i18n.translations["midi-qol"] ?? {};
    const fallback = game.i18n._fallback["midi-qol"] ?? {};
    return translations[key] ?? fallback[key] ?? {};
  }

  /**
   * Returns the token name to be displayed in messages.
   * @param {Token|TokenDocument} entity - Token of token document for which to get the name.
   * @returns {string} the token name to be displayed.
   */
  function getTokenName(entity) {
    if (!entity) {
      return "<unknown>";
    }
    if (!(entity instanceof foundry.canvas.placeables.Token) && !(entity instanceof TokenDocument)) {
      return "<unknown>";
    }
    if (MidiQOL.configSettings().useTokenNames) {
      return entity.name ?? entity.actor?.name ?? "<unknown>";
    } else {
      return entity.actor?.name ?? entity.name ?? "<unknown>";
    }
  }

  function getToken(tokenRef) {
    if (!tokenRef) {
      return undefined;
    }
    if (tokenRef instanceof foundry.canvas.placeables.Token) {
      return tokenRef;
    }
    if (tokenRef instanceof TokenDocument) {
      return tokenRef.object;
    }
    if (typeof tokenRef === "string") {
      const entity = MidiQOL.MQfromUuid(tokenRef);
      if (entity instanceof TokenDocument) {
        // @ts-ignore
        return entity.object;
      }
      if (entity instanceof Actor) {
        return MidiQOL.tokenForActor(entity);
      }
      return undefined;
    }
    if (tokenRef instanceof Actor) {
      return MidiQOL.tokenForActor(tokenRef);
    }
    return undefined;
  }

  /**
   * Returns the token image to display.
   * @param {Token|TokenDocument} token - The token or token document for which to determine the image.
   * @returns {Promise<String>} the token image to display.
   */
  async function getTokenImage(token) {
    const tokenDoc = token instanceof TokenDocument ? token : token?.document;
    let img = tokenDoc?.texture?.src ?? tokenDoc?.actor?.img;
    if (MidiQOL.configSettings().usePlayerPortrait && tokenDoc?.actor?.type === "character") {
      img = tokenDoc?.actor?.img ?? tokenDoc?.texture?.src;
    }
    if (foundry.helpers.media.VideoHelper.hasVideoExtension(img ?? "")) {
      img = await game.video.createThumbnail(img ?? "", { width: 100, height: 100 });
    }
    return img;
  }

  /**
   * Returns the actor's maximum cast level for reactions.
   *
   * @param {Actor} actor - Actor for which to get the maximum cast level allowed for reactions.
   * @returns {integer} the actor's maximum cast level for reactions.
   */
  function maxReactionCastLevel(actor) {
    if (MidiQOL.maxReactionCastLevel) {
      return MidiQOL.maxReactionCastLevel(actor);
    }

    if (MidiQOL.configSettings().ignoreSpellReactionRestriction) {
      return 9;
    }
    const spells = actor.system.spells;
    if (!spells) {
      return 0;
    }
    let pactLevel = spells.pact?.value ? spells.pact?.level : 0;
    for (let i = 9; i > pactLevel; i--) {
      if (spells[`spell${i}`]?.value > 0) {
        return i;
      }
    }
    return pactLevel;
  }

  async function parseCallMacroContext(workflow, macroName, options) {
    const [name, uuid] = macroName?.trim().split("|") ?? [];
    if (!name) return undefined;

    let macroItem = undefined;
    let macroActivity = undefined;
    const actorToUse = options.actor ?? workflow.actor;

    // Resolve entity from UUID if provided
    if (uuid?.length > 0) {
      const macroEntity = await fromUuid(uuid);
      if (macroEntity) {
        if (macroEntity instanceof ActiveEffect) {
          if (macroEntity.parent instanceof Item) macroItem = macroEntity.parent;
        } else if (macroEntity instanceof Item) {
          macroItem = macroEntity;
        } else if (macroEntity.item) {
          // Activity
          macroActivity = macroEntity;
          macroItem = macroEntity.item;
        }
      }
    }

    return { name, uuid, macroItem, macroActivity, actorToUse };
  }

  /**
   * Resolve a function.* macro specification.
   */
  function resolveFunctionMacro(name, context) {
    const func = name.replace("function.", "").trim();
    return {
      item: context.macroItem,
      activity: context.macroActivity,
    };
  }

  /**
   * Resolve an ItemMacro specification, with DAE itemData fallback.
   */
  async function resolveItemMacroCall(name, context) {
    const { uuid, macroItem, actorToUse } = context;

    // Try standard resolution first
    const resolved = await MidiQOL.resolveItemMacro(name, { actor: actorToUse, originItem: macroItem });
    if (resolved) {
      return {
        item: resolved.item,
        sourceItemUuid: resolved.item?.uuid,
      };
    }

    // DAE itemData fallback - look for item data stored in effect flags
    if (actorToUse instanceof Actor && uuid) {
      const itemData = resolveDAEItemData(actorToUse, uuid);
      if (itemData) {
        return {
          item: itemData,
          sourceItemUuid: itemData?.uuid,
        };
      }
    }
    return undefined;
  }

  /**
   * Resolve an ActivityMacro specification.
   * @return Promise<{item: Item, activity: Activity, sourceItemUuid: string} | undefined>
   */
  async function resolveActivityMacroCall(name, context) {
    const { macroItem, macroActivity } = context;

    // Workflow-specific guard: ActivityMacro-id must match current activity
    if (name.startsWith("ActivityMacro-")) {
      const activityId = name.split("-").slice(1).join("-");
      if (!macroActivity || activityId !== macroActivity?.id) return undefined;
    }

    const resolved = await MidiQOL.resolveActivityMacro(name, {
      originItem: macroItem,
      originActivity: macroActivity,
    });

    if (resolved) {
      return {
        item: resolved.item,
        activity: resolved.activity,
        sourceItemUuid: resolved.item?.uuid,
      };
    }
    return undefined;
  }

  /**
   * Resolve a world or compendium macro.
   * @returns {Promise<{item: Item, [activity]: Activity, macro: Macro, [sourceItemUuid]: string} | undefined>}
   */
  async function resolveWorldMacro(name, context) {
    const macroName = name.startsWith("Macro.") ? name.slice(6) : name;
    let macro = game.macros?.getName(macroName);

    if (!macro) {
      const doc = await fromUuid(macroName);
      if (doc instanceof Item) {
        return {
          item: doc,
          sourceItemUuid: doc.uuid,
        };
      } else if (doc instanceof Macro) {
        macro = doc;
      }
    }

    if (macro?.type === "chat") {
      macro.execute();
      return undefined; // Chat macros handle themselves
    }

    return macro ? { item: context.macroItem, activity: context.macroActivity, macro } : undefined;
  }

  function resolveDAEItemData(actor, uuid) {
    if (foundry.utils.isNewerVersion(game.modules.get("dae")?.version ?? 0, "14.6")) {
      return DAE.getActorItemData(actor, uuid);
    }
    // TODO dndv6 remove this when only v14 dndv6 supported
    let itemId;
    if (uuid.includes("Activity.") || uuid.includes("ActiveEffect.")) {
      itemId = uuid.split(".").slice(-3)[0];
    } else {
      itemId = uuid.split(".").slice(-1)[0];
    }
    return actor.effects.find((e) => e.flags?.dae?.itemData?._id === itemId)?.flags?.dae?.itemData;
  }

  ////////////////// Remote functions ///////////////////////////////

  function registerRemoteFunctions() {
    const socket = socketlib.registerSystem(game.system.id);
    socket.functions?.clear();
    socket.register("elwinHelpers.remoteButtonDialog", _remoteButtonDialog);
    socket.register("elwinHelpers.remoteCreateEnchantment", _remoteCreateEnchantment);
    socket.register("elwinHelpers.remoteDeleteEnchantment", _remoteDeleteEnchantment);
    socket.register("elwinHelpers.remoteAttachAmbientLightToTemplate", _remoteAttachAmbientLightToTemplate);

    exportIdentifier("elwinHelpers.socket", socket);
  }

  /**
   * Opens a button dialog remotely.
   * @param {object} data
   * @param {string} direction
   * @returns Promise<{buttonId: string, buttonData: object, direction: string}> the button dialog result.
   */
  async function _remoteButtonDialog(data, direction) {
    return await buttonDialog(data, direction);
  }

  async function _remoteCreateEnchantment(enchantmentEffectData, options) {
    const itemToEnchant = fromUuidSync(options?.parentUuid);
    if (!itemToEnchant) {
      return undefined;
    }
    options.parent = itemToEnchant;
    delete options.parentUuid;
    return (await createEnchantment(enchantmentEffectData, options))?.uuid;
  }

  async function _remoteDeleteEnchantment(enchantmentEffectUuid, options) {
    const effect = fromUuidSync(enchantmentEffectUuid);
    if (!effect || !(effect instanceof ActiveEffect) || effect.type !== "enchantment") {
      if (debug) {
        console.warn(`${MACRO_NAME} | Invalid enchantment effect UUID or not an enchantment effect.`, {
          enchantmentEffectUuid,
        });
      }
      return undefined;
    }
    await effect.delete(options);
  }

  /**
   * Attaches an ambient light document to the specified template/region document.
   * @param {string} templateUuid
   * @param {object} ambientLightData
   * @returns Promise<string | undefined> the ambient light document UUID attached to the template/region, or undefined if not attached.
   */
  async function _remoteAttachAmbientLightToTemplate(templateUuid, ambientLightData) {
    const templateDocument = fromUuidSync(templateUuid);
    return (await attachAmbientLightToTemplate(templateDocument, ambientLightData))?.uuid;
  }
}
