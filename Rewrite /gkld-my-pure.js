/*
 * 公考雷达「我的」页极致净化（西八）
 * 横幅往下全删，只留头像和昵称：
 *   · v5/my/index：除用户信息外，板块/工具栏/活动/帮助中心等全部清空（保留字段类型，避免 App 崩溃）
 *   · my/vipCardInfo：限时优惠券会员卡片整卡清空
 */
(() => {
  const url = (typeof $request !== "undefined" && $request && $request.url) || "";
  const path = url.replace(/^https?:\/\/[^/]+/, "").split("?")[0];
  const body = typeof $response !== "undefined" && $response ? $response.body : null;
  if (typeof body !== "string" || !body) return $done({});
  let j;
  try { j = JSON.parse(body); } catch (e) { return $done({}); }
  const d = j && j.data;
  if (!d || typeof d !== "object") return $done({});

  // 按原类型清空：数组->[]，字符串->""，数字->0，布尔->false，对象递归
  const blank = (v) => {
    if (Array.isArray(v)) return [];
    if (v && typeof v === "object") {
      const o = {};
      for (const k of Object.keys(v)) o[k] = blank(v[k]);
      return o;
    }
    if (typeof v === "string") return "";
    if (typeof v === "number") return 0;
    if (typeof v === "boolean") return false;
    return null;
  };
  // 用户信息相关字段保留（头像、昵称、VIP 标识等）
  const KEEP = /userInfo|avatar|nick|head|portrait|vip|member|grade|auth|login|phone|id$/i;

  if (/\/my\/vipCardInfo$/.test(path)) {
    j.data = blank(d);
  } else if (/\/my\/index$/.test(path)) {
    for (const k of Object.keys(d)) {
      if (KEEP.test(k)) continue;
      d[k] = blank(d[k]);
    }
  } else {
    return $done({});
  }
  $done({ body: JSON.stringify(j) });
})();
