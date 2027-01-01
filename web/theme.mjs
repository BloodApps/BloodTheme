// The theme of the app pages: Vein, taken from stylesheet/themes.css, so that a colour changes in one place. Light
// and dark follow the system; the button of the menu overrides that with data-mode.

const block = (css, selector) => {
  const found = css.split('\n}\n').find((part) => part.includes(`${selector} {`));
  if (!found) throw new Error(`themes.css has no block for ${selector}`);
  return found.slice(found.indexOf(`${selector} {`) + selector.length + 3).trim().replace(/^ +/gm, '');
};

const rule = (selector, body) => `${selector} {\n  ${body.replaceAll('\n', '\n  ')}\n}`;

export function veinCss(themes) {
  const light = block(themes, '[data-theme="vein"]');
  const dark = block(themes, '[data-theme="vein"][data-mode="dark"]');
  return [
    '/* Generated from stylesheet/themes.css of BloodTheme (theme Vein). Do not edit by hand. */',
    rule(':root', light),
    `@media (prefers-color-scheme: dark) {\n${rule(':root:not([data-mode="light"])', dark)}\n}`,
    rule(':root[data-mode="dark"]', dark),
    '',
  ].join('\n');
}
