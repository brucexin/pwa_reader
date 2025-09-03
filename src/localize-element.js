import { updateWhenLocaleChanges } from '../node_modules/@lit/localize';

import { LitElement, html, css } from 'lit';

export class LocalizeElement extends LitElement {
  constructor() {
    super();
    updateWhenLocaleChanges(this);
  }
}
