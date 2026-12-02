/*! hosts-overview-card 1.0.0 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i5 = decorators.length - 1, decorator; i5 >= 0; i5--)
    if (decorator = decorators[i5])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t4, e5, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t4, this.t = e5;
  }
  get styleSheet() {
    let t4 = this.o;
    const s4 = this.t;
    if (e && void 0 === t4) {
      const e5 = void 0 !== s4 && 1 === s4.length;
      e5 && (t4 = o.get(s4)), void 0 === t4 && ((this.o = t4 = new CSSStyleSheet()).replaceSync(this.cssText), e5 && o.set(s4, t4));
    }
    return t4;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t4) => new n("string" == typeof t4 ? t4 : t4 + "", void 0, s);
var i = (t4, ...e5) => {
  const o6 = 1 === t4.length ? t4[0] : e5.reduce((e6, s4, o7) => e6 + ((t5) => {
    if (true === t5._$cssResult$) return t5.cssText;
    if ("number" == typeof t5) return t5;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t5 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s4) + t4[o7 + 1], t4[0]);
  return new n(o6, t4, s);
};
var S = (s4, o6) => {
  if (e) s4.adoptedStyleSheets = o6.map((t4) => t4 instanceof CSSStyleSheet ? t4 : t4.styleSheet);
  else for (const e5 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e5.cssText, s4.appendChild(o7);
  }
};
var c = e ? (t4) => t4 : (t4) => t4 instanceof CSSStyleSheet ? ((t5) => {
  let e5 = "";
  for (const s4 of t5.cssRules) e5 += s4.cssText;
  return r(e5);
})(t4) : t4;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t4, s4) => t4;
var u = { toAttribute(t4, s4) {
  switch (s4) {
    case Boolean:
      t4 = t4 ? l : null;
      break;
    case Object:
    case Array:
      t4 = null == t4 ? t4 : JSON.stringify(t4);
  }
  return t4;
}, fromAttribute(t4, s4) {
  let i5 = t4;
  switch (s4) {
    case Boolean:
      i5 = null !== t4;
      break;
    case Number:
      i5 = null === t4 ? null : Number(t4);
      break;
    case Object:
    case Array:
      try {
        i5 = JSON.parse(t4);
      } catch (t5) {
        i5 = null;
      }
  }
  return i5;
} };
var f = (t4, s4) => !i2(t4, s4);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t4) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t4);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t4, s4 = b) {
    if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t4) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t4, s4), !s4.noAccessor) {
      const i5 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t4, i5, s4);
      void 0 !== h3 && e2(this.prototype, t4, h3);
    }
  }
  static getPropertyDescriptor(t4, s4, i5) {
    const { get: e5, set: r6 } = h(this.prototype, t4) ?? { get() {
      return this[s4];
    }, set(t5) {
      this[s4] = t5;
    } };
    return { get: e5, set(s5) {
      const h3 = e5?.call(this);
      r6?.call(this, s5), this.requestUpdate(t4, h3, i5);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t4) {
    return this.elementProperties.get(t4) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t4 = n2(this);
    t4.finalize(), void 0 !== t4.l && (this.l = [...t4.l]), this.elementProperties = new Map(t4.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t5 = this.properties, s4 = [...r2(t5), ...o2(t5)];
      for (const i5 of s4) this.createProperty(i5, t5[i5]);
    }
    const t4 = this[Symbol.metadata];
    if (null !== t4) {
      const s4 = litPropertyMetadata.get(t4);
      if (void 0 !== s4) for (const [t5, i5] of s4) this.elementProperties.set(t5, i5);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t5, s4] of this.elementProperties) {
      const i5 = this._$Eu(t5, s4);
      void 0 !== i5 && this._$Eh.set(i5, t5);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s4) {
    const i5 = [];
    if (Array.isArray(s4)) {
      const e5 = new Set(s4.flat(1 / 0).reverse());
      for (const s5 of e5) i5.unshift(c(s5));
    } else void 0 !== s4 && i5.push(c(s4));
    return i5;
  }
  static _$Eu(t4, s4) {
    const i5 = s4.attribute;
    return false === i5 ? void 0 : "string" == typeof i5 ? i5 : "string" == typeof t4 ? t4.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t4) => this.enableUpdating = t4), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t4) => t4(this));
  }
  addController(t4) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t4), void 0 !== this.renderRoot && this.isConnected && t4.hostConnected?.();
  }
  removeController(t4) {
    this._$EO?.delete(t4);
  }
  _$E_() {
    const t4 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
    for (const i5 of s4.keys()) this.hasOwnProperty(i5) && (t4.set(i5, this[i5]), delete this[i5]);
    t4.size > 0 && (this._$Ep = t4);
  }
  createRenderRoot() {
    const t4 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t4, this.constructor.elementStyles), t4;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t4) => t4.hostConnected?.());
  }
  enableUpdating(t4) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t4) => t4.hostDisconnected?.());
  }
  attributeChangedCallback(t4, s4, i5) {
    this._$AK(t4, i5);
  }
  _$ET(t4, s4) {
    const i5 = this.constructor.elementProperties.get(t4), e5 = this.constructor._$Eu(t4, i5);
    if (void 0 !== e5 && true === i5.reflect) {
      const h3 = (void 0 !== i5.converter?.toAttribute ? i5.converter : u).toAttribute(s4, i5.type);
      this._$Em = t4, null == h3 ? this.removeAttribute(e5) : this.setAttribute(e5, h3), this._$Em = null;
    }
  }
  _$AK(t4, s4) {
    const i5 = this.constructor, e5 = i5._$Eh.get(t4);
    if (void 0 !== e5 && this._$Em !== e5) {
      const t5 = i5.getPropertyOptions(e5), h3 = "function" == typeof t5.converter ? { fromAttribute: t5.converter } : void 0 !== t5.converter?.fromAttribute ? t5.converter : u;
      this._$Em = e5;
      const r6 = h3.fromAttribute(s4, t5.type);
      this[e5] = r6 ?? this._$Ej?.get(e5) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t4, s4, i5, e5 = false, h3) {
    if (void 0 !== t4) {
      const r6 = this.constructor;
      if (false === e5 && (h3 = this[t4]), i5 ?? (i5 = r6.getPropertyOptions(t4)), !((i5.hasChanged ?? f)(h3, s4) || i5.useDefault && i5.reflect && h3 === this._$Ej?.get(t4) && !this.hasAttribute(r6._$Eu(t4, i5)))) return;
      this.C(t4, s4, i5);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t4, s4, { useDefault: i5, reflect: e5, wrapped: h3 }, r6) {
    i5 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t4) && (this._$Ej.set(t4, r6 ?? s4 ?? this[t4]), true !== h3 || void 0 !== r6) || (this._$AL.has(t4) || (this.hasUpdated || i5 || (s4 = void 0), this._$AL.set(t4, s4)), true === e5 && this._$Em !== t4 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t4));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t5) {
      Promise.reject(t5);
    }
    const t4 = this.scheduleUpdate();
    return null != t4 && await t4, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t6, s5] of this._$Ep) this[t6] = s5;
        this._$Ep = void 0;
      }
      const t5 = this.constructor.elementProperties;
      if (t5.size > 0) for (const [s5, i5] of t5) {
        const { wrapped: t6 } = i5, e5 = this[s5];
        true !== t6 || this._$AL.has(s5) || void 0 === e5 || this.C(s5, void 0, i5, e5);
      }
    }
    let t4 = false;
    const s4 = this._$AL;
    try {
      t4 = this.shouldUpdate(s4), t4 ? (this.willUpdate(s4), this._$EO?.forEach((t5) => t5.hostUpdate?.()), this.update(s4)) : this._$EM();
    } catch (s5) {
      throw t4 = false, this._$EM(), s5;
    }
    t4 && this._$AE(s4);
  }
  willUpdate(t4) {
  }
  _$AE(t4) {
    this._$EO?.forEach((t5) => t5.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t4)), this.updated(t4);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t4) {
    return true;
  }
  update(t4) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t5) => this._$ET(t5, this[t5]))), this._$EM();
  }
  updated(t4) {
  }
  firstUpdated(t4) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t4) => t4;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t4) => t4 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t4) => null === t4 || "object" != typeof t4 && "function" != typeof t4;
var u2 = Array.isArray;
var d2 = (t4) => u2(t4) || "function" == typeof t4?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t4) => (i5, ...s4) => ({ _$litType$: t4, strings: i5, values: s4 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t4, i5) {
  if (!u2(t4) || !t4.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i5) : i5;
}
var N = (t4, i5) => {
  const s4 = t4.length - 1, e5 = [];
  let n5, l3 = 2 === i5 ? "<svg>" : 3 === i5 ? "<math>" : "", c4 = v;
  for (let i6 = 0; i6 < s4; i6++) {
    const s5 = t4[i6];
    let a3, u3, d3 = -1, f3 = 0;
    for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n5 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n5 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n5 = void 0);
    const x2 = c4 === p2 && t4[i6 + 1].startsWith("/>") ? " " : "";
    l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e5.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i6 : x2);
  }
  return [V(t4, l3 + (t4[s4] || "<?>") + (2 === i5 ? "</svg>" : 3 === i5 ? "</math>" : "")), e5];
};
var S2 = class _S {
  constructor({ strings: t4, _$litType$: i5 }, e5) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u3 = t4.length - 1, d3 = this.parts, [f3, v2] = N(t4, i5);
    if (this.el = _S.createElement(f3, e5), P.currentNode = this.el.content, 2 === i5 || 3 === i5) {
      const t5 = this.el.content.firstChild;
      t5.replaceWith(...t5.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u3; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t5 of r6.getAttributeNames()) if (t5.endsWith(h2)) {
          const i6 = v2[a3++], s4 = r6.getAttribute(t5).split(o3), e6 = /([.?@])?(.*)/.exec(i6);
          d3.push({ type: 1, index: l3, name: e6[2], strings: s4, ctor: "." === e6[1] ? I : "?" === e6[1] ? L : "@" === e6[1] ? z : H }), r6.removeAttribute(t5);
        } else t5.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t5));
        if (y2.test(r6.tagName)) {
          const t5 = r6.textContent.split(o3), i6 = t5.length - 1;
          if (i6 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s4 = 0; s4 < i6; s4++) r6.append(t5[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t5[i6], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t5 = -1;
        for (; -1 !== (t5 = r6.data.indexOf(o3, t5 + 1)); ) d3.push({ type: 7, index: l3 }), t5 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t4, i5) {
    const s4 = l2.createElement("template");
    return s4.innerHTML = t4, s4;
  }
};
function M(t4, i5, s4 = t4, e5) {
  if (i5 === E) return i5;
  let h3 = void 0 !== e5 ? s4._$Co?.[e5] : s4._$Cl;
  const o6 = a2(i5) ? void 0 : i5._$litDirective$;
  return h3?.constructor !== o6 && (h3?._$AO?.(false), void 0 === o6 ? h3 = void 0 : (h3 = new o6(t4), h3._$AT(t4, s4, e5)), void 0 !== e5 ? (s4._$Co ?? (s4._$Co = []))[e5] = h3 : s4._$Cl = h3), void 0 !== h3 && (i5 = M(t4, h3._$AS(t4, i5.values), h3, e5)), i5;
}
var R = class {
  constructor(t4, i5) {
    this._$AV = [], this._$AN = void 0, this._$AD = t4, this._$AM = i5;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t4) {
    const { el: { content: i5 }, parts: s4 } = this._$AD, e5 = (t4?.creationScope ?? l2).importNode(i5, true);
    P.currentNode = e5;
    let h3 = P.nextNode(), o6 = 0, n5 = 0, r6 = s4[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i6;
        2 === r6.type ? i6 = new k(h3, h3.nextSibling, this, t4) : 1 === r6.type ? i6 = new r6.ctor(h3, r6.name, r6.strings, this, t4) : 6 === r6.type && (i6 = new Z(h3, this, t4)), this._$AV.push(i6), r6 = s4[++n5];
      }
      o6 !== r6?.index && (h3 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e5;
  }
  p(t4) {
    let i5 = 0;
    for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t4, s4, i5), i5 += s4.strings.length - 2) : s4._$AI(t4[i5])), i5++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t4, i5, s4, e5) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t4, this._$AB = i5, this._$AM = s4, this.options = e5, this._$Cv = e5?.isConnected ?? true;
  }
  get parentNode() {
    let t4 = this._$AA.parentNode;
    const i5 = this._$AM;
    return void 0 !== i5 && 11 === t4?.nodeType && (t4 = i5.parentNode), t4;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t4, i5 = this) {
    t4 = M(this, t4, i5), a2(t4) ? t4 === A || null == t4 || "" === t4 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t4 !== this._$AH && t4 !== E && this._(t4) : void 0 !== t4._$litType$ ? this.$(t4) : void 0 !== t4.nodeType ? this.T(t4) : d2(t4) ? this.k(t4) : this._(t4);
  }
  O(t4) {
    return this._$AA.parentNode.insertBefore(t4, this._$AB);
  }
  T(t4) {
    this._$AH !== t4 && (this._$AR(), this._$AH = this.O(t4));
  }
  _(t4) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t4 : this.T(l2.createTextNode(t4)), this._$AH = t4;
  }
  $(t4) {
    const { values: i5, _$litType$: s4 } = t4, e5 = "number" == typeof s4 ? this._$AC(t4) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
    if (this._$AH?._$AD === e5) this._$AH.p(i5);
    else {
      const t5 = new R(e5, this), s5 = t5.u(this.options);
      t5.p(i5), this.T(s5), this._$AH = t5;
    }
  }
  _$AC(t4) {
    let i5 = C.get(t4.strings);
    return void 0 === i5 && C.set(t4.strings, i5 = new S2(t4)), i5;
  }
  k(t4) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i5 = this._$AH;
    let s4, e5 = 0;
    for (const h3 of t4) e5 === i5.length ? i5.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i5[e5], s4._$AI(h3), e5++;
    e5 < i5.length && (this._$AR(s4 && s4._$AB.nextSibling, e5), i5.length = e5);
  }
  _$AR(t4 = this._$AA.nextSibling, s4) {
    for (this._$AP?.(false, true, s4); t4 !== this._$AB; ) {
      const s5 = i3(t4).nextSibling;
      i3(t4).remove(), t4 = s5;
    }
  }
  setConnected(t4) {
    void 0 === this._$AM && (this._$Cv = t4, this._$AP?.(t4));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t4, i5, s4, e5, h3) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t4, this.name = i5, this._$AM = e5, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
  }
  _$AI(t4, i5 = this, s4, e5) {
    const h3 = this.strings;
    let o6 = false;
    if (void 0 === h3) t4 = M(this, t4, i5, 0), o6 = !a2(t4) || t4 !== this._$AH && t4 !== E, o6 && (this._$AH = t4);
    else {
      const e6 = t4;
      let n5, r6;
      for (t4 = h3[0], n5 = 0; n5 < h3.length - 1; n5++) r6 = M(this, e6[s4 + n5], i5, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t4 = A : t4 !== A && (t4 += (r6 ?? "") + h3[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e5 && this.j(t4);
  }
  j(t4) {
    t4 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t4 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t4) {
    this.element[this.name] = t4 === A ? void 0 : t4;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t4) {
    this.element.toggleAttribute(this.name, !!t4 && t4 !== A);
  }
};
var z = class extends H {
  constructor(t4, i5, s4, e5, h3) {
    super(t4, i5, s4, e5, h3), this.type = 5;
  }
  _$AI(t4, i5 = this) {
    if ((t4 = M(this, t4, i5, 0) ?? A) === E) return;
    const s4 = this._$AH, e5 = t4 === A && s4 !== A || t4.capture !== s4.capture || t4.once !== s4.once || t4.passive !== s4.passive, h3 = t4 !== A && (s4 === A || e5);
    e5 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t4), this._$AH = t4;
  }
  handleEvent(t4) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t4) : this._$AH.handleEvent(t4);
  }
};
var Z = class {
  constructor(t4, i5, s4) {
    this.element = t4, this.type = 6, this._$AN = void 0, this._$AM = i5, this.options = s4;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t4) {
    M(this, t4);
  }
};
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t4, i5, s4) => {
  const e5 = s4?.renderBefore ?? i5;
  let h3 = e5._$litPart$;
  if (void 0 === h3) {
    const t5 = s4?.renderBefore ?? null;
    e5._$litPart$ = h3 = new k(i5.insertBefore(c3(), t5), t5, void 0, s4 ?? {});
  }
  return h3._$AI(t4), h3;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t4 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t4.firstChild), t4;
  }
  update(t4) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t4), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/custom-element.js
var t3 = (t4) => (e5, o6) => {
  void 0 !== o6 ? o6.addInitializer(() => {
    customElements.define(t4, e5);
  }) : customElements.define(t4, e5);
};

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t4 = o5, e5, r6) => {
  const { kind: n5, metadata: i5 } = r6;
  let s4 = globalThis.litPropertyMetadata.get(i5);
  if (void 0 === s4 && globalThis.litPropertyMetadata.set(i5, s4 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t4 = Object.create(t4)).wrapped = true), s4.set(r6.name, t4), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e5.get.call(this);
      e5.set.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    }, init(e6) {
      return void 0 !== e6 && this.C(o6, void 0, t4, e6), e6;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e5.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t4) {
  return (e5, o6) => "object" == typeof o6 ? r4(t4, e5, o6) : ((t5, e6, o7) => {
    const r6 = e6.hasOwnProperty(o7);
    return e6.constructor.createProperty(o7, t5), r6 ? Object.getOwnPropertyDescriptor(e6, o7) : void 0;
  })(t4, e5, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// src/const.ts
var CARD_VERSION = "1.0.0";
var DEFAULT_SCROLL_INDICATOR = "both";
var DEFAULT_THRESHOLDS = {
  cpu_warning: 50,
  cpu_critical: 80,
  memory_warning: 80,
  memory_critical: 90,
  disk_warning: 80,
  disk_critical: 90,
  swap_warning: 50,
  swap_critical: 80,
  temperature_warning: 60,
  temperature_critical: 75
};

// src/fade.ts
var SCROLL_INDICATORS = ["both", "fade", "scrollbar"];
function validScrollIndicator(config) {
  return config.scroll_indicator === void 0 || config.scroll_indicator === null || SCROLL_INDICATORS.includes(config.scroll_indicator);
}
function scrollIndicator(config, fallback) {
  return config.scroll_indicator ?? fallback;
}
function scrollIndicatorSchema(text) {
  return [
    {
      name: "scroll_indicator",
      selector: {
        select: {
          mode: "dropdown",
          options: SCROLL_INDICATORS.map((value) => ({ value, label: text(`editor.scroll_indicator_${value}`) }))
        }
      }
    }
  ];
}
function scrollIndicatorData(config, fallback) {
  return { ...config, scroll_indicator: scrollIndicator(config, fallback) };
}
function tidyScrollIndicator(config, fallback) {
  const tidied = { ...config };
  if (scrollIndicator(tidied, fallback) === fallback) {
    delete tidied.scroll_indicator;
  }
  return tidied;
}
var fadeStyles = i`
    .fades {
        --fade-length: min(24px, 25%);
        scroll-padding-block: calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)) var(--fade-length, 24px);
    }

    .fade-top {
        mask-image: linear-gradient(
            to bottom,
            #000 var(--fade-top-offset, 0px),
            transparent var(--fade-top-offset, 0px),
            #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px))
        );
    }

    .fade-bottom {
        mask-image: linear-gradient(to top, transparent, #000 var(--fade-length, 24px));
    }

    .fade-top.fade-bottom {
        mask-image: linear-gradient(
            to bottom,
            #000 var(--fade-top-offset, 0px),
            transparent var(--fade-top-offset, 0px),
            #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)),
            #000 calc(100% - var(--fade-length, 24px)),
            transparent
        );
    }

    /* Over the card's own scrollbar style, whatever its selector. */
    .scroll-hidden {
        scrollbar-width: none !important;
    }

    .scroll-hidden::-webkit-scrollbar {
        display: none;
    }
