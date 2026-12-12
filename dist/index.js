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
], ne = 117549435e-46;
function re(e) {
	let t = e ** +a;
	return r * t / (t + o);
}
function ie(e) {
	return (o * e / (r - e)) ** +s;
}
var b = re(1);
function x(e) {
	return e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4;
}
function S(e) {
	return e <= .0031308 ? 12.92 * e : 1.055 * e ** (1 / 2.4) - .055;
}
function ae(e, t) {
	return [
		e[0] * t[0] + e[1] * t[1] + e[2] * t[2],
		e[3] * t[0] + e[4] * t[1] + e[5] * t[2],
		e[6] * t[0] + e[7] * t[1] + e[8] * t[2]
	];
}
function oe(t) {
	return ae(e, t);
}
function se(e) {
	return ae(t, e);
}
function ce(e) {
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
function le(e) {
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
function ue(e) {
	return e >= 0 ? Math.max(ne, e) : Math.min(-117549435e-46, e);
}
function de(e) {
	let t = [
		0,
		0,
		0
	];
	for (let n = 0; n < 3; n++) t[n] = f[n] * e[0] + p[n] * e[1] + m[n];
	let n = ue(t[2]), r = t[0] / n, i = t[1] / n, a = h[0] * r / (Math.abs(r) + g[0]), o = h[1] * i / (Math.abs(i) + g[1]);
	return [_[0] * a + _[1] * o, _[2] * a + _[3] * o];
}
function fe(e) {
	let [t, n] = de(e), r = re(e[2]), i = t * t + n * n;
	return [
		r / b,
		c * r ** +l * i ** +u / b,
		Math.atan2(n, t)
	];
}
function pe(e) {
	let t = Math.min(Math.max(e[0] * b, 0), i), n = t === 0 ? 0 : (e[1] * b / (c * t ** +l)) ** d, r = n * Math.cos(e[2]), a = n * Math.sin(e[2]), o = v[0] * r + v[1] * a, s = v[2] * r + v[3] * a, u = -g[0] * o / (Math.abs(o) - h[0]), f = -g[1] * s / (Math.abs(s) - h[1]), p = [
		0,
		0,
		0
	];
	for (let e = 0; e < 3; e++) p[e] = y[e] * u + ee[e] * f + te[e];
	let m = ue(p[2]);
	return [
		p[0] / m,
		p[1] / m,
		ie(t)
	];
}
function me(e) {
	return fe(ce(oe(e)));
}
function he(e) {
	return se(le(pe(e)));
}
function ge(e) {
	return (e + Math.PI) / (2 * Math.PI);
}
function _e(e) {
	return e * 2 * Math.PI - Math.PI;
}
function ve(e) {
	let t = Math.max(e[0], e[1], e[2]), n = t - Math.min(e[0], e[1], e[2]), r;
	return r = e[0] === t ? (e[1] - e[2]) / n : e[1] === t ? 2 + (e[2] - e[0]) / n : 4 + (e[0] - e[1]) / n, r /= 6, r - Math.floor(r);
}
function ye(e) {
	let t = Math.max(e[0], e[1], e[2]), n = t - Math.min(e[0], e[1], e[2]);
	return Math.abs(t) > 1e-6 && Math.abs(n) > 1e-6 ? [
		ve(e),
		n,
		t
	] : [
		0,
		0,
		t
	];
}
function be(e, t, n) {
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
var xe = .65, Se = .85, C = (...e) => e.map((e) => e / 12), w = [
	{
		id: 0,
		label: "Monochromatic",
		sectors: C(0),
		lengths: [.8]
	},
	{
		id: 1,
		label: "Analogous",
		sectors: C(-1, 0, 1),
		lengths: [
			.5,
			.8,
			.5
		]
	},
	{
		id: 2,
		label: "Analogous complementary",
		sectors: C(-1, 0, 1, 6),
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
		sectors: C(0, 6),
		lengths: [.8, .5]
	},
	{
		id: 4,
		label: "Split complementary",
		sectors: C(0, 5, 7),
		lengths: [
			.8,
			.5,
			.5
		]
	},
	{
		id: 5,
		label: "Dyad",
		sectors: C(-1, 1),
		lengths: [.8, .8]
	},
	{
		id: 6,
		label: "Triad",
		sectors: C(0, 4, 8),
		lengths: [
			.8,
			.5,
			.5
		]
	},
	{
		id: 7,
		label: "Tetrad",
		sectors: C(-1, 1, 5, 7),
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
		sectors: C(0, 3, 6, 9),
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
], T = Object.freeze({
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
}), E = (e, t, n) => e < t ? t : e > n ? n : e;
function D(e) {
	return e %= 1, e < 0 ? e + 1 : e;
}
function Ce(e, t) {
	let n = w[e];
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
	let t = he(e);
	return [
		S(t[0]),
		S(t[1]),
		S(t[2])
	];
}
function De(e) {
	let t = _e(e), n = 0, r = 2;
	for (let e = 0; e < 16; e++) {
		let e = (n + r) * .5, i = Ee([
			xe,
			e,
			t
		]);
		i[0] >= 0 && i[1] >= 0 && i[2] >= 0 && i[0] <= 1 && i[1] <= 1 && i[2] <= 1 ? n = e : r = e;
	}
	return n;
}
function Oe(e, t) {
	let n = Ee([
		xe,
		t,
		_e(e)
	]);
	return [
		E(n[0], 0, 1),
		E(n[1], 0, 1),
		E(n[2], 0, 1)
	];
}
function ke(e) {
	return Oe(e, De(e) * Se);
}
function Ae(e) {
	let t = ke(e), [n] = ye([
		x(t[0]),
		x(t[1]),
		x(t[2])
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
var Ne = Me();
function Pe(e, t) {
	let n = D(t) * 720, r = Math.trunc(n) % 720, i = (r + 1) % 720;
	return je(e[r], e[i], n - Math.trunc(n));
}
function k(e) {
	return Pe(Ne.forward, e);
}
function Fe(e) {
	return Pe(Ne.inverse, e);
}
var Ie = (e, t) => {
	let n = t - e;
	return n > .5 ? n - 1 : n < -.5 ? n + 1 : n;
};
function Le(e) {
	let t = D(e);
	for (let e = 0; e < 720; e++) {
		let n = Ne.forward[e], r = Ie(n, Ne.forward[(e + 1) % 720]);
		if (r <= 0) continue;
		let i = Ie(n, t);
		if (i >= 0 && i <= r) return D((e + i / r) / 720);
	}
	return Fe(t);
}
function A(e) {
	let t = Math.round(k(e) * 360) % 360;
	return t < 0 ? t + 360 : t;
}
function j(e) {
	return A(e.anchorHue);
}
function M(e) {
	if (e.rule === 9) {
		let t = E(Math.round(e.customNodes), 1, 4), n = [];
		for (let r = 0; r < t; r++) n.push(e.customHues[r] ?? 0);
		return {
			nodes: n,
			count: t
		};
	}
	let t = Ce(e.rule, j(e)).map(Fe);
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
		customNodes: E(i, 2, 4)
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
		...T,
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
function L(e, t, n) {
	let r = e[t];
	return typeof r == "number" && Number.isFinite(r) ? r : n;
}
function et(e, t, n) {
	let r = e[t];
	return Array.isArray(r) && r.length === 4 && r.every((e) => typeof e == "number" && Number.isFinite(e)) ? [...r] : [...n];
}
var R = {
	pullStrength: [0, 1],
	pullWidth: [.25, 4],
	neutralProtection: [0, 1],
	smoothing: [0, 2],
	nodeSat: [0, 2]
}, z = (e, t, n, [r, i]) => I(L(e, t, n), r, i);
function B(e) {
	let t = T, [n, r] = R.nodeSat;
	return {
		rule: I(Math.round(L(e, P.rule, t.rule)), 0, 9),
		anchorHue: L(e, P.anchorHue, t.anchorHue),
		customHues: et(e, P.customHues, t.customHues),
		customNodes: I(Math.round(L(e, P.customNodes, t.customNodes)), 2, 4),
		nodeSat: et(e, P.nodeSat, t.nodeSat).map((e) => I(e, n, r)),
		pullStrength: z(e, P.pullStrength, t.pullStrength, R.pullStrength),
		pullWidth: z(e, P.pullWidth, t.pullWidth, R.pullWidth),
		neutralProtection: z(e, P.neutralProtection, t.neutralProtection, R.neutralProtection),
		smoothing: z(e, P.smoothing, t.smoothing, R.smoothing)
	};
}
function tt(e) {
	return e.smoothing > 0 && Ve(e);
}
var nt = [
	0,
	0,
	0,
	0
];
function rt(e) {
	let t = [...nt];
	for (let n = 0; n < e.length && n < 4; n++) t[n] = e[n];
	return t;
}
function V(e) {
	let { nodes: t, count: n } = M(e), r = rt(t), i = {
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
	}, a = tt(e);
	return i[F.nodes] = a ? [...r] : [...nt], i[F.nodeCount] = a ? n : 0, i[F.nodeSat] = a ? [...e.nodeSat] : [...nt], i[F.pullWidth] = a ? e.pullWidth : 0, i[F.blur] = a ? e.smoothing * Math.max(1, e.pullWidth) : 0, i[F.pullStrength] = a ? e.pullStrength : 0, i[F.neutralProtection] = a ? e.neutralProtection : 0, i[F.on] = +!!a, i;
}
function it(e, t) {
	let n = `${e}.`, r = {}, i = e === Je ? [P.nodes, P.nodeCount] : Object.values(F), a = V(B(t));
	for (let e of i) r[e.slice(n.length)] = a[e];
	return r;
}
var at = V(T);
function ot(e, t) {
	return t in e ? e[t] : at[t];
}
var st = (e, t) => Array.isArray(e) && Array.isArray(t) ? e.length === t.length && e.every((e, n) => e === t[n]) : e === t;
function H(e, t) {
	let n = V(t), r = {};
	for (let [t, i] of Object.entries(n)) st(ot(e, t), i) || (r[t] = i);
	if (Object.keys(r).length === 0) return r;
	for (let t of Qe) t in e || (r[t] = n[t]);
	return r;
}
function ct(e) {
	if (!Qe.some((t) => t in e)) return null;
	let t = H(e, B(e));
	return Object.keys(t).length === 0 ? null : t;
}
//#endregion
//#region src/colour.ts
var lt = .01;
function ut(e) {
	let [t, n, r] = ke(Fe(e / 360));
	return [
		t,
		n,
		r
	];
}
var dt = (e) => me([
	x(e[0]),
	x(e[1]),
	x(e[2])
]);
function ft(e) {
	return dt(e)[1] > lt;
}
function pt(e, t) {
	let [, n, r] = dt(e);
	return n > lt ? k(ge(r)) * 360 : t;
}
var mt = V({
	...T,
	pullStrength: 0,
	nodeSat: [
		1,
		1,
		1,
		1
	]
}), ht = null;
function gt(e) {
	ht = e;
}
function U() {
	if (!ht) throw Error("[colour-harmony] api() called before activate()");
	return ht;
}
function W(e, t, ...n) {
	return U().react.createElement(e, t, ...n);
}
//#endregion
//#region src/ryb.ts
var _t = [
	0,
	1 / 6,
	2 / 6,
	3 / 6,
	4 / 6,
	5 / 6,
	1
], vt = [
	0,
	1 / 3,
	.472217,
	.611105,
	.715271,
	5 / 6,
	1
], yt = [
	0,
	.083333,
	.166667,
	.383838,
	.586575,
	.833333,
	1
];
function bt(e, t) {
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
var xt = bt(_t, vt), St = bt(_t, yt), Ct = (e) => e - Math.floor(e);
function wt(e) {
	return xt(Ct(e));
}
function Tt(e) {
	return St(Ct(e));
}
var Et = {
	normal: .5 / 12,
	large: .75 / 12,
	narrow: .25 / 12,
	line: 0
}, Dt = .8, Ot = 1 / 30, kt = .7, At = .25;
function jt(e) {
	return (e + At) * 2 * Math.PI;
}
function Mt(e) {
	let t = e / (2 * Math.PI) - At;
	return t - Math.floor(t);
}
function Nt(e, t) {
	return Math.log1p(29 * e / t) / Math.log(30) * t;
}
function Pt(e) {
	let [t, n] = ye(e);
	return n <= 0 ? [0, 0] : [wt(t), n];
}
function Ft(e, t, n) {
	if (t <= 0) return [0, 0];
	let r = jt(e), i = n === "log" ? Nt(t, 1) : t;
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
		radius: Dt
	}));
}
function Rt(e, t, n) {
	let r = w[e];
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
	for (let n = 0; n < e; n++) t.push(be(Tt(n / e), 1, 1));
	return t;
}
function Ht(e, t) {
	return Ot * e * e / Math.max(1, t);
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
	return n <= 0 ? 0 : n >= 1 ? 1 : S(n);
}
//#endregion
//#region src/store.ts
var qt = null;
function Jt() {
	qt = U().stores.create((e) => ({
		sample: null,
		setSample: (t) => e({ sample: t }),
		leftCustom: null
	}));
}
function G() {
	if (!qt) throw Error("[colour-harmony] store() called before activate()");
	return qt;
}
function Yt(e, t) {
	let n = G();
	n.setState({ leftCustom: Be(e, t, n.getState().leftCustom) });
}
function Xt(e, t) {
	let n = ze(e, t, G().getState().leftCustom);
	return Yt(e, n), n;
}
var Zt = /* @__PURE__ */ new Float32Array(256);
for (let e = 0; e < 256; e++) Zt[e] = x(e / 255);
function Qt(e, t, n) {
	let r = t * n, i = new Float32Array(r * 2), a = /* @__PURE__ */ new Float32Array(360);
	for (let t = 0; t < r; t++) {
		let n = Zt[e[t * 4]], r = Zt[e[t * 4 + 1]], o = Zt[e[t * 4 + 2]], [s, c] = Pt([
			n,
			r,
			o
		]);
		i[t * 2] = s, i[t * 2 + 1] = c;
		let [, l, u] = me([
			n,
			r,
			o
		]);
		l > .01 && (a[Math.floor(ge(u) * 360) % 360] += l);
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
function $t(e) {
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
function en(e) {
	let t = e.throttleMs ?? 150, n = !1, r = !1, i = !1, a = null, o = -Infinity, s = () => {
		a = null;
		let t = e.develop.getState();
		!n && t.photoId && (r = !0, o = Date.now(), e.capture(t.previewParams ?? t.params).then((t) => {
			let r = n ? null : e.readback(t);
			t.close?.(), !n && e.publish(r ? Qt(r.data, r.width, r.height) : null);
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
function tn() {
	let e = U();
	return en({
		develop: e.stores.useDevelopStore,
		capture: (t) => e.develop.captureFrame(t),
		readback: $t,
		publish: (e) => G().getState().setSample(e)
	});
}
async function nn() {
	let e = U(), t = e.stores.useDevelopStore.getState();
	if (!t.photoId) return null;
	let n = await e.develop.captureFrame(t.previewParams ?? t.params, { paramBag: mt }), r = $t(n);
	return n.close?.(), r ? Qt(r.data, r.width, r.height) : null;
}
//#endregion
//#region src/styles.ts
var q = {
	count: `${N}-count`,
	readout: `${N}-readout`
}, rn = `${N}.styles`;
function an(e) {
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
], on = 300, X = 48, sn = 3, cn = 8, ln = 3, un = 360, dn = .45, fn = "Scroll to rotate the harmony by 15° · Ctrl+scroll for 1° · Shift+scroll changes the guide width · Alt+scroll cycles the rule";
function pn() {
	let e = U().settings, t = e.get(J.scale, "log"), n = e.get(J.guideWidth, "normal"), r = e.get(J.dim, kt), i = e.get(J.densityShade, "theme");
	return {
		scale: t === "linear" ? "linear" : "log",
		guideWidth: Y.includes(n) ? n : "normal",
		dim: typeof r == "number" && Number.isFinite(r) ? Math.min(1, Math.max(0, r)) : kt,
		densityShade: Ut.includes(i) ? i : "theme"
	};
}
var mn = (e, t = 1) => `rgba(${Math.round(e[0] * 255)}, ${Math.round(e[1] * 255)}, ${Math.round(e[2] * 255)}, ${t})`, hn = Vt(X), gn = Vt(un);
function _n(e) {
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
function vn(e, t, n, r, i) {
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
		let a = Kt(r, l), o = Mt(Math.atan2(c - e, t - c)), u = gn[Math.floor(o * un) % un], f = dn * a, p = (e * n + t) * 4;
		d[p] = Math.round(255 * (u[0] * (1 - f) + i * f)), d[p + 1] = Math.round(255 * (u[1] * (1 - f) + i * f)), d[p + 2] = Math.round(255 * (u[2] * (1 - f) + i * f)), d[p + 3] = Math.round(255 * a);
	}
	return o.putImageData(u, 0, 0), a;
}
function yn(e, t) {
	return e.rule === 9 ? Lt(e.customHues.slice(0, e.customNodes).map(k), t) : Rt(e.rule, j(e), t);
}
function bn(e, t, n, r, i, a) {
	e.beginPath();
	for (let o of t) {
		let t = i * (a === "log" ? Nt(o.radius, 1) : o.radius);
		e.moveTo(n, r), e.arc(n, r, t, -jt(o.a0), -jt(o.a1), !0), e.closePath();
	}
}
function xn(e, t, n, r, i, a = null) {
	if (r) return ze(e, Bt(w.length, e.rule, i), a);
	if (e.rule === 9) {
		let r = n ? 1 / 360 : 15 / 360;
		return {
			...e,
			customHues: e.customHues.map((n, i) => i < e.customNodes ? Le(D(k(n) + t * r)) : n)
		};
	}
	let o = zt(n ? "fine" : "coarse", j(e), t);
	return {
		...e,
		anchorHue: Le(o / 360)
	};
}
function Sn(e, t = (e) => e) {
	if (e.rule === 9) return e.customHues.slice(0, e.customNodes).map((e) => `${A(e)}°`).join(" ");
	let n = w[e.rule];
	return `${j(e)}° ${n ? t(n.label) : ""}`;
}
function Cn(e) {
	return e ? "Colour Harmony rule" : "Colour Harmony rotate";
}
function wn(e, t) {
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
function Tn() {
	let { useEffect: e, useRef: t, useState: n } = U().react, r = U().stores.useDevelopStore, i = U().i18n.useT(), a = G()((e) => e.sample), o = r((e) => e.paramBag), s = U().stores.useThemeStore((e) => e.activeId), c = U().stores.useSettings((e) => e.colorOverrides), [l, u] = n(240), [d, f] = n(0), p = t(null), m = t(null), h = t(null), g = t(null);
	g.current ??= wn((e) => void r.getState().commitEdit(e), on), e(() => tn(), []), e(() => U().settings.onChange(() => f((e) => e + 1)), []), e(() => {
		let e = p.current;
		if (!e) return;
		let t = new ResizeObserver((e) => {
			let t = e[0].contentRect.width;
			t > 0 && u(Math.round(t));
		});
		return t.observe(e), () => t.disconnect();
	}, []), e(() => () => g.current?.flush(), []), e(() => {
		let e = m.current;
		if (!e) return;
		let t = (e) => {
			e.preventDefault();
			let t = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? -e.deltaX : e.deltaY, n = t > 0 ? 1 : t < 0 ? -1 : 0;
			if (n === 0) return;
			if (e.shiftKey) {
				let e = pn(), t = Y[Bt(Y.length, Y.indexOf(e.guideWidth), n)];
				U().settings.set(J.guideWidth, t), f((e) => e + 1);
				return;
			}
			let i = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) > 0 ? 1 : -1, a = r.getState();
			if (!a.photoId) return;
			let o = B(a.paramBag), s = xn(o, n, e.ctrlKey, e.altKey, i, G().getState().leftCustom);
			e.altKey && Yt(o, s), a.setDynParams(H(a.paramBag, s)), g.current?.push(Cn(e.altKey));
		};
		return e.addEventListener("wheel", t, { passive: !1 }), () => e.removeEventListener("wheel", t);
	}, []), e(() => {
		let e = m.current;
		if (!e) return;
		let t = window.devicePixelRatio || 1, n = l;
		e.width = Math.round(n * t), e.height = Math.round(n * t);
		let r = e.getContext("2d");
		if (!r) return;
		r.setTransform(t, 0, 0, t, 0, 0), r.clearRect(0, 0, n, n);
		let i = pn(), s = B(o), { ink: c, faint: u, dark: d } = _n(e), f = n / 2, p = n / 2, g = n / 2 - cn;
		if (g <= 4) return;
		let _ = r.createConicGradient(0, f, p);
		for (let e = 0; e <= X; e++) {
			let t = Mt(-e / X * 2 * Math.PI);
			_.addColorStop(e / X, mn(hn[Math.round(t * X) % X], .85));
		}
		r.lineWidth = sn, r.strokeStyle = _, r.beginPath(), r.arc(f, p, g, 0, 2 * Math.PI), r.stroke();
		for (let e = 0; e < 6; e++) {
			let t = jt(e / 6);
			r.beginPath(), r.arc(f + g * Math.cos(t), p - g * Math.sin(t), ln, 0, 2 * Math.PI), r.fillStyle = mn(hn[e * X / 6]), r.fill(), r.lineWidth = 1, r.strokeStyle = u, r.stroke();
		}
		let v = Et[i.guideWidth], y = yn(s, v);
		if (a) {
			let e = Wt(i.densityShade, d), o = {
				sample: a,
				scale: i.scale,
				sizePx: Math.round(n * t),
				lift: e
			}, s = h.current;
			(!s || !Gt(s, o)) && (s = {
				...o,
				canvas: vn(a, i.scale, o.sizePx, g * t, e)
			}, h.current = s);
			let c = s.canvas, l = v > 0 && y.length > 0;
			r.save(), r.globalAlpha = l ? i.dim : 1, r.drawImage(c, 0, 0, n, n), r.restore(), l && (r.save(), bn(r, y, f, p, g, i.scale), r.clip(), r.drawImage(c, 0, 0, n, n), r.restore());
		} else h.current = null;
		y.length > 0 && (bn(r, y, f, p, g, i.scale), r.lineWidth = 1, r.strokeStyle = c, r.stroke());
	}, [
		a,
		o,
		l,
		d,
		s,
		c
	]);
	let _ = Sn(B(o), i), v = {
		width: l,
		height: l,
		display: "block",
		borderRadius: 4,
		background: U().ui.tokens.surface0,
		touchAction: "none"
	};
	return W("div", {
		ref: p,
		style: { width: "100%" }
	}, W("canvas", {
		ref: m,
		style: v,
		title: i(fn)
	}), W("div", {
		className: q.readout,
		title: _
	}, _));
}
//#endregion
//#region src/Panel.ts
var En = .85, Dn = (e) => `rgb(${Math.round(e[0] * 255)}, ${Math.round(e[1] * 255)}, ${Math.round(e[2] * 255)})`, On = null;
function kn() {
	return On ??= U().ui.gradients.sample((e) => ut(e * 360), 25), On;
}
var An = /* @__PURE__ */ new Map();
function jn(e) {
	let t = Math.round(e * 1e3), n = An.get(t);
	if (n) return n;
	let r = De(e), i = r * En, a = U().ui.gradients.sample((t) => Oe(e, t <= .5 ? t * 2 * i : i + (t - .5) * 2 * (r - i)), 9);
	return An.set(t, a), a;
}
var Mn = 1, Nn = (e, t, n, r) => {
	let i = Math.round(e / t) * t;
	return Number((i < n ? n : i > r ? r : i).toFixed(4));
}, Pn = (e) => (e % 360 + 360) % 360, Fn = (e) => Le(Pn(e) / 360), In = j(T);
function Ln() {
	let { Slider: e } = U().components, { Button: t, Select: n, Row: r, Stack: i, Section: a, ColourField: o, notify: s, tokens: c } = U().ui, l = U().develop.useParamScope(), u = U().i18n.useT(), d = l.maskId !== null, f = G()((e) => e.sample), p = B(l.getParams()), m = p.rule === 9, h = M(p), g = () => B(l.getParams()), _ = (e) => {
		let t = H(l.getParams(), e);
		Object.keys(t).length > 0 && l.setParams(t);
	}, v = (e, t) => l.commit(`Colour Harmony ${e}`, t ? { detail: t } : void 0), y = ({ label: t, shown: n, history: r, value: i, range: [a, o], step: s, defaultValue: c, update: l, trackBackground: d, detail: f }) => W(e, {
		key: t,
		label: n ?? u(t),
		value: Nn(i, s, a, o),
		min: a,
		max: o,
		step: s,
		defaultValue: c,
		trackBackground: d,
		onChange: (e) => _(l(g(), Nn(e, s, a, o))),
		onCommit: () => v((r ?? t).toLowerCase(), f?.(g()))
	}), ee = (e, t) => W("div", {
		key: t,
		style: {
			width: 22,
			height: 22,
			flex: "0 0 auto",
			borderRadius: 4,
			background: Dn(ke(e)),
			border: `1px solid ${c.border}`
		}
	}), te = W(r, {
		key: "rule",
		gap: 6
	}, W("div", { style: {
		flex: "1 1 auto",
		minWidth: 0
	} }, W(n, {
		value: String(p.rule),
		ariaLabel: u("Harmony rule"),
		options: w.map((e) => ({
			value: String(e.id),
			label: u(e.label)
		})),
		onChange: (e) => {
			_(Xt(g(), Number(e))), v("rule", w[Number(e)].label);
		}
	})), d ? null : W(t, {
		size: "sm",
		disabled: !f,
		title: u("Infer from the image: score every rule and anchor against the image's hue distribution and pick the palette it already covers best"),
		onClick: async () => {
			let e = await nn().catch(() => null);
			if (!e) return;
			let t = Ue(e.histogram), n = g(), r = {
				...n,
				rule: t.rule,
				anchorHue: t.anchor
			};
			(r.rule !== n.rule || j(r) !== j(n)) && (_(r), v("infer", `${w[r.rule].label} · anchor ${j(r)}°`));
		}
	}, u("Infer"))), ne = (e, t, n, r, i, a) => y({
		detail: (t) => `${e} ${a(t)}°`,
		label: e,
		shown: t,
		value: n,
		range: [0, 360],
		step: Mn,
		defaultValue: r,
		update: (e, t) => i(e, Fn(t)),
		trackBackground: kn()
	}), re = (e, t, n, r, a, c, l, d, f) => {
		let p = k(a) * 360;
		return W(i, {
			key: e,
			gap: 2
		}, W(o, {
			label: t,
			hue: p,
			title: u("Click to choose the hue; the eyedropper takes it from the image"),
			toRgb: (e) => ut(e),
			fromRgb: (e) => (ft(e) || s({
				message: u("That colour is too close to grey to have a hue, so the hue is unchanged."),
				tone: "info"
			}), {
				hue: pt(e, p),
				saturation: 100,
				lightness: 50
			}),
			pick: { paramBag: mt },
			onChange: (e) => _(d(g(), Fn(e.hue))),
			onCommit: () => v(n.toLowerCase(), `${n} ${f(g())}°`)
		}), ne(n, r, c, l, d, f));
	}, ie = m ? null : re("anchor", u("Anchor"), "Anchor hue", u("Anchor hue"), p.anchorHue, j(p), In, (e, t) => ({
		...e,
		anchorHue: t
	}), j), b = m ? [y({
		label: "Nodes",
		value: p.customNodes,
		range: [2, 4],
		step: 1,
		defaultValue: T.customNodes,
		update: (e, t) => ({
			...e,
			customNodes: Math.round(t)
		})
	}), ...p.customHues.slice(0, p.customNodes).map((e, t) => re(`custom-${t}`, u("Colour {number}", { number: t + 1 }), `Hue ${t + 1}`, u("Hue {number}", { number: t + 1 }), e, A(e), A(T.customHues[t]), (e, n) => ({
		...e,
		customHues: e.customHues.map((e, r) => r === t ? n : e)
	}), (e) => A(e.customHues[t])))] : null, x = m ? null : W(r, {
		key: "swatches",
		gap: 6
	}, ...h.nodes.map((e, t) => ee(e, `node-${t}`)), W("span", { className: q.count }, u("{count} nodes", { count: h.count }))), S = [
		y({
			label: "Pull strength",
			value: p.pullStrength,
			range: R.pullStrength,
			step: .01,
			defaultValue: T.pullStrength,
			update: (e, t) => ({
				...e,
				pullStrength: t
			})
		}),
		y({
			label: "Pull width",
			value: p.pullWidth,
			range: R.pullWidth,
			step: .01,
			defaultValue: T.pullWidth,
			update: (e, t) => ({
				...e,
				pullWidth: t
			})
		}),
		y({
			label: "Neutrals",
			history: "neutral protection",
			value: p.neutralProtection,
			range: R.neutralProtection,
			step: .01,
			defaultValue: T.neutralProtection,
			update: (e, t) => ({
				...e,
				neutralProtection: t
			})
		}),
		y({
			label: "Smoothing",
			value: p.smoothing,
			range: R.smoothing,
			step: .01,
			defaultValue: T.smoothing,
			update: (e, t) => ({
				...e,
				smoothing: t
			})
		})
	], [ae, oe] = R.nodeSat, se = W(a, {
		key: "saturation",
		title: u("Saturation")
	}, W(i, { gap: 2 }, ...h.nodes.map((e, t) => y({
		label: `Node ${t + 1}`,
		shown: u("Node {number}", { number: t + 1 }),
		history: `node ${t + 1} saturation`,
		value: p.nodeSat[t] * 100,
		range: [ae * 100, oe * 100],
		step: 1,
		defaultValue: 100,
		update: (e, n) => ({
			...e,
			nodeSat: e.nodeSat.map((e, r) => r === t ? n / 100 : e)
		}),
		trackBackground: jn(e)
	}))));
	return W(i, {
		gap: 6,
		style: d ? void 0 : { padding: 12 }
	}, d ? null : W(Tn, { key: "scope" }), te, ie, ...b ?? [], x, W(i, {
		key: "effect",
		gap: 2
	}, ...S), se);
}
var Rn = Math.sqrt(85), zn = 4096, Bn = 8, Vn = 1.5;
function Hn(e) {
	let t = e.toPrecision(10);
	if (!t.includes("e")) return t.includes(".") ? t : `${t}.0`;
	let [n, r] = t.split("e");
	return `${n.includes(".") ? n : `${n}.0`}e${r}`;
}
var Z = Hn, Q = (e) => `vec3(${e.map(Z).join(", ")})`, Un = (e) => `vec2(${e.map(Z).join(", ")})`, Wn = (e) => `mat3(${[
	0,
	3,
	6,
	1,
	4,
	7,
	2,
	5,
	8
].map((t) => Z(e[t])).join(", ")})`, Gn = `
float chLStar(float Y) {
  float yh = pow(max(Y, 0.0), ${Z(a)});
  return ${Z(r)} * yh / (yh + ${Z(o)});
}
float chYOfLStar(float L) {
  return pow(${Z(o)} * L / (${Z(r)} - L), ${Z(s)});
}
float chSafeDiv(float d) { return d >= 0.0 ? max(${Z(ne)}, d) : min(-${Z(ne)}, d); }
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
  const mat3 toXyz = ${Wn(e)};
  vec3 xyY = chXyY(toXyz * lin);
  vec3 uvd = ${Q(f)} * xyY.x + ${Q(p)} * xyY.y + ${Q(m)};
  vec2 uv = uvd.xy / chSafeDiv(uvd.z);
  vec2 uvs = ${Un(h)} * uv / (abs(uv) + ${Un(g)});
  vec2 p = vec2(${Z(_[0])} * uvs.x + ${Z(_[1])} * uvs.y,
                ${Z(_[2])} * uvs.x + ${Z(_[3])} * uvs.y);
  float L = chLStar(xyY.z);
  float C = ${Z(c)} * pow(L, ${Z(l)}) * pow(dot(p, p), ${Z(u)}) / ${Z(b)};
  float hue = (atan(p.y, p.x) + ${Z(Math.PI)}) / ${Z(2 * Math.PI)};
  return vec3(L / ${Z(b)}, C, hue);
}
// (J, C, hue turn) -> scene-linear RGB.
vec3 chRgb(vec3 jch) {
  const mat3 toRgb = ${Wn(t)};
  float L = clamp(jch.x * ${Z(b)}, 0.0, ${Z(i)});
  float M = L != 0.0
    ? pow(jch.y * ${Z(b)} / (${Z(c)} * pow(L, ${Z(l)})), ${Z(d)})
    : 0.0;
  float H = jch.z * ${Z(2 * Math.PI)} - ${Z(Math.PI)};
  vec2 p = M * vec2(cos(H), sin(H));
  vec2 uvs = vec2(${Z(v[0])} * p.x + ${Z(v[1])} * p.y,
                  ${Z(v[2])} * p.x + ${Z(v[3])} * p.y);
  vec2 uv = -${Un(g)} * uvs / (abs(uvs) - ${Un(h)});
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
`, Kn = "\n{\n  if (smoothing <= 0.0 && (pullStrength > 0.0 || any(notEqual(nodeSat, vec4(1.0))))) {\n    int n = int(nodeCount + 0.5);\n    vec3 jch = chJch(max(lin, 0.0));\n    vec3 pull = chPull(jch.z, nodes, n, pullWidth);\n    float satDelta = (chAt(nodeSat, int(pull.z)) - 1.0) * pull.y;\n    lin = chFinish(lin, jch, pull.x, satDelta, pullStrength, neutralProtection);\n  }\n}\n", qn = {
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
}, Jn = {
	rule: { options: w.map((e) => e.label) },
	nodeSat: {
		scale: 100,
		decimals: 0
	}
}, Yn = /* @__PURE__ */ new Set(["nodes", "nodeCount"]), Xn = {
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
function Zn() {
	let e = T, { nodes: t, count: n } = M(e), r = [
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
		range: qn[e],
		label: Xn[e],
		...Jn[e] ? { display: Jn[e] } : {},
		...Yn.has(e) ? { computed: !0 } : {}
	}));
}
function Qn() {
	return {
		id: Je,
		name: "Colour Harmony",
		phase: "scene-linear",
		priority: 80,
		glsl: Kn,
		helpers: Gn,
		uniforms: Zn(),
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
		mask: { maskable: !0 },
		computeUniforms: ({ paramBag: e }) => it(Je, e)
	};
}
var $n = "\n{\n  int n = int(nodeCount + 0.5);\n  vec3 jch = chJch(max(c, 0.0));\n  vec3 pull = chPull(jch.z, nodes, n, pullWidth);\n  float satDelta = (chAt(nodeSat, int(pull.z)) - 1.0) * pull.y;\n  c = vec3(pull.x, satDelta, 0.0);\n}\n", er = `
{
  int level = uPassIndex / 2;
  bool horizontal = (uPassIndex - 2 * level) == 0;
  float longEdge = max(1.0 / uTexel.x, 1.0 / uTexel.y);
#if SL_PROCESS_VERSION >= 2
  float sigma = blur * max(${Z(Vn)}, ${Z(Bn)} * longEdge / max(uSourceSize.x, uSourceSize.y));
#else
  float sigma = blur * max(${Z(1.5)}, 8.0 * longEdge / ${Z(zn)});
#endif
  float dil = sigma / ${Z(Rn)} * exp2(float(level));
  vec2 step = (horizontal ? vec2(uTexel.x, 0.0) : vec2(0.0, uTexel.y)) * dil;
  vec3 acc = 0.375 * c;
  for (int k = 1; k <= 2; k++) {
    float w = k == 1 ? 0.25 : 0.0625;
    acc += w * (readPrev(vUv + float(k) * step) + readPrev(vUv - float(k) * step));
  }
  c = acc;
}
`, tr = "\n{\n  if (on > 0.5) {\n    vec3 jch = chJch(max(lin, 0.0));\n    lin = chFinish(lin, jch, stageResult.x, stageResult.y, pullStrength, neutralProtection);\n  }\n}\n", $ = (e, t) => ({
	key: e,
	glslType: t,
	default: t === "vec4" ? [
		0,
		0,
		0,
		0
	] : 0,
	computed: !0
}), nr = [
	$("nodes", "vec4"),
	$("nodeCount", "float"),
	$("nodeSat", "vec4"),
	$("pullWidth", "float")
], rr = [$("blur", "float")], ir = [
	$("pullStrength", "float"),
	$("neutralProtection", "float"),
	$("on", "float")
];
function ar() {
	return {
		id: Ye,
		name: "Colour Harmony · smoothing",
		phase: "scene-linear",
		priority: 81,
		reads: "current",
		readsCurrentFrom: 2,
		glsl: tr,
		helpers: Gn,
		uniforms: ir,
		passes: [{
			glsl: $n,
			helpers: Gn,
			iterations: 1,
			uniforms: nr
		}, {
			glsl: er,
			iterations: 8,
			uniforms: rr
		}],
		presetScope: "global",
		dormantWhen: { on: 0 },
		mask: { maskable: !0 },
		computeUniforms: ({ paramBag: e }) => it(Ye, e)
	};
}
function or() {
	return [Qn(), ar()];
}
//#endregion
//#region src/index.ts
var sr = `${N}.panel`, cr = null;
function lr() {
	let e = U().stores.useDevelopStore.getState();
	e.setDynParams(H(e.paramBag, T)), e.commitEdit("Colour Harmony reset", { detail: "All settings" });
}
function ur(e) {
	gt(e), Jt();
	for (let t of or()) e.registerProcessingStage(t);
	e.registerStylesheet({
		id: rn,
		css: an(e.ui.tokens)
	}), e.registerPanel({
		id: sr,
		title: "Colour Harmony",
		component: Ln,
		defaultDock: {
			module: "develop",
			direction: "right",
			order: 7,
			width: 268
		},
		modules: ["develop"],
		onReset: lr,
		mask: {
			component: Ln,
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
				default: kt,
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
	}), cr = e.stores.useDevelopStore.subscribe((e, t) => {
		if (e.paramBag === t.paramBag) return;
		let n = ct(e.paramBag);
		n && e.setDynParams(n);
	});
}
function dr() {
	cr?.(), cr = null;
	try {
		let e = U();
		for (let t of or()) e.unregisterProcessingStage(t.id);
		e.unregisterStylesheet(rn);
	} catch {}
}
//#endregion
export { ur as activate, dr as deactivate };

//# sourceMappingURL=index.js.map