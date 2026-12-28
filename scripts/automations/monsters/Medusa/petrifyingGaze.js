// ##################################################################################################
// Author: Elwin#1410
// Read First!!!!
// Applies the proper AE depending on the save result.
// v1.2.3
// Dependencies:
//  - DAE [off]
//  - Times up (if Foundry version < v14)
//  - MidiQOL "on use" actor macro [postActiveEffects]
//  - Effect Macro
//
// Usage:
//   2014: This is a passive feature that will triggered at the start of each creature's turn unless they avert their eyes.
//   2024: This feature needs to be used to activate. When activated the proper effects are applied.
//
// Description:
// In the postActiveEffects (OnUse) phase of 'Petrifying Gaze: Resist Effect' activity (in owner's workflow):
//   If the target failed its save by 5 or more and is not already petrified, applies the 'Petrifying Gaze - Petrification' AE
//   and remove any effect named 'Petrifying Gaze - Effect'.
//   Else if the target is not already petrified, applies the 'Petrifying Gaze - Effect' AE, but only if the target has no other effect
//   ending at the same time having an higher or equal potency. Then deletes any other effect ending at the same time having a lower potency.
// When the 'Petrifying Gaze - Effect' AE expires [off]:
//   If AE ended due to expiring or end of turn and current actor is not petrified, calls the 'Petrifiying Gaze: Resist Petrification'
//   activity with the current actor as the target.
// ###################################################################################################

// Default name of the feature
const DEFAULT_ITEM_NAME = "Petrifying Gaze";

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
  if (game.release.generation < 14) {
    dependencies.push("times-up");
  }
  if (!elwinHelpers.requirementsSatisfied(DEFAULT_ITEM_NAME, dependencies)) {
    return false;
  }
  return true;
}

export async function petrifyingGaze({ speaker, actor, token, character, item, args, scope, workflow, options }) {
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

  if (args[0].tag === "OnUse" && args[0].macroPass === "postActiveEffects") {
    if (scope.rolledActivity?.identifier === "resist-effect") {
      const dndv6 = foundry.utils.isNewerVersion(game.system.version, "6.0");
      const gazeEffect = dndv6
        ? (await scope.rolledActivity?.getApplicableEffects())[0]
        : scope.rolledActivity?.applicableEffects[0]?.effect;
      for (let targetToken of workflow.effectTargets ?? []) {
        if (targetToken.actor?.statuses?.has("petrified")) {
          // Already petrified no need to add 'Petrifying Gaze - Effect' or petrified status
          continue;
        }
        if (elwinHelpers.getRules(scope.rolledActivity) === "legacy" && failedSavedBy5(workflow, targetToken)) {
          const effectData = (await ActiveEffect.implementation.fromStatusEffect("petrified")).toObject();
          effectData.origin = scope.macroItem.uuid;
          await MidiQOL.createEffects({
            actorUuid: targetToken.actor.uuid,
            effects: [effectData],
            options: { keepId: true },
          });
          // Remove all effect having the same name (does not need to have same origin)
          for (let effect of targetToken.actor.effects?.filter((ae) => ae.name === gazeEffect?.name) ?? []) {
            await effect.delete();
          }
        } else {
          const hasHigherPotencyEffect = await alreadyHasEffectWithHigherPotency(workflow, targetToken);
          if (!hasHigherPotencyEffect) {
            const effectData = gazeEffect.toObject();
            effectData.origin = scope.rolledActivity.uuid;
            foundry.utils.setProperty(effectData, "flags.dae.dontApply", false);
            if (!targetToken.inCombat && effectData.duration) {
              effectData.duration.seconds =
                CONFIG.time.roundTime * effectData.duration.rounds + CONFIG.time.turnTime * effectData.duration.turns;
            }
            await MidiQOL.createEffects({
              actorUuid: targetToken.actor.uuid,
              effects: [effectData],
            });
          }
          // Remove all effect having the lower potency
          const effectsWithLowerPotency = await getEffectsWithLowerPotency(workflow, targetToken);
          for (let effect of effectsWithLowerPotency) {
            await effect.delete();
          }
        }
      }
    } else if (scope.rolledActivity?.identifier === "resist-petrification") {
      for (let targetToken of workflow.effectTargets ?? []) {
        const gazeEffectActivity = scope.macroItem.system.activities?.find((a) => a.identifier === "resist-effect");
        if (!gazeEffectActivity) {
          return;
        }
        // Remove all effect having the same name (does not need to have same origin)
        const dndv6 = foundry.utils.isNewerVersion(game.system.version, "6.0");
        const origin = dndv6 ? await gazeEffectActivity.effects[0]?.getEffect() : gazeEffectActivity.effects[0]?.effect;
        for (let effect of targetToken.actor?.effects?.filter((ae) => ae.name === origin?.name) ?? []) {
          await effect.delete();
        }
      }
    }
  } else if (args[0] === "off") {
    if (
      ![
        "times-up:expired",
        "times-up:turnEnd",
        "duration-expired:updateWorldTime",
        "duration-expired:targetEnd",
      ].includes(foundry.utils.getProperty(scope.lastArgValue, "expiry-reason"))
    ) {
      // Only activate saving throw when effect expires normally
      return;
    }
    if (token.actor?.statuses?.has("petrified")) {
      // Actor already petrified, no need to save
      return;
    }

    const gazeEffectActivity = scope.macroItem.system.activities?.find((a) => a.identifier === "resist-petrification");
    if (!gazeEffectActivity) {
      if (debug) {
        console.warn(`${DEFAULT_ITEM_NAME} | Missing Resist Petrification activity.`, { item: scope.macroItem });
      }
      return;
    }
    const sourceActor = gazeEffectActivity.item.actor;
    let player = MidiQOL.playerForActor(sourceActor);
    if (!player?.active) {
      // Find first active GM player
      player = game.users?.activeGM;
    }
    if (!player) {
      console.error(`${DEFAULT_ITEM_NAME} | Could not find player for actor ${sourceActor}`);
      return;
    }

    // TODO revise after MidiQOL 14.9+
    const usage = {
      midiOptions: {
        targetUuids: [token.uuid ?? token.document?.uuid],
        workflowOptions: { targetConfirmation: "none" },
      },
    };

    const data = {
      activityUuid: gazeEffectActivity.uuid,
      actorUuid: sourceActor.uuid,
      usage,
    };

    await MidiQOL.socket().executeAsUser("completeActivityUse", player.id, data);
  }
}

