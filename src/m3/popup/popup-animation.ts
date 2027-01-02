import { toggleState } from '../../base/mixins/internals-attached.js';
import type { Popup } from '../../base/popup.js';

export function handleAnimationChange(
  popup: Popup,
  fadeByDefault?: () => boolean
) {
  popup.addEventListener('beforetoggle', () => {
    const animation = getComputedStyle(popup)
      .getPropertyValue('--md-popup-animation')
      .trim();
    const fade = animation === 'fade' || (!animation && !!fadeByDefault?.());
    popup[toggleState]('--fade-animation', fade);
    popup[toggleState]('--no-animation', animation === 'none');
  });
}
