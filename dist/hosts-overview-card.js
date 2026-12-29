/*! hosts-overview-card 1.0.1 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i7 = decorators.length - 1, decorator; i7 >= 0; i7--)
    if (decorator = decorators[i7])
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
  constructor(t5, e6, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t5, this.t = e6;
  }
  get styleSheet() {
    let t5 = this.o;
    const s4 = this.t;
    if (e && void 0 === t5) {
      const e6 = void 0 !== s4 && 1 === s4.length;
      e6 && (t5 = o.get(s4)), void 0 === t5 && ((this.o = t5 = new CSSStyleSheet()).replaceSync(this.cssText), e6 && o.set(s4, t5));
    }
    return t5;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t5) => new n("string" == typeof t5 ? t5 : t5 + "", void 0, s);
var i = (t5, ...e6) => {
  const o6 = 1 === t5.length ? t5[0] : e6.reduce((e7, s4, o7) => e7 + ((t6) => {
    if (true === t6._$cssResult$) return t6.cssText;
    if ("number" == typeof t6) return t6;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t6 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s4) + t5[o7 + 1], t5[0]);
  return new n(o6, t5, s);
};
var S = (s4, o6) => {
  if (e) s4.adoptedStyleSheets = o6.map((t5) => t5 instanceof CSSStyleSheet ? t5 : t5.styleSheet);
  else for (const e6 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e6.cssText, s4.appendChild(o7);
  }
};
var c = e ? (t5) => t5 : (t5) => t5 instanceof CSSStyleSheet ? ((t6) => {
  let e6 = "";
  for (const s4 of t6.cssRules) e6 += s4.cssText;
  return r(e6);
})(t5) : t5;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t5, s4) => t5;
var u = { toAttribute(t5, s4) {
  switch (s4) {
    case Boolean:
      t5 = t5 ? l : null;
      break;
    case Object:
    case Array:
      t5 = null == t5 ? t5 : JSON.stringify(t5);
  }
  return t5;
}, fromAttribute(t5, s4) {
  let i7 = t5;
  switch (s4) {
    case Boolean:
      i7 = null !== t5;
      break;
    case Number:
      i7 = null === t5 ? null : Number(t5);
      break;
    case Object:
    case Array:
      try {
        i7 = JSON.parse(t5);
      } catch (t6) {
        i7 = null;
      }
  }
  return i7;
} };
var f = (t5, s4) => !i2(t5, s4);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t5) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t5);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t5, s4 = b) {
    if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t5) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t5, s4), !s4.noAccessor) {
      const i7 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t5, i7, s4);
      void 0 !== h3 && e2(this.prototype, t5, h3);
    }
  }
  static getPropertyDescriptor(t5, s4, i7) {
    const { get: e6, set: r6 } = h(this.prototype, t5) ?? { get() {
      return this[s4];
    }, set(t6) {
      this[s4] = t6;
    } };
    return { get: e6, set(s5) {
      const h3 = e6?.call(this);
      r6?.call(this, s5), this.requestUpdate(t5, h3, i7);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t5) {
    return this.elementProperties.get(t5) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t5 = n2(this);
    t5.finalize(), void 0 !== t5.l && (this.l = [...t5.l]), this.elementProperties = new Map(t5.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t6 = this.properties, s4 = [...r2(t6), ...o2(t6)];
      for (const i7 of s4) this.createProperty(i7, t6[i7]);
    }
    const t5 = this[Symbol.metadata];
    if (null !== t5) {
      const s4 = litPropertyMetadata.get(t5);
      if (void 0 !== s4) for (const [t6, i7] of s4) this.elementProperties.set(t6, i7);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t6, s4] of this.elementProperties) {
      const i7 = this._$Eu(t6, s4);
      void 0 !== i7 && this._$Eh.set(i7, t6);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s4) {
    const i7 = [];
    if (Array.isArray(s4)) {
      const e6 = new Set(s4.flat(1 / 0).reverse());
      for (const s5 of e6) i7.unshift(c(s5));
    } else void 0 !== s4 && i7.push(c(s4));
    return i7;
  }
  static _$Eu(t5, s4) {
    const i7 = s4.attribute;
    return false === i7 ? void 0 : "string" == typeof i7 ? i7 : "string" == typeof t5 ? t5.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t5) => this.enableUpdating = t5), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t5) => t5(this));
  }
  addController(t5) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t5), void 0 !== this.renderRoot && this.isConnected && t5.hostConnected?.();
  }
  removeController(t5) {
    this._$EO?.delete(t5);
  }
  _$E_() {
    const t5 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
    for (const i7 of s4.keys()) this.hasOwnProperty(i7) && (t5.set(i7, this[i7]), delete this[i7]);
    t5.size > 0 && (this._$Ep = t5);
  }
  createRenderRoot() {
    const t5 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t5, this.constructor.elementStyles), t5;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t5) => t5.hostConnected?.());
  }
  enableUpdating(t5) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t5) => t5.hostDisconnected?.());
  }
  attributeChangedCallback(t5, s4, i7) {
    this._$AK(t5, i7);
  }
  _$ET(t5, s4) {
    const i7 = this.constructor.elementProperties.get(t5), e6 = this.constructor._$Eu(t5, i7);
    if (void 0 !== e6 && true === i7.reflect) {
      const h3 = (void 0 !== i7.converter?.toAttribute ? i7.converter : u).toAttribute(s4, i7.type);
      this._$Em = t5, null == h3 ? this.removeAttribute(e6) : this.setAttribute(e6, h3), this._$Em = null;
    }
  }
  _$AK(t5, s4) {
    const i7 = this.constructor, e6 = i7._$Eh.get(t5);
    if (void 0 !== e6 && this._$Em !== e6) {
      const t6 = i7.getPropertyOptions(e6), h3 = "function" == typeof t6.converter ? { fromAttribute: t6.converter } : void 0 !== t6.converter?.fromAttribute ? t6.converter : u;
      this._$Em = e6;
      const r6 = h3.fromAttribute(s4, t6.type);
      this[e6] = r6 ?? this._$Ej?.get(e6) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t5, s4, i7, e6 = false, h3) {
    if (void 0 !== t5) {
      const r6 = this.constructor;
      if (false === e6 && (h3 = this[t5]), i7 ?? (i7 = r6.getPropertyOptions(t5)), !((i7.hasChanged ?? f)(h3, s4) || i7.useDefault && i7.reflect && h3 === this._$Ej?.get(t5) && !this.hasAttribute(r6._$Eu(t5, i7)))) return;
      this.C(t5, s4, i7);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t5, s4, { useDefault: i7, reflect: e6, wrapped: h3 }, r6) {
    i7 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t5) && (this._$Ej.set(t5, r6 ?? s4 ?? this[t5]), true !== h3 || void 0 !== r6) || (this._$AL.has(t5) || (this.hasUpdated || i7 || (s4 = void 0), this._$AL.set(t5, s4)), true === e6 && this._$Em !== t5 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t5));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t6) {
      Promise.reject(t6);
    }
    const t5 = this.scheduleUpdate();
    return null != t5 && await t5, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t7, s5] of this._$Ep) this[t7] = s5;
        this._$Ep = void 0;
      }
      const t6 = this.constructor.elementProperties;
      if (t6.size > 0) for (const [s5, i7] of t6) {
        const { wrapped: t7 } = i7, e6 = this[s5];
        true !== t7 || this._$AL.has(s5) || void 0 === e6 || this.C(s5, void 0, i7, e6);
      }
    }
    let t5 = false;
    const s4 = this._$AL;
    try {
      t5 = this.shouldUpdate(s4), t5 ? (this.willUpdate(s4), this._$EO?.forEach((t6) => t6.hostUpdate?.()), this.update(s4)) : this._$EM();
    } catch (s5) {
      throw t5 = false, this._$EM(), s5;
    }
    t5 && this._$AE(s4);
  }
  willUpdate(t5) {
  }
  _$AE(t5) {
    this._$EO?.forEach((t6) => t6.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t5)), this.updated(t5);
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
  shouldUpdate(t5) {
    return true;
  }
  update(t5) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t6) => this._$ET(t6, this[t6]))), this._$EM();
  }
  updated(t5) {
  }
  firstUpdated(t5) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t5) => t5;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t5) => t5 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t5) => null === t5 || "object" != typeof t5 && "function" != typeof t5;
var u2 = Array.isArray;
var d2 = (t5) => u2(t5) || "function" == typeof t5?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t5) => (i7, ...s4) => ({ _$litType$: t5, strings: i7, values: s4 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t5, i7) {
  if (!u2(t5) || !t5.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i7) : i7;
}
var N = (t5, i7) => {
  const s4 = t5.length - 1, e6 = [];
  let n5, l3 = 2 === i7 ? "<svg>" : 3 === i7 ? "<math>" : "", c4 = v;
  for (let i8 = 0; i8 < s4; i8++) {
    const s5 = t5[i8];
    let a3, u3, d3 = -1, f3 = 0;
    for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n5 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n5 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n5 = void 0);
    const x2 = c4 === p2 && t5[i8 + 1].startsWith("/>") ? " " : "";
    l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e6.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i8 : x2);
  }
  return [V(t5, l3 + (t5[s4] || "<?>") + (2 === i7 ? "</svg>" : 3 === i7 ? "</math>" : "")), e6];
};
var S2 = class _S {
  constructor({ strings: t5, _$litType$: i7 }, e6) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u3 = t5.length - 1, d3 = this.parts, [f3, v2] = N(t5, i7);
    if (this.el = _S.createElement(f3, e6), P.currentNode = this.el.content, 2 === i7 || 3 === i7) {
      const t6 = this.el.content.firstChild;
      t6.replaceWith(...t6.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u3; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t6 of r6.getAttributeNames()) if (t6.endsWith(h2)) {
          const i8 = v2[a3++], s4 = r6.getAttribute(t6).split(o3), e7 = /([.?@])?(.*)/.exec(i8);
          d3.push({ type: 1, index: l3, name: e7[2], strings: s4, ctor: "." === e7[1] ? I : "?" === e7[1] ? L : "@" === e7[1] ? z : H }), r6.removeAttribute(t6);
        } else t6.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t6));
        if (y2.test(r6.tagName)) {
          const t6 = r6.textContent.split(o3), i8 = t6.length - 1;
          if (i8 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s4 = 0; s4 < i8; s4++) r6.append(t6[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t6[i8], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t6 = -1;
        for (; -1 !== (t6 = r6.data.indexOf(o3, t6 + 1)); ) d3.push({ type: 7, index: l3 }), t6 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t5, i7) {
    const s4 = l2.createElement("template");
    return s4.innerHTML = t5, s4;
  }
};
function M(t5, i7, s4 = t5, e6) {
  if (i7 === E) return i7;
  let h3 = void 0 !== e6 ? s4._$Co?.[e6] : s4._$Cl;
  const o6 = a2(i7) ? void 0 : i7._$litDirective$;
  return h3?.constructor !== o6 && (h3?._$AO?.(false), void 0 === o6 ? h3 = void 0 : (h3 = new o6(t5), h3._$AT(t5, s4, e6)), void 0 !== e6 ? (s4._$Co ?? (s4._$Co = []))[e6] = h3 : s4._$Cl = h3), void 0 !== h3 && (i7 = M(t5, h3._$AS(t5, i7.values), h3, e6)), i7;
}
var R = class {
  constructor(t5, i7) {
    this._$AV = [], this._$AN = void 0, this._$AD = t5, this._$AM = i7;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t5) {
    const { el: { content: i7 }, parts: s4 } = this._$AD, e6 = (t5?.creationScope ?? l2).importNode(i7, true);
    P.currentNode = e6;
    let h3 = P.nextNode(), o6 = 0, n5 = 0, r6 = s4[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i8;
        2 === r6.type ? i8 = new k(h3, h3.nextSibling, this, t5) : 1 === r6.type ? i8 = new r6.ctor(h3, r6.name, r6.strings, this, t5) : 6 === r6.type && (i8 = new Z(h3, this, t5)), this._$AV.push(i8), r6 = s4[++n5];
      }
      o6 !== r6?.index && (h3 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e6;
  }
  p(t5) {
    let i7 = 0;
    for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t5, s4, i7), i7 += s4.strings.length - 2) : s4._$AI(t5[i7])), i7++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t5, i7, s4, e6) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t5, this._$AB = i7, this._$AM = s4, this.options = e6, this._$Cv = e6?.isConnected ?? true;
  }
  get parentNode() {
    let t5 = this._$AA.parentNode;
    const i7 = this._$AM;
    return void 0 !== i7 && 11 === t5?.nodeType && (t5 = i7.parentNode), t5;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t5, i7 = this) {
    t5 = M(this, t5, i7), a2(t5) ? t5 === A || null == t5 || "" === t5 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t5 !== this._$AH && t5 !== E && this._(t5) : void 0 !== t5._$litType$ ? this.$(t5) : void 0 !== t5.nodeType ? this.T(t5) : d2(t5) ? this.k(t5) : this._(t5);
  }
  O(t5) {
    return this._$AA.parentNode.insertBefore(t5, this._$AB);
  }
  T(t5) {
    this._$AH !== t5 && (this._$AR(), this._$AH = this.O(t5));
  }
  _(t5) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t5 : this.T(l2.createTextNode(t5)), this._$AH = t5;
  }
  $(t5) {
    const { values: i7, _$litType$: s4 } = t5, e6 = "number" == typeof s4 ? this._$AC(t5) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
    if (this._$AH?._$AD === e6) this._$AH.p(i7);
    else {
      const t6 = new R(e6, this), s5 = t6.u(this.options);
      t6.p(i7), this.T(s5), this._$AH = t6;
    }
  }
  _$AC(t5) {
    let i7 = C.get(t5.strings);
    return void 0 === i7 && C.set(t5.strings, i7 = new S2(t5)), i7;
  }
  k(t5) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i7 = this._$AH;
    let s4, e6 = 0;
    for (const h3 of t5) e6 === i7.length ? i7.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i7[e6], s4._$AI(h3), e6++;
    e6 < i7.length && (this._$AR(s4 && s4._$AB.nextSibling, e6), i7.length = e6);
  }
  _$AR(t5 = this._$AA.nextSibling, s4) {
    for (this._$AP?.(false, true, s4); t5 !== this._$AB; ) {
      const s5 = i3(t5).nextSibling;
      i3(t5).remove(), t5 = s5;
    }
  }
  setConnected(t5) {
    void 0 === this._$AM && (this._$Cv = t5, this._$AP?.(t5));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t5, i7, s4, e6, h3) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t5, this.name = i7, this._$AM = e6, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
  }
  _$AI(t5, i7 = this, s4, e6) {
    const h3 = this.strings;
    let o6 = false;
    if (void 0 === h3) t5 = M(this, t5, i7, 0), o6 = !a2(t5) || t5 !== this._$AH && t5 !== E, o6 && (this._$AH = t5);
    else {
      const e7 = t5;
      let n5, r6;
      for (t5 = h3[0], n5 = 0; n5 < h3.length - 1; n5++) r6 = M(this, e7[s4 + n5], i7, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t5 = A : t5 !== A && (t5 += (r6 ?? "") + h3[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e6 && this.j(t5);
  }
  j(t5) {
    t5 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t5 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t5) {
    this.element[this.name] = t5 === A ? void 0 : t5;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t5) {
    this.element.toggleAttribute(this.name, !!t5 && t5 !== A);
  }
};
var z = class extends H {
  constructor(t5, i7, s4, e6, h3) {
    super(t5, i7, s4, e6, h3), this.type = 5;
  }
  _$AI(t5, i7 = this) {
    if ((t5 = M(this, t5, i7, 0) ?? A) === E) return;
    const s4 = this._$AH, e6 = t5 === A && s4 !== A || t5.capture !== s4.capture || t5.once !== s4.once || t5.passive !== s4.passive, h3 = t5 !== A && (s4 === A || e6);
    e6 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t5), this._$AH = t5;
  }
  handleEvent(t5) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t5) : this._$AH.handleEvent(t5);
  }
};
var Z = class {
  constructor(t5, i7, s4) {
    this.element = t5, this.type = 6, this._$AN = void 0, this._$AM = i7, this.options = s4;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t5) {
    M(this, t5);
  }
};
var j = { M: h2, P: o3, A: n3, C: 1, L: N, R, D: d2, V: M, I: k, H, N: L, U: z, B: I, F: Z };
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t5, i7, s4) => {
  const e6 = s4?.renderBefore ?? i7;
  let h3 = e6._$litPart$;
  if (void 0 === h3) {
    const t6 = s4?.renderBefore ?? null;
    e6._$litPart$ = h3 = new k(i7.insertBefore(c3(), t6), t6, void 0, s4 ?? {});
  }
  return h3._$AI(t5), h3;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t5 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t5.firstChild), t5;
  }
  update(t5) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t5), this._$Do = D(r6, this.renderRoot, this.renderOptions);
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
var t3 = (t5) => (e6, o6) => {
  void 0 !== o6 ? o6.addInitializer(() => {
    customElements.define(t5, e6);
  }) : customElements.define(t5, e6);
};

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t5 = o5, e6, r6) => {
  const { kind: n5, metadata: i7 } = r6;
  let s4 = globalThis.litPropertyMetadata.get(i7);
  if (void 0 === s4 && globalThis.litPropertyMetadata.set(i7, s4 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t5 = Object.create(t5)).wrapped = true), s4.set(r6.name, t5), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e6.get.call(this);
      e6.set.call(this, r7), this.requestUpdate(o6, n6, t5, true, r7);
    }, init(e7) {
      return void 0 !== e7 && this.C(o6, void 0, t5, e7), e7;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e6.call(this, r7), this.requestUpdate(o6, n6, t5, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t5) {
  return (e6, o6) => "object" == typeof o6 ? r4(t5, e6, o6) : ((t6, e7, o7) => {
    const r6 = e7.hasOwnProperty(o7);
    return e7.constructor.createProperty(o7, t6), r6 ? Object.getOwnPropertyDescriptor(e7, o7) : void 0;
  })(t5, e6, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// node_modules/lit-html/directive.js
var e5 = (t5) => (...e6) => ({ _$litDirective$: t5, values: e6 });
var i5 = class {
  constructor(t5) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t5, e6, i7) {
    this._$Ct = t5, this._$AM = e6, this._$Ci = i7;
  }
  _$AS(t5, e6) {
    return this.update(t5, e6);
  }
  update(t5, e6) {
    return this.render(...e6);
  }
};

// node_modules/lit-html/directive-helpers.js
var { I: t4 } = j;
var m2 = {};
var p3 = (o6, t5 = m2) => o6._$AH = t5;

// node_modules/lit-html/directives/keyed.js
var i6 = e5(class extends i5 {
  constructor() {
    super(...arguments), this.key = A;
  }
  render(r6, t5) {
    return this.key = r6, t5;
  }
  update(r6, [t5, e6]) {
    return t5 !== this.key && (p3(r6), this.key = t5), e6;
  }
});

// src/actions.ts
var HOLD_MS = 500;
var DOUBLE_TAP_MS = 250;
function hasAction(action) {
  return action !== void 0 && action.action !== "none";
}
function hasGestures(config) {
  return config.tap_action === void 0 || [config.tap_action, config.hold_action, config.double_tap_action].some(hasAction);
}
var GestureDetector = class {
  constructor(config, fire) {
    this.config = config;
    this.fire = fire;
    this.held = false;
  }
  pointerDown(event) {
    this.held = false;
    clearTimeout(this.holdTimer);
    if (event.button === 0 && hasAction(this.config()?.hold_action)) {
      this.holdTimer = setTimeout(() => {
        this.held = true;
        this.fire("hold");
      }, HOLD_MS);
    }
  }
  pointerUp() {
    clearTimeout(this.holdTimer);
  }
  click() {
    if (this.held) {
      this.held = false;
      return;
    }
    if (!hasAction(this.config()?.double_tap_action)) {
      this.fire("tap");
      return;
    }
    if (this.tapTimer !== void 0) {
      clearTimeout(this.tapTimer);
      this.tapTimer = void 0;
      this.fire("double_tap");
      return;
    }
    this.tapTimer = setTimeout(() => {
      this.tapTimer = void 0;
      this.fire("tap");
    }, DOUBLE_TAP_MS);
  }
  dispose() {
    clearTimeout(this.holdTimer);
    clearTimeout(this.tapTimer);
    this.tapTimer = void 0;
  }
};

// src/const.ts
var CARD_VERSION = "1.0.1";
var DEFAULT_ICON = "mdi:server";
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

// src/editor-parts.ts
function helperOf(text, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } }
  };
}
function layoutField(layouts, text) {
  return dropdown("layout", layouts, text);
}
function listRowsField(held) {
  return held ? [] : [{ name: "list_rows", selector: { number: { min: 1, max: 20, step: 1, mode: "box" } } }];
}
function interactionsSection() {
  return {
    type: "expandable",
    name: "interactions",
    flatten: true,
    schema: [
      { name: "tap_action", selector: { ui_action: { default_action: "more-info" } } },
      { name: "hold_action", selector: { ui_action: { default_action: "none" } } },
      { name: "double_tap_action", selector: { ui_action: { default_action: "none" } } }
    ]
  };
}
var TYPING_MS = 350;
var Typing = class {
  constructor(host, send) {
    this.send = send;
    host.addEventListener("focusout", () => {
      if (this.pending !== void 0) this.now();
    });
  }
  /** A change made: a typed one waits, any other goes now. */
  changed(typed) {
    window.clearTimeout(this.pending);
    if (typed) this.pending = window.setTimeout(() => this.now(), TYPING_MS);
    else this.now();
  }
  now() {
    window.clearTimeout(this.pending);
    this.pending = void 0;
    this.send();
  }
};
function editorTools(index, count, texts, move, remove) {
  return b2`<button class="editor-act" title=${texts.up} ?disabled=${index === 0} @click=${() => move(-1)}>
            <ha-icon icon="mdi:arrow-up"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.down} ?disabled=${index === count - 1} @click=${() => move(1)}>
            <ha-icon icon="mdi:arrow-down"></ha-icon>
        </button>
        <button class="editor-act" title=${texts.remove} @click=${remove}>
            <ha-icon icon="mdi:delete-outline"></ha-icon>
        </button>`;
}
function itemRow(item, nested) {
  return b2`<div class="editor-item ${item.open ? "open" : ""}">
            <button class="editor-pick" aria-expanded=${item.open ? "true" : "false"} @click=${item.toggle}>
                <span class="editor-icon"><ha-icon icon=${item.icon}></ha-icon></span>
                <span class="editor-text"><b>${item.title}</b>${item.sub ? b2`<small>${item.sub}</small>` : A}</span>
                ${nested ? A : b2`<ha-icon class="editor-chevron" icon="mdi:chevron-right"></ha-icon>`}
            </button>
            ${item.tools}
        </div>
        ${item.open ? b2`<div class="editor-item-form">${item.form()}</div>` : A}`;
}
function editorList(items, texts, add, options = {}) {
  const nested = options.nested ?? false;
  return b2`<div class="editor-list ${nested ? "nested" : ""}">
        <div class="editor-heading">${texts.heading}<span>${items.length}</span></div>
        ${items.length ? items.map((item) => itemRow(item, nested)) : b2`<div class="editor-none">${texts.none}</div>`}
        <button class="editor-add" aria-expanded=${options.adding === void 0 ? A : String(options.adding)} @click=${add}>
            <ha-icon icon=${options.adding ? "mdi:close" : "mdi:plus"}></ha-icon>${texts.add}
        </button>
        ${options.after ?? A}
    </div>`;
}
var editorListStyle = /* @__PURE__ */ (() => i`
    .editor-list {
        margin: 16px 0;
        --editor-panel: var(--secondary-background-color);
    }
    .editor-list.nested {
        margin: 12px 0 4px;
        --editor-panel: var(--card-background-color);
    }
    .editor-heading {
        display: flex;
        justify-content: space-between;
        font-weight: 500;
        margin-bottom: 6px;
    }
    .editor-heading span,
    .editor-none {
        color: var(--secondary-text-color);
        font-weight: 400;
    }
    .editor-item {
        display: flex;
        align-items: center;
        gap: 4px;
        border-radius: 8px;
    }
    .editor-item.open {
        background: var(--editor-panel);
        border-radius: 8px 8px 0 0;
    }
    .editor-pick,
    .editor-act,
    .editor-add {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        cursor: pointer;
    }
    .editor-act:disabled {
        cursor: default;
        opacity: 0.35;
    }
    .editor-pick {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px;
        text-align: left;
        border-radius: 8px;
    }
    .editor-list.nested .editor-pick {
        padding: 4px;
    }
    .editor-icon {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: var(--editor-panel);
        color: var(--state-icon-color);
        --mdc-icon-size: 18px;
        line-height: 0;
    }
    .editor-text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
    }
    .editor-text b {
        font-weight: 500;
    }
    .editor-text b,
    .editor-text small {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .editor-text small {
        color: var(--secondary-text-color);
        font-size: 12px;
    }
    .editor-chevron {
        flex: none;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
        transition: transform var(--ha-animation-duration-normal, 250ms) ease;
    }
    .editor-item.open .editor-chevron {
        transform: rotate(90deg);
    }
    .editor-act {
        flex: none;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }
    .editor-item-form {
        background: var(--editor-panel);
        border-radius: 0 0 8px 8px;
        padding: 4px 12px 12px;
        margin-bottom: 6px;
    }
    .editor-list.nested .editor-item-form {
        padding: 4px 8px;
    }
    .editor-add {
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
    @media (hover: hover) {
        .editor-item:not(.open) .editor-pick:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }
        .editor-pick:hover .editor-chevron {
            color: var(--primary-text-color);
        }
        .editor-act:not(:disabled):hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            color: var(--primary-text-color);
        }
        .editor-add:hover {
            border-color: var(--secondary-text-color);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .editor-chevron {
            transition: none;
        }
    }
`)();

