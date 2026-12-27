import fs from "fs/promises";
import path from "path";
import { glob } from "glob";

/**
 * Configuration: files to be transformed
 */
const FILES_TO_CONVERT = ["packData/**/*.json"];
const EXCLUDED_FILES = [
  "packData/misc-spells/Goodberry_HT3iNvnapuKIkVHy.json",
  "packData/misc-spells-2024/Goodberry_PDl672S4RI73v0WP.json",
  "packData/misc-class-features-2024/Hunter_s_Lore_PyDpGwNSMUdiToqP.json",
  "packData/misc-class-features-2024/Hunter_s_Prey_AGNQ3jFTYovD8QmY.json",
  "packData/misc-class-features/Ki_VkhSCr8wk8iUL71e.json",
  "packData/misc-class-features-2024/Monk_s_Focus_B2EdaSlKj1TBQ8bU.json",
  "packData/misc-items-2024/Scimitar_of_Wounding_7A9GjjzkkMEMRb7y.json",
  "packData/misc-items/Sun_Blade_bPWsI93aNpuANbJe.json",
  "packData/misc-items-2024/Sun_Blade_l7PhWk2m5Bv2JFmp.json",
  "packData/misc-class-features/Telekinetic_Master_vNjbnzfbEWy8vsrp.json",
  "packData/misc-class-features/Unwavering_Mark_2zk3mKbJ40DNcWET.json",
];

function transformItem(item) {
  let changed = false;
  let selfItem = false;
  let hasTarget = !!item.system?.target;
  if (item.system?.target?.range?.units === "self" && item.system?.target?.affects?.type === "") {
    console.info(
      `Updating item: ${item.name} ${item.type} ${item.system?.target?.units ?? undefined} ${item.system?.target?.affects?.type ?? undefined}`,
    );
    item.system.range.target.affects.type = "self";
    selfItem = true;
    changed = true;
  }
  for (const activity of Object.values(item.system?.activities ?? {})) {
    // console.info(
    //   `Processing item activity: ${item.name} ${item.type} ${activity.name ?? activity.type} ${item.system?.target?.units} ${item.system?.target?.type})} ${JSON.stringify(activity.range ?? {})} ${JSON.stringify(activity.target ?? {})}`,
    // );

    if (
      (selfItem && activity.range?.override === false && activity.target?.override === false) ||
      ((!hasTarget || activity.range?.override === true) &&
        activity.range?.units === "self" &&
        (!hasTarget || activity.target?.override === true) &&
        activity.target?.affects?.type === "" &&
        activity.target?.template?.type === "")
    ) {
      console.info(
        `Updating item activity: ${item.name} ${item.type} itemHasTarget: ${hasTarget} ${activity.name ?? activity.type} ${item.system?.target?.units} ${item.system?.target?.type})} ${JSON.stringify(activity.range ?? {})} ${JSON.stringify(activity.target ?? {})}`,
      );
      activity.target.affects.type = "self";
      changed = true;
    }
  }

  return changed ? item : null;
}

async function main() {
  const files = (await Promise.all(FILES_TO_CONVERT.map((relativeFilePath) => glob(relativeFilePath)))).flat();
  if (!files.length) {
    console.warn("No files found for transformation. Check the configuration.");
    return;
  }

  let updatedCount = 0;

  for (const file of files) {
    if (EXCLUDED_FILES.includes(file.replace(/\\/g, "/"))) {
      console.log(`Skipping file: ${file}`);
      continue;
    }

    const raw = await fs.readFile(file, "utf-8");
    const json = JSON.parse(raw);
    const transformed = transformItem(json);
    if (transformed) {
      await fs.writeFile(file, JSON.stringify(transformed, null, 2), "utf-8");
      updatedCount++;
      console.log(`Updated file: ${file}`);
    }
  }
  console.log(`Transformation complete. Updated ${updatedCount} out of ${files.length} files.`);
}

main().catch((error) => {
  console.error("An error occurred during transformation:", error);
  process.exit(1);
});