`;
function markFade(part) {
  const hidden = part.scrollHeight - part.clientHeight;
  part.classList.toggle("fade-top", hidden > 1 && part.scrollTop > 1);
  part.classList.toggle("fade-bottom", hidden > 1 && hidden - part.scrollTop > 1);
}
var onScroll = (event) => markFade(event.currentTarget);
var ScrollFade = class {
  constructor(host, parts, indicator) {
    this.host = host;
    this.parts = parts;
    this.indicator = indicator;
    /** Each followed part with the children whose size it watches. */
    this.followed = /* @__PURE__ */ new Map();
    this.resized = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver((entries) => {
      for (const { target } of entries) {
        const part = this.followed.has(target) ? target : target.parentElement;
        if (part && this.followed.has(part)) {
          markFade(part);
        }
      }
    });
    host.addController(this);
  }
  hostConnected() {
    if (this.host.hasUpdated) {
      this.follow();
    }
  }
  hostUpdated() {
    if (this.host.isConnected) {
      this.follow();
    }
  }
  hostDisconnected() {
    for (const part of [...this.followed.keys()]) {
      this.forget(part);
    }
  }
  follow() {
    const indicator = this.indicator();
    const now = new Set(indicator === "scrollbar" ? [] : this.parts());
    for (const part of [...this.followed.keys()]) {
      if (!now.has(part)) {
        this.forget(part);
      }
    }
    for (const part of now) {
      if (!this.followed.has(part)) {
        part.addEventListener("scroll", onScroll, { passive: true });
        this.resized?.observe(part);
      }
      part.classList.add("fades");
      part.classList.toggle("scroll-hidden", indicator === "fade");
      const before = this.followed.get(part) ?? [];
      const children = [...part.children];
      before.filter((child) => !children.includes(child)).forEach((child) => this.resized?.unobserve(child));
      children.filter((child) => !before.includes(child)).forEach((child) => this.resized?.observe(child));
      this.followed.set(part, children);
      markFade(part);
    }
  }
  forget(part) {
    this.followed.get(part)?.forEach((child) => this.resized?.unobserve(child));
    this.followed.delete(part);
    part.removeEventListener("scroll", onScroll);
    this.resized?.unobserve(part);
    part.classList.remove("fades", "fade-top", "fade-bottom", "scroll-hidden");
  }
};

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "Hosts overview card",
    description: "The machines of your network, a host with its virtual machines, and their load, memory, disks, updates and uptime",
    title: "Machines",
    no_machines: "Add the machines in the card's settings",
    invalid_configuration: "Invalid configuration",
    invalid_height: "Invalid height. height and max_height must be positive numbers of pixels, and height_mode auto, fixed or max.",
    invalid_row_step: "Invalid rounding. row_step must be full or half.",
    invalid_scroll_indicator: "Invalid scroll_indicator. It must be both, fade or scrollbar."
  },
  card: {
    cpu: "CPU",
    memory: "RAM",
    disk: "Disk",
    swap: "Swap",
    guests: "Virtual machines",
    up: "On",
    up_for: "Up {time}",
    down: "Unreachable",
    down_short: "off",
    minutes: "{count} min",
    hours: "{count} h",
    days: "{count} d",
    load: "load {load}",
    memory_split: "RAM {used} in use, {given} given to virtual machines",
    memory_given: "{given} of RAM given to virtual machines",
    free: "free {amount}",
    packages_one: "{count} package",
    packages_other: "{count} packages",
    packages_security_one: "{count} package, {security} security",
    packages_security_other: "{count} packages, {security} security",
    attention: "Needs attention",
    updates: "Updates waiting",
    disk_problem: "A problem",
    self_test: "self-test {date}",
    wake: "Wake",
    all_ok: "All good",
    problems_one: "{count} problem",
    problems_other: "{count} problems",
    pending_one: "{count} to update",
    pending_other: "{count} to update"
  },
  editor: {
    title: "Title",
    machines: "Machines",
    machines_none: "No machines yet",
    machine_add: "Add a machine",
    machine_new: "New machine",
    machine_remove: "Remove",
    machine_up: "Move up",
    machine_down: "Move down",
    machine_on: "on {name}",
    name: "Name",
    icon: "Icon",
    parent: "Runs on",
    parent_helper: "The host this one is a virtual machine of",
    status: "Status",
    status_helper: "On while the machine is up, such as a ping sensor",
    cpu: "CPU in %",
    memory: "Memory in %",
    memory_used: "Memory used",
    memory_total: "Memory in all",
    memory_total_helper: "A host's and its virtual machines' totals show how its memory is shared between them",
    disk: "Disk in %",
    disk_used: "Disk used",
    disk_total: "Disk in all",
    swap: "Swap in %",
    load: "Load average",
    temperature: "Temperature",
    last_boot: "Last boot",
    last_boot_helper: "A timestamp, shown as how long the machine has been up",
    updates: "Update entities",
    updates_helper: "The first one's installed version is shown as the machine's",
    packages: "Packages waiting",
    packages_security_attribute: "Its attribute of security updates",
    attention: "Needs attention",
    attention_helper: "Binary sensors that are on while the machine needs a look, such as a reboot",
    attention_attribute: "Their attribute that says why",
    mounts: "Mounts",
    mounts_helper: "An entity with an attribute that maps each mount point to how full it is in %",
    mounts_attribute: "Its attribute of mounts",
    wake: "Wake button",
    disks: "Disks",
    disk_name: "Name",
    disk_problem: "Problem",
    disk_problem_helper: "A binary sensor that is on while the disk has a problem",
    disk_problem_attribute: "Its attribute that names the problems",
    disk_temperature: "Temperature",
    disk_self_test: "Last self-test",
    parts_section: "Load, memory and disk",
    upkeep_section: "Updates and attention",
    disks_section: "Disks and mounts",
    thresholds: "Warning and critical levels",
    cpu_warning: "CPU, warning at %",
    cpu_critical: "CPU, critical at %",
    memory_warning: "Memory, warning at %",
    memory_critical: "Memory, critical at %",
    disk_warning: "Disk, warning at %",
    disk_critical: "Disk, critical at %",
    swap_warning: "Swap, warning at %",
    swap_critical: "Swap, critical at %",
    temperature_warning: "Temperature, warning at",
    temperature_critical: "Temperature, critical at",
    row_step: "Rounding in a sections view",
    row_step_helper: "With automatic row height, the card's height is rounded up to whole rows, or to half rows to save space",
    row_step_full: "Whole rows",
    row_step_half: "Half rows",
    scroll_indicator: "Scrolling",
    scroll_indicator_helper: "Shown when the card's height is limited and its content doesn't all fit",
    scroll_indicator_both: "Faded edge and scrollbar",
    scroll_indicator_fade: "Faded edge",
    scroll_indicator_scrollbar: "Scrollbar"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "Konekortti",
    description: "Verkon koneet, is\xE4nt\xE4 virtuaalikoneineen, ja niiden kuorma, muisti, levyt, p\xE4ivitykset ja k\xE4yntiaika",
    title: "Koneet",
    no_machines: "Lis\xE4\xE4 koneet kortin asetuksista",
    invalid_configuration: "Virheelliset asetukset",
    invalid_height: "Virheellinen korkeus. Korkeuksien (height ja max_height) on oltava positiivisia lukuja pikselein\xE4, ja korkeustilan (height_mode) auto, fixed tai max.",
    invalid_row_step: "Virheellinen py\xF6ristys. Py\xF6ristyksen (row_step) on oltava full tai half.",
    invalid_scroll_indicator: "Virheellinen scroll_indicator. Sen on oltava both, fade tai scrollbar."
  },
  card: {
    cpu: "CPU",
    memory: "RAM",
    disk: "Levy",
    swap: "Swap",
    guests: "Virtuaalikoneet",
    up: "P\xE4\xE4ll\xE4",
    up_for: "K\xE4ynniss\xE4 {time}",
    down: "Ei tavoitettavissa",
    down_short: "pois",
    minutes: "{count} min",
    hours: "{count} h",
    days: "{count} pv",
    load: "kuorma {load}",
    memory_split: "RAM {used} k\xE4yt\xF6ss\xE4, virtuaalikoneille varattu {given}",
    memory_given: "Virtuaalikoneille varattu {given} muistista",
    free: "vapaana {amount}",
    packages_one: "{count} paketti",
    packages_other: "{count} pakettia",
    packages_security_one: "{count} paketti, {security} tietoturva",
    packages_security_other: "{count} pakettia, {security} tietoturva",
    attention: "Vaatii huomiota",
    updates: "P\xE4ivityksi\xE4 odottaa",
    disk_problem: "Ongelma",
    self_test: "itsetesti {date}",
    wake: "Her\xE4t\xE4",
    all_ok: "Kaikki kunnossa",
    problems_one: "{count} ongelma",
    problems_other: "{count} ongelmaa",
    pending_one: "{count} p\xE4ivitett\xE4v\xE4",
    pending_other: "{count} p\xE4ivitett\xE4v\xE4\xE4"
  },
  editor: {
    title: "Otsikko",
    machines: "Koneet",
    machines_none: "Ei viel\xE4 koneita",
    machine_add: "Lis\xE4\xE4 kone",
    machine_new: "Uusi kone",
    machine_remove: "Poista",
    machine_up: "Siirr\xE4 yl\xF6s",
    machine_down: "Siirr\xE4 alas",
    machine_on: "is\xE4nt\xE4n\xE4 {name}",
    name: "Nimi",
    icon: "Kuvake",
    parent: "Is\xE4nt\xE4",
    parent_helper: "Is\xE4nt\xE4, jonka virtuaalikone t\xE4m\xE4 on",
    status: "Tila",
    status_helper: "P\xE4\xE4ll\xE4, kun kone on k\xE4ynniss\xE4, esimerkiksi ping-anturi",
    cpu: "CPU (%)",
    memory: "Muisti (%)",
    memory_used: "Muistia k\xE4yt\xF6ss\xE4",
    memory_total: "Muistia yhteens\xE4",
    memory_total_helper: "Is\xE4nn\xE4n ja sen virtuaalikoneiden kokonaismuisteista n\xE4kyy, miten muisti jakautuu niiden kesken",
    disk: "Levy (%)",
    disk_used: "Levy\xE4 k\xE4yt\xF6ss\xE4",
    disk_total: "Levy\xE4 yhteens\xE4",
    swap: "Swap (%)",
    load: "Kuorma",
    temperature: "L\xE4mp\xF6tila",
    last_boot: "Viimeisin k\xE4ynnistys",
    last_boot_helper: "Aikaleima, josta n\xE4ytet\xE4\xE4n, kauanko kone on ollut k\xE4ynniss\xE4",
    updates: "P\xE4ivitysentiteetit",
    updates_helper: "Ensimm\xE4isen asennettu versio n\xE4ytet\xE4\xE4n koneen versiona",
    packages: "Odottavat paketit",
    packages_security_attribute: "Tietoturvap\xE4ivitysten attribuutti",
    attention: "Vaatii huomiota",
    attention_helper: "Bin\xE4\xE4rianturit, jotka ovat p\xE4\xE4ll\xE4, kun kone kaipaa huomiota, esimerkiksi uudelleenk\xE4ynnistyst\xE4",
    attention_attribute: "Syyn kertova attribuutti",
    mounts: "Liitospisteet",
    mounts_helper: "Entiteetti, jonka attribuutti kertoo kunkin liitospisteen t\xE4ytt\xF6asteen prosentteina",
    mounts_attribute: "Liitospisteiden attribuutti",
    wake: "Her\xE4tyspainike",
    disks: "Levyt",
    disk_name: "Nimi",
    disk_problem: "Ongelma",
    disk_problem_helper: "Bin\xE4\xE4rianturi, joka on p\xE4\xE4ll\xE4, kun levyss\xE4 on ongelma",
    disk_problem_attribute: "Ongelmat nime\xE4v\xE4 attribuutti",
    disk_temperature: "L\xE4mp\xF6tila",
    disk_self_test: "Viimeisin itsetesti",
    parts_section: "Kuorma, muisti ja levy",
    upkeep_section: "P\xE4ivitykset ja huomiot",
    disks_section: "Levyt ja liitospisteet",
    thresholds: "Varoitus- ja h\xE4lytysrajat",
    cpu_warning: "CPU, varoitus (%)",
    cpu_critical: "CPU, h\xE4lytys (%)",
    memory_warning: "Muisti, varoitus (%)",
    memory_critical: "Muisti, h\xE4lytys (%)",
    disk_warning: "Levy, varoitus (%)",
    disk_critical: "Levy, h\xE4lytys (%)",
    swap_warning: "Swap, varoitus (%)",
    swap_critical: "Swap, h\xE4lytys (%)",
    temperature_warning: "L\xE4mp\xF6tila, varoitus",
    temperature_critical: "L\xE4mp\xF6tila, h\xE4lytys",
    row_step: "Py\xF6ristys osioihin jaetussa n\xE4kym\xE4ss\xE4",
    row_step_helper: "Automaattisella rivikorkeudella kortin korkeus py\xF6ristet\xE4\xE4n yl\xF6sp\xE4in kokonaisiin riveihin, tai tilan s\xE4\xE4st\xE4miseksi puolikkaisiin riveihin",
    row_step_full: "Kokonaisiin riveihin",
    row_step_half: "Puolikkaisiin riveihin",
    scroll_indicator: "Vieritys",
    scroll_indicator_helper: "N\xE4kyy, kun kortin korkeus on rajattu eik\xE4 koko sis\xE4lt\xF6 mahdu siihen",
    scroll_indicator_both: "H\xE4ivytetty reuna ja vierityspalkki",
    scroll_indicator_fade: "H\xE4ivytetty reuna",
    scroll_indicator_scrollbar: "Vierityspalkki"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  for (const code of languageCodes(language)) {
    const text = read(LANGUAGES[code], key);
    if (text !== void 0) {
      return text;
    }
  }
  return read(LANGUAGES.en, key) ?? key;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/height.ts
var HEIGHT_MODES = ["auto", "fixed", "max"];
var pixels = (value) => value == null || typeof value === "number" && Number.isFinite(value) && value > 0;
function validHeight(config) {
  return (config.height_mode == null || HEIGHT_MODES.includes(config.height_mode)) && pixels(config.height) && pixels(config.max_height);
}
function heightMode(config) {
  return config.height_mode ?? (config.height ? "fixed" : config.max_height ? "max" : "auto");
}
var ROW_HEIGHT = 56;
var ROW_GAP = 8;
function heightStyle(config, layout, minimum = 0) {
  const rows = config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
  if (layout === "grid" && typeof rows === "number") {
    return "height: 100%";
  }
  const mode = heightMode(config);
  if (mode === "fixed" && config.height) {
    return `height: ${Math.max(config.height, minimum)}px`;
  }
  return mode === "max" && config.max_height ? `max-height: ${Math.max(config.max_height, minimum)}px` : "";
}
function gridMinRows(minimum) {
  return Math.max(1, Math.ceil((minimum + ROW_GAP) / (ROW_HEIGHT + ROW_GAP)));
}
function heightCardSize(config, content, minimum = 0) {
  const mode = heightMode(config);
  if (mode === "fixed" && config.height) {
    return Math.max(1, Math.round(Math.max(config.height, minimum) / 50));
  }
  return mode === "max" && config.max_height ? Math.max(1, Math.min(content, Math.round(Math.max(config.max_height, minimum) / 50))) : content;
}

// src/rows.ts
var ROW_STEPS = ["full", "half"];
var ROW_PX = 64;
var ROW_GAP_PX = 8;
function validRowStep(config) {
  return config.row_step === void 0 || config.row_step === null || ROW_STEPS.includes(config.row_step);
}
var step = (config) => config.row_step === "half" ? ROW_PX / 2 : ROW_PX;
var SLACK_PX = 0.01;
function drawnScale(card) {
  const layout = Number.parseFloat(getComputedStyle(card).width) || 0;
  const drawn = card.getBoundingClientRect().width;
  return layout > 0 && drawn > 0 ? drawn / layout : 1;
}
function filledHeight(content, config, limit = Infinity) {
  return Math.min(Math.max(1, Math.ceil((content - SLACK_PX + ROW_GAP_PX) / step(config))) * step(config) - ROW_GAP_PX, limit);
}
function spareRoom(filled, content) {
  return Math.max(0, Math.floor(filled - content + SLACK_PX));
}
function fillLimit(config, layout, minimum = 0) {
  const rows = config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
  if (layout !== "grid" || typeof rows === "number") {
    return 0;
  }
  const mode = heightMode(config);
  if (mode === "fixed" && config.height) {
    return 0;
  }
  if (mode !== "max" || !config.max_height) {
    return Infinity;
  }
  const down = Math.floor((config.max_height + ROW_GAP_PX) / step(config)) * step(config) - ROW_GAP_PX;
  return Math.max(down, filledHeight(minimum, config));
}
function filledStyle(config, layout, minimum, filled) {
  const limit = fillLimit(config, layout, minimum);
  if (!limit) {
    return heightStyle(config, layout, minimum);
  }
  return [limit < Infinity && `max-height: ${limit}px`, filled && `min-height: ${filled}px`].filter(Boolean).join("; ");
}
function rowStepSchema(config, text) {
  if (heightMode(config) === "fixed" && config.height) {
    return [];
  }
  return [
    {
      name: "row_step",
      selector: {
        select: { mode: "dropdown", options: ROW_STEPS.map((value) => ({ value, label: text(`editor.row_step_${value}`) })) }
      }
    }
  ];
}
function rowStepData(config) {
  return { ...config, row_step: config.row_step ?? "full" };
}
function tidyRowStep(config) {
  const tidied = { ...config };
  if (tidied.row_step !== "half" || heightMode(tidied) === "fixed" && tidied.height) {
    delete tidied.row_step;
  }
  return tidied;
}

// src/types.ts
var METRICS = ["cpu", "memory", "disk", "swap", "temperature"];

// src/editor.ts
var TYPING_MS = 350;
var SENSOR = { entity: { filter: { domain: "sensor" } } };
var BINARY = { entity: { filter: { domain: "binary_sensor" } } };
function machineSchema(machines, index, text) {
  const own = machines[index]?.name.trim();
  const hosts = machines.filter((m2, i5) => i5 !== index && !m2.parent?.trim() && m2.name.trim() && m2.name.trim() !== own);
  return [
    { name: "name", required: true, selector: { text: {} } },
    { name: "icon", selector: { icon: {} } },
    {
      name: "parent",
      selector: {
        select: {
          mode: "dropdown",
          options: [{ value: "", label: "\u2013" }, ...hosts.map((m2) => ({ value: m2.name.trim(), label: m2.name }))]
        }
      }
    },
    { name: "status", selector: { entity: {} } },
    { name: "wake", selector: { entity: { filter: { domain: "button" } } } },
    {
      type: "expandable",
      name: "parts_section",
      flatten: true,
      schema: [
        "cpu",
        "memory",
        "memory_used",
        "memory_total",
        "disk",
        "disk_used",
        "disk_total",
        "swap",
        "load",
        "temperature",
        "last_boot"
      ].map((name) => ({ name, selector: SENSOR }))
    },
    {
      type: "expandable",
      name: "upkeep_section",
      flatten: true,
      schema: [
        { name: "updates", selector: { entity: { multiple: true, filter: { domain: "update" } } } },
        { name: "packages", selector: SENSOR },
        { name: "packages_security_attribute", selector: { text: {} } },
        { name: "attention", selector: { entity: { multiple: true, filter: { domain: "binary_sensor" } } } },
        { name: "attention_attribute", selector: { text: {} } }
      ]
    },
    {
      type: "expandable",
      name: "disks_section",
      flatten: true,
      schema: [
        {
          name: "disks",
          selector: {
            object: {
              multiple: true,
              label_field: "name",
              fields: {
                name: { label: text("editor.disk_name"), selector: { text: {} } },
                problem: {
                  label: text("editor.disk_problem"),
                  description: text("editor.disk_problem_helper"),
                  selector: BINARY
                },
                problem_attribute: { label: text("editor.disk_problem_attribute"), selector: { text: {} } },
                temperature: { label: text("editor.disk_temperature"), selector: SENSOR },
                self_test: { label: text("editor.disk_self_test"), selector: SENSOR }
              }
            }
          }
        },
        { name: "mounts", selector: { entity: {} } },
        { name: "mounts_attribute", selector: { text: {} } }
      ]
    }
  ];
}
var TOP_SCHEMA = [{ name: "title", selector: { text: {} } }];
function schema(config, text) {
  return [
    {
      type: "expandable",
      name: "thresholds",
      schema: METRICS.flatMap(
        (metric) => ["warning", "critical"].map((level) => ({
          name: `${metric}_${level}`,
          selector: { number: { min: 0, max: metric === "temperature" ? 150 : 100, mode: "box" } }
        }))
      )
    },
    ...rowStepSchema(config, text),
    ...scrollIndicatorSchema(text)
  ];
}
var empty = (value) => value === void 0 || value === null || String(value).trim() === "" || Array.isArray(value) && value.length === 0;
function tidyMachine(machine) {
  const kept = Object.fromEntries(Object.entries(machine).filter(([, value]) => !empty(value)));
  if (kept.disks) {
    kept.disks = kept.disks.map((disk) => Object.fromEntries(Object.entries(disk).filter(([, value]) => !empty(value)))).filter((disk) => Object.keys(disk).length > 0);
    if (!kept.disks.length) delete kept.disks;
  }
  const { name, ...rest } = kept;
  return { name: name ?? "", ...rest };
}
function renameHost(machines, index, from, to) {
  if (!from || !to || from === to || machines.some((machine, i5) => i5 !== index && machine.name.trim() === from)) return machines;
  return machines.map((machine, i5) => i5 !== index && machine.parent?.trim() === from ? { ...machine, parent: to } : machine);
}
function tidyThresholds(config) {
  const tidied = { ...config };
  const kept = Object.fromEntries(
    Object.entries(config.thresholds ?? {}).filter(
      ([key, value]) => typeof value === "number" && DEFAULT_THRESHOLDS[key] !== value
    )
  );
  if (Object.keys(kept).length) tidied.thresholds = kept;
  else delete tidied.thresholds;
  return tidied;
}
var HostsOverviewCardEditor = class extends i4 {
  constructor() {
    super();
    this.config = { type: "custom:hosts-overview-card" };
    /** Each machine's last name that wasn't empty, so its guests follow it through a name typed over from scratch. */
    this.hostNames = /* @__PURE__ */ new Map();
    this.add = () => {
      const machines = [...this.config.machines ?? [], { name: this.text("editor.machine_new") }];
      this.open = machines.length - 1;
      this.commit({ ...this.config, machines });
    };
    this.addEventListener("focusout", () => {
      if (this.pending !== void 0) this.send();
    });
  }
  setConfig(config) {
    this.config = { ...config };
  }
  render() {
    if (!this.hass) return A;
    const data = { ...this.config, thresholds: { ...DEFAULT_THRESHOLDS, ...this.config.thresholds } };
    const form = (schema2) => b2`<ha-form
                .hass=${this.hass}
                .data=${scrollIndicatorData(rowStepData(data), DEFAULT_SCROLL_INDICATOR)}
                .schema=${schema2}
                .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry) => this.helper(entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>`;
    return b2`${form(TOP_SCHEMA)} ${this.machines()} ${form(schema(this.config, (key) => this.text(key)))}`;
  }
  machines() {
    const machines = this.config.machines ?? [];
    const row = (machine, index) => {
      const open = this.open === index;
      const sub = machine.parent?.trim() ? this.text("editor.machine_on").replace("{name}", machine.parent) : "";
      return b2`<div class="machine ${open ? "open" : ""}">
                    <button class="pick" @click=${() => this.open = open ? void 0 : index}>
                        <span class="icon"><ha-icon icon=${machine.icon || "mdi:server"}></ha-icon></span>
                        <span class="text">
                            <b>${machine.name || this.text("editor.machine_new")}</b>
                            ${sub ? b2`<small>${sub}</small>` : A}
                        </span>
                        <ha-icon class="chev" icon=${open ? "mdi:chevron-up" : "mdi:chevron-down"}></ha-icon>
                    </button>
                    <button
                        class="act"
                        title=${this.text("editor.machine_up")}
                        ?disabled=${index === 0}
                        @click=${() => this.move(index, -1)}
                    >
                        <ha-icon icon="mdi:arrow-up"></ha-icon>
                    </button>
                    <button
                        class="act"
                        title=${this.text("editor.machine_down")}
                        ?disabled=${index === machines.length - 1}
                        @click=${() => this.move(index, 1)}
                    >
                        <ha-icon icon="mdi:arrow-down"></ha-icon>
                    </button>
                    <button class="act" title=${this.text("editor.machine_remove")} @click=${() => this.removeMachine(index)}>
                        <ha-icon icon="mdi:delete-outline"></ha-icon>
                    </button>
                </div>
                ${open ? this.machineForm(machines, index) : A}`;
    };
    return b2`<div class="machines">
            <div class="heading">${this.text("editor.machines")}<span>${machines.length}</span></div>
            ${machines.length ? machines.map(row) : b2`<div class="none">${this.text("editor.machines_none")}</div>`}
            <button class="add" @click=${this.add}><ha-icon icon="mdi:plus"></ha-icon>${this.text("editor.machine_add")}</button>
        </div>`;
  }
  machineForm(machines, index) {
    return b2`<div class="machine-form">
            <ha-form
                .hass=${this.hass}
                .data=${{ parent: "", ...machines[index] }}
                .schema=${machineSchema(machines, index, (key) => this.text(key))}
                .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry) => this.helper(entry.name)}
                @value-changed=${(event) => this.setMachine(index, event.detail.value)}
            ></ha-form>
        </div>`;
  }
  /** Writes a machine's settings. A host renamed takes its guests along, as they name it. */
  setMachine(index, value) {
    const machines = [...this.config.machines ?? []];
    const before = machines[index]?.name.trim();
    if (before) this.hostNames.set(index, before);
    const after = tidyMachine(value);
    machines[index] = after;
    this.commit({ ...this.config, machines: renameHost(machines, index, this.hostNames.get(index), after.name.trim()) }, true);
  }
  move(index, by) {
    const machines = [...this.config.machines ?? []];
    const target = index + by;
    if (target < 0 || target >= machines.length) return;
    [machines[index], machines[target]] = [machines[target], machines[index]];
    this.hostNames.clear();
    if (this.open === index) this.open = target;
    else if (this.open === target) this.open = index;
    this.commit({ ...this.config, machines });
  }
  removeMachine(index) {
    const machines = (this.config.machines ?? []).filter((_2, i5) => i5 !== index);
    this.hostNames.clear();
    if (this.open === index) this.open = void 0;
    else if (this.open !== void 0 && this.open > index) this.open -= 1;
    this.commit({ ...this.config, machines });
  }
  valueChanged(event) {
    this.commit({ ...event.detail.value, machines: this.config.machines }, true);
  }
  /** Tidies a configuration and hands it to Home Assistant. */
  commit(value, typed = false) {
    const config = tidyThresholds(tidyScrollIndicator(tidyRowStep({ ...value }), DEFAULT_SCROLL_INDICATOR));
    if (config.title == null) delete config.title;
    if (!config.machines?.length) delete config.machines;
    this.config = config;
    window.clearTimeout(this.pending);
    if (typed) this.pending = window.setTimeout(() => this.send(), TYPING_MS);
    else this.send();
  }
  send() {
    window.clearTimeout(this.pending);
    this.pending = void 0;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(this.language(), key);
  }
  helper(name) {
    const key = `editor.${name}_helper`;
    const helper = translate(this.language(), key);
    return helper === key ? void 0 : helper;
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
};
HostsOverviewCardEditor.styles = i`
        .machines {
            margin: 16px 0;
        }
        .heading {
            display: flex;
            justify-content: space-between;
            font-weight: 500;
            margin-bottom: 6px;
        }
        .heading span,
        .none {
            color: var(--secondary-text-color);
            font-weight: 400;
        }
        .machine {
            display: flex;
            align-items: center;
            border-radius: 8px;
        }
        .machine.open {
            background: var(--secondary-background-color);
            border-radius: 8px 8px 0 0;
        }
        button {
            font: inherit;
            color: inherit;
            background: none;
            border: 0;
            cursor: pointer;
        }
        button:disabled {
            cursor: default;
            opacity: 0.35;
        }
        .pick {
            flex: 1;
            min-width: 0;
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 6px;
            text-align: left;
            border-radius: 8px;
        }
        .machine:not(.open) .pick:hover {
            background: var(--secondary-background-color);
        }
        .icon {
            flex: none;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            display: grid;
            place-items: center;
            background: var(--secondary-background-color);
            color: var(--state-icon-color);
            --mdc-icon-size: 18px;
            line-height: 0;
        }
        .text {
            flex: 1;
            min-width: 0;
            display: flex;
            flex-direction: column;
        }
        .text b {
            font-weight: 500;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .text small {
            color: var(--secondary-text-color);
            font-size: 12px;
        }
        .chev,
        .act {
            color: var(--secondary-text-color);
        }
        .act {
            flex: none;
            width: 36px;
            height: 36px;
            border-radius: 50%;
            display: grid;
            place-items: center;
            --mdc-icon-size: 20px;
        }
        .act:not(:disabled):hover {
            background: var(--secondary-background-color);
            color: var(--primary-text-color);
        }
        .machine-form {
            background: var(--secondary-background-color);
            border-radius: 0 0 8px 8px;
            padding: 4px 12px 12px;
            margin-bottom: 6px;
        }
        .add {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            margin-top: 8px;
            padding: 6px 12px;
            border-radius: 999px;
            color: var(--primary-color);
            border: 1px solid color-mix(in srgb, var(--primary-color) 40%, transparent);
            --mdc-icon-size: 18px;
        }
    `;
__decorateClass([
  n4({ attribute: false })
], HostsOverviewCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], HostsOverviewCardEditor.prototype, "config", 2);
__decorateClass([
  r5()
], HostsOverviewCardEditor.prototype, "open", 2);
HostsOverviewCardEditor = __decorateClass([
  t3("hosts-overview-card-editor")
], HostsOverviewCardEditor);

// src/hosts.ts
var UP = ["on", "home", "running", "online", "up", "connected"];
var DOWN = ["off", "not_home", "stopped", "offline", "down", "disconnected"];
var BYTES = {
  B: 1,
  kB: 1e3,
  KB: 1e3,
  MB: 1e6,
  GB: 1e9,
  TB: 1e12,
  KiB: 2 ** 10,
  MiB: 2 ** 20,
  GiB: 2 ** 30,
  TiB: 2 ** 40
};
function numberOf(state) {
  if (!state || state.state.trim() === "") return void 0;
  const value = Number(state.state);
  return Number.isFinite(value) ? value : void 0;
}
function levelOf(value, metric, thresholds = {}) {
  const critical = thresholds[`${metric}_critical`] ?? DEFAULT_THRESHOLDS[`${metric}_critical`];
  const warning = thresholds[`${metric}_warning`] ?? DEFAULT_THRESHOLDS[`${metric}_warning`];
  return value >= critical ? "critical" : value >= warning ? "warning" : "ok";
}
function textsOf(value) {
  if (typeof value === "string") return value.trim() ? [value.trim()] : [];
  return Array.isArray(value) ? value.filter((v2) => typeof v2 === "string" && v2.trim() !== "").map((v2) => v2.trim()) : [];
}
function statusOf(state) {
  const value = state?.state.toLowerCase();
  return value && UP.includes(value) ? "up" : value && DOWN.includes(value) ? "down" : "unknown";
}
function timeOf(state) {
  if (!state) return void 0;
  const time = Date.parse(state.state);
  return Number.isFinite(time) ? time : void 0;
}
var unitOf = (state) => typeof state?.attributes.unit_of_measurement === "string" ? state.attributes.unit_of_measurement : void 0;
function bytesOf(state) {
  const value = numberOf(state);
  const factor = BYTES[unitOf(state) ?? ""];
  return value === void 0 || factor === void 0 ? void 0 : value * factor;
}
function readingOf(hass, metric, thresholds, percent, used, total) {
  const usedState = used ? hass.states[used] : void 0;
  const totalState = total ? hass.states[total] : void 0;
  const usedValue = numberOf(usedState);
  const totalValue = numberOf(totalState);
  const usedBytes = bytesOf(usedState);
  const totalBytes = bytesOf(totalState);
  const ratio = usedBytes !== void 0 && totalBytes !== void 0 ? usedBytes / totalBytes : usedValue !== void 0 && totalValue !== void 0 && unitOf(usedState) === unitOf(totalState) ? usedValue / totalValue : void 0;
  const value = percent ? numberOf(hass.states[percent]) : ratio !== void 0 && Number.isFinite(ratio) ? ratio * 100 : void 0;
  if (value === void 0) return void 0;
  const reading = { value, level: levelOf(value, metric, thresholds) };
  if (usedValue !== void 0 && totalValue !== void 0 && totalValue > 0 && unitOf(usedState) === unitOf(totalState)) {
    reading.used = usedValue;
    reading.total = totalValue;
    reading.unit = unitOf(totalState);
  }
  return reading;
}
function temperatureOf(hass, entity, thresholds) {
  const value = entity ? numberOf(hass.states[entity]) : void 0;
  return value === void 0 ? void 0 : { value, level: levelOf(value, "temperature", thresholds), unit: unitOf(hass.states[entity]) };
}
function nameOf(hass, state) {
  if (!state) return "";
  const name = hass.formatEntityName?.(state, [{ type: "device" }, { type: "entity" }]) || state.attributes.friendly_name;
  return typeof name === "string" ? name.trim() : "";
}
function diskOf(hass, disk, index, thresholds) {
  const problemState = disk.problem ? hass.states[disk.problem] : void 0;
  const problem = problemState?.state === "on";
  return {
    name: disk.name?.trim() || nameOf(hass, problemState) || `#${index + 1}`,
    entity: disk.problem ?? disk.temperature ?? disk.self_test,
    problem,
    problems: problem && disk.problem_attribute ? textsOf(problemState?.attributes[disk.problem_attribute]) : [],
    temperature: temperatureOf(hass, disk.temperature, thresholds),
    selfTest: disk.self_test ? timeOf(hass.states[disk.self_test]) : void 0
  };
}
function updatesOf(hass, entities) {
  return entities.flatMap((entity) => {
    const state = hass.states[entity];
    if (state?.state !== "on") return [];
    const title = state.attributes.title ?? (nameOf(hass, state) || entity);
    return [{ entity, title: String(title), latest: String(state.attributes.latest_version ?? "") }];
  });
}
function mountsOf(hass, machine, thresholds) {
  if (!machine.mounts || !machine.mounts_attribute) return [];
  const map = hass.states[machine.mounts]?.attributes[machine.mounts_attribute];
  if (!map || typeof map !== "object" || Array.isArray(map)) return [];
  return Object.entries(map).flatMap(([path, raw]) => {
    const value = typeof raw === "number" || typeof raw === "string" && raw.trim() !== "" ? Number(raw) : NaN;
    return Number.isFinite(value) ? [{ path, reading: { value, level: levelOf(value, "disk", thresholds) } }] : [];
  });
}
function machineOf(hass, machine, thresholds = {}) {
  const updates = machine.updates ?? [];
  const attention = (machine.attention ?? []).map((entity) => hass.states[entity]).filter((state) => state?.state === "on");
  const packagesState = machine.packages ? hass.states[machine.packages] : void 0;
  const security = machine.packages_security_attribute ? Number(packagesState?.attributes[machine.packages_security_attribute]) : NaN;
  const version = updates.length ? hass.states[updates[0]]?.attributes.installed_version : void 0;
  const load = machine.load ? numberOf(hass.states[machine.load]) : void 0;
  const memoryTotal = machine.memory_total ? hass.states[machine.memory_total] : void 0;
  return {
    name: machine.name,
    icon: machine.icon,
    entity: machine.status ?? machine.cpu ?? machine.memory ?? machine.disk ?? updates[0],
    status: machine.status ? statusOf(hass.states[machine.status]) : "unknown",
    cpu: readingOf(hass, "cpu", thresholds, machine.cpu),
    memory: readingOf(hass, "memory", thresholds, machine.memory, machine.memory_used, machine.memory_total),
    disk: readingOf(hass, "disk", thresholds, machine.disk, machine.disk_used, machine.disk_total),
    swap: readingOf(hass, "swap", thresholds, machine.swap),
    load,
    temperature: temperatureOf(hass, machine.temperature, thresholds),
    booted: machine.last_boot ? timeOf(hass.states[machine.last_boot]) : void 0,
    version: typeof version === "string" && version ? version : void 0,
    updates: updatesOf(hass, updates),
    packages: Math.max(0, numberOf(packagesState) ?? 0),
    security: Number.isFinite(security) ? Math.max(0, security) : 0,
    attention: attention.length > 0,
    reasons: machine.attention_attribute ? attention.flatMap((state) => textsOf(state.attributes[machine.attention_attribute])) : [],
    mounts: mountsOf(hass, machine, thresholds),
    wake: machine.wake,
    disks: (machine.disks ?? []).map((disk, index) => diskOf(hass, disk, index, thresholds)),
    memoryBytes: bytesOf(memoryTotal),
    guests: []
  };
}
function machinesOf(hass, config) {
  const configs = (config.machines ?? []).filter((machine) => machine?.name?.trim());
  const topNames = new Set(configs.filter((machine) => !machine.parent?.trim()).map((machine) => machine.name.trim()));
  const views = configs.map((machine) => machineOf(hass, machine, config.thresholds));
  const byName = /* @__PURE__ */ new Map();
  configs.forEach((machine, index) => {
    if (!machine.parent?.trim() && !byName.has(machine.name.trim())) byName.set(machine.name.trim(), views[index]);
  });
  const nested = /* @__PURE__ */ new Set();
  configs.forEach((machine, index) => {
    const parent = machine.parent?.trim();
    if (parent && parent !== machine.name.trim() && topNames.has(parent)) {
      byName.get(parent).guests.push(views[index]);
      nested.add(views[index]);
    }
  });
  return {
    hosts: views.filter((view) => view.guests.length > 0),
    others: views.filter((view) => view.guests.length === 0 && !nested.has(view))
  };
}
function flagOf(machine) {
  const all = [machine, ...machine.guests];
  if (all.some((m2) => m2.status === "down" || m2.disks.some((disk) => disk.problem))) return "critical";
  if (all.some((m2) => m2.updates.length > 0 || m2.packages > 0 || m2.attention)) return "warning";
  return "ok";
}
function memorySplit(host) {
  if (!host.memoryBytes) return void 0;
  const shares = host.guests.filter((guest) => guest.memoryBytes).map((guest) => ({ guest, share: Math.min(1, guest.memoryBytes / host.memoryBytes) }));
  if (!shares.length) return void 0;
  const given = shares.reduce((sum, s4) => sum + s4.share, 0);
  return { shares, free: Math.max(0, 1 - given) };
}
function watchedOf(config) {
  return (config.machines ?? []).flatMap((m2) => [
    ...[
      m2.status,
      m2.cpu,
      m2.memory,
      m2.disk,
      m2.swap,
      m2.memory_used,
      m2.memory_total,
      m2.disk_used,
      m2.disk_total,
      m2.load,
      m2.temperature,
      m2.last_boot,
      m2.packages,
      m2.mounts,
      m2.wake
    ],
    ...m2.updates ?? [],
    ...m2.attention ?? [],
    ...(m2.disks ?? []).flatMap((d3) => [d3.problem, d3.temperature, d3.self_test])
  ]).filter((entity) => Boolean(entity));
}