// src/list-size.ts
var ROW_PX = 56;
var ROW_GAP_PX = 8;
var DEFAULT_LIST_ROWS = 4;
var REMOVED_OPTIONS = ["height_mode", "max_height", "row_step", "scroll_indicator"];
function removedOptions(config) {
  return REMOVED_OPTIONS.filter((name) => name in config);
}
function rowsHeight(rows) {
  return rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX;
}
function rowsOf(height) {
  return Math.max(1, Math.ceil((height + ROW_GAP_PX) / (ROW_PX + ROW_GAP_PX)));
}
function validRows(config, minRows) {
  const rows = config.rows;
  return rows === void 0 || rows === null || Number.isInteger(rows) && rows >= minRows;
}
function validHeight(config, minRows) {
  const height = config.height;
  return height === void 0 || height === null || typeof height === "number" && height >= rowsHeight(minRows);
}
function validListRows(config) {
  const rows = config.list_rows;
  return rows === void 0 || rows === null || Number.isInteger(rows) && rows >= 1;
}
function layoutRows(config) {
  return config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
}
function wholeRows(height) {
  return rowsHeight(rowsOf(height));
}
function listHeight(config) {
  return (config.list_rows ?? DEFAULT_LIST_ROWS) * (ROW_PX + ROW_GAP_PX);
}
function ownHeight(config) {
  if (typeof config.rows === "number") {
    return rowsHeight(config.rows);
  }
  return typeof config.height === "number" ? config.height : void 0;
}
function gridRows(config) {
  const height = ownHeight(config);
  return height === void 0 ? void 0 : rowsOf(height);
}
function heightStyle(config, layout) {
  if (layout === "grid" && typeof layoutRows(config) === "number") {
    return "height: 100%";
  }
  const height = ownHeight(config);
  return height === void 0 ? "" : `height: ${height}px`;
}
function cardSize(config, rest = 2) {
  const set = layoutRows(config);
  const held = typeof set === "number" ? rowsHeight(set) : ownHeight(config);
  return Math.ceil((held ?? wholeRows(listHeight(config) + rest * (ROW_PX + ROW_GAP_PX))) / 50);
}
function filledHeights(rest, list, most) {
  const content = rest + Math.min(list, most);
  const card = wholeRows(content - 0.01);
  return list > most ? { card, list: most + card - content } : { card };
}

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "Hosts overview card",
    description: "The machines of your network, a host with its virtual machines, and their load, memory, disks, updates and uptime",
    title: "Machines",
    no_machines: "Add the machines in the card's settings",
    missing_one: "Entity not found",
    missing_other: "{count} entities not found",
    invalid_configuration: "Invalid configuration",
    removed_options: "These options are no longer in use, {options}. Remove them.",
    invalid_layout: "Invalid layout. It must be full, compact or line.",
    invalid_rows: "Invalid rows. It must be a whole number of at least {min}.",
    invalid_height: "Invalid height. It must be a number of pixels, at least {min}.",
    invalid_list_rows: "Invalid list_rows. It must be a whole number of at least 1."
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
    memory_used: "RAM {used} in use",
    memory_split: ", {given} given to virtual machines",
    memory_given: "{given} of RAM given to virtual machines",
    free: "free {amount}",
    packages_one: "{count} package",
    packages_other: "{count} packages",
    packages_security_one: "{count} package, {security} security",
    packages_security_other: "{count} packages, {security} security",
    attention: "Needs attention",
    disk_problem: "A problem",
    disks: "Disks",
    self_test: "Self-test {date}",
    wake: "Wake",
    all_ok: "All good",
    problems_one: "{count} problem",
    problems_other: "{count} problems",
    waiting_one: "{count} waiting",
    waiting_other: "{count} waiting",
    state_down: "Not answering",
    state_disk: "Disk problem",
    state_guest_down: "Virtual machine down",
    state_attention: "Needs attention",
    state_updates: "Updates",
    last_reached: "Last reached {time} ago",
    down_for: "Not answering \xB7 {time}",
    line_down: "{name} isn't answering",
    line_disk: "{name} has a disk problem",
    line_attention: "{name} needs attention",
    line_updates: "{name} has updates",
    line_ok_one: "The machine is fine",
    line_ok_other: "All {count} machines are fine",
    machines_one: "{count} machine",
    machines_other: "{count} machines"
  },
  editor: {
    title: "Title",
    title_helper: "Left empty, the title shown is {title}. If a space is set as its content, the title is hidden.",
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
    layout: "Layout",
    layout_helper: "Full shows every part of every machine. Compact is a row for each machine with its CPU, memory and disk. Line is a single row with the machine that needs a look.",
    layout_full: "Full",
    layout_compact: "Compact",
    layout_line: "Line",
    card_icon_helper: "Left empty, no icon is shown",
    icon_color: "Colour the icon by state",
    interactions: "Interactions",
    tap_action: "Tap",
    hold_action: "Hold",
    double_tap_action: "Double tap",
    list_rows: "Greatest height of the list, in rows",
    list_rows_helper: "Rows mean the rows of a sections view. A list longer than this scrolls."
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "Konekortti",
    description: "Verkon koneet, is\xE4nn\xE4t virtuaalikoneineen, ja niiden kuorma, muisti, levyt, p\xE4ivitykset ja k\xE4yntiaika",
    title: "Koneet",
    no_machines: "Lis\xE4\xE4 koneet kortin asetuksista",
    missing_one: "Entiteetti\xE4 ei l\xF6ydy",
    missing_other: "{count} entiteetti\xE4 ei l\xF6ydy",
    invalid_configuration: "Virheelliset asetukset",
    removed_options: "N\xE4m\xE4 asetukset eiv\xE4t ole en\xE4\xE4 k\xE4yt\xF6ss\xE4, {options}. Poista ne.",
    invalid_layout: "Virheellinen layout. Sen on oltava full, compact tai line.",
    invalid_rows: "Virheellinen rows. Sen on oltava kokonaisluku, v\xE4hint\xE4\xE4n {min}.",
    invalid_height: "Virheellinen height. Sen on oltava luku pikselein\xE4, v\xE4hint\xE4\xE4n {min}.",
    invalid_list_rows: "Virheellinen list_rows. Sen on oltava kokonaisluku, v\xE4hint\xE4\xE4n 1."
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
    memory_used: "RAM {used} k\xE4yt\xF6ss\xE4",
    memory_split: ", virtuaalikoneille varattu {given}",
    memory_given: "Virtuaalikoneille varattu {given} muistista",
    free: "vapaana {amount}",
    packages_one: "{count} paketti",
    packages_other: "{count} pakettia",
    packages_security_one: "{count} paketti, {security} tietoturva",
    packages_security_other: "{count} pakettia, {security} tietoturva",
    attention: "Vaatii huomiota",
    disk_problem: "Ongelma",
    disks: "Levyt",
    self_test: "Itsetesti {date}",
    wake: "Her\xE4t\xE4",
    all_ok: "Kaikki kunnossa",
    problems_one: "{count} ongelma",
    problems_other: "{count} ongelmaa",
    waiting_one: "{count} odottaa",
    waiting_other: "{count} odottaa",
    state_down: "Ei vastaa",
    state_disk: "Levyongelma",
    state_guest_down: "Virtuaalikone alhaalla",
    state_attention: "Vaatii huomiota",
    state_updates: "P\xE4ivityksi\xE4",
    last_reached: "Viimeksi tavoitettu {time} sitten",
    down_for: "Ei vastaa \xB7 {time}",
    line_down: "{name} ei vastaa",
    line_disk: "{name}, levyongelma",
    line_attention: "{name} vaatii huomiota",
    line_updates: "{name}, p\xE4ivityksi\xE4",
    line_ok_one: "Kone on kunnossa",
    line_ok_other: "Kaikki {count} konetta kunnossa",
    machines_one: "{count} kone",
    machines_other: "{count} konetta"
  },
  editor: {
    title: "Otsikko",
    title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n {title}. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan.",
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
    layout: "Asettelu",
    layout_helper: "T\xE4ysi n\xE4ytt\xE4\xE4 jokaisen koneen kaikki tiedot. Tiivis on rivi konetta kohden, jossa on sen CPU, muisti ja levy. Rivi on yksi ainoa rivi, jossa on huomiota kaipaava kone.",
    layout_full: "T\xE4ysi",
    layout_compact: "Tiivis",
    layout_line: "Rivi",
    card_icon_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 kuvaketta ei n\xE4ytet\xE4",
    icon_color: "V\xE4rit\xE4 kuvake tilan mukaan",
    interactions: "Toiminnot",
    tap_action: "Napautus",
    hold_action: "Pitk\xE4 painallus",
    double_tap_action: "Kaksoisnapautus",
    list_rows: "Listan suurin korkeus rivein\xE4",
    list_rows_helper: "Riveill\xE4 tarkoitetaan osiot-n\xE4kym\xE4n rivej\xE4. T\xE4t\xE4 pidempi lista vierii."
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

// src/types.ts
var METRICS = ["cpu", "memory", "disk", "swap", "temperature"];
var LAYOUTS = ["full", "compact", "line"];
var TEXTS = ["title", "name", "parent"];
function given(item) {
  if (!item || typeof item !== "object" || Array.isArray(item)) return item;
  const kept = Object.entries(item).filter(([, value]) => value !== null);
  return Object.fromEntries(
    kept.map(([key, value]) => [key, TEXTS.includes(key) && typeof value === "number" ? String(value) : value])
  );
}
function asMeant(config) {
  const each = (items, read2) => Array.isArray(items) ? items.map(read2) : items;
  const top = given(config);
  if (!top?.machines) return top;
  const machine = (item) => {
    const read2 = given(item);
    return read2?.disks ? { ...read2, disks: each(read2.disks, given) } : read2;
  };
  return { ...top, machines: each(top.machines, machine) };
}

// src/editor.ts
var SENSOR = { entity: { filter: { domain: "sensor" } } };
var BINARY = { entity: { filter: { domain: "binary_sensor" } } };
function machineSchema(machines, index, text) {
  const own = machines[index]?.name.trim();
  const hosts = machines.filter((m3, i7) => i7 !== index && !m3.parent?.trim() && m3.name.trim() && m3.name.trim() !== own);
  const host = Boolean(own) && machines.some((m3, i7) => i7 !== index && m3.parent?.trim() === own);
  const parent = {
    name: "parent",
    selector: {
      select: {
        mode: "dropdown",
        options: [{ value: "", label: "\u2013" }, ...hosts.map((m3) => ({ value: m3.name.trim(), label: m3.name }))]
      }
    }
  };
  return [
    { name: "name", required: true, selector: { text: {} } },
    { name: "icon", selector: { icon: {} } },
    ...host && !machines[index]?.parent?.trim() ? [] : [parent],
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
    },
    interactionsSection()
  ];
}
function topSchema(line, icon, text) {
  return [
    layoutField(LAYOUTS, text),
    ...line ? [] : [{ name: "title", selector: { text: {} } }],
    { name: "icon", selector: { icon: {} } },
    ...icon ? [{ name: "icon_color", selector: { boolean: {} } }] : []
  ];
}
function bottomSchema(line, held) {
  return [THRESHOLDS, ...line ? [] : listRowsField(held)];
}
var THRESHOLDS = {
  type: "expandable",
  name: "thresholds",
  schema: METRICS.flatMap(
    (metric) => ["warning", "critical"].map((level) => ({
      name: `${metric}_${level}`,
      selector: { number: { min: 0, max: metric === "temperature" ? 150 : 100, mode: "box" } }
    }))
  )
};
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
function nameTaken(machines, index, name) {
  return machines.some((machine, i7) => i7 !== index && machine.name.trim() === name);
}
function renameHost(machines, index, from, to) {
  if (!from || !to || from === to || nameTaken(machines, index, from) || nameTaken(machines, index, to)) return machines;
  return machines.map((machine, i7) => i7 !== index && machine.parent?.trim() === from ? { ...machine, parent: to } : machine);
}
function tidyConfig(config) {
  const tidied = { ...config };
  const kept = Object.fromEntries(
    Object.entries(config.thresholds ?? {}).filter(
      ([key, value]) => typeof value === "number" && DEFAULT_THRESHOLDS[key] !== value
    )
  );
  if (Object.keys(kept).length) tidied.thresholds = kept;
  else delete tidied.thresholds;
  if (tidied.layout === LAYOUTS[0]) delete tidied.layout;
  if (tidied.title == null) delete tidied.title;
  if (tidied.icon == null || tidied.icon === DEFAULT_ICON) delete tidied.icon;
  if (tidied.icon_color !== false) delete tidied.icon_color;
  if (typeof tidied.list_rows !== "number") delete tidied.list_rows;
  if (!tidied.machines?.length) delete tidied.machines;
  return tidied;
}
var HostsOverviewCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:hosts-overview-card" };
    /**
     * Each machine's last name that wasn't empty or another machine's, so its guests follow it through a name typed over
     * from scratch, and through another's name on the way to a longer one.
     */
    this.hostNames = /* @__PURE__ */ new Map();
    this.typing = new Typing(this, () => this.send());
    this.add = () => {
      const machines = [...this.config.machines ?? [], { name: this.text("editor.machine_new") }];
      this.open = machines.length - 1;
      this.commit({ ...this.config, machines });
    };
  }
  setConfig(config) {
    this.config = asMeant(config);
  }
  render() {
    if (!this.hass) return A;
    const data = {
      ...this.config,
      layout: this.config.layout ?? LAYOUTS[0],
      icon: this.config.icon ?? DEFAULT_ICON,
      icon_color: this.config.icon_color ?? true,
      thresholds: { ...DEFAULT_THRESHOLDS, ...this.config.thresholds }
    };
    const line = this.config.layout === "line";
    const form = (schema) => b2`<ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${schema}
                .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry) => this.helper(entry.name === "icon" ? "card_icon" : entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>`;
    const bottom = bottomSchema(line, heightStyle(this.config, "grid") !== "");
    const top = topSchema(line, data.icon !== "", (key) => this.text(key));
    return b2`${form(top)} ${this.machines()} ${form(bottom)}`;
  }
  machines() {
    const machines = this.config.machines ?? [];
    const texts = {
      up: this.text("editor.machine_up"),
      down: this.text("editor.machine_down"),
      remove: this.text("editor.machine_remove")
    };
    const row = (machine, index) => {
      const open = this.open === index;
      return {
        icon: machine.icon || DEFAULT_ICON,
        title: machine.name || this.text("editor.machine_new"),
        sub: machine.parent?.trim() ? this.text("editor.machine_on").replace("{name}", machine.parent) : "",
        open,
        toggle: () => this.open = open ? void 0 : index,
        tools: editorTools(
          index,
          machines.length,
          texts,
          (by) => this.move(index, by),
          () => this.removeMachine(index)
        ),
        form: () => this.machineForm(machines, index)
      };
    };
    return editorList(
      machines.map(row),
      { heading: this.text("editor.machines"), none: this.text("editor.machines_none"), add: this.text("editor.machine_add") },
      this.add
    );
  }
  machineForm(machines, index) {
    return b2`<ha-form
            .hass=${this.hass}
            .data=${{ parent: "", ...machines[index] }}
            .schema=${machineSchema(machines, index, (key) => this.text(key))}
            .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
            .computeHelper=${(entry) => this.helper(entry.name)}
            @value-changed=${(event) => this.setMachine(index, event.detail.value)}
        ></ha-form>`;
  }
  /** Writes a machine's settings. A host renamed takes its guests along, as they name it. */
  setMachine(index, value) {
    const machines = [...this.config.machines ?? []];
    const before = machines[index]?.name.trim();
    if (before && !nameTaken(machines, index, before)) this.hostNames.set(index, before);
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
    const machines = (this.config.machines ?? []).filter((_2, i7) => i7 !== index);
    this.hostNames.clear();
    if (this.open === index) this.open = void 0;
    else if (this.open !== void 0 && this.open > index) this.open -= 1;
    this.commit({ ...this.config, machines });
  }
  valueChanged(event) {
    this.commit({ ...event.detail.value, icon: event.detail.value.icon ?? "", machines: this.config.machines }, true);
  }
  /** Tidies a configuration and hands it to Home Assistant. */
  commit(value, typed = false) {
    this.config = tidyConfig(value);
    this.typing.changed(typed);
  }
  send() {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(this.language(), key);
  }
  helper(name) {
    return helperOf((key) => this.text(key), name, this.text("common.title"));
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
};
HostsOverviewCardEditor.styles = editorListStyle;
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

