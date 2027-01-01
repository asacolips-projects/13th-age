/**
 * On the first load of a world, ask the GM whether to use the 1e or 2e rules.
 * The answer is stored in the `secondEdition` setting. The hidden `editionDialogShown`
 * setting records that the question was answered, so it is asked only once per world.
 * Worlds that already have 2e enabled or contain actors are treated as not new and skipped.
 * If the GM closes the dialog without choosing, it is offered again on the next load.
 */
export async function offerEditionChoice() {
	if (!game.user.isGM) return;
	if (game.settings.get("archmage", "editionDialogShown")) return;

	// 2e already enabled, or actors present: not a new world, so don't ask.
	// Mark it answered so it isn't offered later, e.g. after all actors are deleted.
	if (game.settings.get("archmage", "secondEdition") || game.actors.size > 0) {
		await game.settings.set("archmage", "editionDialogShown", true);
		return;
	}

	const choice = await foundry.applications.api.DialogV2.wait({
		window: { title: "ARCHMAGE.SETTINGS.editionDialog.title" },
		position: { width: 420 },
		content: `<p>${game.i18n.localize("ARCHMAGE.SETTINGS.editionDialog.content")}</p>`,
		buttons: [
			{
				action: "1e",
				label: "ARCHMAGE.SETTINGS.editionDialog.first",
				default: true,
				callback: () => false
			},
			{
				action: "2e",
				label: "ARCHMAGE.SETTINGS.editionDialog.second",
				callback: () => true
			}
		],
		rejectClose: false
	});

	// Dismissed without a choice: ask again next time.
	if (choice === null || choice === undefined) return;

	await game.settings.set("archmage", "editionDialogShown", true);
	if (!choice) return; // 1e is already the default.

	await game.settings.set("archmage", "secondEdition", true);
	// secondEdition requires a reload; settings.set() alone doesn't prompt for it.
	await foundry.applications.settings.SettingsConfig.reloadConfirm({ world: true });
}
