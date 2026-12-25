// t.me / telegram.me / telegram.dog 链接重定向到 Telegram 客户端
// 原脚本 loon.103516.xyz 已失效（TLS 错误），改为仓库自托管
const schemes = { Telegram: "tg", Swiftgram: "sg", Nagram: "na", Turrit: "turrit", iMe: "ime", Nicegram: "ng", Lingogram: "lingo" };
const app = ($argument && $argument.tgapp) || "Telegram";
const scheme = schemes[app] || "tg";
const m = $request.url.match(/^https?:\/\/(?:t\.me|telegram\.(?:me|dog))\/(.+)/i);
if (m) {
  $done({ response: { status: 307, headers: { Location: scheme + "://resolve?domain=" + m[1] }, body: "" } });
} else {
  $done({});
}