// src/fade.ts
var fadeStyles = i`
    .fades {
        --fade-length: min(24px, 25%);
        scroll-padding-block: calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)) var(--fade-length, 24px);
    }

    .fade-top {
        mask-image:
            linear-gradient(
                to bottom,
                #000 var(--fade-top-offset, 0px),
                transparent var(--fade-top-offset, 0px),
                #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px))
            ),
            linear-gradient(#000, #000);
    }

    .fade-bottom {
        mask-image: linear-gradient(to top, transparent, #000 var(--fade-length, 24px)), linear-gradient(#000, #000);
    }

    .fade-top.fade-bottom {
        mask-image:
            linear-gradient(
                to bottom,
                #000 var(--fade-top-offset, 0px),
                transparent var(--fade-top-offset, 0px),
                #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)),
                #000 calc(100% - var(--fade-length, 24px)),
                transparent
            ),
            linear-gradient(#000, #000);
    }

    /*
     * The fade stops short of the part's own scrollbar, which a second layer keeps whole. --look-bar is what the bar
     * takes, from look.ts, and nothing in a card without it.
     */
    .fade-top,
    .fade-bottom {
        mask-size:
            calc(100% - var(--look-bar, 0px)) 100%,
            var(--look-bar, 0px) 100%;
        mask-position:
            0 0,
            100% 0;
        mask-repeat: no-repeat;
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
  constructor(host, parts, hidesBar = () => false) {
    this.host = host;
    this.parts = parts;
    this.hidesBar = hidesBar;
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
    const hidesBar = this.hidesBar();
    const now = new Set(this.parts());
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
      part.classList.toggle("scroll-hidden", hidesBar);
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

// src/glyph.ts
function glyphOffset(glyph, viewBox) {
  return {
    x: (viewBox.x + viewBox.width / 2 - glyph.x - glyph.width / 2) / viewBox.width * 100,
    y: (viewBox.y + viewBox.height / 2 - glyph.y - glyph.height / 2) / viewBox.height * 100
  };
}
function centreIcon(icon) {
  const svg = icon.shadowRoot?.querySelector("ha-svg-icon")?.shadowRoot?.querySelector("svg");
  const glyph = svg?.querySelector("g")?.getBBox?.();
  const viewBox = svg?.viewBox?.baseVal;
  if (!glyph?.width || !viewBox?.width) return false;
  const { x: x2, y: y3 } = glyphOffset(glyph, viewBox);
  icon.style.translate = `${x2}% ${y3}%`;
  return true;
}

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
  const problem2 = problemState?.state === "on";
  return {
    name: disk.name?.trim() || nameOf(hass, problemState) || `#${index + 1}`,
    entity: disk.problem ?? disk.temperature ?? disk.self_test,
    problem: problem2,
    problems: problem2 && disk.problem_attribute ? textsOf(problemState?.attributes[disk.problem_attribute]) : [],
    temperature: temperatureOf(hass, disk.temperature, thresholds),
    selfTest: disk.self_test ? timeOf(hass.states[disk.self_test]) : void 0
  };
}
function updatesOf(hass, entities) {
  return entities.flatMap((entity) => {
    const state = hass.states[entity];
    if (state?.state !== "on") return [];
    const title = state.attributes.title ?? (nameOf(hass, state) || entity.slice(entity.indexOf(".") + 1).replaceAll("_", " "));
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
  const statusState = machine.status ? hass.states[machine.status] : void 0;
  const status = machine.status ? statusOf(statusState) : "unknown";
  const since = status === "down" ? Date.parse(statusState?.last_changed ?? "") : NaN;
  return {
    config: machine,
    name: machine.name,
    icon: machine.icon,
    entity: machine.status ?? machine.cpu ?? machine.memory ?? machine.disk ?? updates[0],
    status,
    since: Number.isFinite(since) ? since : void 0,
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
    wake: machine.wake && hass.states[machine.wake] ? machine.wake : void 0,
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
var broken = (machine) => machine.status === "down" || machine.disks.some((disk) => disk.problem);
var waiting = (machine) => machine.updates.length > 0 || machine.packages > 0 || machine.attention;
function stateOf(machine) {
  const all = [machine, ...machine.guests];
  if (machine.status === "down") return "down";
  if (all.some((m3) => m3.disks.some((disk) => disk.problem))) return "disk";
  if (machine.guests.some((guest) => guest.status === "down")) return "guest_down";
  if (all.some((m3) => m3.attention)) return "attention";
  if (all.some((m3) => m3.updates.length > 0 || m3.packages > 0)) return "updates";
  return void 0;
}
function detailsOf(machine) {
  const all = [machine, ...machine.guests];
  return [
    ...all.filter((m3) => m3.status === "down").map((m3) => ({ kind: "down", machine: m3 })),
    ...all.flatMap((m3) => m3.disks.filter((disk) => disk.problem).map((disk) => ({ kind: "disk", machine: m3, disk }))),
    ...all.filter((m3) => m3.attention).flatMap(
      (m3) => m3.reasons.length ? m3.reasons.map((reason) => ({ kind: "attention", machine: m3, reason })) : [{ kind: "attention", machine: m3 }]
    ),
    ...all.flatMap((m3) => m3.updates.map((update) => ({ kind: "update", machine: m3, update }))),
    ...all.filter((m3) => m3.packages > 0).map((m3) => ({ kind: "packages", machine: m3 }))
  ];
}
function levelOfState(state) {
  return state === void 0 ? "ok" : state === "attention" || state === "updates" ? "warning" : "critical";
}
function flagOf(machine) {
  return levelOfState(stateOf(machine));
}
function countsOf(machines) {
  const all = [...machines.hosts, ...machines.others].flatMap((machine) => [machine, ...machine.guests]);
  return { problems: all.filter(broken).length, waiting: all.filter((m3) => !broken(m3) && waiting(m3)).length };
}
function worstFirst(machines) {
  const order = ["down", "disk", "guest_down", "attention", "updates", void 0];
  const all = [...machines.hosts, ...machines.others].flatMap((machine) => [machine, ...machine.guests]);
  const own = (m3) => stateOf({ ...m3, guests: [] });
  return all.map((m3, index) => ({ m: m3, index })).sort((a3, b3) => order.indexOf(own(a3.m)) - order.indexOf(own(b3.m)) || a3.index - b3.index).map(({ m: m3 }) => m3);
}
function memorySplit(host) {
  if (!host.memoryBytes) return void 0;
  const shares = host.guests.filter((guest) => guest.memoryBytes).map((guest) => ({ guest, share: Math.min(1, guest.memoryBytes / host.memoryBytes) }));
  if (!shares.length) return void 0;
  const given2 = shares.reduce((sum, s4) => sum + s4.share, 0);
  return { shares, free: Math.max(0, 1 - given2) };
}
function watchedOf(config) {
  return (config.machines ?? []).flatMap((m3) => [
    ...[
      m3.status,
      m3.cpu,
      m3.memory,
      m3.disk,
      m3.swap,
      m3.memory_used,
      m3.memory_total,
      m3.disk_used,
      m3.disk_total,
      m3.load,
      m3.temperature,
      m3.last_boot,
      m3.packages,
      m3.mounts,
      m3.wake
    ],
    ...m3.updates ?? [],
    ...m3.attention ?? [],
    ...(m3.disks ?? []).flatMap((d3) => [d3.problem, d3.temperature, d3.self_test])
  ]).filter((entity) => Boolean(entity));
}
function missingOf(hass, config) {
  return [...new Set(watchedOf(config))].filter((entity) => !hass.states[entity]);
}

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookScroll = /* @__PURE__ */ (() => i`
    .look-scroll {
        overflow-y: auto;
        scrollbar-gutter: stable;
        scrollbar-color: auto;
        --look-before-bar: max(4px, (var(--look-pad, 16px) - var(--look-bar, 0px)) / 2);
        margin-inline-end: calc(-1 * (var(--look-before-bar) + var(--look-bar, 0px)));
        padding-inline-end: var(--look-before-bar);
    }

    .look-scroll::-webkit-scrollbar {
        width: 4px;
    }

    .look-scroll::-webkit-scrollbar-thumb {
        border-radius: 999px;
        background: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
    }

    .look-scroll::-webkit-scrollbar-thumb:hover {
        background: var(--secondary-text-color);
    }

    /* While a fold slides, set by the card on an ancestor, the thumb would change size on every frame. */
    .look-sliding .look-scroll::-webkit-scrollbar-thumb {
        background: transparent;
    }

    @supports not selector(::-webkit-scrollbar) {
        .look-scroll {
            scrollbar-width: thin;
            scrollbar-color: color-mix(in srgb, var(--secondary-text-color) 45%, transparent) transparent;
        }
    }
`)();
function markBar(host, scroller) {
  host.style.setProperty("--look-bar", `${scroller ? scroller.offsetWidth - scroller.clientWidth : 0}px`);
}
var lookLine = /* @__PURE__ */ (() => i`
    .look-line {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 10px;
        box-sizing: border-box;
        height: 56px;
        padding: 12px;
    }

    /* A line inside a card of 56 px, rather than the card itself, has what the card's border leaves, or it runs past the
       card's inside and its content sits below the middle. A panel view and some themes set the border's width to a 0
       without a unit, which makes the sum invalid, so the least height fills the card where a line has no disc. */
    .look-line.look-line-inset {
        height: calc(56px - 2 * var(--ha-card-border-width, 1px));
        min-height: min(56px, 100%);
    }

    .look-line-main {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 16px;
        line-height: 24px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* Its basis is 0, so the main text has the first claim on the room. The words and the icons lie in one cell, the
       hidden one keeping its width, so each can be measured whichever is shown. */
    .look-line-rest {
        flex: 1 1 0;
        min-width: 0;
        display: grid;
        justify-items: end;
        font-size: 13px;
        line-height: 20px;
        color: var(--secondary-text-color);
    }

    .look-rest-long,
    .look-rest-short {
        grid-area: 1 / 1;
        max-width: 100%;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .look-rest-short {
        display: flex;
        align-items: center;
        gap: 10px;
        visibility: hidden;
    }

    .look-fit-icons .look-rest-long,
    .look-fit-none .look-rest-long {
        visibility: hidden;
    }

    .look-fit-icons .look-rest-short {
        visibility: visible;
    }

    .look-rest-item {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        --mdc-icon-size: 16px;
    }

    .look-rest-item ha-icon {
        display: flex;
    }

    /* A part that is only an icon, in the words before the rest. */
    .look-rest-icon {
        display: inline-flex;
        vertical-align: -3px;
        margin-inline-end: 6px;
        --mdc-icon-size: 16px;
    }

    .look-rest-short .look-rest-icon {
        margin-inline-end: 0;
    }

    /* Hidden but still laid out, out of the flow at the row's end, so measureLine() can read the room it needs. */
    .look-line-iconic .look-line-label {
        position: absolute;
        inset-inline-end: 0;
        visibility: hidden;
        white-space: nowrap;
        pointer-events: none;
    }
`)();
function lineRest(parts, fit) {
  const icon = (part) => {
    const title = part.title ?? part.long ?? "";
    return b2`<ha-icon
            class="look-rest-icon ${part.tone ?? ""}"
            icon=${part.icon ?? ""}
            title=${title}
            aria-label=${title}
        ></ha-icon>`;
  };
  const worded = parts.filter((part) => part.long);
  return b2`<span class="look-line-rest">
        <span class="look-rest-long" aria-hidden=${fit.rest === "words" ? "false" : "true"}
            >${parts.filter((part) => !part.long && part.icon).map(icon)}${worded.map(
    (part, index) => b2`${index ? " \xB7 " : ""}<span class=${part.tone ?? ""} title=${part.title ?? A}>${part.long}</span>`
  )}</span
        >
        <span class="look-rest-short" aria-hidden=${fit.rest === "icons" ? "false" : "true"}>
            ${parts.filter((part) => part.icon && !part.minor).map(
    (part) => part.long || part.short !== void 0 ? b2`<span
                              class="look-rest-item ${part.tone ?? ""}"
                              title=${part.title ?? part.long ?? ""}
                              aria-label=${part.title ?? part.long ?? ""}
                              ><ha-icon icon=${part.icon}></ha-icon>${part.short ?? A}</span
                          >` : icon(part)
  )}
        </span>
    </span>`;
}
var SLACK_PX = 0.01;
var LABEL_ROOM_PX = 24;
function measureLine(root, drawn) {
  const cut = (part) => !!part && part.scrollWidth > part.clientWidth + SLACK_PX;
  const empty2 = (part) => !part || !part.textContent?.trim() && !part.childElementCount;
  const main = root.querySelector(".look-line-main");
  const text = root.querySelector(".look-line-label");
  let label = true;
  if (text && main) {
    if (drawn.label) {
      label = !cut(main);
    } else {
      const free = root.querySelector(".look-line-rest")?.clientWidth ?? 0;
      label = !cut(main) && free >= text.offsetWidth + LABEL_ROOM_PX;
    }
  }
  const long = root.querySelector(".look-rest-long");
  const short = root.querySelector(".look-rest-short");
  const rest = empty2(long) || !cut(long) ? "words" : !empty2(short) && !cut(short) ? "icons" : "none";
  return { rest, label };
}
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text : A}>${text}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text, ids);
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
var MISSING_ICON = "mdi:help-circle-outline";
var MIN_ROWS = 3;
var NARROW_PX = 400;
var ROW_WITH_GAP_PX = 64;
var SLACK_PX2 = 0.01;
var SNAP_PX = 0.5;
var BAR_CELLS = 3;
var TIP_GAP_PX = 6;
var PART_GROW_PX = 4;
var BAR_GROW_PX = 6;
var PART_MORE_PX = 6;
var BAR_SHRINK_PX = 3;
var PART_SHRINK_PX = 2;
function down64(px2) {
  return Math.floor(px2 * 64) / 64;
}
function placeSpare(spare, gaps) {
  const fill = (room, count, most) => count && room > 0 ? Math.min(most, room / count) : 0;
  let part;
  let bar;
  if (spare < 0) {
    bar = gaps.bars ? Math.max(-BAR_SHRINK_PX, spare / gaps.bars) : 0;
    part = gaps.parts ? Math.max(-PART_SHRINK_PX, Math.min(0, spare - bar * gaps.bars) / gaps.parts) : 0;
  } else {
    part = fill(spare, gaps.parts, PART_GROW_PX);
    bar = fill(spare - part * gaps.parts, gaps.bars, BAR_GROW_PX);
    part += fill(spare - part * gaps.parts - bar * gaps.bars, gaps.parts, PART_MORE_PX);
  }
  part = down64(part);
  bar = down64(bar);
  const left = spare - part * gaps.parts - bar * gaps.bars;
  const pad = gaps.panels ? Math.max(0, down64(left / (2 * gaps.panels))) : 0;
  return { part, bar, pad, grown: part * gaps.parts + bar * gaps.bars + pad * 2 * gaps.panels };
}
var DETAIL_LOOK = {
  down: ["down", "critical"],
  disk: ["disk", "critical"],
  attention: ["attention", "warning"],
  update: ["updates", "warning"],
  packages: ["updates", "warning"]
};
function tipText(tip) {
  return typeof tip === "string" ? tip : tip.map((block) => [block.title, ...block.items.map((item) => item.text)].join(", ")).join(". ");
}
var PILL_ROOM_PX = 2 * 8 + 8;
var GUEST_COLORS = 6;
var STATE_ICONS = {
  down: "mdi:lan-disconnect",
  disk: "mdi:harddisk-remove",
  guest_down: "mdi:server-off",
  attention: "mdi:alert-circle-outline",
  updates: "mdi:arrow-up-bold-circle-outline"
};
var numberFormats = /* @__PURE__ */ new Map();
function numberFormat(language, digits) {
  const key = `${language} ${digits}`;
  const kept = numberFormats.get(key) ?? new Intl.NumberFormat(language, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  numberFormats.set(key, kept);
  return kept;
}
var dayFormats = /* @__PURE__ */ new Map();
function dayFormat(language, timeZone) {
  const key = `${language} ${timeZone ?? ""}`;
  const kept = dayFormats.get(key) ?? new Intl.DateTimeFormat(language, { day: "numeric", month: "numeric", timeZone });
  dayFormats.set(key, kept);
  return kept;
}
var px = (value) => parseFloat(value) || 0;
function drawnScale(element) {
  const layout = parseFloat(getComputedStyle(element).width) || element.offsetWidth;
  return layout ? element.getBoundingClientRect().width / layout || 1 : 1;
}
function wellFormed(config) {
  const text = (value) => value === void 0 || typeof value === "string";
  const action = (value) => value === void 0 || Boolean(value) && typeof value === "object";
  return Boolean(config) && text(config.title) && text(config.icon) && (config.icon_color == null || typeof config.icon_color === "boolean") && (config.hide_scrollbar == null || typeof config.hide_scrollbar === "boolean") && (config.machines === void 0 || Array.isArray(config.machines)) && !(config.machines ?? []).some(
    (machine) => !machine || typeof machine !== "object" || typeof machine.name !== "string" || ![machine.tap_action, machine.hold_action, machine.double_tap_action].every(action) || machine.parent !== void 0 && typeof machine.parent !== "string" || machine.updates !== void 0 && !Array.isArray(machine.updates) || machine.attention !== void 0 && !Array.isArray(machine.attention) || machine.disks !== void 0 && (!Array.isArray(machine.disks) || machine.disks.some((disk) => !disk || typeof disk !== "object" || !text(disk.name)))
  ) && (config.thresholds === void 0 || Boolean(config.thresholds) && typeof config.thresholds === "object" && !Object.values(config.thresholds ?? {}).some((value) => value != null && !Number.isFinite(value)));
}
var HostsOverviewCard = class extends i4 {
  constructor() {
    super();
    this.narrow = false;
    this.iconic = /* @__PURE__ */ new Set();
    this.filled = 0;
    this.share = 0;
    this.gaps = { bars: 0, parts: 0, panels: 0 };
    /** What the last render widened each of those gaps by. */
    this.placed = { part: 0, bar: 0, pad: 0 };
    this.listMax = 0;
    this.tipTapped = false;
    this.lineFit = { rest: "words", label: true };
    this.machines = { hosts: [], others: [] };
    /** The entities the configuration names that aren't there. */
    this.missing = [];
    this.gestures = new GestureDetector(
      () => this.acting?.config,
      (gesture) => this.act(gesture)
    );
    this.watched = [];
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measureSoon());
    this.onTipOver = (event) => {
      if (event.pointerType === "touch" || this.tipTapped) return;
      const target = event.target.closest("[data-tip]");
      if (target && target !== this.tipFor) this.showTip(target);
    };
    this.onTipOut = (event) => {
      if (this.tipTapped || !this.tipFor) return;
      if (!this.tipFor.contains(event.relatedTarget)) this.hideTip();
    };
    /** A machine's name reached by the keyboard shows its pill's tooltip. */
    this.onTipFocus = (event) => {
      const target = event.target;
      if (!target.matches(":focus-visible")) return;
      const tipped = target.closest("[data-tip]") ?? target.querySelector(".pill[data-tip]");
      if (tipped) this.showTip(tipped);
    };
    /**
     * A tap on a pill or a mark shows its tooltip, or hides it again, and opens nothing, as the part a pointer hovers is
     * all a touch screen has. Any other tap hides it, and goes on to whatever it opens.
     */
    this.tipClick = {
      handleEvent: (event) => {
        const target = event.target.closest("[data-tap]");
        if (!target) {
          this.hideTip();
          return;
        }
        event.stopPropagation();
        if (this.tipFor === target && this.tipTapped) {
          this.hideTip();
          return;
        }
        this.showTip(target);
        this.tipTapped = true;
        document.addEventListener("click", this.outsideClick, true);
      },
      capture: true
    };
    this.hideTip = () => {
      const tip = this.renderRoot.querySelector("ha-card > .tip");
      if (tip) tip.hidden = true;
      this.tipFor = void 0;
      this.tipTapped = false;
      document.removeEventListener("click", this.outsideClick, true);
    };
    /** A click anywhere else on the page hides a tooltip a tap opened. One in the card is the card's own to handle. */
    this.outsideClick = (event) => {
      if (!event.composedPath().includes(this)) this.hideTip();
    };
    this.pointerUp = () => this.gestures.pointerUp();
    new ScrollFade(
      this,
      () => this.held() ? this.renderRoot.querySelectorAll(".list") : [],
      () => this.config?.hide_scrollbar === true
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
    const language = browserLanguage();
    const removed = config ? removedOptions(config) : [];
    config = asMeant(config);
    if (!wellFormed(config)) throw new Error(translate(language, "common.invalid_configuration"));
    if (removed.length) throw new Error(this.format(translate(language, "common.removed_options"), { options: removed.join(", ") }));
    if (config.layout != null && !LAYOUTS.includes(config.layout)) throw new Error(translate(language, "common.invalid_layout"));
    if (!validRows(config, MIN_ROWS)) throw new Error(this.format(translate(language, "common.invalid_rows"), { min: MIN_ROWS }));
    if (!validListRows(config)) throw new Error(translate(language, "common.invalid_list_rows"));
    if (!validHeight(config, MIN_ROWS)) {
      throw new Error(this.format(translate(language, "common.invalid_height"), { min: rowsHeight(MIN_ROWS) }));
    }
    this.config = { ...config };
    this.watched = watchedOf(this.config);
  }
  getCardSize() {
    return this.kind() === "line" ? 2 : cardSize(this.config ?? {}, 4);
  }
  /**
   * Each layout has its own width: the full card a whole section, as its bars and table need it, the compact rows at
   * least three quarters of one and the line half. With no rows or height of its own the card follows its content, which
   * the layout tab calls automatic.
   */
  getGridOptions() {
    const kind = this.kind();
    if (kind === "line") return { columns: 12, min_columns: 6, max_columns: 12, rows: 1, min_rows: 1, max_rows: 1 };
    const rows = gridRows(this.config ?? {});
    const columns = kind === "compact" ? { columns: 12, min_columns: 9 } : { columns: 12, min_columns: 12 };
    return { ...columns, max_columns: 12, min_rows: MIN_ROWS, ...rows === void 0 ? {} : { rows } };
  }
  connectedCallback() {
    super.connectedCallback();
    this.timer = window.setInterval(() => this.requestUpdate(), 6e4);
    this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this.timer);
    window.clearTimeout(this.iconTimer);
    this.resizes?.disconnect();
    cancelAnimationFrame(this.frame ?? 0);
    this.gestures.dispose();
    this.hideTip();
  }
  shouldUpdate(changed) {
    if (changed.size > 1 || !changed.has("hass")) return true;
    const old = changed.get("hass");
    if (!old || !this.hass || old.locale !== this.hass.locale) return true;
    return this.watched.some((entity) => old.states[entity] !== this.hass.states[entity]);
  }
  willUpdate() {
    if (!this.hass || !this.config) return;
    this.machines = machinesOf(this.hass, this.config);
    this.missing = missingOf(this.hass, this.config);
  }
  updated() {
    if (!this.isConnected) return;
    const card = this.renderRoot.querySelector("ha-card");
    if (card) this.resizes?.observe(card);
    if (this.tipFor && !this.tipFor.isConnected) this.hideTip();
    this.measureSoon();
  }
  kind() {
    return this.config?.layout ?? "full";
  }
  held() {
    return this.kind() !== "line" && heightStyle(this.config ?? {}, this.layout) !== "";
  }
  measureSoon() {
    cancelAnimationFrame(this.frame ?? 0);
    this.frame = requestAnimationFrame(() => {
      const card = this.renderRoot.querySelector("ha-card");
      const width = card?.offsetWidth ?? 0;
      if (width > 0 && width < NARROW_PX !== this.narrow) {
        this.narrow = !this.narrow;
        return;
      }
      this.centreIcons();
      if (this.kind() === "line") {
        const fit = measureLine(this.renderRoot, this.lineFit);
        if (fit.rest !== this.lineFit.rest || fit.label !== this.lineFit.label) this.lineFit = fit;
        return;
      }
      markBar(this, this.renderRoot.querySelector(".look-scroll"));
      if (this.fitPills()) return;
      this.fillRows();
    });
  }
  /** Home Assistant loads icons on its own time, so those not there yet are tried again for a few seconds. */
  centreIcons(tries = 25) {
    window.clearTimeout(this.iconTimer);
    let missing = false;
    for (const icon of this.renderRoot.querySelectorAll("ha-icon.centred")) {
      if (!icon.style.translate && !centreIcon(icon)) missing = true;
    }
    if (missing && tries) this.iconTimer = window.setTimeout(() => this.centreIcons(tries - 1), 200);
  }
  /**
   * A state pill keeps its words while they fit beside the whole name, and is its icon otherwise. Each line is measured
   * with the name's whole text and the words laid out on one line, whichever is drawn, so the choice never flips back
   * and forth. True when the choice changed, as the card then renders again before it fills its rows.
   */
  fitPills() {
    const iconic = /* @__PURE__ */ new Set();
    for (const line of this.renderRoot.querySelectorAll(".name-line")) {
      const name = line.querySelector(".name");
      const words = line.querySelector(".state-words");
      if (!name || !words || !line.clientWidth) continue;
      if (name.scrollWidth + words.offsetWidth + PILL_ROOM_PX > line.clientWidth + SLACK_PX2) iconic.add(line.dataset.key ?? "");
    }
    const same = iconic.size === this.iconic.size && [...iconic].every((key) => this.iconic.has(key));
    if (!same) this.iconic = iconic;
    return !same;
  }
  /**
   * Following its content in a sections view, the card ends on a whole row, so the cards under it stay on the rows, and
   * its machines take no more than `list_rows` and scroll past it. Held to rows or a height, it is that tall and its
   * machines scroll. Either way the room left over, less than a row, is shared between the lines of machines (a panel or a
   * compact row), so it never gathers into one gap, unless they scroll, when it goes to the scroller. A
   * held card with a row or more to spare leaves it under its machines.
   */
  fillRows() {
    const card = this.renderRoot.querySelector("ha-card");
    const list = card?.querySelector(":scope > .list");
    if (!card || !card.offsetWidth) return;
    const held = this.held();
    const scale = drawnScale(card);
    const grown = this.grown(card);
    const natural = list ? (list.firstElementChild ?? list).getBoundingClientRect().height / scale - grown : 0;
    const most = !held && list && this.config?.list_rows ? listHeight(this.config) : Infinity;
    if (!held && this.layout !== "grid") {
      if (this.filled) this.filled = 0;
      if (this.share) this.share = 0;
      const max = natural > most ? most : 0;
      if (Math.abs(max - this.listMax) > SLACK_PX2) this.listMax = max;
      return;
    }
    const style = getComputedStyle(card);
    const top = card.getBoundingClientRect().top;
    const foot = px(style.paddingBottom) + px(style.borderBottomWidth);
    if (natural > most) {
      const fill = filledHeights((list.getBoundingClientRect().top - top) / scale + foot, natural, most);
      if (fill.card !== this.filled) this.filled = fill.card;
      if (Math.abs(fill.list - this.listMax) > SLACK_PX2) this.listMax = fill.list;
      if (this.share) this.share = 0;
      return;
    }
    if (this.listMax) this.listMax = 0;
    const content = list ? (list.getBoundingClientRect().top - top) / scale + natural + foot : rowsHeight(MIN_ROWS);
    const { bars, parts } = this.gaps;
    const squeeze = list && this.kind() === "full" ? bars * BAR_SHRINK_PX + (held ? parts * PART_SHRINK_PX : 0) : 0;
    let filled = held ? 0 : wholeRows(content - SLACK_PX2);
    if (filled > ROW_WITH_GAP_PX && content + SNAP_PX - squeeze <= filled - ROW_WITH_GAP_PX) filled -= ROW_WITH_GAP_PX;
    const room = held ? card.offsetHeight - content : filled - content;
    let spare = room >= 0 ? Math.max(0, room - SNAP_PX) : room - SNAP_PX;
    if (held && (room >= ROW_WITH_GAP_PX || spare < -squeeze)) spare = 0;
    if (filled !== this.filled) this.filled = filled;
    const share = list && (spare > 0 || spare < 0 && squeeze) ? this.kind() === "compact" ? spare / this.lines() : spare : 0;
    if (Math.abs(share - this.share) > SLACK_PX2) this.share = share;
  }
  /**
   * How much the last render grew the list: each compact row by the share, or each of the full layout's gaps by what
   * `placeSpare()` gave it. The gaps are counted in the card as drawn, the flex gaps between a panel's parts and the
   * rows of its bars' grid, so what is counted is what the styles widen. A changed count renders again.
   */
  grown(card) {
    if (this.kind() === "compact") return this.lines() * this.share;
    const panels = [...card.querySelectorAll(".panel")];
    const gaps = {
      bars: [...card.querySelectorAll(".bars")].reduce((sum, bars) => sum + Math.max(0, bars.children.length / BAR_CELLS - 1), 0),
      parts: panels.reduce((sum, panel) => sum + Math.max(0, panel.children.length - 1), 0),
      panels: panels.length
    };
    if (gaps.bars !== this.gaps.bars || gaps.parts !== this.gaps.parts || gaps.panels !== this.gaps.panels) this.gaps = gaps;
    const { part, bar, pad } = this.placed;
    return part * gaps.parts + bar * gaps.bars + pad * 2 * gaps.panels;
  }
  lines() {
    return this.kind() === "compact" ? this.compactRows() : this.machines.hosts.length + this.machines.others.length;
  }
  compactRows() {
    return [...this.machines.hosts, ...this.machines.others].reduce((sum, machine) => sum + 1 + machine.guests.length, 0);
  }
  render() {
    if (!this.config || !this.hass) return A;
    const kind = this.kind();
    if (kind === "line") return this.renderLine();
    const empty2 = this.empty();
    const classes = [this.held() ? "held" : "follows", this.listMax ? "capped" : "", this.narrow ? "narrow" : "", kind].filter(Boolean).join(" ");
    const machines = empty2 ? A : kind === "compact" ? this.compact() : this.full();
    const placed = kind === "full" && this.share ? placeSpare(this.share, this.gaps) : void 0;
    this.placed = placed ?? { part: 0, bar: 0, pad: 0 };
    const share = !this.share ? "" : placed ? `--hoc-part-grow: ${placed.part}px; --hoc-bar-grow: ${placed.bar}px; --hoc-pad-grow: ${placed.pad}px` : `--hoc-line-share: ${this.share}px`;
    const filled = this.filled && !this.held() ? `min-height: ${this.filled}px` : "";
    const style = [heightStyle(this.config, this.layout), filled, share].filter(Boolean).join("; ");
    return b2`<ha-card
            class=${classes}
            style=${style}
            @pointerover=${this.onTipOver}
            @pointerout=${this.onTipOut}
            @focusin=${this.onTipFocus}
            @focusout=${this.hideTip}
            @click=${this.tipClick}
        >
            ${empty2 ? b2`${this.troubleHeader()} ${problem("setup", this.text("common.no_machines"))}` : b2`${this.header()} ${this.missingLine()}
                          <div
                              class="list look-scroll"
                              style=${this.listMax ? `max-height: ${this.listMax}px` : ""}
                              @scroll=${this.hideTip}
                          >
                              ${machines}
                          </div>`}
            <div class="tip" role="tooltip" hidden></div>
        </ha-card>`;
  }
  /** A detail in words, its machine left to the block it is under. */
  detailItem(detail) {
    const { machine } = detail;
    const [state, tone] = DETAIL_LOOK[detail.kind];
    const text = detail.kind === "down" ? this.text("card.state_down") : detail.kind === "disk" ? [detail.disk.name, detail.disk.problems.join(", ") || this.text("card.disk_problem")].join(" \xB7 ") : detail.kind === "attention" ? detail.reason ?? this.text("card.attention") : detail.kind === "update" ? [detail.update.title, detail.update.latest].filter(Boolean).join(" ") : machine.security ? this.count("card.packages_security", machine.packages, { security: machine.security }) : this.count("card.packages", machine.packages);
    return { icon: STATE_ICONS[state], tone, text };
  }
  /** The details as a block a machine, in the order its first detail comes. */
  machineTip(details) {
    const blocks = /* @__PURE__ */ new Map();
    for (const detail of details) {
      const { machine } = detail;
      if (!blocks.has(machine)) blocks.set(machine, { title: machine.name, icon: machine.icon ?? DEFAULT_ICON, items: [] });
      blocks.get(machine).items.push(this.detailItem(detail));
    }
    return [...blocks.values()];
  }
  /** Shows the tooltip under its part, or over it where the card has no room below, and inside the card's sides. */
  showTip(target) {
    const card = this.renderRoot.querySelector("ha-card");
    const tip = card?.querySelector(":scope > .tip");
    const content = target.hocTip;
    const whole = target.dataset.tip === "cut" && target.scrollWidth <= target.clientWidth;
    if (!card || !tip || !content || whole) return;
    D(
      typeof content === "string" ? b2`${content}` : content.map(
        (block) => b2`<div class="tip-block">
                              <div class="tip-title"><ha-icon icon=${block.icon}></ha-icon>${block.title}</div>
                              ${block.items.map(
          (item) => b2`<div class="tip-item">
                                          <ha-icon class=${item.tone ?? ""} icon=${item.icon}></ha-icon><span>${item.text}</span>
                                      </div>`
        )}
                          </div>`
      ),
      tip
    );
    tip.classList.toggle("blocks", typeof content !== "string");
    tip.hidden = false;
    this.tipFor = target;
    this.tipTapped = false;
    const scale = drawnScale(card);
    const box = card.getBoundingClientRect();
    const part = target.getBoundingClientRect();
    const width = tip.offsetWidth;
    const height = tip.offsetHeight;
    const centre = (part.left + part.width / 2 - box.left) / scale;
    const below = (part.bottom - box.top) / scale + TIP_GAP_PX;
    const above = (part.top - box.top) / scale - TIP_GAP_PX - height;
    tip.style.left = `${Math.max(TIP_GAP_PX, Math.min(card.clientWidth - width - TIP_GAP_PX, centre - width / 2))}px`;
    tip.style.top = `${below + height <= card.clientHeight || above < 0 ? below : above}px`;
  }
  empty() {
    return !this.machines.hosts.length && !this.machines.others.length;
  }
  /** The entities that aren't there, on a line over the machines. */
  missingLine() {
    if (!this.missing.length) return A;
    return b2`<div class="look-message">
            <ha-icon icon=${MISSING_ICON}></ha-icon>
            <div class="look-message-text">
                <span class="look-message-words">${this.count("common.missing", this.missing.length)}</span> ${idsInfo(this.missing)}
            </div>
        </div>`;
  }
  /** With no machines the header is the icon and the title alone, or left out when the card has neither. */
  troubleHeader() {
    const title = this.cardTitle();
    const disc = this.disc("ok");
    if (!title && disc === A) return A;
    return b2`<div class="look-header">
            ${disc}
            <div class="look-title" data-tip="cut" .hocTip=${title}>${title}</div>
        </div>`;
  }
  /** The card's icon in its state's colour, unless the user has turned the colour off, or none for an emptied icon. */
  disc(level) {
    const { icon = DEFAULT_ICON, icon_color: color } = this.config;
    if (!icon) return A;
    return b2`<span class="look-disc ${level === "ok" || color === false ? "" : level}">${this.icon(icon)}</span>`;
  }
  /** The title or none, a space being none in the editor. */
  cardTitle() {
    return (this.config.title ?? this.text("common.title")).trim();
  }
  /** The header row: the icon in a disc of the card's state, the title, and the counts of what is broken and what waits. */
  header() {
    const { problems, waiting: waiting2 } = countsOf(this.machines);
    const title = this.cardTitle();
    const level = problems ? "critical" : waiting2 ? "warning" : "ok";
    return b2`<div class="look-header">
            ${this.disc(level)}
            <div class="look-title" data-tip="cut" .hocTip=${title}>${title}</div>
            ${problems ? b2`<span class="pill critical">${this.count("card.problems", problems)}</span>` : A}
            ${waiting2 ? b2`<span class="pill warning">${this.count("card.waiting", waiting2)}</span>` : A}
            ${!problems && !waiting2 ? b2`<span class="pill">${this.text("card.all_ok")}</span>` : A}
        </div>`;
  }
  full() {
    const { hosts, others } = this.machines;
    return b2`<div class="machines">
            ${hosts.map((host, index) => this.host(host, `h${index}`))} ${others.map((machine, index) => this.tile(machine, `t${index}`))}
        </div>`;
  }
  /** A host with its guests: its own lines, its memory split between them, a row per guest, its notices and every disk. */
  host(host, key) {
    const split = memorySplit(host);
    const all = [host, ...host.guests];
    const disks = all.flatMap((machine) => machine.disks.map((disk) => ({ machine, disk })));
    const colors = new Map(host.guests.map((guest, index) => [guest, `var(--hoc-color-${index % GUEST_COLORS})`]));
    const down = host.status === "down";
    return this.panel(`host ${flagOf(host) === "critical" ? "broken" : ""}`, [
      this.head(host, key),
      down ? A : this.bars(host, Boolean(split)),
      !down && split ? this.split(host, split, colors) : A,
      b2`<div class="guests" role="table">
                <div class="guest heading" role="row">
                    <span role="columnheader">${this.text("card.guests")}</span>
                    <span role="columnheader">${this.text("card.cpu")}</span>
                    <span role="columnheader">${this.text("card.memory")}</span>
                    <span role="columnheader">${this.text("card.disk")}</span>
                </div>
                ${host.guests.map((guest) => this.guest(guest, colors.get(guest)))}
            </div>`,
      this.mounts(all),
      this.diskRow(disks)
    ]);
  }
  /** A machine that runs on no other and runs none, in a tile of its own. */
  tile(machine, key) {
    return this.panel(`tile ${flagOf(machine) === "critical" ? "broken" : ""}`, [
      this.head(machine, key),
      machine.status === "down" ? A : this.bars(machine, false),
      this.mounts([machine]),
      this.diskRow(machine.disks.map((disk) => ({ machine, disk })))
    ]);
  }
  panel(classes, parts) {
    return b2`<section class="panel ${classes}">${parts}</section>`;
  }
  /**
   * A machine's name line: its icon in a disc of its state, its name with its state's pill right after it, and under them
   * its uptime, version, load and temperature, or when it was last reached. Its wake button at the end, while it isn't up.
   */
  head(machine, key) {
    const machineState = stateOf(machine);
    const level = levelOfState(machineState);
    const sub = this.subText(machine);
    const wake = this.text("card.wake");
    const iconic = this.iconic.has(key);
    const words = machineState ? this.text(`card.state_${machineState}`) : "";
    const tip = machineState ? this.machineTip(detailsOf(machine)) : [];
    const said = [words, tipText(tip)].filter(Boolean).join(". ");
    return b2`<div class="head">
            <div
                class="who ${this.acts(machine) ? "acts" : ""}"
                role=${this.acts(machine) ? "button" : "group"}
                tabindex="0"
                aria-label=${[machine.name, said].filter(Boolean).join(", ")}
                @pointerdown=${(event) => this.pointerDown(event, machine)}
                @pointerup=${this.pointerUp}
                @pointercancel=${this.pointerUp}
                @pointerleave=${this.pointerUp}
                @click=${() => this.tapped(machine)}
                @keydown=${(event) => this.onKey(event, machine)}
            >
                <span class="look-disc ${level === "ok" ? "" : level}">${this.icon(machine.icon ?? DEFAULT_ICON)}</span>
                <span class="text">
                    <span class="name-line" data-key=${key}>
                        <span class="name" data-tip="cut" .hocTip=${machine.name}>${machine.name}</span>
                        ${machineState ? b2`<span
                                      class="pill state ${level} ${iconic ? "iconic" : ""}"
                                      data-tip
                                      data-tap
                                      .hocTip=${tip.length ? tip : words}
                                      ><span class="state-words">${words}</span
                                      >${iconic ? this.icon(STATE_ICONS[machineState]) : A}</span
                                  >` : A}
                    </span>
                    ${sub ? b2`<span class="sub" data-tip="cut" .hocTip=${sub}>${sub}</span>` : A}
                </span>
            </div>
            ${// A machine that is up needs no waking.
    machine.wake && machine.status !== "up" ? b2`<button class="wake" @click=${() => this.press(machine.wake)}>
                          <ha-icon icon="mdi:power"></ha-icon><span>${wake}</span>
                      </button>` : A}
        </div>`;
  }
  subText(machine) {
    if (machine.status === "down") {
      return machine.since === void 0 ? this.text("card.down") : this.format(this.text("card.last_reached"), { time: this.duration(Date.now() - machine.since) });
    }
    const up = machine.booted !== void 0 ? this.format(this.text("card.up_for"), { time: this.duration(Date.now() - machine.booted) }) : machine.status === "up" ? this.text("card.up") : void 0;
    const temperature = machine.temperature ? this.temperatureText(machine.temperature.value, machine.temperature.unit) : void 0;
    return [up, machine.version, machine.load !== void 0 ? this.loadText(machine.load) : void 0, temperature].filter(Boolean).join(" \xB7 ");
  }
  bars(machine, split) {
    const bars = [
      this.bar("cpu", machine.cpu),
      split ? A : this.bar("memory", machine.memory),
      this.bar("disk", machine.disk),
      this.bar("swap", machine.swap)
    ];
    return bars.some((bar) => bar !== A) ? b2`<div class="bars">${bars}</div>` : A;
  }
  bar(metric, reading) {
    if (!reading) return A;
    const amounts = reading.used !== void 0 ? this.amounts(reading) : "";
    return b2`<span class="label">${this.text(`card.${metric}`)}</span>
            <span class="track"
                ><span class="fill ${reading.level}" style="width: ${Math.min(100, Math.max(1.5, reading.value))}%"></span
            ></span>
            <span class="value"
                ><span class=${reading.level}>${this.percent(reading.value)}</span
                >${amounts ? b2` <small class="amounts">${amounts}</small>` : A}</span
            >`;
  }
  /** The host's memory in use, then a bar of what each guest is given and what is left, each part naming itself in its tooltip. */
  split(host, split, colors) {
    const total = host.memory?.total;
    const unit = host.memory?.unit ?? "";
    const given2 = split.shares.reduce((sum, s4) => sum + s4.share, 0);
    const amount = (share) => total !== void 0 ? `${this.number(share * total, 0)} ${unit}`.trim() : this.percent(share * 100);
    const givenText = total !== void 0 ? `${this.number(given2 * total, 0)}/${this.number(total, 0)} ${unit}`.trim() : this.percent(given2 * 100);
    const line = host.memory ? b2`<span class=${host.memory.level}
                      >${this.format(this.text("card.memory_used"), { used: this.percent(host.memory.value) })}</span
                  >${this.format(this.text("card.memory_split"), { given: givenText })}` : this.format(this.text("card.memory_given"), { given: this.percent(given2 * 100) });
    const lineText = host.memory ? this.format(this.text("card.memory_used"), { used: this.percent(host.memory.value) }) + this.format(this.text("card.memory_split"), { given: givenText }) : this.format(this.text("card.memory_given"), { given: this.percent(given2 * 100) });
    return b2`<div class="split">
            <div class="split-line" data-tip="cut" .hocTip=${lineText}>${line}</div>
            <div class="stack">
                ${split.shares.map(
      (s4) => b2`<span
                            class=${s4.guest.status === "down" ? "down" : ""}
                            style="width: ${s4.share * 100}%; background: ${colors.get(s4.guest)}"
                            data-tip
                            .hocTip=${`${s4.guest.name} ${amount(s4.share)}`}
                        ></span>`
    )}
                ${split.free > 0 ? b2`<span
                              style="width: ${split.free * 100}%"
                              data-tip
                              .hocTip=${this.format(this.text("card.free"), { amount: amount(split.free) })}
                          ></span>` : A}
            </div>
        </div>`;
  }
  guest(guest, color) {
    const down = guest.status === "down";
    const cell = (reading) => down || !reading ? b2`<span role="cell" class="none">–</span>` : b2`<span role="cell" class=${reading.level}>${this.percent(reading.value)}</span>`;
    const marks = down ? b2`<span class="downmark">${this.text("card.down_short")}</span>` : b2`${this.marksOf(guest).map(([icon, tip, tone]) => this.mark(icon, tip, tone))}`;
    return b2`<div
            class="guest ${this.acts(guest) ? "acts" : ""}"
            role="row"
            tabindex="0"
            @pointerdown=${(event) => this.pointerDown(event, guest)}
            @pointerup=${this.pointerUp}
            @pointercancel=${this.pointerUp}
            @pointerleave=${this.pointerUp}
            @click=${() => this.tapped(guest)}
            @keydown=${(event) => this.onKey(event, guest)}
        >
            <span role="cell" class="gname">
                <i class="dot" style="background: ${color}"></i>
                <span class="ellipsis" data-tip="cut" .hocTip=${guest.name}>${guest.name}</span>
                ${marks}
            </span>
            ${cell(guest.cpu)} ${cell(guest.memory)} ${cell(guest.disk)}
        </div>`;
  }
  /** A machine's own marks, a disk problem, attention and updates, each with its tooltip. Its guests have marks of their own. */
  marksOf(machine) {
    const own = detailsOf({ ...machine, guests: [] });
    const mark = (state, tone, kinds) => {
      const details = own.filter((detail) => kinds.includes(detail.kind));
      return details.length ? [[STATE_ICONS[state], this.tipOf(machine, details), tone]] : [];
    };
    return [
      ...mark("disk", "critical", ["disk"]),
      ...mark("attention", "warning", ["attention"]),
      ...mark("updates", "warning", ["update", "packages"])
    ];
  }
  /** One machine's details in a block of its own, as the machine names them without its guests. */
  tipOf(machine, details) {
    return [{ title: machine.name, icon: machine.icon ?? DEFAULT_ICON, items: details.map((detail) => this.detailItem(detail)) }];
  }
  mark(icon, tip, tone, extra = "") {
    return b2`<ha-icon
            class="mark ${tone} ${extra}"
            icon=${icon}
            data-tip
            data-tap
            .hocTip=${tip}
            aria-label=${tipText(tip)}
        ></ha-icon>`;
  }
  /** Each machine's mounts on one line, cut short where they don't fit and whole in its tooltip, the fuller ones coloured. */
  mounts(machines) {
    const lines = machines.filter((machine) => machine.mounts.length && machine.status !== "down");
    if (!lines.length) return A;
    const named = machines.length > 1;
    return b2`<div class="mounts">
            ${lines.map(
      (machine) => b2`<div
                        class="mount-line"
                        data-tip="cut"
                        .hocTip=${[
        {
          title: machine.name,
          icon: machine.icon ?? DEFAULT_ICON,
          items: machine.mounts.map((m3) => ({
            icon: "mdi:folder-outline",
            tone: m3.reading.level,
            text: `${m3.path} ${this.percent(m3.reading.value)}`
          }))
        }
      ]}
                    >
                        ${named ? b2`<span class="mount-who">${machine.name}</span>` : A}
                        ${machine.mounts.map(
        (mount) => b2`<span class="mount"
                                    >${mount.path} <b class=${mount.reading.level}>${this.percent(mount.reading.value)}</b></span
                                >`
      )}
                    </div>`
    )}
        </div>`;
  }
  /**
   * The disks of a machine and its guests as one row, a segment each in its temperature's colour, red with a problem, its
   * temperature under it, and its name, problems and last self-test in its tooltip.
   */
  diskRow(disks) {
    if (!disks.length) return A;
    const many = new Set(disks.map((d3) => d3.machine)).size > 1;
    return b2`<div class="disk-row">
            <span class="label">${this.text("card.disks")}</span>
            <span class="disk-cells">
                ${disks.map(({ machine, disk }) => {
      const temperature = disk.temperature;
      const tone = disk.problem ? "critical" : temperature?.level ?? "none";
      const tip = [
        {
          title: many ? `${machine.name} \xB7 ${disk.name}` : disk.name,
          icon: "mdi:harddisk",
          items: [
            ...temperature ? [
              {
                icon: "mdi:thermometer",
                tone: temperature.level,
                text: this.temperatureText(temperature.value, temperature.unit)
              }
            ] : [],
            ...disk.problem ? (disk.problems.length ? disk.problems : [this.text("card.disk_problem")]).map((text) => ({
              icon: STATE_ICONS.disk,
              tone: "critical",
              text
            })) : [],
            ...disk.selfTest ? [{ icon: "mdi:clipboard-check-outline", text: this.selfTest(disk.selfTest) }] : []
          ]
        }
      ];
      return b2`<span class="disk-cell ${tone}" data-tip data-tap .hocTip=${tip} aria-label=${tipText(tip)}>
                        <i></i><small>${temperature ? this.temperatureText(temperature.value, temperature.unit) : "\u2013"}</small>
                    </span>`;
    })}
            </span>
        </div>`;
  }
  /**
   * The compact layout: a row a machine under one heading. A host and its guests share a panel, the guests on a line down
   * its side, and the machines of their own share one more.
   */
  compact() {
    const { hosts, others } = this.machines;
    const group = (machines, broken2 = false) => b2`<div class="group ${broken2 ? "broken" : ""}" role="rowgroup">
                ${machines.flatMap((machine) => [this.compactRow(machine, false), ...machine.guests.map((guest) => this.compactRow(guest, true))])}
            </div>`;
    return b2`<div class="rows" role="table">
            <div class="row heading" role="row">
                <span role="columnheader" class="row-name"></span>
                <span role="columnheader">${this.text("card.cpu")}</span>
                <span role="columnheader">${this.text("card.memory")}</span>
                <span role="columnheader" class="disk-column">${this.text("card.disk")}</span>
            </div>
            ${hosts.map((host) => group([host], flagOf(host) === "critical"))} ${others.length ? group(others) : A}
        </div>`;
  }
  compactRow(machine, guest) {
    const down = machine.status === "down";
    const level = guest ? levelOfState(stateOf({ ...machine, guests: [] })) : flagOf(machine);
    const cell = (reading, extra = "") => !reading ? b2`<span role="cell" class="num none ${extra}">–</span>` : b2`<span role="cell" class="num ${reading.level} ${extra}">${this.percent(reading.value)}</span>`;
    const marks = down ? [] : this.marksOf(machine);
    const all = marks.length ? this.tipOf(machine, detailsOf({ ...machine, guests: [] })) : [];
    const metrics = machine.cpu || machine.memory || machine.disk;
    const words = down ? machine.since === void 0 ? this.text("card.state_down") : this.format(this.text("card.down_for"), { time: this.duration(Date.now() - machine.since) }) : !metrics && machine.status === "up" ? this.text("card.up") : void 0;
    return b2`<div
            class="row ${this.acts(machine) ? "acts" : ""} ${guest ? "guest-row" : ""} ${words !== void 0 || !metrics ? "worded" : ""}"
            role="row"
            tabindex="0"
            @pointerdown=${(event) => this.pointerDown(event, machine)}
            @pointerup=${this.pointerUp}
            @pointercancel=${this.pointerUp}
            @pointerleave=${this.pointerUp}
            @click=${() => this.tapped(machine)}
            @keydown=${(event) => this.onKey(event, machine)}
        >
            <span role="cell" class="row-name">
                ${guest ? A : b2`<span class="row-icon ${level}">${this.icon(machine.icon ?? DEFAULT_ICON)}</span>`}
                <span class="ellipsis" data-tip="cut" .hocTip=${machine.name}>${machine.name}</span>
                ${marks.length ? b2`<span class="marks">
                              ${marks.map(([icon, tip, tone]) => this.mark(icon, tip, tone, "wide-mark"))}
                              ${this.mark(marks[0][0], all, marks[0][2], "narrow-mark")}
                          </span>` : A}
            </span>
            ${words !== void 0 || !metrics ? b2`<span role="cell" class="row-words ${down ? "critical" : ""}">${words ?? ""}</span>` : b2`${cell(machine.cpu)} ${cell(machine.memory)} ${cell(machine.disk, "disk-column")}`}
        </div>`;
  }
  /** The line layout: the card's state in a disc, the worst machine's state in words, and the counts after it. */
  renderLine() {
    if (this.empty()) {
      return b2`<ha-card class="look-line">${problem("setup", this.text("common.no_machines"), { beside: true })}</ha-card>`;
    }
    const all = [...this.machines.hosts, ...this.machines.others].flatMap((machine) => [machine, ...machine.guests]);
    const { problems, waiting: waiting2 } = countsOf(this.machines);
    const worst = worstFirst(this.machines)[0];
    const worstState = worst ? stateOf({ ...worst, guests: [] }) : void 0;
    const level = levelOfState(worstState);
    const main = worst && worstState ? this.format(this.text(`card.line_${worstState}`), { name: worst.name }) : this.count("card.line_ok", all.length);
    const parts = [];
    if (problems)
      parts.push({
        long: this.count("card.problems", problems),
        short: problems,
        icon: "mdi:alert-circle-outline",
        tone: "critical"
      });
    if (waiting2)
      parts.push({
        long: this.count("card.waiting", waiting2),
        short: waiting2,
        icon: "mdi:arrow-up-bold-circle-outline",
        tone: "warning"
      });
    if (worstState) parts.push({ long: this.count("card.machines", all.length), short: all.length, icon: DEFAULT_ICON, minor: true });
    if (this.missing.length) {
      parts.push({ icon: MISSING_ICON, title: `${this.count("common.missing", this.missing.length)}
${this.missing.join(", ")}` });
    }
    return b2`<ha-card class="look-line look-fit-${this.lineFit.rest}" @pointerover=${this.onTipOver} @pointerout=${this.onTipOut}>
            ${this.disc(level)}
            <span class="look-line-main" data-tip="cut" .hocTip=${main}>${main}</span>
            ${lineRest(parts, this.lineFit)}
            <div class="tip" role="tooltip" hidden></div>
        </ha-card>`;
  }
  /** An icon centred by its glyph. A changed icon is a new element, so a glyph is never measured from the icon before it. */
  icon(icon) {
    return i6(icon, b2`<ha-icon class="centred" icon=${icon}></ha-icon>`);
  }
  amounts(reading) {
    const digits = reading.total >= 100 ? 0 : 1;
    return `${this.number(reading.used, digits)}/${this.number(reading.total, digits)} ${reading.unit ?? ""}`.trim();
  }
  percent(value) {
    return `${this.number(value, 0)} %`;
  }
  number(value, digits) {
    return numberFormat(this.language(), digits).format(value);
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
    const zone = this.hass?.locale?.time_zone === "server" ? this.hass.config?.time_zone : void 0;
    const date = dayFormat(this.language(), zone).format(time);
    return this.format(this.text("card.self_test"), { date });
  }
  press(entity) {
    void this.hass?.callService("button", "press", {}, { entity_id: entity });
  }
  /** Whether a tap, a hold or a double tap on a machine does something. One without entities has no more-info to open. */
  acts({ config, entity }) {
    return hasGestures(config) && Boolean(entity || config.tap_action || config.hold_action || config.double_tap_action);
  }
  /** Takes the gestures to a machine. A tap still waiting for its second one on another machine is dropped. */
  actOn(machine) {
    if (this.acting?.config !== machine.config) this.gestures.dispose();
    this.acting = machine;
  }
  pointerDown(event, machine) {
    if (event.target.closest("[data-tap]") || !this.acts(machine)) return;
    this.actOn(machine);
    this.gestures.pointerDown(event);
  }
  tapped(machine) {
    if (!this.acts(machine)) return;
    this.actOn(machine);
    this.gestures.click();
  }
  onKey(event, machine) {
    if (event.key !== "Enter" && event.key !== " " || !this.acts(machine)) return;
    event.preventDefault();
    this.tapped(machine);
  }
  act(action) {
    if (!this.acting) return;
    const { config: settings, entity } = this.acting;
    const { tap_action, hold_action, double_tap_action } = settings;
    const config = { entity, tap_action, hold_action, double_tap_action };
    this.dispatchEvent(new CustomEvent("hass-action", { detail: { config, action }, bubbles: true, composed: true }));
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
      lookHeader,
      lookScroll,
      lookLine,
      lookMessage,
      fadeStyles,
      i`
                :host {
                    --hoc-ok: var(--success-color, #43a047);
                    --hoc-warning: var(--warning-color, #ffa600);
                    --hoc-critical: var(--error-color, #db4437);
                    --hoc-track: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                    --hoc-panel: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                    --hoc-lit: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    --hoc-color-0: var(--primary-color);
                    --hoc-color-1: var(--success-color, #43a047);
                    --hoc-color-2: #c792ea;
                    --hoc-color-3: var(--warning-color, #ffa600);
                    --hoc-color-4: #4dd0e1;
                    --hoc-color-5: #f48fb1;
                    /* What each line of machines grows by to fill the card's rows. */
                    --hoc-line-share: 0px;
                }

                ha-card {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    padding: 16px;
                    box-sizing: border-box;
                    transition: none;
                    container-type: inline-size;
                    position: relative;
                }

                /* The tooltip, one box on every card, as card-look.md has it, with its heading on the first line. */
                .tip {
                    position: absolute;
                    z-index: 2;
                    max-width: min(280px, calc(100% - 12px));
                    box-sizing: border-box;
                    padding: 6px 8px;
                    border-radius: 8px;
                    font-size: 11px;
                    line-height: 15px;
                    color: var(--primary-text-color);
                    background: var(--card-background-color, #fff);
                    border: 1px solid var(--divider-color);
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
                    pointer-events: none;
                }

                /* A machine or a disk under its name, each thing told about it a small panel with its icon in its colour. */
                .tip.blocks {
                    padding: 8px;
                }

                .tip-block + .tip-block {
                    margin-top: 8px;
                }

                .tip-title {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    margin-bottom: 4px;
                    font-weight: 600;
                    --mdc-icon-size: 13px;
                }

                .tip-title ha-icon {
                    display: flex;
                    color: var(--secondary-text-color);
                }

                .tip-item {
                    display: grid;
                    grid-template-columns: 13px 1fr;
                    gap: 6px;
                    padding: 4px 6px;
                    border-radius: 6px;
                    background: var(--hoc-panel);
                    --mdc-icon-size: 13px;
                }

                .tip-item + .tip-item {
                    margin-top: 3px;
                }

                .tip-item ha-icon {
                    display: flex;
                    height: 15px;
                    align-items: center;
                    color: var(--secondary-text-color);
                }

                .tip-item ha-icon.warning {
                    color: var(--hoc-warning);
                }

                .tip-item ha-icon.critical {
                    color: var(--hoc-critical);
                }

                .tip[hidden] {
                    display: none;
                }

                [data-tap] {
                    cursor: help;
                }

                ha-card.narrow {
                    padding: 12px;
                    --look-pad: 12px;
                }

                ha-card.held .list {
                    flex: 1 1 0;
                    min-height: 0;
                }

                ha-card.follows:not(.capped) .list {
                    overflow: visible;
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

                ha-icon {
                    line-height: 0;
                }

                .look-disc.warning {
                    --look-state: var(--hoc-warning);
                }

                .look-disc.critical {
                    --look-state: var(--hoc-critical);
                }

                .ok {
                    color: inherit;
                }

                .warning {
                    color: var(--hoc-warning);
                }

                .critical {
                    color: var(--hoc-critical);
                }

                .ellipsis {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                /* A pill that only shows something. */
                .pill {
                    flex: none;
                    font-size: 12px;
                    line-height: 18px;
                    padding: 0 8px;
                    border-radius: 999px;
                    white-space: nowrap;
                    color: var(--secondary-text-color);
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }

                .pill.warning {
                    color: var(--hoc-warning);
                    background: color-mix(in srgb, var(--hoc-warning) 15%, transparent);
                }

                .pill.critical {
                    color: var(--hoc-critical);
                    background: color-mix(in srgb, var(--hoc-critical) 15%, transparent);
                }

                /* The card's own gap is over it. */
                .look-header + .look-message:not(.look-middle) {
                    margin-top: 0;
                }

                /* A hold on a touch screen would otherwise select the text under it. */
                .acts {
                    cursor: pointer;
                    user-select: none;
                    -webkit-touch-callout: none;
                }

                .machines {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }

                /* A machine is a panel, its gaps and padding grown by the card's spare room as placeSpare() places it. */
                .panel {
                    display: flex;
                    flex-direction: column;
                    gap: calc(10px + var(--hoc-part-grow, 0px));
                    box-sizing: border-box;
                    min-width: 0;
                    padding: calc(10px + var(--hoc-pad-grow, 0px)) 10px;
                    border-radius: 10px;
                    background: var(--hoc-panel);
                }

                .panel.broken {
                    background: color-mix(in srgb, var(--hoc-critical) 9%, var(--hoc-panel));
                }

                .head {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-width: 0;
                }

                /* Lit 4 px past the disc and the text, as a row is. */
                .who {
                    flex: 1 1 auto;
                    min-width: 0;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin: -4px;
                    padding: 4px;
                    border-radius: 8px;
                }

                .text {
                    flex: 1 1 auto;
                    min-width: 0;
                    display: flex;
                    flex-direction: column;
                }

                .name-line {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-width: 0;
                }

                .name {
                    flex: 0 1 auto;
                    min-width: 0;
                    font-size: 14px;
                    line-height: 20px;
                    font-weight: 600;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .state ha-icon {
                    --mdc-icon-size: 13px;
                    display: flex;
                }

                /* Only its icon in a circle as high as a pill. Its words stay laid out out of sight, for fitPills() to measure. */
                .state.iconic {
                    position: relative;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    width: 18px;
                    height: 18px;
                    padding: 0;
                }

                .state.iconic .state-words {
                    position: absolute;
                    left: 0;
                    visibility: hidden;
                    pointer-events: none;
                }

                /* Every line of text is one line, cut short where it doesn't fit, so the card's height never follows its width. */
                .sub,
                .split-line,
                .mount-line {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .sub {
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                }

                /* The card's one call to action, a filled pill in the primary colour. */
                .wake {
                    flex: none;
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    height: 28px;
                    padding: 0 12px 0 10px;
                    border-radius: 999px;
                    font-size: 13px;
                    font-weight: var(--ha-font-weight-medium, 500);
                    color: var(--text-primary-color, #fff);
                    background: var(--primary-color);
                    --mdc-icon-size: 18px;
                }

                .wake ha-icon {
                    display: flex;
                }

                /* The bars share one grid, so their tracks end at the same point whatever their values say. */
                .bars {
                    display: grid;
                    grid-template-columns: 40px 1fr auto;
                    gap: calc(6px + var(--hoc-bar-grow, 0px)) 8px;
                    align-items: center;
                    font-size: 12px;
                }

                .bars .label {
                    color: var(--secondary-text-color);
                }

                .track {
                    height: 8px;
                    border-radius: 4px;
                    background: var(--hoc-track);
                    overflow: hidden;
                }

                .fill {
                    display: block;
                    height: 100%;
                    border-radius: 4px;
                    background-color: var(--hoc-ok);
                    transition:
                        width 0.6s ease-out,
                        background-color 0.6s ease-out;
                }

                .fill.ok {
                    color: inherit;
                }

                .fill.warning {
                    background-color: var(--hoc-warning);
                }

                .fill.critical {
                    background-color: var(--hoc-critical);
                }

                .value {
                    text-align: right;
                    white-space: nowrap;
                    font-size: 13px;
                    font-variant-numeric: tabular-nums;
                }

                .amounts {
                    font-size: 12px;
                    color: var(--secondary-text-color);
                }

                .split {
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                    font-size: 12px;
                    color: var(--secondary-text-color);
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

                .guests {
                    display: flex;
                    flex-direction: column;
                }

                /* A row reaches 4 px past its text, lit inside it 2 px off the rules above and under it. */
                .guest {
                    position: relative;
                    display: grid;
                    grid-template-columns: 1fr repeat(3, 48px);
                    gap: 6px;
                    align-items: center;
                    min-height: 36px;
                    margin: 0 -4px;
                    padding: 0 4px;
                    box-shadow: inset 0 1px var(--divider-color);
                    font-size: 14px;
                }

                .guest::after {
                    content: "";
                    position: absolute;
                    inset: 2px 0;
                    border-radius: 8px;
                    pointer-events: none;
                }

                .guest.heading {
                    min-height: 18px;
                    box-shadow: none;
                    font-size: 12px;
                    color: var(--secondary-text-color);
                }

                .guest > :not(:first-child),
                .num {
                    text-align: right;
                    font-variant-numeric: tabular-nums;
                }

                .gname {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    min-width: 0;
                }

                .dot {
                    flex: none;
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                }

                .mark {
                    flex: none;
                    display: flex;
                    --mdc-icon-size: 16px;
                }

                .downmark {
                    flex: none;
                    font-size: 12px;
                    color: var(--hoc-critical);
                }

                .none {
                    color: var(--secondary-text-color);
                }

                .mounts {
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                    font-size: 12px;
                    color: var(--secondary-text-color);
                }

                .mount-who {
                    color: var(--primary-text-color);
                }

                .mount-who,
                .mount {
                    margin-inline-end: 8px;
                }

                .mount b {
                    font-weight: 400;
                    color: var(--primary-text-color);
                }

                .mount b.warning {
                    color: var(--hoc-warning);
                }

                .mount b.critical {
                    color: var(--hoc-critical);
                }

                /* The disks as one row under the bars' grid, a segment each with its temperature under it. */
                .disk-row {
                    display: grid;
                    grid-template-columns: 40px 1fr;
                    gap: 8px;
                    align-items: start;
                    font-size: 12px;
                }

                .disk-row .label {
                    color: var(--secondary-text-color);
                    line-height: 8px;
                }

                .disk-cells {
                    display: flex;
                    gap: 4px;
                    min-width: 0;
                }

                .disk-cell {
                    flex: 1 1 0;
                    min-width: 0;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 3px;
                    cursor: help;
                }

                .disk-cell i {
                    align-self: stretch;
                    height: 8px;
                    border-radius: 4px;
                    background: var(--hoc-ok);
                }

                .disk-cell small {
                    max-width: 100%;
                    overflow: hidden;
                    text-overflow: clip;
                    white-space: nowrap;
                    font-size: 11px;
                    line-height: 14px;
                    color: var(--secondary-text-color);
                    font-variant-numeric: tabular-nums;
                }

                .disk-cell.warning i {
                    background: var(--hoc-warning);
                }

                .disk-cell.critical i {
                    background: var(--hoc-critical);
                }

                .disk-cell.none i {
                    background: var(--hoc-track);
                }

                .disk-cell.warning small {
                    color: var(--hoc-warning);
                }

                .disk-cell.critical small {
                    color: var(--hoc-critical);
                }

                /* The compact layout. */
                .rows {
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                }

                .group {
                    padding: 3px 10px;
                    border-radius: 10px;
                    background: var(--hoc-panel);
                }

                .group.broken {
                    background: color-mix(in srgb, var(--hoc-critical) 9%, var(--hoc-panel));
                }

                .row {
                    position: relative;
                    display: grid;
                    grid-template-columns: minmax(0, 1fr) repeat(3, 40px);
                    gap: 6px;
                    align-items: center;
                    height: calc(32px + var(--hoc-line-share));
                    margin: 0 -6px;
                    padding: 0 6px;
                    font-size: 14px;
                }

                .row.worded {
                    grid-template-columns: minmax(0, 1fr) auto;
                }

                .group > .row:not(.guest-row) + .row:not(.guest-row)::before {
                    content: "";
                    position: absolute;
                    inset: 0 6px auto;
                    border-top: 1px solid var(--divider-color);
                }

                .row::after {
                    content: "";
                    position: absolute;
                    inset: 1px 0;
                    border-radius: 8px;
                    pointer-events: none;
                }

                .row.heading {
                    height: auto;
                    margin: 0;
                    padding: 0 10px;
                    font-size: 11px;
                    color: var(--secondary-text-color);
                    text-align: end;
                }

                .row-name {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-width: 0;
                    height: 100%;
                }

                .row:not(.guest-row) .row-name .ellipsis {
                    font-weight: 500;
                }

                .guest-row {
                    height: calc(26px + var(--hoc-line-share));
                    font-size: 13px;
                }

                /* A guest hangs on a line down from its host's icon, which ends as far above the panel's edge as it starts below the icon. */
                .guest-row .row-name {
                    position: relative;
                    margin-inline-start: 11px;
                    padding-inline-start: 13px;
                }

                .guest-row .row-name::before {
                    content: "";
                    position: absolute;
                    inset-block: 0;
                    inset-inline-start: 0;
                    width: 2px;
                    background: var(--divider-color);
                }

                .guest-row:last-child .row-name::before {
                    bottom: 7px;
                }

                .row-icon {
                    flex: none;
                    display: flex;
                    justify-content: center;
                    width: 24px;
                    color: var(--state-icon-color, var(--secondary-text-color));
                    --mdc-icon-size: 20px;
                }

                .row-icon.warning {
                    color: var(--hoc-warning);
                }

                .row-icon.critical {
                    color: var(--hoc-critical);
                }

                .marks {
                    flex: none;
                    display: flex;
                    align-items: center;
                    gap: 3px;
                }

                .narrow-mark {
                    display: none;
                }

                .num {
                    font-size: 13px;
                    text-align: end;
                    font-variant-numeric: tabular-nums;
                }

                .row-words {
                    font-size: 12px;
                    color: var(--secondary-text-color);
                    white-space: nowrap;
                }

                .row-words.critical {
                    color: var(--hoc-critical);
                }

                /* The line layout. */
                .look-line .look-disc {
                    flex: none;
                }

                .who:focus-visible,
                .guest:focus-visible,
                .row:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: -2px;
                }

                button:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }

                @media (hover: hover) {
                    .who.acts:hover,
                    .guest.acts:hover::after,
                    .row.acts:hover::after {
                        background: var(--hoc-lit);
                    }

                    .wake:hover {
                        filter: brightness(1.1);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .fill {
                        transition: none;
                    }
                }

                /* A card of 360 px or less leaves out the amounts beside the percentages. */
                @container (max-width: 336px) {
                    .amounts {
                        display: none;
                    }

                    .guest {
                        grid-template-columns: 1fr repeat(3, 42px);
                        gap: 4px;
                    }
                }

                /* A compact card under 300 px leaves out the disk column, and shows each machine's worst mark alone. */
                @container (max-width: 273px) {
                    .row {
                        grid-template-columns: minmax(0, 1fr) repeat(2, 36px);
                    }

                    .group {
                        padding-inline: 8px;
                    }

                    .row.heading {
                        padding-inline: 8px;
                    }

                    .disk-column,
                    .wide-mark {
                        display: none;
                    }

                    .narrow-mark {
                        display: flex;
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
], HostsOverviewCard.prototype, "narrow", 2);
__decorateClass([
  r5()
], HostsOverviewCard.prototype, "iconic", 2);
__decorateClass([
  r5()
], HostsOverviewCard.prototype, "filled", 2);
__decorateClass([
  r5()
], HostsOverviewCard.prototype, "share", 2);
__decorateClass([
  r5()
], HostsOverviewCard.prototype, "gaps", 2);
__decorateClass([
  r5()
], HostsOverviewCard.prototype, "listMax", 2);
__decorateClass([
  r5()
], HostsOverviewCard.prototype, "lineFit", 2);
HostsOverviewCard = __decorateClass([
  t3("hosts-overview-card")
], HostsOverviewCard);
export {
  HostsOverviewCard,
  drawnScale,
  placeSpare
};
