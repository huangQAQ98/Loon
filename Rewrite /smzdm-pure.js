/*
 * 什么值得买净化（西八）
 * 在可莉去广告规则基础上追加：
 *   · 「我的」页去掉「精选活动」板块
 *   · 底栏去掉「发布」按钮（剩余底栏由 App 自动居中）
 *   · 「兴趣」顶部频道只保留「首页」，广场/排行榜/电竞房等全删
 *   · 首页信息流去广告（逻辑同可莉版 jq）、util/update 与 vip 接口去推广字段
 */
(() => {
  const url = (typeof $request !== "undefined" && $request && $request.url) || "";
  const body = typeof $response !== "undefined" && $response ? $response.body : null;
  if (typeof body !== "string" || !body) return $done({});
  let j;
  try { j = JSON.parse(body); } catch (e) { return $done({}); }
  if (!j || typeof j !== "object") return $done({});

  const CHANNELS = ["首页", "广场", "排行榜", "电竞房", "装机DIY", "零食甜品", "关注", "推荐"];
  const nameOf = (o) => {
    if (!o || typeof o !== "object") return "";
    for (const k of ["title", "name", "text", "label", "channel_name", "tab_name"]) {
      if (typeof o[k] === "string" && o[k]) return o[k].trim();
    }
    return "";
  };
  const isPublish = (o) => {
    const n = nameOf(o);
    if (n === "发布") return true;
    const s = JSON.stringify(o || {});
    return /"(type|key|id|tab_type|action)"\s*:\s*"(publish|post|create)"/i.test(s) && n.length <= 4;
  };

  // 递归净化：删精选活动/发布项，兴趣频道只留首页
  const walk = (v) => {
    if (Array.isArray(v)) {
      let arr = v.map(walk).filter((x) => x !== undefined);
      // 兴趣频道数组：含「首页」且多个已知频道名 -> 只留首页
      const names = arr.map(nameOf);
      const known = names.filter((n) => CHANNELS.includes(n)).length;
      if (names.includes("首页") && known >= 3) {
        arr = arr.filter((x) => nameOf(x) === "首页");
      }
      // 删「精选活动」板块与底栏「发布」
      arr = arr.filter((x) => nameOf(x) !== "精选活动" && !isPublish(x));
      return arr;
    }
    if (v && typeof v === "object") {
      for (const k of Object.keys(v)) {
        if (/^(publish|post)_?(btn|button|tab|entry|icon)?$/i.test(k) && typeof v[k] === "object") { delete v[k]; continue; }
        v[k] = walk(v[k]);
      }
      return v;
    }
    return v;
  };


  // 临时诊断：记录结构（键名与关键词字符串），定位板块字段后移除
  try {
    const hits = [];
    const scan = (v, path, depth) => {
      if (depth > 6 || hits.length > 80) return;
      if (Array.isArray(v)) { v.slice(0, 30).forEach((x, i) => scan(x, path + "[" + i + "]", depth + 1)); return; }
      if (v && typeof v === "object") { for (const k of Object.keys(v)) scan(v[k], path + "." + k, depth + 1); return; }
      if (typeof v === "string" && /精选活动|发布|首页|广场|排行榜|电竞房|兴趣|好价|我的|频道|活动/.test(v) && v.length < 40) hits.push(path + "=" + v);
    };
    scan(j.data, "data", 0);
    const topKeys = j.data && typeof j.data === "object" ? Object.keys(j.data).join(",") : typeof j.data;
    if (/util\/update|mychannel|init_user|info\/core|interest_user/.test(url)) $notification.post("SMZDM诊断", url.replace(/^https?:\/\/[^/]+/, "").replace(/\?.*/, "") + " keys=" + topKeys, hits.join(" | ") || "无关键词命中");
  } catch (e) {  }
  const d = j.data;
  if (d && typeof d === "object") {
    if (/\/util\/update/.test(url)) {
      d.silence_local_push = 0; d.baichuan_redirect_switch = 0;
      for (const k of ["silence_local_push_msg", "video_cache_num_configs", "haojia_widget", "widget", "operation_float", "ad_black_list"]) delete d[k];
    }
    if (/user-api\.smzdm\.com\/vip/.test(url)) {
      for (const k of ["activity_entrance_info", "big_banner", "top_banner", "banner_switch", "yaoqingshaiwu", "right_info"]) delete d[k];
    }
    if (/homepage-api\.smzdm\.com\/v3\/home/.test(url)) {
      if (Array.isArray(d.component)) {
        d.component = d.component
          .filter((c) => ["circular_banner", "filter", "list"].includes(c && c.zz_type))
          .map((c) => {
            if (Array.isArray(c.zz_content)) {
              c.zz_content = c.zz_content.filter((x) => {
                if (!x || typeof x !== "object") return true;
                if (x.article_channel_type === "questionnaire") return false;
                if (typeof x.ad_campaign_id === "string" && x.ad_campaign_id) return false;
                if (x.model_type === "ads") return false;
                return true;
              });
            } else if (c.zz_content && typeof c.zz_content === "object") {
              delete c.zz_content.circular_banner_option;
            }
            return c;
          });
      }
      delete d.theme; delete d.widget; delete d.operation_float_screen;
    }
  }
  j.data = walk(j.data);
  $done({ body: JSON.stringify(j) });
})();
