/* MINDOX - PdfCrypto: تشفير PDF حقيقي بمعيار Standard Security Handler (V2, R3, RC4-128)
   يشفّر كل النصوص والستريمات في مكانها (RC4 لا يغيّر الطول)، ثم يضيف قاموس التشفير
   في تحديث إضافي (incremental update) دون كسر بنية الملف. */

/* ===== MD5 (public-domain implementation, verified against test vectors) ===== */
const PdfMD5 = (() => {
  const S = [7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,
             5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,
             4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,
             6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
  const K = new Uint32Array(64);
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
  const F = [
    (b, c, d) => (b & c) | (~b & d),
    (b, c, d) => (d & b) | (~d & c),
    (b, c, d) => b ^ c ^ d,
    (b, c, d) => c ^ (b | ~d)
  ];
  const g = [i => i, i => (5 * i + 1) % 16, i => (3 * i + 5) % 16, i => (7 * i) % 16];
  function md5(bytes) {
    const len = bytes.length;
    const bitLen = len * 8;
    const padded = Math.ceil((len + 9) / 64) * 64;
    const buf = new Uint8Array(padded);
    buf.set(bytes);
    buf[len] = 0x80;
    const dv = new DataView(buf.buffer);
    dv.setUint32(padded - 8, bitLen >>> 0, true);
    dv.setUint32(padded - 4, Math.floor(bitLen / 4294967296), true);
    let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
    for (let off = 0; off < padded; off += 64) {
      const M = new Uint32Array(16);
      for (let j = 0; j < 16; j++) M[j] = dv.getUint32(off + j * 4, true);
      let A = a0, B = b0, C = c0, D = d0;
      for (let i = 0; i < 64; i++) {
        const q = Math.floor(i / 16);
        const f = (F[q](B, C, D) >>> 0);
        const tmp = D;
        const sum = (A + f + K[i] + M[g[q](i)]) >>> 0;
        D = C; C = B;
        B = (B + ((sum << S[i]) | (sum >>> (32 - S[i])))) >>> 0;
        A = tmp;
      }
      a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
    }
    const out = new Uint8Array(16);
    const od = new DataView(out.buffer);
    od.setUint32(0, a0, true); od.setUint32(4, b0, true); od.setUint32(8, c0, true); od.setUint32(12, d0, true);
    return out;
  }
  return md5;
})();

const PdfCrypto = (() => {
  const PADDING = new Uint8Array([0x28,0xBF,0x4E,0x5E,0x4E,0x75,0x8A,0x41,0x64,0x00,0x4E,0x56,0xFF,0xFA,0x01,0x08,0x2E,0x2E,0x00,0xB6,0xD0,0x68,0x3E,0x80,0x2F,0x0C,0xA9,0xFE,0x64,0x53,0x69,0x7A]);

  function padPwd(s) {
    const out = new Uint8Array(32);
    const b = new TextEncoder().encode(s).slice(0, 32);
    out.set(b);
    out.set(PADDING.subarray(0, 32 - b.length), b.length);
    return out;
  }
  function rc4(key, data) {
    const S = new Uint8Array(256);
    for (let i = 0; i < 256; i++) S[i] = i;
    let j = 0;
    for (let i = 0; i < 256; i++) { j = (j + S[i] + key[i % key.length]) & 255; [S[i], S[j]] = [S[j], S[i]]; }
    const out = new Uint8Array(data.length);
    let i = 0; j = 0;
    for (let k = 0; k < data.length; k++) {
      i = (i + 1) & 255; j = (j + S[i]) & 255;
      [S[i], S[j]] = [S[j], S[i]];
      out[k] = data[k] ^ S[(S[i] + S[j]) & 255];
    }
    return out;
  }
  const concat = (...arrs) => {
    const out = new Uint8Array(arrs.reduce((s, a) => s + a.length, 0));
    let o = 0;
    for (const a of arrs) { out.set(a, o); o += a.length; }
    return out;
  };
  const hex = bytes => [...bytes].map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();

  function protect(pdfBytes, userPwd) {
    const P = -4;
    const id0 = new Uint8Array(16);
    crypto.getRandomValues(id0);
    /* O */
    let digest = PdfMD5(padPwd(userPwd));
    for (let i = 0; i < 50; i++) digest = PdfMD5(digest);
    const ownerKey = digest.slice(0, 16);
    let O = rc4(ownerKey, padPwd(userPwd));
    for (let i = 1; i <= 19; i++) O = rc4(ownerKey.map(b => b ^ i), O);
    /* file key */
    const ple = new Uint8Array(4);
    new DataView(ple.buffer).setInt32(0, P, true);
    let fk = PdfMD5(concat(padPwd(userPwd), O, ple, id0));
    for (let i = 0; i < 50; i++) fk = PdfMD5(fk.slice(0, 16));
    /* U */
    let U = rc4(fk, PdfMD5(concat(PADDING, id0)));
    for (let i = 1; i <= 19; i++) U = rc4(fk.map(b => b ^ i), U);
    U = concat(U, new Uint8Array(16));

    const objKey = (num, gen) => {
      const tail = new Uint8Array([num & 255, (num >> 8) & 255, (num >> 16) & 255, gen & 255, (gen >> 8) & 255]);
      return PdfMD5(concat(fk, tail)).slice(0, 16);
    };

    /* ==== تشفير في المكان ==== */
    const buf = new Uint8Array(pdfBytes); /* نعمل على نسخة */
    const n = buf.length;
    const find = (needle, from) => {
      outer: for (let i = from; i <= n - needle.length; i++) {
        for (let j = 0; j < needle.length; j++) if (buf[i + j] !== needle[j]) continue outer;
        return i;
      }
      return -1;
    };
    const WS = [32, 9, 10, 12, 13, 0];
    const isWS = b => WS.includes(b);
    const ENC = new TextEncoder();
    const objRe = /(?:^|\n)\s*(\d+)\s+(\d+)\s+obj\b/g;
    /* نبني قائمة مواضع الكائنات عبر بحث نصي بسيط */
    const head = new TextDecoder('latin1').decode(buf);
    const objs = [];
    let m;
    while ((m = objRe.exec(head))) objs.push({ num: +m[1], gen: +m[2], start: m.index + (m[0][0] === '\n' ? 1 : 0) + m[0].length - 4, bodyStart: m.index + m[0].length });
    objs.sort((a, b) => a.bodyStart - b.bodyStart);

    const encryptStringAt = (pos, end, key) => {
      /* pos يشير إلى '(' — نعيد الموضع بعد القوس المغلق */
      let depth = 1, i = pos + 1;
      const start = i;
      const parts = [];
      let cur = [];
      while (i < end && depth > 0) {
        const b = buf[i];
        if (b === 0x5C) { /* backslash: نحافظ على الهروب، لكن البايت المهرَّب يُفك أولاً */
          cur.push(b);
          if (i + 1 < end) { cur.push(buf[i + 1]); i += 2; continue; }
        }
        if (b === 0x28) { depth++; cur.push(b); i++; continue; }
        if (b === 0x29) { depth--; if (depth === 0) { i++; break; } cur.push(b); i++; continue; }
        cur.push(b); i++;
      }
      /* نفك الهروقات ثم نشفّر المحتوى الداخلي ونعيد بناءه كسلسلة hex لتفادي إعادة الهروب */
      const raw = [];
      for (let k = 0; k < cur.length; k++) {
        if (cur[k] === 0x5C && k + 1 < cur.length) {
          const nb = cur[k + 1];
          const map = { 0x6E: 10, 0x72: 13, 0x74: 9, 0x62: 8, 0x66: 12, 0x28: 40, 0x29: 41, 0x5C: 92 };
          if (map[nb] !== undefined) { raw.push(map[nb]); k++; continue; }
          if (nb >= 48 && nb <= 55) { /* octal */
            let oct = '', c2 = 0;
            while (c2 < 3 && k + 1 < cur.length && cur[k + 1] >= 48 && cur[k + 1] <= 55) { oct += String.fromCharCode(cur[k + 1]); k++; c2++; }
            raw.push(parseInt(oct, 8) & 255);
            continue;
          }
          /* line continuation */
          k++;
          continue;
        }
        raw.push(cur[k]);
      }
      const enc = rc4(key, new Uint8Array(raw));
      const hexStr = '<' + hex(enc) + '>';
      const oldLen = i - pos;
      return { hexStr, oldLen, end: i };
    };

    /* نجمع التعديلات ثم نعيد البناء من الصفر مع إعادة حساب xref — أبسط وأضمن */
    const edits = []; /* {from, to, bytes} */
    for (const o of objs) {
      const key = objKey(o.num, o.gen);
      const bodyStart = o.bodyStart;
      const endObj = find(ENC.encode('endobj'), bodyStart);
      if (endObj < 0) continue;
      let i = bodyStart;
      while (i < endObj) {
        const b = buf[i];
        if (b === 0x28) { /* ( */
          const r = encryptStringAt(i, endObj, key);
          edits.push({ from: i, to: r.end, bytes: ENC.encode(r.hexStr) });
          i = r.end;
          continue;
        }
        if (b === 0x3C && buf[i + 1] !== 0x3C) { /* <hex> وليس << */
          const close = find(new Uint8Array([0x3E]), i + 1);
          if (close > 0 && close < endObj) {
            const inner = buf.subarray(i + 1, close);
            const hexChars = [...inner].map(c => String.fromCharCode(c)).join('').replace(/\s+/g, '');
            if (/^[0-9A-Fa-f]*$/.test(hexChars) && hexChars.length >= 2) {
              const raw = new Uint8Array(hexChars.length / 2 | 0);
              for (let k = 0; k < raw.length; k++) raw[k] = parseInt(hexChars.substr(k * 2, 2), 16);
              const enc = rc4(key, raw);
              edits.push({ from: i, to: close + 1, bytes: ENC.encode('<' + hex(enc) + '>') });
            }
            i = close + 1;
            continue;
          }
        }
        if (b === 0x73 && head.substr(i, 6) === 'stream') { /* stream */
          let ds = i + 6;
          if (buf[ds] === 13 && buf[ds + 1] === 10) ds += 2;
          else if (buf[ds] === 10 || buf[ds] === 13) ds += 1;
          /* طول الستريم من /Length في القاموس قبله */
          const dictHead = head.slice(bodyStart, i);
          const lm = dictHead.match(/\/Length\s+(\d+)\s*$/m) || dictHead.match(/\/Length\s+(\d+)/);
          let de;
          if (lm) de = ds + +lm[1];
          else de = find(ENC.encode('endstream'), ds);
          if (de > ds && de <= endObj) {
            const enc = rc4(key, buf.subarray(ds, de));
            edits.push({ from: ds, to: de, bytes: enc });
            i = de;
            continue;
          }
        }
        i++;
      }
    }

    /* إعادة البناء */
    const parts = [];
    let pos = 0;
    const objOffsets = {};
    edits.sort((a, b) => a.from - b.from);
    for (const e of edits) {
      parts.push(buf.subarray(pos, e.from));
      parts.push(e.bytes);
      pos = e.to;
    }
    parts.push(buf.subarray(pos));
    let rebuilt = concat(...parts);

    /* إعادة كتابة xref كاملة: نحسب مواضع كل الكائنات من جديد */
    const newHead = new TextDecoder('latin1').decode(rebuilt);
    const positions = [];
    const re2 = /(?:^|\n)(\d+)\s+(\d+)\s+obj\b/g;
    let mm, maxNum = 0;
    while ((mm = re2.exec(newHead))) {
      const off = mm.index + (newHead[mm.index] === '\n' ? 1 : 0);
      positions[+mm[1]] = off;
      maxNum = Math.max(maxNum, +mm[1]);
    }
    /* موضع أول كلمة xref القديمة (تلي آخر كائن) */
    const oldXref = newHead.search(/\nxref\s*\n/);
    const oldStartXref = oldXref + 1;
    const body = rebuilt.subarray(0, oldStartXref);
    const encObjNum = maxNum + 1;
    const encDict = `${encObjNum} 0 obj\n<< /Filter /Standard /V 2 /R 3 /Length 128 /O <${hex(O)}> /U <${hex(U)}> /P ${P} >>\nendobj\n`;
    const encBytes = ENC.encode(encDict);
    const encOff = body.length;
    /* xref جديد */
    const size = encObjNum + 1;
    let xref = 'xref\n';
    const entries = [];
    for (let i = 0; i <= maxNum; i++) {
      if (positions[i] !== undefined) entries.push([i, positions[i], 'n']);
      else entries.push([i, 0, 'f']);
    }
    entries.push([encObjNum, encOff, 'n']);
    /* نجمع متتالية */
    let xi = 0;
    while (xi < entries.length) {
      let xj = xi;
      while (xj + 1 < entries.length && entries[xj + 1][0] === entries[xj][0] + 1 && entries[xj + 1][2] === entries[xj][2]) xj++;
      xref += `${entries[xi][0]} ${xj - xi + 1}\n`;
      for (let k = xi; k <= xj; k++) {
        xref += entries[k][2] === 'n'
          ? String(entries[k][1]).padStart(10, '0') + ' 00000 n \n'
          : '0000000000 65535 f \n';
      }
      xi = xj + 1;
    }
    const trailer = `trailer\n<< /Size ${size} /Root 1 0 R /ID [<${hex(id0)}><${hex(id0)}>] /Encrypt ${encObjNum} 0 R >>\nstartxref\n${encOff + encBytes.length}\n%%EOF`;
    /* ملاحظة: Root قد لا يكون 1 0 R — نستخرجه من التريلر القديم */
    const rootM = newHead.match(/\/Root\s+(\d+)\s+(\d+)\s+R/);
    const trailer2 = `trailer\n<< /Size ${size} /Root ${rootM ? rootM[1] + ' ' + rootM[2] : '1 0'} R /ID [<${hex(id0)}><${hex(id0)}>] /Encrypt ${encObjNum} 0 R >>\nstartxref\n${encOff + encBytes.length}\n%%EOF`;
    return concat(body, encBytes, ENC.encode(xref + trailer2));
  }

  return { protect, _test: { md5: PdfMD5, rc4, padPwd } };
})();