// src/hosts-overview-card.ts
console.info(
  `%c  HOSTS-OVERVIEW-CARD 
%c  ${CARD_VERSION}    `,
  "color: orange; font-weight: bold; background: black",
  "color: white; font-weight: bold; background: dimgray"
);
var registry = window;
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
  type: "hosts-overview-card",
  name: translate(browserLanguage(), "common.name"),
  description: translate(browserLanguage(), "common.description"),
  documentationURL: "https://github.com/jesmak/hosts-overview-card",
  preview: true
});
var MINIMUM_PX = 26 + 19 + 10 + 58 + 22;
var GUEST_COLORS = 6;
var px = (value) => parseFloat(value) || 0;
var CARD_PARTS = [".hd", ".list", ".empty"].map((part) => `:scope > ${part}`).join(", ");
function inkShift(box) {
  return [(12 - box.x - box.width / 2) / 24, (12 - box.y - box.height / 2) / 24];
}
var HostsOverviewCard = class extends i4 {
  constructor() {
    super();
    this.filled = 0;
    this.share = 0;
    this.lines = 0;
    this.tileLines = 0;
    this.machines = { hosts: [], others: [] };
    this.watched = [];
    this.inked = /* @__PURE__ */ new WeakMap();
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measureSoon());
    new ScrollFade(
      this,
      () => this.heightStyle() ? this.renderRoot.querySelectorAll(".list") : [],
      () => scrollIndicator(this.config ?? {}, DEFAULT_SCROLL_INDICATOR)
    );
  }
  static getConfigElement() {
    return document.createElement("hosts-overview-card-editor");
  }
  /** A machine for Home Assistant's own host, from its update entities, so the card shows something from the card picker. */
  static getStubConfig(hass) {
    const updates = Object.keys(hass?.states ?? {}).filter(
      (id) => ["update.home_assistant_core_update", "update.home_assistant_operating_system_update"].includes(id)
    );
    return { machines: [{ name: "Home Assistant", icon: "mdi:home-assistant", ...updates.length ? { updates } : {} }] };
  }
  setConfig(config) {
    if (!config || config.machines !== void 0 && !Array.isArray(config.machines) || (config.machines ?? []).some(
      (machine) => !machine || typeof machine !== "object" || typeof machine.name !== "string" || machine.parent !== void 0 && typeof machine.parent !== "string" || machine.updates !== void 0 && !Array.isArray(machine.updates) || machine.attention !== void 0 && !Array.isArray(machine.attention) || machine.disks !== void 0 && (!Array.isArray(machine.disks) || machine.disks.some((disk) => !disk || typeof disk !== "object"))
    ) || config.thresholds !== void 0 && (!config.thresholds || typeof config.thresholds !== "object" || Object.values(config.thresholds ?? {}).some((value) => value != null && !Number.isFinite(value)))) {
      throw new Error(translate(browserLanguage(), "common.invalid_configuration"));
    }
    if (!validHeight(config)) throw new Error(translate(browserLanguage(), "common.invalid_height"));
    if (!validRowStep(config)) throw new Error(translate(browserLanguage(), "common.invalid_row_step"));
    if (!validScrollIndicator(config)) throw new Error(translate(browserLanguage(), "common.invalid_scroll_indicator"));
    this.config = { ...config };
    this.watched = watchedOf(this.config);
  }
  getCardSize() {
    const machines = (this.config?.machines ?? []).length;
    return heightCardSize(this.config ?? {}, 1 + machines * 2, MINIMUM_PX);
  }
  getGridOptions() {
    return { columns: 12, min_columns: 12, rows: "auto", min_rows: gridMinRows(MINIMUM_PX) };
  }
  connectedCallback() {
    super.connectedCallback();
    this.timer = window.setInterval(() => this.requestUpdate(), 6e4);
    this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this.timer);
    this.resizes?.disconnect();
    cancelAnimationFrame(this.frame ?? 0);
    cancelAnimationFrame(this.inkFrame ?? 0);
  }
  shouldUpdate(changed) {
    if (changed.size > 1 || !changed.has("hass")) return true;
    const old = changed.get("hass");
    if (!old || !this.hass || old.locale !== this.hass.locale) return true;
    return this.watched.some((entity) => old.states[entity] !== this.hass.states[entity]);
  }
  willUpdate() {
    if (this.hass && this.config) this.machines = machinesOf(this.hass, this.config);
  }
  updated() {
    const card = this.renderRoot.querySelector("ha-card");
    if (card) this.resizes?.observe(card);
    this.measureSoon();
    cancelAnimationFrame(this.inkFrame ?? 0);
    this.centreIcons(10);
  }
  /**
   * Material Design Icons draws some glyphs off the middle of their box (`mdi:router-network` sits 4 units low), so the
   * circles centre each glyph by its ink. The path is in `ha-icon`'s own shadow DOM and arrives once the icon has loaded.
   * Until then, or if Home Assistant changes that DOM, the icon stays where `ha-icon` puts it.
   */
  centreIcons(tries) {
    let waiting = false;
    for (const icon of this.renderRoot.querySelectorAll(".icon ha-icon")) {
      const path = icon.shadowRoot?.querySelector("ha-svg-icon")?.shadowRoot?.querySelector("svg path");
      const glyph = path?.getAttribute("d");
      if (!path || !glyph || typeof path.getBBox !== "function") {
        waiting = true;
        continue;
      }
      if (this.inked.get(icon) === glyph) continue;
      const box = path.getBBox();
      if (!box.width || !box.height) continue;
      const [x2, y3] = inkShift(box);
      icon.style.translate = `calc(${x2} * var(--mdc-icon-size)) calc(${y3} * var(--mdc-icon-size))`;
      this.inked.set(icon, glyph);
    }
    if (waiting && tries > 0) this.inkFrame = requestAnimationFrame(() => this.centreIcons(tries - 1));
  }
  measureSoon() {
    cancelAnimationFrame(this.frame ?? 0);
    this.frame = requestAnimationFrame(() => {
      this.packTiles();
      this.fillRows();
    });
  }
  /**
   * Lays the other machines out as masonry: each tile spans as many 1 px rows as it is tall, so the grid puts the next
   * tile under whichever column ends first instead of under the tallest tile of the row above.
   */
  packTiles() {
    const tiles = this.renderRoot.querySelector(".tiles");
    if (!tiles || !tiles.clientWidth) {
      this.tileLines = 0;
      return;
    }
    const scale = drawnScale(tiles);
    const gap = px(getComputedStyle(tiles).columnGap);
    const items = [...tiles.children];
    const heights = items.map(
      (tile) => tile.getBoundingClientRect().height / scale - px(tile.style.getPropertyValue("--hoc-tile-fill"))
    );
    items.forEach((tile, i5) => tile.style.gridRowEnd = `span ${Math.ceil(heights[i5] + gap)}`);
    tiles.classList.add("packed");
    const top = tiles.getBoundingClientRect().top;
    const columns = /* @__PURE__ */ new Map();
    items.forEach((tile, i5) => {
      const end = (tile.getBoundingClientRect().top - top) / scale + heights[i5];
      const column = columns.get(tile.offsetLeft);
      if (!column) columns.set(tile.offsetLeft, { count: 1, last: tile, end });
      else Object.assign(column, { count: column.count + 1 }, end > column.end ? { last: tile, end } : {});
    });
    const bottom = Math.max(0, ...[...columns.values()].map((column) => column.end));
    for (const tile of items) tile.style.removeProperty("--hoc-tile-fill");
    for (const { last, end } of columns.values())
      if (bottom - end >= 0.5) last.style.setProperty("--hoc-tile-fill", `${bottom - end}px`);
    this.tileLines = Math.max(0, ...[...columns.values()].map((column) => column.count));
  }
  /**
   * In a sections view whose rows are left automatic, the card takes the whole rows its content needs, or the half rows
   * with `row_step: half`, up to the limit of a card that grows up to one. Then every line of machines (a host, a stack
   * of tiles) grows by the same amount to fill them, so the room left over never gathers into one gap. A card held to a
   * height grows its lines the same way to fill it, and scrolls when its machines need more.
   */
  fillRows() {
    const card = this.renderRoot.querySelector("ha-card");
    if (!card || !card.clientWidth) return;
    const scale = drawnScale(card);
    const limit = fillLimit(this.config ?? {}, this.layout, MINIMUM_PX);
    const held = !limit && Boolean(this.heightStyle());
    if (!limit && !held) {
      if (this.filled) this.filled = 0;
      if (this.share) this.share = 0;
      return;
    }
    const style = getComputedStyle(card);
    let content = px(style.borderTopWidth) + px(style.borderBottomWidth) + px(style.paddingTop) + px(style.paddingBottom);
    const parts = [...card.querySelectorAll(CARD_PARTS)];
    for (const part of parts) {
      const partStyle = getComputedStyle(part);
      const inner = part.classList.contains("list") ? part.firstElementChild : part;
      content += px(partStyle.marginTop) + (inner?.getBoundingClientRect().height ?? 0) / scale + px(partStyle.marginBottom);
    }
    content += Math.max(0, parts.length - 1) * px(style.rowGap);
    content -= this.share * this.lines;
    const lines = this.machines.hosts.length + this.tileLines;
    const filled = held ? 0 : filledHeight(content, this.config ?? {}, limit);
    const spare = spareRoom(held ? card.getBoundingClientRect().height / scale : filled, content);
    const share = lines ? spare / lines : 0;
    if (filled !== this.filled) this.filled = filled;
    if (share !== this.share) this.share = share;
    if (lines !== this.lines) this.lines = lines;
  }
  heightStyle() {
    return heightStyle(this.config ?? {}, this.layout, MINIMUM_PX);
  }
  cardStyle() {
    const style = filledStyle(this.config ?? {}, this.layout, MINIMUM_PX, this.filled);
    return [style, this.share ? `--hoc-line-share: ${this.share}px` : ""].filter(Boolean).join("; ");
  }
  render() {
    if (!this.config || !this.hass) return A;
    const { hosts, others } = this.machines;
    const held = Boolean(this.heightStyle());
    const titled = this.config.title !== "";
    const empty2 = !hosts.length && !others.length;
    return b2`<ha-card class=${[held && "held", titled && "titled"].filter(Boolean).join(" ")} style=${this.cardStyle()}>
            ${titled ? this.header() : A}
            ${empty2 ? b2`<div class="empty">${this.text("common.no_machines")}</div>` : b2`<div class="list">
                          <div class="list-body">
                              ${hosts.map((host) => this.host(host))}
                              ${others.length ? b2`<div class="tiles">${others.map((machine) => this.tile(machine))}</div>` : A}
                          </div>
                      </div>`}
        </ha-card>`;
  }
  header() {
    const all = [...this.machines.hosts, ...this.machines.others];
    const flags = all.flatMap((machine) => [machine, ...machine.guests]);
    const problems = flags.filter((m2) => m2.status === "down" || m2.disks.some((disk) => disk.problem)).length;
    const pending = flags.filter((m2) => m2.updates.length > 0 || m2.packages > 0).length;
    const title = this.config.title ?? this.text("common.title");
    return b2`<div class="hd">
            <div class="hd-title" title=${title}>${title}</div>
            ${problems ? b2`<span class="pill critical">${this.count("card.problems", problems)}</span>` : b2`<span class="pill ok">${this.text("card.all_ok")}</span>`}
            ${pending ? b2`<span class="pill warning">${this.count("card.pending", pending)}</span>` : A}
        </div>`;
  }
  /** A host with its guests: its own lines, its memory split between them, a row per guest, its notices and every disk. */
  host(host) {
    const split = memorySplit(host);
    const all = [host, ...host.guests];
    const disks = all.flatMap((machine) => machine.disks.map((disk) => ({ machine, disk })));
    const colors = new Map(host.guests.map((guest, index) => [guest, `var(--hoc-color-${index % GUEST_COLORS})`]));
    return b2`<section class="machine host flag-${flagOf(host)}">
            ${this.head(host)}
            ${host.status === "down" ? A : b2`<div class="bars">
                          ${this.bar("cpu", host.cpu)} ${split ? A : this.bar("memory", host.memory)} ${this.bar("disk", host.disk)}
                          ${this.bar("swap", host.swap)}
                      </div>`}
            ${split && host.status !== "down" ? this.split(host, split, colors) : A}
            <div class="guests" role="table">
                <div class="guest heading" role="row">
                    <span role="columnheader">${this.text("card.guests")}</span>
                    <span role="columnheader">${this.text("card.cpu")}</span>
                    <span role="columnheader">${this.text("card.memory")}</span>
                    <span role="columnheader">${this.text("card.disk")}</span>
                </div>
                ${host.guests.map((guest) => this.guest(guest, colors.get(guest)))}
            </div>
            ${this.mounts(all)} ${this.notices(all, host)} ${this.diskStrip(disks)}
        </section>`;
  }
  /** A machine's name line: its icon, its state, uptime, version and load, and its wake button. */
  head(machine) {
    const details = [this.statusText(machine), machine.version, machine.load !== void 0 ? this.loadText(machine.load) : void 0].concat(machine.temperature ? this.temperatureText(machine.temperature.value, machine.temperature.unit) : void 0).filter(Boolean).join(" \xB7 ");
    return b2`<div class="head">
            <div
                class="who"
                role="button"
                tabindex="0"
                @click=${() => this.moreInfo(machine.entity)}
                @keydown=${(event) => this.onKey(event, machine.entity)}
            >
                <span class="icon ${machine.status === "down" ? "down" : ""}"
                    ><ha-icon icon=${machine.icon ?? "mdi:server"}></ha-icon
                ></span>
                <span class="text">
                    <span class="name" title=${machine.name}>${machine.name}</span>
                    ${details ? b2`<span class="sub" title=${details}>${details}</span>` : A}
                </span>
            </div>
            ${machine.wake ? b2`<button class="wake" @click=${() => this.wake(machine.wake)} title=${this.text("card.wake")}>
                          <ha-icon icon="mdi:power"></ha-icon><span>${this.text("card.wake")}</span>
                      </button>` : A}
        </div>`;
  }
  statusText(machine) {
    if (machine.status === "down") return this.text("card.down");
    if (machine.booted !== void 0)
      return this.format(this.text("card.up_for"), { time: this.duration(Date.now() - machine.booted) });
    return machine.status === "up" ? this.text("card.up") : void 0;
  }
  bar(metric, reading) {
    if (!reading) return A;
    const amounts = reading.used !== void 0 ? this.amounts(reading) : "";
    return b2`<div class="bar">
            <span class="label">${this.text(`card.${metric}`)}</span>
            <span class="track"
                ><span class="fill ${reading.level}" style="width: ${Math.min(100, Math.max(1.5, reading.value))}%"></span
            ></span>
            <span class="value">${this.percent(reading.value)}${amounts ? b2` <small class="amounts">${amounts}</small>` : A}</span>
        </div>`;
  }
  /** The host's memory in use, then a bar of what each guest is given and what is left, with a legend under it. */
  split(host, split, colors) {
    const total = host.memory?.total;
    const unit = host.memory?.unit ?? "";
    const given = split.shares.reduce((sum, s4) => sum + s4.share, 0);
    const amount = (share) => total !== void 0 ? `${this.number(share * total, 0)} ${unit}`.trim() : this.percent(share * 100);
    const line = host.memory ? this.format(this.text("card.memory_split"), {
      used: this.percent(host.memory.value),
      given: total !== void 0 ? `${this.number(given * total, 0)}/${this.number(total, 0)} ${unit}`.trim() : this.percent(given * 100)
    }) : this.format(this.text("card.memory_given"), { given: this.percent(given * 100) });
    return b2`<div class="split">
            <div class="split-line ${host.memory?.level ?? ""}">${line}</div>
            <div class="stack" aria-hidden="true">
                ${split.shares.map(
      (s4) => b2`<span
                            class=${s4.guest.status === "down" ? "down" : ""}
                            style="width: ${s4.share * 100}%; background: ${colors.get(s4.guest)}"
                            title=${s4.guest.name}
                        ></span>`
    )}
            </div>
            <div class="legend">
                ${split.shares.map((s4) => b2`<span><i style="background: ${colors.get(s4.guest)}"></i>${s4.guest.name} ${amount(s4.share)}</span>`)}
                ${split.free > 0 ? b2`<span><i class="free"></i>${this.format(this.text("card.free"), { amount: amount(split.free) })}</span>` : A}
            </div>
        </div>`;
  }
  guest(guest, color) {
    const down = guest.status === "down";
    const cell = (reading) => b2`<span role="cell" class="cell ${down || !reading ? "none" : reading.level}"
                >${down || !reading ? "\u2013" : this.percent(reading.value)}</span
            >`;
    const marks = [
      guest.attention ? b2`<ha-icon class="mark warning" icon="mdi:alert-circle-outline" title=${this.text("card.attention")}></ha-icon>` : A,
      guest.updates.length || guest.packages ? b2`<ha-icon class="mark warning" icon="mdi:arrow-up-bold-circle-outline" title=${this.text("card.updates")}></ha-icon>` : A
    ];
    return b2`<div
            class="guest"
            role="row"
            tabindex="0"
            @click=${() => this.moreInfo(guest.entity)}
            @keydown=${(event) => this.onKey(event, guest.entity)}
        >
            <span role="cell" class="gname">
                <i class="dot" style="background: ${color}"></i>
                <span class="ellipsis" title=${guest.name}>${guest.name}</span>
                ${down ? b2`<span class="downmark">${this.text("card.down_short")}</span>` : marks}
            </span>
            ${cell(guest.cpu)} ${cell(guest.memory)} ${cell(guest.disk)}
        </div>`;
  }
  /** Each machine's mounts on one line, the fuller ones coloured. */
  mounts(machines) {
    const lines = machines.filter((machine) => machine.mounts.length && machine.status !== "down");
    if (!lines.length) return A;
    const named = machines.length > 1;
    return b2`<div class="mounts">
            ${lines.map(
      (machine) => b2`<div class="mount-line">
                        ${named ? b2`<span class="mount-who">${machine.name}</span>` : A}
                        ${machine.mounts.map(
        (mount) => b2`<span class="mount ${mount.reading.level}"
                                    >${mount.path}&nbsp;${this.percent(mount.reading.value)}</span
                                >`
      )}
                    </div>`
    )}
        </div>`;
  }
  /** What waits on the machines: why one needs attention, then a chip per update, the packages and the attention. */
  notices(machines, host) {
    const named = (machine, text) => host && machine !== host ? `${machine.name} \xB7 ${text}` : text;
    const reasons = machines.flatMap((machine) => machine.reasons.map((reason) => named(machine, reason)));
    const chips = machines.flatMap((machine) => [
      ...machine.updates.map(
        (update) => b2`<button class="chip warning" @click=${() => this.moreInfo(update.entity)}>
                        <ha-icon icon="mdi:arrow-up-bold-circle"></ha-icon
                        >${named(machine, [update.title, update.latest].filter(Boolean).join(" "))}
                    </button>`
      ),
      ...machine.packages ? [
        b2`<span class="chip ${machine.security ? "warning" : ""}">
                          <ha-icon icon="mdi:package-up"></ha-icon>${named(
          machine,
          machine.security ? this.count("card.packages_security", machine.packages, { security: machine.security }) : this.count("card.packages", machine.packages)
        )}
                      </span>`
      ] : [],
      ...machine.attention && !machine.reasons.length ? [
        b2`<span class="chip warning"
                          ><ha-icon icon="mdi:alert-circle-outline"></ha-icon>${named(machine, this.text("card.attention"))}</span
                      >`
      ] : []
    ]);
    if (!reasons.length && !chips.length) return A;
    return b2`${reasons.map((reason) => b2`<div class="reason" title=${reason}>${reason}</div>`)}
        ${chips.length ? b2`<div class="chips">${chips}</div>` : A}`;
  }
  /** Every disk as a chip with its temperature, then the problems of the disks that have them. */
  diskStrip(disks) {
    if (!disks.length) return A;
    const many = new Set(disks.map((d3) => d3.machine)).size > 1;
    return b2`<div class="chips disks">
                ${disks.map(({ machine, disk }) => {
      const tip = [many ? machine.name : void 0, disk.name, disk.selfTest ? this.selfTest(disk.selfTest) : void 0].filter(Boolean).join(" \xB7 ");
      return b2`<button
                        class="chip disk ${disk.problem ? "critical" : ""}"
                        title=${tip}
                        @click=${() => this.moreInfo(disk.entity)}
                    >
                        <i class="dot ${disk.problem ? "critical" : "ok"}"></i>${disk.name}${disk.temperature ? b2`<span class="temp ${disk.temperature.level}"
                                      >${this.temperatureText(disk.temperature.value, disk.temperature.unit)}</span
                                  >` : A}
                    </button>`;
    })}
            </div>
            ${disks.filter(({ disk }) => disk.problem).map(({ machine, disk }) => {
      const line = [
        many ? `${disk.name} (${machine.name})` : disk.name,
        disk.problems.join(", ") || this.text("card.disk_problem")
      ].join(". ");
      return b2`<div class="problem" title=${line}>${line}</div>`;
    })}`;
  }
  /** A machine that runs on no other and runs none, in a small tile of its own. */
  tile(machine) {
    const down = machine.status === "down";
    return b2`<section class="machine tile flag-${flagOf(machine)}">
            ${this.head(machine)}
            ${down ? A : b2`<div class="bars">
                          ${this.bar("cpu", machine.cpu)} ${this.bar("memory", machine.memory)} ${this.bar("disk", machine.disk)}
                          ${this.bar("swap", machine.swap)}
                      </div>`}
            ${this.mounts([machine])} ${this.notices([machine])} ${this.diskStrip(machine.disks.map((disk) => ({ machine, disk })))}
        </section>`;
  }
  amounts(reading) {
    const digits = reading.total >= 100 ? 0 : 1;
    return `${this.number(reading.used, digits)}/${this.number(reading.total, digits)} ${reading.unit ?? ""}`.trim();
  }
  percent(value) {
    return `${this.number(value, 0)} %`;
  }
  number(value, digits) {
    return new Intl.NumberFormat(this.language(), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
  }
  loadText(load) {
    return this.format(this.text("card.load"), { load: this.number(load, 2) });
  }
  temperatureText(value, unit = "\xB0C") {
    return `${this.number(value, 0)}${unit.startsWith("\xB0") ? unit : ` ${unit}`}`;
  }
  duration(ms) {
    const minutes = Math.max(0, Math.floor(ms / 6e4));
    if (minutes < 60) return this.format(this.text("card.minutes"), { count: minutes });
    const hours = Math.floor(minutes / 60);
    return hours < 48 ? this.format(this.text("card.hours"), { count: hours }) : this.format(this.text("card.days"), { count: Math.floor(hours / 24) });
  }
  selfTest(time) {
    const date = new Date(time).toLocaleDateString(this.language(), { day: "numeric", month: "numeric" });
    return this.format(this.text("card.self_test"), { date });
  }
  wake(entity) {
    void this.hass?.callService("button", "press", {}, { entity_id: entity });
  }
  moreInfo(entityId) {
    if (!entityId) return;
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }
  onKey(event, entityId) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    this.moreInfo(entityId);
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
  text(key) {
    return translate(this.language(), key);
  }
  /** A text with a count, from its `_one` form for one and its `_other` form for any other number. */
  count(key, count, values = {}) {
    return this.format(this.text(`${key}_${count === 1 ? "one" : "other"}`), { count, ...values });
  }
  format(text, values) {
    return Object.entries(values).reduce((result, [name, value]) => result.replaceAll(`{${name}}`, String(value)), text);
  }
  static get styles() {
    return [
      fadeStyles,
      i`
                :host {
                    --hoc-ok: var(--success-color, #43a047);
                    --hoc-warning: var(--warning-color, #ffa600);
                    --hoc-critical: var(--error-color, #db4437);
                    --hoc-track: color-mix(in srgb, var(--secondary-text-color) 18%, transparent);
                    --hoc-tile: color-mix(in srgb, var(--secondary-text-color) 7%, transparent);
                    --hoc-color-0: var(--primary-color);
                    --hoc-color-1: var(--success-color, #43a047);
                    --hoc-color-2: #c792ea;
                    --hoc-color-3: var(--warning-color, #ffa600);
                    --hoc-color-4: #4dd0e1;
                    --hoc-color-5: #f48fb1;
                    /* What each line of machines grows by to fill the card's rows, in its padding. */
                    --hoc-line-share: 0px;
                }
                /* An icon's box takes the text's line height, and its glyph sits on the baseline at the bottom of it. */
                ha-icon {
                    line-height: 0;
                }
                ha-card {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                    padding: 12px 12px 12px;
                    box-sizing: border-box;
                    transition: none;
                    container-type: inline-size;
                    justify-content: center;
                }
                ha-card.titled {
                    justify-content: space-between;
                }
                ha-card.held .list {
                    flex: 1 1 0;
                    min-height: 0;
                    overflow-y: auto;
                    scrollbar-width: thin;
                    scrollbar-gutter: stable;
                }
                ha-card.held .list-body {
                    padding-right: 6px;
                }
                .list-body {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }
                button {
                    font: inherit;
                    color: inherit;
                    background: none;
                    border: 0;
                    padding: 0;
                    cursor: pointer;
                    text-align: inherit;
                }
                .hd {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    min-width: 0;
                }
                .hd-title {
                    flex: 1;
                    min-width: 0;
                    font-size: 16px;
                    font-weight: 600;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .pill {
                    flex: none;
                    font-size: 12px;
                    padding: 2px 9px;
                    border-radius: 999px;
                    white-space: nowrap;
                }
                .pill.ok,
                .chip.ok {
                    color: var(--hoc-ok);
                    background: color-mix(in srgb, var(--hoc-ok) 14%, transparent);
                }
                .pill.warning,
                .chip.warning {
                    color: var(--hoc-warning);
                    background: color-mix(in srgb, var(--hoc-warning) 15%, transparent);
                }
                .pill.critical,
                .chip.critical {
                    color: var(--hoc-critical);
                    background: color-mix(in srgb, var(--hoc-critical) 15%, transparent);
                }
                .empty {
                    color: var(--secondary-text-color);
                    text-align: center;
                }
                .machine {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    padding: calc(10px + var(--hoc-line-share) / 2) 12px;
                    border-radius: 12px;
                    background: var(--hoc-tile);
                    border: 1px solid transparent;
                    min-width: 0;
                }
                .machine.flag-warning {
                    border-color: color-mix(in srgb, var(--hoc-warning) 50%, transparent);
                }
                .machine.flag-critical {
                    border-color: var(--hoc-critical);
                    background: color-mix(in srgb, var(--hoc-critical) 8%, var(--hoc-tile));
                }
                .tiles {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
                    align-items: start;
                    gap: 10px;
                }
                .tiles.packed {
                    grid-auto-rows: 1px;
                    row-gap: 0;
                    /* Each tile's span takes the gap under it, the last one's too. */
                    margin-bottom: -10px;
                }
                .tiles > .tile {
                    padding-bottom: calc(10px + var(--hoc-line-share) / 2 + var(--hoc-tile-fill, 0px));
                }
                .head {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-width: 0;
                }
                .who {
                    flex: 1;
                    min-width: 0;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    cursor: pointer;
                    border-radius: 8px;
                }
                .icon {
                    flex: none;
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    display: grid;
                    place-items: center;
                    color: var(--primary-color);
                    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
                    --mdc-icon-size: 20px;
                    line-height: 0;
                }
                .tile .icon {
                    width: 30px;
                    height: 30px;
                    --mdc-icon-size: 17px;
                }
                .icon.down {
                    color: var(--hoc-critical);
                    background: color-mix(in srgb, var(--hoc-critical) 15%, transparent);
                }
                .text {
                    min-width: 0;
                    display: flex;
                    flex-direction: column;
                }
                .name {
                    font-weight: 600;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .sub,
                .legend,
                .split-line,
                .mounts,
                .guest.heading {
                    font-size: 12px;
                    color: var(--secondary-text-color);
                }
                /* Held, the card keeps its texts to one line, so its height depends on its width alone. */
                ha-card.held .sub,
                ha-card.held .reason,
                ha-card.held .problem {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .wake {
                    flex: none;
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    padding: 5px 10px;
                    border-radius: 10px;
                    font-size: 12px;
                    color: var(--primary-color);
                    background: color-mix(in srgb, var(--primary-color) 15%, transparent);
                    --mdc-icon-size: 16px;
                }
                /* The bars share one grid, so their tracks end at the same point whatever their values say. */
                .bars {
                    display: grid;
                    grid-template-columns: 40px 1fr auto;
                    gap: 6px 8px;
                    align-items: center;
                    font-size: 12px;
                }
                .bars:not(:has(.bar)) {
                    display: none;
                }
                .bar {
                    display: contents;
                }
                .bar .label {
                    color: var(--secondary-text-color);
                }
                .track {
                    height: 6px;
                    border-radius: 3px;
                    background: var(--hoc-track);
                    overflow: hidden;
                }
                .fill {
                    display: block;
                    height: 100%;
                    border-radius: 3px;
                }
                .fill.ok {
                    background: var(--hoc-ok);
                }
                .fill.warning {
                    background: var(--hoc-warning);
                }
                .fill.critical {
                    background: var(--hoc-critical);
                }
                .value {
                    text-align: right;
                    white-space: nowrap;
                    font-variant-numeric: tabular-nums;
                }
                .amounts {
                    color: var(--secondary-text-color);
                }
                .split {
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                }
                .split-line.warning {
                    color: var(--hoc-warning);
                }
                .split-line.critical {
                    color: var(--hoc-critical);
                }
                .stack {
                    display: flex;
                    height: 12px;
                    border-radius: 4px;
                    overflow: hidden;
                    background: var(--hoc-track);
                }
                .stack span {
                    height: 100%;
                }
                .stack span.down {
                    opacity: 0.35;
                }
                .legend {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 2px 12px;
                }
                .legend i {
                    display: inline-block;
                    width: 8px;
                    height: 8px;
                    border-radius: 2px;
                    margin-right: 4px;
                }
                .legend i.free {
                    background: var(--hoc-track);
                }
                .guests {
                    display: flex;
                    flex-direction: column;
                }
                .guest {
                    display: grid;
                    grid-template-columns: 1fr repeat(3, 48px);
                    gap: 6px;
                    align-items: center;
                    padding: 6px 0;
                    border-top: 1px solid var(--divider-color);
                    font-size: 13px;
                    cursor: pointer;
                }
                .guest.heading {
                    border-top: 0;
                    padding: 0 0 2px;
                    cursor: default;
                }
                .guest > :not(:first-child) {
                    text-align: right;
                    font-variant-numeric: tabular-nums;
                }
                .gname {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    min-width: 0;
                }
                .ellipsis {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .dot {
                    flex: none;
                    display: inline-block;
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                }
                .dot.ok {
                    background: var(--hoc-ok);
                }
                .dot.critical {
                    background: var(--hoc-critical);
                }
                .mark {
                    flex: none;
                    --mdc-icon-size: 15px;
                }
                .mark.warning {
                    color: var(--hoc-warning);
                }
                .downmark {
                    flex: none;
                    font-size: 12px;
                    color: var(--hoc-critical);
                }
                .cell.ok {
                    color: var(--hoc-ok);
                }
                .cell.warning {
                    color: var(--hoc-warning);
                }
                .cell.critical {
                    color: var(--hoc-critical);
                }
                .cell.none {
                    color: var(--secondary-text-color);
                }
                .mounts {
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                }
                .mount-line {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0 10px;
                }
                .mount-who {
                    color: var(--primary-text-color);
                }
                .mount.warning {
                    color: var(--hoc-warning);
                }
                .mount.critical {
                    color: var(--hoc-critical);
                }
                .reason {
                    font-size: 12px;
                    color: var(--hoc-warning);
                }
                .problem {
                    font-size: 12px;
                    color: var(--hoc-critical);
                }
                .chips {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 6px;
                }
                .chip {
                    display: inline-flex;
                    align-items: center;
                    gap: 5px;
                    max-width: 100%;
                    padding: 3px 9px;
                    border-radius: 999px;
                    font-size: 12px;
                    background: var(--hoc-track);
                    --mdc-icon-size: 14px;
                }
                .chip.disk {
                    background: var(--hoc-track);
                    color: var(--primary-text-color);
                }
                .chip.disk.critical {
                    color: var(--hoc-critical);
                    background: color-mix(in srgb, var(--hoc-critical) 15%, transparent);
                }
                .temp {
                    color: var(--secondary-text-color);
                }
                .temp.warning {
                    color: var(--hoc-warning);
                }
                .temp.critical {
                    color: var(--hoc-critical);
                }
                .who:focus-visible,
                .guest:focus-visible,
                button:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 2px;
                }
                /* A card of 360 px or less leaves out the amounts beside the percentages, and the wake button its word. */
                @container (max-width: 336px) {
                    .amounts,
                    .wake span {
                        display: none;
                    }
                    .guest {
                        grid-template-columns: 1fr repeat(3, 42px);
                        gap: 4px;
                    }
                }
            `
    ];
  }
};
__decorateClass([
  n4({ attribute: false })
], HostsOverviewCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], HostsOverviewCard.prototype, "layout", 2);
__decorateClass([
  r5()
], HostsOverviewCard.prototype, "config", 2);
__decorateClass([
  r5()
], HostsOverviewCard.prototype, "filled", 2);
__decorateClass([
  r5()
], HostsOverviewCard.prototype, "share", 2);
__decorateClass([
  r5()
], HostsOverviewCard.prototype, "lines", 2);
HostsOverviewCard = __decorateClass([
  t3("hosts-overview-card")
], HostsOverviewCard);
export {
  HostsOverviewCard,
  inkShift
};
