/* SPDX-License-Identifier: GPL-3.0-or-later */
import {errors} from 'playwright';

// The first gesture may resume Web Audio while Playwright is preparing the
// click. Only tolerate a timeout if the control hid itself in the meantime.
// Callers still check clock advancement or analyser output and button state.
export async function recoverIfVisible(button) {
  if (!await button.isVisible()) return;
  try {
    await button.click({timeout: 2000});
  } catch (error) {
    if (!(error instanceof errors.TimeoutError) || !await button.isHidden()) throw error;
  }
}
