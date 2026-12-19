// Zone — API unique (Vercel Function) : sauvegardes des joueurs, escouades, ligue, vue parent.
// Base : Upstash Redis via la Marketplace Vercel (variables KV_REST_API_URL / KV_REST_API_TOKEN).
// Aucune donnée personnelle : un identifiant aléatoire, un pseudo et des scores.
import { Redis } from '@upstash/redis';
import crypto from 'node:crypto';

const CLASSES = ['4e', '2nde'];
const LIEUX = ['arene', 'labo', 'obs', 'centrale', 'marche', 'coffre', 'tour'];
const MAX_STATE = 60000;           // octets JSON par sauvegarde
const ACTIVE_DAYS = 60;            // un joueur inactif depuis 60 jours sort de la ligue
const RATE = 90;                   // requêtes d'écriture par minute et par joueur

const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const okId = s => typeof s === 'string' && /^[0-9a-f-]{36}$/.test(s);
const okTok = s => typeof s === 'string' && /^[0-9a-f-]{40,100}$/.test(s);
const int = (x, lo, hi) => { const n = Math.round(Number(x)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo; };
const txt = (s, max) => String(s ?? '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, max);

function cleanPub(p) {
  if (!p || typeof p !== 'object') return null;
  const pseudo = txt(p.pseudo, 18);
  if (!pseudo || !CLASSES.includes(p.classe)) return null;
  const wk = p.wk && typeof p.wk === 'object' && /^\d{4}-S\d{2}$/.test(String(p.wk.id))
    ? { id: String(p.wk.id), xp: int(p.wk.xp, 0, 1e6), walls: int(p.wk.walls, 0, 1e5), missions: int(p.wk.missions, 0, 1e4) } : null;
  const l = p.last && typeof p.last === 'object' && LIEUX.includes(p.last.lieu) && ['build', 'mission'].includes(p.last.kind)
    ? { kind: p.last.kind, lieu: p.last.lieu, walls: int(p.last.walls, 0, 500), ok: int(p.last.ok, 0, 8), at: int(p.last.at, 0, Date.now() + 6e4), beat: txt(p.last.beat, 18) } : null;
  return {
    pseudo, classe: p.classe, lv: int(p.lv, 1, 30),
    outfit: /^[a-z0-9]{1,12}$/.test(String(p.outfit)) ? String(p.outfit) : 'base',
    code: /^[A-Z0-9]{5}$/.test(String(p.code)) ? String(p.code) : '',
    squadName: txt(p.squadName, 20), wk, last: l, at: Date.now()
  };
}

function sameKey(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export function makeHandler(getRedis) {
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    const send = (code, body) => res.status(code).json(body);
    try {
      const redis = getRedis();
      const body = req.method === 'POST' ? (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {})) : {};
      const q = req.query || {};
      const action = req.method === 'POST' ? body.action : q.action;

      if (action === 'crew' && req.method === 'GET') {
        const ids = (await redis.smembers('crew')).filter(okId).slice(0, 500);
        if (!ids.length) return send(200, { crew: [] });
        const vals = await redis.mget(...ids.map(i => 'c:' + i));
        const limit = Date.now() - ACTIVE_DAYS * 864e5;
        const crew = ids.map((id, i) => (vals[i] && vals[i].at > limit ? { id, ...vals[i] } : null)).filter(Boolean);
        return send(200, { crew });
      }

      if (action === 'load' && req.method === 'GET') {
        if (!okId(q.id) || !okTok(q.token)) return send(400, { error: 'bad_request' });
        const rec = await redis.get('p:' + q.id);
        if (!rec) return send(200, { state: null });
        if (rec.t !== sha(q.token)) return send(403, { error: 'forbidden' });
        return send(200, { state: rec.s });
      }

      if (action === 'save' && req.method === 'POST') {
        const { id, token, state, pub } = body;
        if (!okId(id) || !okTok(token) || !state || typeof state !== 'object') return send(400, { error: 'bad_request' });
        if (JSON.stringify(state).length > MAX_STATE) return send(413, { error: 'too_large' });
        const rl = 'rl:' + id, n = await redis.incr(rl);
        if (n === 1) await redis.expire(rl, 60);
        if (n > RATE) return send(429, { error: 'slow_down' });
        const rec = await redis.get('p:' + id);
        if (rec && rec.t !== sha(token)) return send(403, { error: 'forbidden' });
        await redis.set('p:' + id, { t: sha(token), s: state });
        const p = cleanPub(pub);
        if (p) { await redis.set('c:' + id, p); await redis.sadd('crew', id); }
        return send(200, { ok: true });
      }

      if (action === 'admin' && req.method === 'GET') {
        const key = process.env.ZONE_ADMIN_KEY;
        if (!key || !sameKey(req.headers['x-admin-key'] || '', key)) return send(403, { error: 'forbidden' });
        const ids = (await redis.smembers('crew')).filter(okId).slice(0, 500);
        if (!ids.length) return send(200, { players: [] });
        const vals = await redis.mget(...ids.map(i => 'p:' + i));
        const players = ids.map((id, i) => {
          const s = vals[i] && vals[i].s; if (!s) return null;
          return { id, pseudo: txt(s.pseudo, 18), classe: s.classe, xp: int(s.xp, 0, 1e7), stats: s.stats || {}, days: s.days || {} };
        }).filter(Boolean);
        return send(200, { players });
      }

      return send(400, { error: 'unknown_action' });
    } catch (e) {
      return send(500, { error: 'server' });
    }
  };
}

let client = null;
export default makeHandler(() => (client = client || Redis.fromEnv()));
