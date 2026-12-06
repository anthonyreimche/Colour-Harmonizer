//#region src/ucs.ts
var e = [
	.4124564,
	.3575761,
	.1804375,
	.2126729,
	.7151522,
	.072175,
	.0193339,
	.119192,
	.9503041
], t = [
	3.2404542,
	-1.5371385,
	-.4985314,
	-.969266,
	1.8760108,
	.041556,
	.0556434,
	-.2040259,
	1.0572252
], n = [.31271, .32902], r = 2.098883786377, i = 2.09885, a = .631651345306265, o = 1.12426773749357, s = 1.5831518565279648, c = 15.932993652962535, l = .6523997524738018, u = .6007557017508491, d = .8322850678616855, f = [
	-.783941002840055,
	.745273540913283,
	.318707282433486
], p = [
	.277512987809202,
	-.205375866083878,
	2.16743692732158
], m = [
	.153836578598858,
	-.165478376301988,
	.291320554395942
], h = [1.39656225667, 1.4513954287], g = [1.49217352929, 1.52488637914], _ = [
	-1.124983854323892,
	-.980483721769325,
	1.86323315098672,
	1.971853092390862
], v = [
	-5.037522385190711,
	-2.504856328185843,
	4.760029407436461,
	2.874012963239247
], y = [
	.167171472114775,
	-.150959086409163,
	.940254742367256
], ee = [
	.141299802443708,
	-.155185060382272,
	1
], te = [
	-.00801531300850582,
	-.00843312433578007,
	-.0256325967652889
], b = 117549435e-46;
function ne(e) {
	let t = e ** +a;
	return r * t / (t + o);
}
function re(e) {
	return (o * e / (r - e)) ** +s;
}
var x = ne(1);
function S(e) {
	return e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4;
}
function C(e) {
	return e <= .0031308 ? 12.92 * e : 1.055 * e ** (1 / 2.4) - .055;
}
function ie(e, t) {
	return [
		e[0] * t[0] + e[1] * t[1] + e[2] * t[2],
		e[3] * t[0] + e[4] * t[1] + e[5] * t[2],
		e[6] * t[0] + e[7] * t[1] + e[8] * t[2]
	];
}
function ae(t) {
	return ie(e, t);
}
function oe(e) {
	return ie(t, e);
}
function se(e) {
	let t = Math.max(e[0], 0), r = Math.max(e[1], 0), i = Math.max(e[2], 0), a = t + r + i;
	return a > 0 ? [
		t / a,
		r / a,
		r
	] : [
		n[0],
		n[1],
		r
	];
}
function ce(e) {
	let [t, n, r] = e;
	return n === 0 ? [
		0,
		0,
		0
	] : [
		r * t / n,
		r,
		r * (1 - t - n) / n
	];
}
function le(e) {
	return e >= 0 ? Math.max(b, e) : Math.min(-117549435e-46, e);
}
function ue(e) {
	let t = [
		0,
		0,
		0
	];
	for (let n = 0; n < 3; n++) t[n] = f[n] * e[0] + p[n] * e[1] + m[n];
	let n = le(t[2]), r = t[0] / n, i = t[1] / n, a = h[0] * r / (Math.abs(r) + g[0]), o = h[1] * i / (Math.abs(i) + g[1]);
	return [_[0] * a + _[1] * o, _[2] * a + _[3] * o];
}
function de(e) {
	let [t, n] = ue(e), r = ne(e[2]), i = t * t + n * n;
	return [
		r / x,
		c * r ** +l * i ** +u / x,
		Math.atan2(n, t)
	];
}
function fe(e) {
	let t = Math.min(Math.max(e[0] * x, 0), i), n = t === 0 ? 0 : (e[1] * x / (c * t ** +l)) ** d, r = n * Math.cos(e[2]), a = n * Math.sin(e[2]), o = v[0] * r + v[1] * a, s = v[2] * r + v[3] * a, u = -g[0] * o / (Math.abs(o) - h[0]), f = -g[1] * s / (Math.abs(s) - h[1]), p = [
		0,
		0,
		0
	];
	for (let e = 0; e < 3; e++) p[e] = y[e] * u + ee[e] * f + te[e];
	let m = le(p[2]);
	return [
		p[0] / m,
		p[1] / m,
		re(t)
	];
}
function pe(e) {
	return de(se(ae(e)));
}
function me(e) {
	return oe(ce(fe(e)));
}
function he(e) {
	return (e + Math.PI) / (2 * Math.PI);
}
function ge(e) {
	return e * 2 * Math.PI - Math.PI;
}
function _e(e) {
	let t = Math.max(e[0], e[1], e[2]), n = t - Math.min(e[0], e[1], e[2]), r;
	return r = e[0] === t ? (e[1] - e[2]) / n : e[1] === t ? 2 + (e[2] - e[0]) / n : 4 + (e[0] - e[1]) / n, r /= 6, r - Math.floor(r);
}
function ve(e) {
	let t = Math.max(e[0], e[1], e[2]), n = t - Math.min(e[0], e[1], e[2]);
	return Math.abs(t) > 1e-6 && Math.abs(n) > 1e-6 ? [
		_e(e),
		n,
		t
	] : [
		0,
		0,
		t
	];
}
function ye(e, t, n) {
	let r = t * n, i = n - r, a = e * 6, o = Math.floor(a), s = (a - o) * r, c = r + i, l = r - s + i, u = s + i;
	switch ((o % 6 + 6) % 6) {
		case 0: return [
			c,
			u,
			i
		];
		case 1: return [
			l,
			c,
			i
		];
		case 2: return [
			i,
			c,
			u
		];
		case 3: return [
			i,
			l,
			c
		];
		case 4: return [
			u,
			i,
			c
		];
		default: return [
			c,
			i,
			l
		];
	}
}
var be = .65, xe = .85, w = (...e) => e.map((e) => e / 12), T = [
	{
		id: 0,
		label: "Monochromatic",
		sectors: w(0),
		lengths: [.8]
	},
	{
		id: 1,
		label: "Analogous",
		sectors: w(-1, 0, 1),
		lengths: [
			.5,
			.8,
			.5
		]
	},
	{
		id: 2,
		label: "Analogous complementary",
		sectors: w(-1, 0, 1, 6),
		lengths: [
			.5,
			.8,
			.5,
			.5
		]
	},
	{
		id: 3,
		label: "Complementary",
		sectors: w(0, 6),
		lengths: [.8, .5]
	},
	{
		id: 4,
		label: "Split complementary",
		sectors: w(0, 5, 7),
		lengths: [
			.8,
			.5,
			.5
		]
	},
	{
		id: 5,
		label: "Dyad",
		sectors: w(-1, 1),
		lengths: [.8, .8]
	},
	{
		id: 6,
		label: "Triad",
		sectors: w(0, 4, 8),
		lengths: [
			.8,
			.5,
			.5
		]
	},
	{
		id: 7,
		label: "Tetrad",
		sectors: w(-1, 1, 5, 7),
		lengths: [
			.8,
			.8,
			.5,
			.5
		]
	},
	{
		id: 8,
		label: "Square",
		sectors: w(0, 3, 6, 9),
		lengths: [
			.8,
			.5,
			.5,
			.5
		]
	},
	{
		id: 9,
		label: "Custom",
		sectors: [],
		lengths: []
	}
], E = Object.freeze({
	rule: 3,
	anchorHue: .1,
	customHues: Object.freeze([
		0,
		.25,
		.5,
		.75
	]),
	customNodes: 4,
	nodeSat: Object.freeze([
		1,
		1,
		1,
		1
	]),
	pullStrength: 0,
	pullWidth: 1,
	neutralProtection: .5,
	smoothing: 0
}), D = (e, t, n) => e < t ? t : e > n ? n : e;
function Se(e) {
	return e %= 1, e < 0 ? e + 1 : e;
}
function Ce(e, t) {
	let n = T[e];
	if (!n || n.sectors.length === 0) return [];
	let r = t / 360;
	return n.sectors.map((e) => {
		let t = e + r;
		return t - Math.floor(t);
	});
}
var O = [
	0,
	1 / 6,
	2 / 6,
	3 / 6,
	4 / 6,
	5 / 6,
	1
], we = [
	0,
	1 / 3,
	.472217,
	.611105,
	.715271,
	5 / 6,
	1
];
function Te(e) {
	let t = e - Math.floor(e), n = 0;
	for (; n < 5 && t >= O[n + 1];) n++;
	let r = (t - O[n]) / (O[n + 1] - O[n]);
	return we[n] + r * (we[n + 1] - we[n]);
}
function Ee(e) {
	let t = me(e);
	return [
		C(t[0]),
		C(t[1]),
		C(t[2])
	];
}
function De(e) {
	let t = ge(e), n = 0, r = 2;
	for (let e = 0; e < 16; e++) {
		let e = (n + r) * .5, i = Ee([
			be,
			e,
			t
		]);
		i[0] >= 0 && i[1] >= 0 && i[2] >= 0 && i[0] <= 1 && i[1] <= 1 && i[2] <= 1 ? n = e : r = e;
	}
	return n;
}
function Oe(e, t) {
	let n = Ee([
		be,
		t,
		ge(e)
	]);
	return [
		D(n[0], 0, 1),
		D(n[1], 0, 1),
		D(n[2], 0, 1)
	];
}
function ke(e) {
	return Oe(e, De(e) * xe);
}
function Ae(e) {
	let t = ke(e), [n] = ve([
		S(t[0]),
		S(t[1]),
		S(t[2])
	]);
	return Te(n);
}
function je(e, t, n) {
	t - e > .5 ? --t : e - t > .5 && --e;
	let r = e + n * (t - e);
	return r < 0 ? r + 1 : r;
}
function Me() {
	let e = /* @__PURE__ */ new Float64Array(720);
	for (let t = 0; t < 720; t++) e[t] = Ae(t / 720);
	let t = /* @__PURE__ */ new Float64Array(720);
	for (let n = 0; n < 720; n++) {
		let r = n / 720, i = 1, a = 0;
		for (let t = 0; t < 720; t++) {
			let n = Math.abs(e[t] - r);
			n > .5 && (n = 1 - n), n < i && (i = n, a = t / 720);
		}
		t[n] = a;
	}
	return {
		forward: e,
		inverse: t
	};
}
var k = Me();
function Ne(e, t) {
	let n = Se(t) * 720, r = Math.trunc(n) % 720, i = (r + 1) % 720;
	return je(e[r], e[i], n - Math.trunc(n));
}
function A(e) {
	return Ne(k.forward, e);
}
function Pe(e) {
	return Ne(k.inverse, e);
}
var Fe = (e, t) => {
	let n = t - e;
	return n > .5 ? n - 1 : n < -.5 ? n + 1 : n;
};
function Ie(e) {
	let t = Se(e);
	for (let e = 0; e < 720; e++) {
		let n = k.forward[e], r = Fe(n, k.forward[(e + 1) % 720]);
		if (r <= 0) continue;
		let i = Fe(n, t);
		if (i >= 0 && i <= r) return Se((e + i / r) / 720);
	}
	return Pe(t);
}
function Le(e) {
	let t = Math.round(A(e) * 360) % 360;
	return t < 0 ? t + 360 : t;
}
function j(e) {
	return Le(e.anchorHue);
}
function M(e) {
	if (e.rule === 9) {
		let t = D(Math.round(e.customNodes), 1, 4), n = [];
		for (let r = 0; r < t; r++) n.push(e.customHues[r] ?? 0);
		return {
			nodes: n,
			count: t
		};
	}
	let t = Ce(e.rule, j(e)).map(Pe);
	return {
		nodes: t,
		count: t.length
	};
}
var Re = (e, t) => e.anchorHue === t.anchorHue && e.customNodes === t.customNodes && e.customHues.length === t.customHues.length && e.customHues.every((e, n) => e === t.customHues[n]);
function ze(e, t, n = null) {
	if (t !== 9 || e.rule === 9 || n && Re(e, n)) return {
		...e,
		rule: t
	};
	let { nodes: r, count: i } = M(e), a = [...e.customHues];
	for (let e = 0; e < i && e < 4; e++) a[e] = r[e];
	return i < 2 && (a[1] = a[0]), {
		...e,
		rule: t,
		customHues: a,
		customNodes: D(i, 2, 4)
	};
}
function Be(e, t, n) {
	return t.rule === 9 ? null : e.rule === 9 ? t : n;
}
function Ve(e) {
	return e.pullStrength > 0 || e.nodeSat.some((e) => e !== 1);
}
function He(e, t, n) {
	let { nodes: r, count: i } = M({
		...E,
		rule: t,
		anchorHue: n
	});
	if (i <= 0) return 0;
	let a = .5 / i, o = 1 / (2 * a * a), s = 0, c = 0;
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		if (n <= 0) continue;
		let a = (t + .5) / e.length, l = 0;
		for (let e = 0; e < i; e++) {
			let t = Math.abs(a - r[e]);
			t > .5 && (t = 1 - t);
			let n = Math.exp(-t * t * o);
			n > l && (l = n);
		}
		c += n * l, s += n;
	}
	return s > 1e-6 ? c / s : 0;
}
function Ue(e) {
	let t = e.length, n = Float32Array.from(e);
	for (let e = 0; e < 3; e++) {
		let e = new Float32Array(t);
		for (let r = 0; r < t; r++) e[r] = (n[(r - 1 + t) % t] + n[r] + n[(r + 1) % t]) * (1 / 3);
		n = e;
	}
	let r = {
		rule: 3,
		anchor: 0
	}, i = -1;
	for (let e = 0; e < 9; e++) for (let t = 0; t < 360; t++) {
		let a = t / 360, o = He(n, e, a);
		o > i && (i = o, r = {
			rule: e,
			anchor: a
		});
	}
	return r;
}
//#endregion
//#region src/params.ts
var N = "colour-harmony";
function We(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) t = (t << 5) - t + e.charCodeAt(n) | 0;
	return (t >>> 0).toString(36).slice(0, 4);
}
function Ge(e) {
	let t = /* @__PURE__ */ new Set();
	return e.map((e) => {
		let n = e;
		for (let r = 1; t.has(We(n)) && r < 1e3; r++) n = `${e}-${r}`;
		return t.add(We(n)), n;
	});
}
var [Ke, qe] = Ge([`${N}.harmonize`, `${N}.smooth`]), Je = Ke, Ye = qe, Xe = (e, t) => {
	let n = {};
	for (let r of t) n[r] = `${e}.${r}`;
	return n;
}, Ze = [
	"rule",
	"anchorHue",
	"customHues",
	"customNodes",
	"nodeSat",
	"pullStrength",
	"pullWidth",
	"neutralProtection",
	"smoothing",
	"nodes",
	"nodeCount"
], P = Xe(Je, Ze), Qe = Ze.filter((e) => e !== "nodes" && e !== "nodeCount").map((e) => P[e]), F = Xe(Ye, [
	"nodes",
	"nodeCount",
	"nodeSat",
	"pullWidth",
	"blur",
	"pullStrength",
	"neutralProtection",
	"on"
]), $e = [...Object.values(P), ...Object.values(F)], I = (e, t, n) => e < t ? t : e > n ? n : e;
function et(e, t, n) {
	let r = e[t];
	return typeof r == "number" && Number.isFinite(r) ? r : n;
}
function tt(e, t, n) {
	let r = e[t];
	return Array.isArray(r) && r.length === 4 && r.every((e) => typeof e == "number" && Number.isFinite(e)) ? [...r] : [...n];
}
var L = {
	pullStrength: [0, 1],
	pullWidth: [.25, 4],
	neutralProtection: [0, 1],
	smoothing: [0, 2],
	nodeSat: [0, 2]
}, R = (e, t, n, [r, i]) => I(et(e, t, n), r, i);
function z(e) {
	let t = E, [n, r] = L.nodeSat;
	return {
		rule: I(Math.round(et(e, P.rule, t.rule)), 0, 9),
		anchorHue: et(e, P.anchorHue, t.anchorHue),
		customHues: tt(e, P.customHues, t.customHues),
		customNodes: I(Math.round(et(e, P.customNodes, t.customNodes)), 2, 4),
		nodeSat: tt(e, P.nodeSat, t.nodeSat).map((e) => I(e, n, r)),
		pullStrength: R(e, P.pullStrength, t.pullStrength, L.pullStrength),
		pullWidth: R(e, P.pullWidth, t.pullWidth, L.pullWidth),
		neutralProtection: R(e, P.neutralProtection, t.neutralProtection, L.neutralProtection),
		smoothing: R(e, P.smoothing, t.smoothing, L.smoothing)
	};
}
function nt(e) {
	return e.smoothing > 0 && Ve(e);
}
var rt = [
	0,
	0,
	0,
	0
];
function it(e) {
	let t = [...rt];
	for (let n = 0; n < e.length && n < 4; n++) t[n] = e[n];
	return t;
}
function at(e) {
	let { nodes: t, count: n } = M(e), r = it(t), i = {
		[P.rule]: e.rule,
		[P.anchorHue]: e.anchorHue,
		[P.customHues]: [...e.customHues],
		[P.customNodes]: e.customNodes,
		[P.nodeSat]: [...e.nodeSat],
		[P.pullStrength]: e.pullStrength,
		[P.pullWidth]: e.pullWidth,
		[P.neutralProtection]: e.neutralProtection,
		[P.smoothing]: e.smoothing,
		[P.nodes]: r,
		[P.nodeCount]: n
	}, a = nt(e);
	return i[F.nodes] = a ? [...r] : [...rt], i[F.nodeCount] = a ? n : 0, i[F.nodeSat] = a ? [...e.nodeSat] : [...rt], i[F.pullWidth] = a ? e.pullWidth : 0, i[F.blur] = a ? e.smoothing * Math.max(1, e.pullWidth) : 0, i[F.pullStrength] = a ? e.pullStrength : 0, i[F.neutralProtection] = a ? e.neutralProtection : 0, i[F.on] = +!!a, i;
}
var ot = at(E);
function st(e, t) {
	return t in e ? e[t] : ot[t];
}
var ct = (e, t) => Array.isArray(e) && Array.isArray(t) ? e.length === t.length && e.every((e, n) => e === t[n]) : e === t;
function B(e, t) {
	let n = at(t), r = {};
	for (let [t, i] of Object.entries(n)) ct(st(e, t), i) || (r[t] = i);
	if (Object.keys(r).length === 0) return r;
	for (let t of Qe) t in e || (r[t] = n[t]);
	return r;
}
function lt(e) {
	if (!Qe.some((t) => t in e)) return null;
	let t = B(e, z(e));
	return Object.keys(t).length === 0 ? null : t;
}
//#endregion
//#region src/colour.ts
var ut = .01;
function dt(e) {
	let [t, n, r] = ke(Pe(e / 360));
	return [
		t,
		n,
		r
	];
}
var ft = (e) => pe([
	S(e[0]),
	S(e[1]),
	S(e[2])
]);
function pt(e) {
	return ft(e)[1] > ut;
}
function mt(e, t) {
	let [, n, r] = ft(e);
	return n > ut ? A(he(r)) * 360 : t;
}
var ht = at({
	...E,
	pullStrength: 0,
	nodeSat: [
		1,
		1,
		1,
		1
	]
}), gt = null;
function _t(e) {
	gt = e;
}
function V() {
	if (!gt) throw Error("[colour-harmony] api() called before activate()");
	return gt;
}
function H(e, t, ...n) {
	return V().react.createElement(e, t, ...n);
}
//#endregion
//#region src/ryb.ts
var vt = [
	0,
	1 / 6,
	2 / 6,
	3 / 6,
	4 / 6,
	5 / 6,
	1
], yt = [
	0,
	1 / 3,
	.472217,
	.611105,
	.715271,
	5 / 6,
	1
], bt = [
	0,
	.083333,
	.166667,
	.383838,
	.586575,
	.833333,
	1
];
function xt(e, t) {
	let n = e.length;
	if (n < 2) return () => t[0] ?? 0;
	let r = new Float64Array(n - 1);
	for (let t = 0; t < n - 1; t++) r[t] = e[t + 1] - e[t];
	let i = new Float64Array(n);
	if (n > 2) {
		let e = new Float64Array(n - 2), a = new Float64Array(n - 2), o = new Float64Array(n - 2);
		for (let i = 1; i < n - 1; i++) e[i - 1] = 2 * (r[i - 1] + r[i]), a[i - 1] = r[i], o[i - 1] = 6 * ((t[i + 1] - t[i]) / r[i] - (t[i] - t[i - 1]) / r[i - 1]);
		for (let t = 1; t < n - 2; t++) {
			let n = r[t] / e[t - 1];
			e[t] -= n * a[t - 1], o[t] -= n * o[t - 1];
		}
		i[n - 2] = o[n - 3] / e[n - 3];
		for (let t = n - 4; t >= 0; t--) i[t + 1] = (o[t] - a[t] * i[t + 2]) / e[t];
	}
	return (a) => {
		let o = a < e[0] ? e[0] : a > e[n - 1] ? e[n - 1] : a, s = n - 2;
		for (let t = 0; t < n - 1; t++) if (o < e[t + 1]) {
			s = t;
			break;
		}
		let c = o - e[s], l = r[s], u = l - c;
		return (i[s] * u * u * u + i[s + 1] * c * c * c) / (6 * l) + (t[s] - i[s] * l * l / 6) * (u / l) + (t[s + 1] - i[s + 1] * l * l / 6) * (c / l);
	};
}
var St = xt(vt, yt), Ct = xt(vt, bt), wt = (e) => e - Math.floor(e);
function Tt(e) {
	return St(wt(e));
}
function Et(e) {
	return Ct(wt(e));
}
var Dt = {
	normal: .5 / 12,
	large: .75 / 12,
	narrow: .25 / 12,
	line: 0
}, Ot = .8, kt = 1 / 30, At = .7, jt = .25;
function U(e) {
	return (e + jt) * 2 * Math.PI;
}
function Mt(e) {
	let t = e / (2 * Math.PI) - jt;
	return t - Math.floor(t);
}
function Nt(e, t) {
	return Math.log1p(29 * e / t) / Math.log(30) * t;
}
function Pt(e) {
	let [t, n] = ve(e);
	return n <= 0 ? [0, 0] : [Tt(t), n];
}
function Ft(e, t, n) {
	if (t <= 0) return [0, 0];
	let r = U(e), i = n === "log" ? Nt(t, 1) : t;
	return [Math.cos(r) * i, Math.sin(r) * i];
}
function It(e, t, n, r) {
	let i = e.length, a = [];
	for (let o = 0; o < i; o++) {
		let s = o > 0 ? Math.min(n, (e[o] - e[o - 1]) / 2) : n, c = o < i - 1 ? Math.min(n, (e[o + 1] - e[o]) / 2) : n;
		a.push({
			a0: e[o] - s + r,
			a1: e[o] + c + r,
			radius: t[o]
		});
	}
	return a;
}
function Lt(e, t) {
	return e.map((e) => ({
		a0: e - t,
		a1: e + t,
		radius: Ot
	}));
}
function Rt(e, t, n) {
	let r = T[e];
	return r ? It(r.sectors, r.lengths, n, t / 360) : [];
}
function zt(e, t, n) {
	return ((e === "coarse" ? Math.floor((t + 7) / 15) * 15 + 15 * n : t + n) % 360 + 360) % 360;
}
function Bt(e, t, n) {
	return ((t + n) % e + e) % e;
}
function Vt(e) {
	let t = [];
	for (let n = 0; n < e; n++) t.push(ye(Et(n / e), 1, 1));
	return t;
}
function Ht(e, t) {
	return kt * e * e / Math.max(1, t);
}
var Ut = [
	"theme",
	"lighten",
	"darken"
];
function Wt(e, t) {
	return e === "lighten" ? 1 : e === "darken" ? 0 : +!!t;
}
function Gt(e, t) {
	return e.sample === t.sample && e.scale === t.scale && e.sizePx === t.sizePx && e.lift === t.lift;
}
function Kt(e, t) {
	let n = t * e;
	return n <= 0 ? 0 : n >= 1 ? 1 : C(n);
}
//#endregion
//#region src/store.ts
var qt = null;
function Jt() {
	qt = V().stores.create((e) => ({
		sample: null,
		setSample: (t) => e({ sample: t }),
		leftCustom: null
	}));
}
function W() {
	if (!qt) throw Error("[colour-harmony] store() called before activate()");
	return qt;
}
function Yt(e, t) {
	let n = W();
	n.setState({ leftCustom: Be(e, t, n.getState().leftCustom) });
}
function Xt(e, t) {
	let n = ze(e, t, W().getState().leftCustom);
	return Yt(e, n), n;
}
var G = /* @__PURE__ */ new Float32Array(256);
for (let e = 0; e < 256; e++) G[e] = S(e / 255);
function Zt(e, t, n) {
	let r = t * n, i = new Float32Array(r * 2), a = /* @__PURE__ */ new Float32Array(360);
	for (let t = 0; t < r; t++) {
		let n = G[e[t * 4]], r = G[e[t * 4 + 1]], o = G[e[t * 4 + 2]], [s, c] = Pt([
			n,
			r,
			o
		]);
		i[t * 2] = s, i[t * 2 + 1] = c;
		let [, l, u] = pe([
			n,
			r,
			o
		]);
		l > .01 && (a[Math.floor(he(u) * 360) % 360] += l);
	}
	return {
		points: i,
		count: r,
		histogram: a,
		width: t,
		height: n
	};
}
var K = null;
function Qt(e) {
	let { width: t, height: n } = e;
	if (t < 2 || n < 2) return null;
	let r = Math.min(1, 192 / Math.max(t, n)), i = Math.max(1, Math.round(t * r)), a = Math.max(1, Math.round(n * r));
	K ||= new OffscreenCanvas(i, a), K.width !== i && (K.width = i), K.height !== a && (K.height = a);
	let o = K.getContext("2d", { willReadFrequently: !0 });
	return o ? (o.drawImage(e, 0, 0, i, a), {
		data: o.getImageData(0, 0, i, a).data,
		width: i,
		height: a
	}) : null;
}
function $t(e) {
	let t = e.throttleMs ?? 150, n = !1, r = !1, i = !1, a = null, o = -Infinity, s = () => {
		a = null;
		let t = e.develop.getState();
		!n && t.photoId && (r = !0, o = Date.now(), e.capture(t.previewParams ?? t.params).then((t) => {
			let r = n ? null : e.readback(t);
			t.close?.(), !n && e.publish(r ? Zt(r.data, r.width, r.height) : null);
		}).catch(() => {
			n || e.publish(null);
		}).finally(() => {
			r = !1, i && !n && (i = !1, c());
		}));
	}, c = () => {
		if (n) return;
		if (r) {
			i = !0;
			return;
		}
		if (a !== null) return;
		let e = Math.max(0, t - (Date.now() - o));
		a = setTimeout(s, e);
	}, l = e.develop.subscribe((t, n) => {
		if (t.photoId !== n.photoId && !t.photoId) {
			i = !1, a !== null && (clearTimeout(a), a = null), e.publish(null);
			return;
		}
		t.photoId && (t.histogram !== n.histogram || t.photoId !== n.photoId) && c();
	});
	return c(), () => {
		n = !0, l(), a !== null && clearTimeout(a), a = null;
	};
}
function en() {
	let e = V();
	return $t({
		develop: e.stores.useDevelopStore,
		capture: (t) => e.develop.captureFrame(t),
		readback: Qt,
		publish: (e) => W().getState().setSample(e)
	});
}
async function tn() {
	let e = V(), t = e.stores.useDevelopStore.getState();
	if (!t.photoId) return null;
	let n = await e.develop.captureFrame(t.previewParams ?? t.params, { paramBag: ht }), r = Qt(n);
	return n.close?.(), r ? Zt(r.data, r.width, r.height) : null;
}
//#endregion
//#region src/styles.ts
var q = {
	count: `${N}-count`,
	readout: `${N}-readout`
}, nn = `${N}.styles`;
function rn(e) {
	return `
:where(.${q.count}) { font-size: 10px; color: ${e.textMuted}; margin-left: auto; }
:where(.${q.readout}) { font-size: 11px; font-family: ${e.fontMono}; color: ${e.textPrimary}; margin-top: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
html.sl-larger-text .${q.count} { font-size: 12px !important; }
html.sl-larger-text .${q.readout} { font-size: 13px !important; line-height: 1.45 !important; }
`;
}
//#endregion
//#region src/ScopeView.ts
var J = {
	scale: "scale",
	guideWidth: "guideWidth",
	dim: "dim",
	densityShade: "densityShade"
}, Y = [
	"normal",
	"large",
	"narrow",
	"line"
], an = 300, X = 48, on = 3, sn = 8, cn = 3, ln = 360, un = .45, dn = "Scroll to rotate the harmony by 15° · Ctrl+scroll for 1° · Shift+scroll changes the guide width · Alt+scroll cycles the rule";
function fn() {
	let e = V().settings, t = e.get(J.scale, "log"), n = e.get(J.guideWidth, "normal"), r = e.get(J.dim, At), i = e.get(J.densityShade, "theme");
	return {
		scale: t === "linear" ? "linear" : "log",
		guideWidth: Y.includes(n) ? n : "normal",
		dim: typeof r == "number" && Number.isFinite(r) ? Math.min(1, Math.max(0, r)) : At,
		densityShade: Ut.includes(i) ? i : "theme"
	};
}
var pn = (e, t = 1) => `rgba(${Math.round(e[0] * 255)}, ${Math.round(e[1] * 255)}, ${Math.round(e[2] * 255)}, ${t})`, mn = Vt(X), hn = Vt(ln);
function gn(e) {
	let t = getComputedStyle(e), n = (e) => t.getPropertyValue(e).trim(), r = t.backgroundColor.match(/\d+(?:\.\d+)?/g), i = !r || (Number(r[0]) + Number(r[1]) + Number(r[2])) / 765 < .5, a = i ? {
		ink: "rgba(235, 235, 235, 0.9)",
		faint: "rgba(235, 235, 235, 0.35)"
	} : {
		ink: "rgba(25, 25, 25, 0.85)",
		faint: "rgba(25, 25, 25, 0.35)"
	};
	return {
		ink: n("--color-text-primary") || a.ink,
		faint: n("--color-text-muted") || a.faint,
		dark: i
	};
}
function _n(e, t, n, r, i) {
	let a = document.createElement("canvas");
	a.width = n, a.height = n;
	let o = a.getContext("2d");
	if (!o) return a;
	let s = new Uint32Array(n * n), c = n / 2;
	for (let i = 0; i < e.count; i++) {
		let [a, o] = Ft(e.points[i * 2], e.points[i * 2 + 1], t), l = Math.round(c + a * r), u = Math.round(c - o * r);
		l >= 0 && l < n && u >= 0 && u < n && s[u * n + l]++;
	}
	let l = Ht(2 * r, e.count), u = o.createImageData(n, n), d = u.data;
	for (let e = 0; e < n; e++) for (let t = 0; t < n; t++) {
		let r = s[e * n + t];
		if (r === 0) continue;
		let a = Kt(r, l), o = Mt(Math.atan2(c - e, t - c)), u = hn[Math.floor(o * ln) % ln], f = un * a, p = (e * n + t) * 4;
		d[p] = Math.round(255 * (u[0] * (1 - f) + i * f)), d[p + 1] = Math.round(255 * (u[1] * (1 - f) + i * f)), d[p + 2] = Math.round(255 * (u[2] * (1 - f) + i * f)), d[p + 3] = Math.round(255 * a);
	}
	return o.putImageData(u, 0, 0), a;
}
function vn(e, t) {
	return e.rule === 9 ? Lt(e.customHues.slice(0, e.customNodes).map(A), t) : Rt(e.rule, j(e), t);
}
function yn(e, t, n, r, i, a) {
	e.beginPath();
	for (let o of t) {
		let t = i * (a === "log" ? Nt(o.radius, 1) : o.radius);
		e.moveTo(n, r), e.arc(n, r, t, -U(o.a0), -U(o.a1), !0), e.closePath();
	}
}
function bn(e, t, n, r, i, a = null) {
	if (r) return ze(e, Bt(T.length, e.rule, i), a);
	if (e.rule === 9) {
		let r = n ? 1 / 360 : 15 / 360;
		return {
			...e,
			customHues: e.customHues.map((n, i) => i < e.customNodes ? Ie(Se(A(n) + t * r)) : n)
		};
	}
	let o = zt(n ? "fine" : "coarse", j(e), t);
	return {
		...e,
		anchorHue: Ie(o / 360)
	};
}
function xn(e) {
	return e.rule === 9 ? e.customHues.slice(0, e.customNodes).map((e) => `${Le(e)}°`).join(" ") : `${j(e)}° ${T[e.rule]?.label ?? ""}`;
}
function Sn(e) {
	return e ? "Colour Harmony rule" : "Colour Harmony rotate";
}
function Cn(e, t) {
	let n = null, r = null, i = () => {
		n !== null && clearTimeout(n), n = null;
		let t = r;
		r = null, t !== null && e(t);
	};
	return {
		push(e) {
			r !== null && r !== e && i(), n !== null && clearTimeout(n), r = e, n = setTimeout(i, t);
		},
		flush: i
	};
}
function wn() {
	let { useEffect: e, useRef: t, useState: n } = V().react, r = V().stores.useDevelopStore, i = W()((e) => e.sample), a = r((e) => e.paramBag), o = V().stores.useThemeStore((e) => e.activeId), s = V().stores.useSettings((e) => e.colorOverrides), [c, l] = n(240), [u, d] = n(0), f = t(null), p = t(null), m = t(null), h = t(null);
	h.current ??= Cn((e) => void r.getState().commitEdit(e), an), e(() => en(), []), e(() => V().settings.onChange(() => d((e) => e + 1)), []), e(() => {
		let e = f.current;
		if (!e) return;
		let t = new ResizeObserver((e) => {
			let t = e[0].contentRect.width;
			t > 0 && l(Math.round(t));
		});
		return t.observe(e), () => t.disconnect();
	}, []), e(() => () => h.current?.flush(), []), e(() => {
		let e = p.current;
		if (!e) return;
		let t = (e) => {
			e.preventDefault();
			let t = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? -e.deltaX : e.deltaY, n = t > 0 ? 1 : t < 0 ? -1 : 0;
			if (n === 0) return;
			if (e.shiftKey) {
				let e = fn(), t = Y[Bt(Y.length, Y.indexOf(e.guideWidth), n)];
				V().settings.set(J.guideWidth, t), d((e) => e + 1);
				return;
			}
			let i = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) > 0 ? 1 : -1, a = r.getState();
			if (!a.photoId) return;
			let o = z(a.paramBag), s = bn(o, n, e.ctrlKey, e.altKey, i, W().getState().leftCustom);
			e.altKey && Yt(o, s), a.setDynParams(B(a.paramBag, s)), h.current?.push(Sn(e.altKey));
		};
		return e.addEventListener("wheel", t, { passive: !1 }), () => e.removeEventListener("wheel", t);
	}, []), e(() => {
		let e = p.current;
		if (!e) return;
		let t = window.devicePixelRatio || 1, n = c;
		e.width = Math.round(n * t), e.height = Math.round(n * t);
		let r = e.getContext("2d");
		if (!r) return;
		r.setTransform(t, 0, 0, t, 0, 0), r.clearRect(0, 0, n, n);
		let o = fn(), s = z(a), { ink: l, faint: u, dark: d } = gn(e), f = n / 2, h = n / 2, g = n / 2 - sn;
		if (g <= 4) return;
		let _ = r.createConicGradient(0, f, h);
		for (let e = 0; e <= X; e++) {
			let t = Mt(-e / X * 2 * Math.PI);
			_.addColorStop(e / X, pn(mn[Math.round(t * X) % X], .85));
		}
		r.lineWidth = on, r.strokeStyle = _, r.beginPath(), r.arc(f, h, g, 0, 2 * Math.PI), r.stroke();
		for (let e = 0; e < 6; e++) {
			let t = U(e / 6);
			r.beginPath(), r.arc(f + g * Math.cos(t), h - g * Math.sin(t), cn, 0, 2 * Math.PI), r.fillStyle = pn(mn[e * X / 6]), r.fill(), r.lineWidth = 1, r.strokeStyle = u, r.stroke();
		}
		let v = Dt[o.guideWidth], y = vn(s, v);
		if (i) {
			let e = Wt(o.densityShade, d), a = {
				sample: i,
				scale: o.scale,
				sizePx: Math.round(n * t),
				lift: e
			}, s = m.current;
			(!s || !Gt(s, a)) && (s = {
				...a,
				canvas: _n(i, o.scale, a.sizePx, g * t, e)
			}, m.current = s);
			let c = s.canvas, l = v > 0 && y.length > 0;
			r.save(), r.globalAlpha = l ? o.dim : 1, r.drawImage(c, 0, 0, n, n), r.restore(), l && (r.save(), yn(r, y, f, h, g, o.scale), r.clip(), r.drawImage(c, 0, 0, n, n), r.restore());
		} else m.current = null;
		y.length > 0 && (yn(r, y, f, h, g, o.scale), r.lineWidth = 1, r.strokeStyle = l, r.stroke());
	}, [
		i,
		a,
		c,
		u,
		o,
		s
	]);
	let g = xn(z(a)), _ = {
		width: c,
		height: c,
		display: "block",
		borderRadius: 4,
		background: V().ui.tokens.surface0,
		touchAction: "none"
	};
	return H("div", {
		ref: f,
		style: { width: "100%" }
	}, H("canvas", {
		ref: p,
		style: _,
		title: dn
	}), H("div", {
		className: q.readout,
		title: g
	}, g));
}
//#endregion
//#region src/Panel.ts
var Tn = .85, En = (e) => `rgb(${Math.round(e[0] * 255)}, ${Math.round(e[1] * 255)}, ${Math.round(e[2] * 255)})`, Dn = null;
function On() {
	return Dn ??= V().ui.gradients.sample((e) => dt(e * 360), 25), Dn;
}
var kn = /* @__PURE__ */ new Map();
function An(e) {
	let t = Math.round(e * 1e3), n = kn.get(t);
	if (n) return n;
	let r = De(e), i = r * Tn, a = V().ui.gradients.sample((t) => Oe(e, t <= .5 ? t * 2 * i : i + (t - .5) * 2 * (r - i)), 9);
	return kn.set(t, a), a;
}
var jn = 1, Mn = (e, t, n, r) => {
	let i = Math.round(e / t) * t;
	return Number((i < n ? n : i > r ? r : i).toFixed(4));
}, Nn = (e) => (e % 360 + 360) % 360, Pn = (e) => Ie(Nn(e) / 360), Fn = j(E);
function In() {
	let { Slider: e } = V().components, { Button: t, Select: n, Row: r, Stack: i, Section: a, ColourField: o, notify: s, tokens: c } = V().ui, l = V().develop.useParamScope(), u = l.maskId !== null, d = W()((e) => e.sample), f = z(l.getParams()), p = f.rule === 9, m = M(f), h = () => z(l.getParams()), g = (e) => {
		let t = B(l.getParams(), e);
		Object.keys(t).length > 0 && l.setParams(t);
	}, _ = (e) => l.commit(`Colour Harmony ${e}`), v = ({ label: t, history: n, value: r, range: [i, a], step: o, defaultValue: s, update: c, trackBackground: l }) => H(e, {
		key: t,
		label: t,
		value: Mn(r, o, i, a),
		min: i,
		max: a,
		step: o,
		defaultValue: s,
		trackBackground: l,
		onChange: (e) => g(c(h(), Mn(e, o, i, a))),
		onCommit: () => _((n ?? t).toLowerCase())
	}), y = (e, t) => H("div", {
		key: t,
		style: {
			width: 22,
			height: 22,
			flex: "0 0 auto",
			borderRadius: 4,
			background: En(ke(e)),
			border: `1px solid ${c.border}`
		}
	}), ee = H(r, {
		key: "rule",
		gap: 6
	}, H("div", { style: {
		flex: "1 1 auto",
		minWidth: 0
	} }, H(n, {
		value: String(f.rule),
		ariaLabel: "Harmony rule",
		options: T.map((e) => ({
			value: String(e.id),
			label: e.label
		})),
		onChange: (e) => {
			g(Xt(h(), Number(e))), _("rule");
		}
	})), u ? null : H(t, {
		size: "sm",
		disabled: !d,
		title: "Infer from the image: score every rule and anchor against the image's hue distribution and pick the palette it already covers best",
		onClick: async () => {
			let e = await tn().catch(() => null);
			if (!e) return;
			let t = Ue(e.histogram), n = h(), r = {
				...n,
				rule: t.rule,
				anchorHue: t.anchor
			};
			(r.rule !== n.rule || j(r) !== j(n)) && (g(r), _("infer"));
		}
	}, "Infer")), te = (e, t, n, r) => v({
		label: e,
		value: t,
		range: [0, 360],
		step: jn,
		defaultValue: n,
		update: (e, t) => r(e, Pn(t)),
		trackBackground: On()
	}), b = (e, t, n, r, a, c, l) => {
		let u = A(r) * 360;
		return H(i, {
			key: e,
			gap: 2
		}, H(o, {
			label: t,
			hue: u,
			title: "Click to choose the hue; the eyedropper takes it from the image",
			toRgb: (e) => dt(e),
			fromRgb: (e) => (pt(e) || s({
				message: "That colour is too close to grey to have a hue, so the hue is unchanged.",
				tone: "info"
			}), {
				hue: mt(e, u),
				saturation: 100,
				lightness: 50
			}),
			pick: { paramBag: ht },
			onChange: (e) => g(l(h(), Pn(e.hue))),
			onCommit: () => _(n.toLowerCase())
		}), te(n, a, c, l));
	}, ne = p ? null : b("anchor", "Anchor", "Anchor hue", f.anchorHue, j(f), Fn, (e, t) => ({
		...e,
		anchorHue: t
	})), re = p ? [v({
		label: "Nodes",
		value: f.customNodes,
		range: [2, 4],
		step: 1,
		defaultValue: E.customNodes,
		update: (e, t) => ({
			...e,
			customNodes: Math.round(t)
		})
	}), ...f.customHues.slice(0, f.customNodes).map((e, t) => b(`custom-${t}`, `Colour ${t + 1}`, `Hue ${t + 1}`, e, Le(e), Le(E.customHues[t]), (e, n) => ({
		...e,
		customHues: e.customHues.map((e, r) => r === t ? n : e)
	})))] : null, x = p ? null : H(r, {
		key: "swatches",
		gap: 6
	}, ...m.nodes.map((e, t) => y(e, `node-${t}`)), H("span", { className: q.count }, `${m.count} node${m.count === 1 ? "" : "s"}`)), S = [
		v({
			label: "Pull strength",
			value: f.pullStrength,
			range: L.pullStrength,
			step: .01,
			defaultValue: E.pullStrength,
			update: (e, t) => ({
				...e,
				pullStrength: t
			})
		}),
		v({
			label: "Pull width",
			value: f.pullWidth,
			range: L.pullWidth,
			step: .01,
			defaultValue: E.pullWidth,
			update: (e, t) => ({
				...e,
				pullWidth: t
			})
		}),
		v({
			label: "Neutrals",
			history: "neutral protection",
			value: f.neutralProtection,
			range: L.neutralProtection,
			step: .01,
			defaultValue: E.neutralProtection,
			update: (e, t) => ({
				...e,
				neutralProtection: t
			})
		}),
		v({
			label: "Smoothing",
			value: f.smoothing,
			range: L.smoothing,
			step: .01,
			defaultValue: E.smoothing,
			update: (e, t) => ({
				...e,
				smoothing: t
			})
		})
	], [C, ie] = L.nodeSat, ae = H(a, {
		key: "saturation",
		title: "Saturation"
	}, H(i, { gap: 2 }, ...m.nodes.map((e, t) => v({
		label: `Node ${t + 1}`,
		history: `node ${t + 1} saturation`,
		value: f.nodeSat[t] * 100,
		range: [C * 100, ie * 100],
		step: 1,
		defaultValue: 100,
		update: (e, n) => ({
			...e,
			nodeSat: e.nodeSat.map((e, r) => r === t ? n / 100 : e)
		}),
		trackBackground: An(e)
	}))));
	return H(i, {
		gap: 6,
		style: u ? void 0 : { padding: 12 }
	}, u ? null : H(wn, { key: "scope" }), ee, ne, ...re ?? [], x, H(i, {
		key: "effect",
		gap: 2
	}, ...S), ae);
}
var Ln = Math.sqrt(85), Rn = 4096, zn = 8, Bn = 1.5;
function Vn(e) {
	let t = e.toPrecision(10);
	if (!t.includes("e")) return t.includes(".") ? t : `${t}.0`;
	let [n, r] = t.split("e");
	return `${n.includes(".") ? n : `${n}.0`}e${r}`;
}
var Z = Vn, Q = (e) => `vec3(${e.map(Z).join(", ")})`, Hn = (e) => `vec2(${e.map(Z).join(", ")})`, Un = (e) => `mat3(${[
	0,
	3,
	6,
	1,
	4,
	7,
	2,
	5,
	8
].map((t) => Z(e[t])).join(", ")})`, Wn = `
float chLStar(float Y) {
  float yh = pow(max(Y, 0.0), ${Z(a)});
  return ${Z(r)} * yh / (yh + ${Z(o)});
}
float chYOfLStar(float L) {
  return pow(${Z(o)} * L / (${Z(r)} - L), ${Z(s)});
}
float chSafeDiv(float d) { return d >= 0.0 ? max(${Z(b)}, d) : min(-${Z(b)}, d); }
vec3 chXyY(vec3 xyz) {
  xyz = max(xyz, 0.0);
  float s = xyz.x + xyz.y + xyz.z;
  return s > 0.0 ? vec3(xyz.xy / s, xyz.y) : vec3(${Z(n[0])}, ${Z(n[1])}, xyz.y);
}
vec3 chXyz(vec3 xyY) {
  if (xyY.y == 0.0) return vec3(0.0);
  return vec3(xyY.z * xyY.x / xyY.y, xyY.z, xyY.z * (1.0 - xyY.x - xyY.y) / xyY.y);
}
// Scene-linear RGB -> (J, C, hue turn in [0, 1)).
vec3 chJch(vec3 lin) {
  const mat3 toXyz = ${Un(e)};
  vec3 xyY = chXyY(toXyz * lin);
  vec3 uvd = ${Q(f)} * xyY.x + ${Q(p)} * xyY.y + ${Q(m)};
  vec2 uv = uvd.xy / chSafeDiv(uvd.z);
  vec2 uvs = ${Hn(h)} * uv / (abs(uv) + ${Hn(g)});
  vec2 p = vec2(${Z(_[0])} * uvs.x + ${Z(_[1])} * uvs.y,
                ${Z(_[2])} * uvs.x + ${Z(_[3])} * uvs.y);
  float L = chLStar(xyY.z);
  float C = ${Z(c)} * pow(L, ${Z(l)}) * pow(dot(p, p), ${Z(u)}) / ${Z(x)};
  float hue = (atan(p.y, p.x) + ${Z(Math.PI)}) / ${Z(2 * Math.PI)};
  return vec3(L / ${Z(x)}, C, hue);
}
// (J, C, hue turn) -> scene-linear RGB.
vec3 chRgb(vec3 jch) {
  const mat3 toRgb = ${Un(t)};
  float L = clamp(jch.x * ${Z(x)}, 0.0, ${Z(i)});
  float M = L != 0.0
    ? pow(jch.y * ${Z(x)} / (${Z(c)} * pow(L, ${Z(l)})), ${Z(d)})
    : 0.0;
  float H = jch.z * ${Z(2 * Math.PI)} - ${Z(Math.PI)};
  vec2 p = M * vec2(cos(H), sin(H));
  vec2 uvs = vec2(${Z(v[0])} * p.x + ${Z(v[1])} * p.y,
                  ${Z(v[2])} * p.x + ${Z(v[3])} * p.y);
  vec2 uv = -${Hn(g)} * uvs / (abs(uvs) - ${Hn(h)});
  vec3 xyD = ${Q(y)} * uv.x + ${Q(ee)} * uv.y + ${Q(te)};
  vec3 xyY = vec3(xyD.xy / chSafeDiv(xyD.z), chYOfLStar(L));
  return toRgb * chXyz(xyY);
}
float chAt(vec4 v, int i) { return i == 0 ? v.x : (i == 1 ? v.y : (i == 2 ? v.z : v.w)); }
float chWrap(float h) { return h - floor(h); }
// Pull toward the nearest node: (weighted hue shift, its Gaussian weight, winner).
// Names here, comments included, stay clear of the uniform keys the host rewrites.
vec3 chPull(float hue, vec4 nodeHues, int n, float zoneWidth) {
  if (n <= 0) return vec3(0.0);
  float sigma = zoneWidth * 0.5 / float(n);
  float inv2s2 = 1.0 / (2.0 * sigma * sigma);
  float maxW = 0.0;
  float diffW = 0.0;
  int win = 0;
  for (int i = 0; i < 4; i++) {
    if (i >= n) break;
    float node = chAt(nodeHues, i);
    float d = abs(hue - node);
    if (d > 0.5) d = 1.0 - d;
    float w = exp(-d * d * inv2s2);
    float diff = node - hue;
    if (diff > 0.5) diff -= 1.0; else if (diff < -0.5) diff += 1.0;
    if (w > maxW) { maxW = w; win = i; diffW = diff; }
  }
  return vec3(diffW * maxW, maxW, float(win));
}
// Add a (hue shift, saturation delta) correction to a pixel as a change in
// RGB, so what the UCS round trip of its JCH can't carry (channels below
// zero, light past its limit) passes through. Version 1 replaces the pixel.
vec3 chFinish(vec3 rgb, vec3 jch, float hueShift, float satDelta, float pull, float neutral) {
  float cutoff = neutral * neutral * neutral * ${Z(.03)};
  float cw = jch.y / (jch.y + cutoff + ${Z(1e-5)});
  float hue = chWrap(jch.z + hueShift * pull * cw);
  float C = max(jch.y * (1.0 + satDelta * cw), 0.0);
#if SL_PROCESS_VERSION >= 2
  return rgb + chRgb(vec3(jch.x, C, hue)) - chRgb(jch);
#else
  return chRgb(vec3(jch.x, C, hue));
#endif
}
`, Gn = "\n{\n  if (smoothing <= 0.0 && (pullStrength > 0.0 || any(notEqual(nodeSat, vec4(1.0))))) {\n    int n = int(nodeCount + 0.5);\n    vec3 jch = chJch(max(lin, 0.0));\n    vec3 pull = chPull(jch.z, nodes, n, pullWidth);\n    float satDelta = (chAt(nodeSat, int(pull.z)) - 1.0) * pull.y;\n    lin = chFinish(lin, jch, pull.x, satDelta, pullStrength, neutralProtection);\n  }\n}\n", Kn = {
	rule: {
		min: 0,
		max: 9,
		step: 1
	},
	anchorHue: {
		min: 0,
		max: 1,
		step: .001
	},
	customNodes: {
		min: 2,
		max: 4,
		step: 1
	},
	pullStrength: {
		min: 0,
		max: 1,
		step: .01
	},
	pullWidth: {
		min: .25,
		max: 4,
		step: .01
	},
	neutralProtection: {
		min: 0,
		max: 1,
		step: .01
	},
	smoothing: {
		min: 0,
		max: 2,
		step: .01
	}
}, qn = {
	rule: "harmony rule",
	anchorHue: "anchor hue",
	customHues: "custom node hues",
	customNodes: "nodes",
	nodeSat: "node saturation",
	pullStrength: "pull strength",
	pullWidth: "pull width",
	neutralProtection: "neutral protection",
	smoothing: "smoothing",
	nodes: "harmony nodes",
	nodeCount: "node count"
};
function Jn() {
	let e = E, { nodes: t, count: n } = M(e), r = [
		...t,
		0,
		0,
		0,
		0
	].slice(0, 4), i = {
		rule: e.rule,
		anchorHue: e.anchorHue,
		customHues: [...e.customHues],
		customNodes: e.customNodes,
		nodeSat: [...e.nodeSat],
		pullStrength: e.pullStrength,
		pullWidth: e.pullWidth,
		neutralProtection: e.neutralProtection,
		smoothing: e.smoothing,
		nodes: r,
		nodeCount: n
	};
	return Ze.map((e) => ({
		key: e,
		glslType: Array.isArray(i[e]) ? "vec4" : "float",
		default: i[e],
		range: Kn[e],
		label: qn[e]
	}));
}
function Yn() {
	return {
		id: Je,
		name: "Colour Harmony",
		phase: "scene-linear",
		priority: 80,
		glsl: Gn,
		helpers: Wn,
		uniforms: Jn(),
		presetScope: "global",
		dormantWhen: {
			pullStrength: 0,
			nodeSat: [
				1,
				1,
				1,
				1
			]
		},
		mask: { maskable: !0 }
	};
}
var Xn = "\n{\n  int n = int(nodeCount + 0.5);\n  vec3 jch = chJch(max(c, 0.0));\n  vec3 pull = chPull(jch.z, nodes, n, pullWidth);\n  float satDelta = (chAt(nodeSat, int(pull.z)) - 1.0) * pull.y;\n  c = vec3(pull.x, satDelta, 0.0);\n}\n", Zn = `
{
  int level = uPassIndex / 2;
  bool horizontal = (uPassIndex - 2 * level) == 0;
  float longEdge = max(1.0 / uTexel.x, 1.0 / uTexel.y);
#if SL_PROCESS_VERSION >= 2
  float sigma = blur * max(${Z(Bn)}, ${Z(zn)} * longEdge / max(uSourceSize.x, uSourceSize.y));
#else
  float sigma = blur * max(${Z(1.5)}, 8.0 * longEdge / ${Z(Rn)});
#endif
  float dil = sigma / ${Z(Ln)} * exp2(float(level));
  vec2 step = (horizontal ? vec2(uTexel.x, 0.0) : vec2(0.0, uTexel.y)) * dil;
  vec3 acc = 0.375 * c;
  for (int k = 1; k <= 2; k++) {
    float w = k == 1 ? 0.25 : 0.0625;
    acc += w * (readPrev(vUv + float(k) * step) + readPrev(vUv - float(k) * step));
  }
  c = acc;
}
`, Qn = "\n{\n  if (on > 0.5) {\n    vec3 jch = chJch(max(lin, 0.0));\n    lin = chFinish(lin, jch, stageResult.x, stageResult.y, pullStrength, neutralProtection);\n  }\n}\n", $ = (e, t) => ({
	key: e,
	glslType: t,
	default: t === "vec4" ? [
		0,
		0,
		0,
		0
	] : 0
}), $n = [
	$("nodes", "vec4"),
	$("nodeCount", "float"),
	$("nodeSat", "vec4"),
	$("pullWidth", "float")
], er = [$("blur", "float")], tr = [
	$("pullStrength", "float"),
	$("neutralProtection", "float"),
	$("on", "float")
];
function nr() {
	return {
		id: Ye,
		name: "Colour Harmony · smoothing",
		phase: "scene-linear",
		priority: 81,
		reads: "current",
		readsCurrentFrom: 2,
		glsl: Qn,
		helpers: Wn,
		uniforms: tr,
		passes: [{
			glsl: Xn,
			helpers: Wn,
			iterations: 1,
			uniforms: $n
		}, {
			glsl: Zn,
			iterations: 8,
			uniforms: er
		}],
		presetScope: "global",
		dormantWhen: { on: 0 },
		mask: { maskable: !0 }
	};
}
function rr() {
	return [Yn(), nr()];
}
//#endregion
//#region src/index.ts
var ir = `${N}.panel`, ar = null;
function or() {
	let e = V().stores.useDevelopStore.getState();
	e.setDynParams(B(e.paramBag, E)), e.commitEdit("Colour Harmony reset");
}
function sr(e) {
	_t(e), Jt();
	for (let t of rr()) e.registerProcessingStage(t);
	e.registerStylesheet({
		id: nn,
		css: rn(e.ui.tokens)
	}), e.registerPanel({
		id: ir,
		title: "Colour Harmony",
		component: In,
		defaultDock: {
			module: "develop",
			direction: "right",
			order: 7,
			width: 268
		},
		modules: ["develop"],
		onReset: or,
		mask: {
			component: In,
			owns: $e
		}
	}), e.registerSettings({
		title: "Colour Harmony",
		keywords: [
			"vectorscope",
			"harmony",
			"guides"
		],
		fields: [
			{
				key: J.scale,
				label: "Vectorscope scale",
				type: "select",
				default: "log",
				options: [{
					value: "log",
					label: "Logarithmic"
				}, {
					value: "linear",
					label: "Linear"
				}]
			},
			{
				key: J.guideWidth,
				label: "Guide width",
				hint: "Shift+scroll on the scope cycles this too.",
				type: "select",
				default: "normal",
				options: Y.map((e) => ({
					value: e,
					label: e[0].toUpperCase() + e.slice(1)
				}))
			},
			{
				key: J.dim,
				label: "Dim outside guides",
				hint: "How much of the plot shows outside the harmony sectors.",
				type: "number",
				default: At,
				min: 0,
				max: 1,
				step: .05
			},
			{
				key: J.densityShade,
				label: "Density shading",
				hint: "How the busiest parts of the plot stand out from the panel.",
				type: "select",
				default: "theme",
				options: [
					{
						value: "theme",
						label: "Follow the theme"
					},
					{
						value: "lighten",
						label: "Lighten"
					},
					{
						value: "darken",
						label: "Darken"
					}
				]
			}
		]
	}), ar = e.stores.useDevelopStore.subscribe((e, t) => {
		if (e.paramBag === t.paramBag) return;
		let n = lt(e.paramBag);
		n && e.setDynParams(n);
	});
}
function cr() {
	ar?.(), ar = null;
	try {
		let e = V();
		for (let t of rr()) e.unregisterProcessingStage(t.id);
		e.unregisterStylesheet(nn);
	} catch {}
}
//#endregion
export { sr as activate, cr as deactivate };

//# sourceMappingURL=index.js.map