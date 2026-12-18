// The name a screen reader gets for an ExternalLink. Browsers put a space before the hidden
// text, because its absolute position makes it a block.
export function externalLinkName(label: string) {
  return `${label} , leaves this site`;
}
