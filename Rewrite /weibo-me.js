// 我的页：调用墨鱼脚本净化后去掉「墨鱼微博助手」卡片
const origDone = $done;
let finished = false;
$done = function (result) {
  if (finished) return; finished = true;
  try {
    if (result && result.body) {
      const obj = JSON.parse(result.body);
      const bad = /墨鱼微博助手|ddgksf/;
      const deep = (x) => {
        if (Array.isArray(x)) return x.filter((it) => !bad.test(JSON.stringify(it && (it.title || it.name || (it.data && (it.data.title || it.data.name)) || "")))).map(deep);
        if (x && typeof x === "object") { for (const k of Object.keys(x)) x[k] = deep(x[k]); }
        return x;
      };
      for (const k of Object.keys(obj)) obj[k] = deep(obj[k]);
      result.body = JSON.stringify(obj);
    }
  } catch (_) {}
  origDone(result);
};
$httpClient.get("https://ddgksf2013.top/scripts/weibo_json.js", (err, resp, data) => {
  if (err || !data) { $done({}); return; }
  try { eval(data); } catch (_) { $done({}); }
});
