import { updateWhenLocaleChanges } from '@lit/localize';

import { LitElement, html, css } from 'lit';

export class LocalizeElement extends LitElement {
  constructor() {
    super();
    updateWhenLocaleChanges(this);
  }
}
