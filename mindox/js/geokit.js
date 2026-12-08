/* MINDOX - GeoKit: حسابات إحداثيات مشتركة */
const GeoKit = {
  toRad(d) { return d * Math.PI / 180; },
  toDeg(r) { return r * 180 / Math.PI; },
  /* مسافة هافرساين بالكيلومتر */
  haversine(lat1, lon1, lat2, lon2) {
    const R = 6371.0088;
    const dLat = GeoKit.toRad(lat2 - lat1), dLon = GeoKit.toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(GeoKit.toRad(lat1)) * Math.cos(GeoKit.toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  },
  /* الاتجاه الابتدائي بالدرجات */
  bearing(lat1, lon1, lat2, lon2) {
    const y = Math.sin(GeoKit.toRad(lon2 - lon1)) * Math.cos(GeoKit.toRad(lat2));
    const x = Math.cos(GeoKit.toRad(lat1)) * Math.sin(GeoKit.toRad(lat2)) -
      Math.sin(GeoKit.toRad(lat1)) * Math.cos(GeoKit.toRad(lat2)) * Math.cos(GeoKit.toRad(lon2 - lon1));
    return (GeoKit.toDeg(Math.atan2(y, x)) + 360) % 360;
  },
  /* مساحة مضلع على الكرة (كيلومتر مربع) */
  area(points) {
    if (points.length < 3) return 0;
    const R = 6371.0088;
    let sum = 0;
    for (let i = 0; i < points.length; i++) {
      const [la1, lo1] = points[i], [la2, lo2] = points[(i + 1) % points.length];
      sum += GeoKit.toRad(lo2 - lo1) * (2 + Math.sin(GeoKit.toRad(la1)) + Math.sin(GeoKit.toRad(la2)));
    }
    return Math.abs(sum * R * R / 2);
  },
  fmtKm(d, ar) {
    return d >= 1 ? d.toFixed(2) + (ar ? ' كم' : ' km') : Math.round(d * 1000) + (ar ? ' م' : ' m');
  },
  /* حقلان خط عرض/طول */
  latlon(id, label) {
    return `<div class="kgrid2">${Kit.num(id + '-la', label + ' · ' + 'Lat', '', 'step="any"')}${Kit.num(id + '-lo', label + ' · Lon', '', 'step="any"')}</div>`;
  },
  /* بوابة: تحويل زوج الحقول إلى [lat, lon] أو null */
  getLL(id) {
    const la = Kit.numVal(id + '-la'), lo = Kit.numVal(id + '-lo');
    if (la == null || lo == null || Math.abs(la) > 90 || Math.abs(lo) > 180) return null;
    return [la, lo];
  }
};
