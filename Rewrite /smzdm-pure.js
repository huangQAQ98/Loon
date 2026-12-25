/*
 * 什么值得买净化（西八）
 * 在可莉去广告规则基础上追加（字段经 2026-12-25 抓包确认）：
 *   · 「我的」页去掉「精选活动」：user-api/vip 的 featured_activitys 清空
 *   · 兴趣频道只留「首页」：interest-api 频道图标列表 rows 清空（广场/排行榜/首页为 App 内置）
 *   · 发布菜单清空：util/update、shequ/nologin 的 publish_btn 清空
 *   · 首页信息流去广告、util/update 与 vip 接口去推广字段
 */
(() => {
  const url = (typeof $request !== "undefined" && $request && $request.url) || "";
  const body = typeof $response !== "undefined" && $response ? $response.body : null;
  if (typeof body !== "string" || !body) return $done({});
  let j;
  try { j = JSON.parse(body); } catch (e) { return $done({}); }
  const d = j && j.data;
  if (!d || typeof d !== "object") return $done({});

  if (/interest-api\.smzdm\.com\/interest\/home_interest_icon_list/.test(url)) {
    d.rows = [];
    delete d.all_interest_redirect_data;
  }
  if (/\/util\/update/.test(url)) {
    d.silence_local_push = 0; d.baichuan_redirect_switch = 0;
    for (const k of ["silence_local_push_msg", "video_cache_num_configs", "haojia_widget", "widget", "operation_float", "ad_black_list"]) delete d[k];
    d.publish_btn = [];
  }
  if (/api\/shequ\/common\/nologin/.test(url)) {
    d.publish_btn = [];
    delete d.activity_data;
    delete d.create_inspiration_button;
  }
  if (/user-api\.smzdm\.com\/vip/.test(url)) {
    for (const k of ["activity_entrance_info", "big_banner", "top_banner", "banner_switch", "yaoqingshaiwu", "right_info", "qianbao", "xinren_fuli", "creator_center"]) delete d[k];
    d.functions = [];
    d.creator_switch = 0;
    d.featured_activitys = [];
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
    if (d.header_operation) { delete d.header_operation.interest_square; d.header_operation.left_menu_switch = "0"; }
  }
  $done({ body: JSON.stringify(j) });
})();