/**
 * Returns true if the at least one target failed its save by 5 or more.
 * @param {MidiQOL.Workflow} workflow - The current midi-qol workflow.
 * @param {Token|TokenDocument} targetToken - The target for which to validate save.
 * @returns {boolean} true if save failed by 5 or more.
 */
function failedSavedBy5(workflow, targetToken) {
  const total = workflow.tokenSaves[targetToken.uuid ?? targetToken.document?.uuid]?.total ?? -1;
  return total < (workflow.saveDC ?? 14) - 5;
}

/**
 * Returns true if an existing effect has an higher potency.
 * @param {MidiQOL.Workflow} workflow - The current midi-qol workflow.
 * @param {Token5e} targetToken - The target for which to validate effects.
 * @returns Promise<{boolean}> true if a gaze effect having an higher or equal potency than the one to be applied exists.
 */
async function alreadyHasEffectWithHigherPotency(workflow, targetToken) {
  // Find existing effects ending at same time or starting at same time having higher or equal potency than the current one.
  const gazePotency = workflow.saveDC;
  return (await getExistingEffectsWithPotency(workflow, targetToken)).some((data) => data.gazePotency >= gazePotency);
}

/**
 * Returns existing effects having a lower potency.
 * @param {MidiQOL.Workflow} workflow - The current midi-qol workflow.
 * @param {Token|TokenDocument} targetToken - The target for which to fetch effects.
 * @returns Promise<{ActiveEffect[]}> existing active effects having a lower potency than the one to be applied.
 */
async function getEffectsWithLowerPotency(workflow, targetToken) {
  // Find existing effects ending at same time or starting at same time having a lower potency than the current one.
  const gazePotency = workflow.saveDC;
  return (await getExistingEffectsWithPotency(workflow, targetToken))
    .filter((data) => data.gazePotency < gazePotency)
    .map((data) => data.effect);
}

/**
 * Returns the effects and their potency having the same name and ending at the same on the specified target.
 * @param {MidiQOL.Workflow} workflow - The current midi-qol workflow.
 * @param {Token|TokenDocument} targetToken - The target for which to fetch effects.
 * @returns Promise<{{effect: ActiveEffect, potency: number}[]}> List of effect and potency of similar effects ending at the same time.
 */
async function getExistingEffectsWithPotency(workflow, targetToken) {
  const dndv6 = foundry.utils.isNewerVersion(game.system.version, "6.0");
  const effectName = dndv6
    ? (await workflow.activity?.effects[0]?.getEffect())?.name
    : workflow.activity?.effects[0]?.effect?.name;
  if (!effectName) {
    // Could not determine effect name, cannot validate existing effects
    if (debug) {
      console.warn(`${DEFAULT_ITEM_NAME} | Could not determine current activity associated effect name.`, {
        workflow,
      });
    }
    return [];
  }
  const currentTurn = game.combat?.current;
  let anyExisting = false;
  if (!currentTurn) {
    // No current combat, allow any existing effects
    anyExisting = true;
  }
  // TODO patch for MidiQOL 14.9+
  const targetTurn = currentTurn && game.combat?.turns?.findIndex((t) => t.tokenId === targetToken.id);
  if (!targetTurn) {
    // Target not in combat, allow any existing effects
    anyExisting = true;
  }

  // Find existing effects ending at same time or starting at same time with their potency.
  return targetToken.actor?.effects
    ?.filter(
      (ae) =>
        ae.name === effectName &&
        (anyExisting ||
          targetTurn !== currentTurn?.turn ||
          (ae.duration?.startRound === currentTurn?.round && ae.duration?.startTurn === currentTurn?.turn)),
    )
    .map((ae) => {
      return { effect: ae, gazePotency: getGazePotency(ae) };
    });
}

/**
 * Finds the potency of the specified gaze effect.
 * @param {ActiveEffect} effect - The active effect for which to find its potency.
 * @returns {number} the effect's potency or -1 if not found.
 */
function getGazePotency(effect) {
  const origin = fromUuidSync(effect.origin);
  if (!(origin instanceof ActiveEffect) && !(origin instanceof Activity)) {
    console.warn(`${DEFAULT_ITEM_NAME} | Missing or wrong effect origin.`, { effect });
    return -1;
  }
  // TODO remove code for ActiveEffect origin and adjust code when dnd5e v6+ is the only versions supported
  if (origin instanceof Activity) {
    return origin.save?.dc?.value ?? -1;
  }
  const dndv6 = foundry.utils.isNewerVersion(game.system.version, "6.0");
  if (dndv6) {
    console.error(
      `${DEFAULT_ITEM_NAME} | Effect origin is an ActiveEffect, but in dnd5e v6+ an Activity is expected.`,
      { effect, origin },
    );
    return -1;
  }
  return (
    origin.item?.system?.activities?.find((a) => a.effects.some((e) => e.effect?.uuid === effect.origin))?.save?.dc
      ?.value ?? -1
  );
}
