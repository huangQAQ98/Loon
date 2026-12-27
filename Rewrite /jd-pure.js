// 2025-05-19 23:40

const url = $request.url;
if (!$response.body) $done({});
let obj; try { obj = JSON.parse($response.body); } catch (e) { $done({}); }

if (url.includes("functionId=deliverLayer") || url.includes("functionId=orderTrackBusiness")) {
  // 物流页面
  if (obj?.bannerInfo) {
    delete obj.bannerInfo; // 收货时寄快递享八折 享受条件苛刻 故移除
  }
  if (obj?.floors?.length > 0) {
    // 运费八折
    obj.floors = obj.floors.filter((i) => !["banner", "jdDeliveryBanner"].includes(i?.mId));
  }
} else if (url.includes("functionId=getTabHomeInfo")) {
  // 新品页面
  if (obj?.result?.iconInfo) {
    delete obj.result.iconInfo; // 新品页 悬浮动图
  }
  if (obj?.result?.roofTop) {
    delete obj.result.roofTop; // 新品页 下拉二楼
  }
} else if (url.includes("functionId=myOrderInfo")) {
  // 订单页面
  if (obj?.floors?.length > 0) {
    let newFloors = [];
    for (let floor of obj.floors) {
      if (["bannerFloor", "bpDynamicFloor", "plusFloor"].includes(floor?.mId)) {
        // bannerFloor满意度评分 bpDynamicFloor专属权益 plusFloor开通会员
        continue;
      } else {
        if (floor?.mId === "virtualServiceCenter") {
          // 服务中心
          if (floor?.data?.virtualServiceCenters?.length > 0) {
            let newItems = [];
            for (let item of floor.data.virtualServiceCenters) {
              if (item?.serviceList?.length > 0) {
                let newCards = [];
                for (let card of item.serviceList) {
                  if (card?.serviceTitle === "精选特惠") {
                    continue;
                  }
                  newCards.push(card);
                }
                item.serviceList = newCards;
              }
              newItems.push(item);
            }
            floor.data.virtualServiceCenters = newItems;
          }
        }
        if (floor?.mId === "customerServiceFloor") {
          // 客户服务
          if (floor?.data?.moreText) {
            // 点此获得更多服务
            if (floor?.data?.moreIcon) {
              delete floor.data.moreIcon;
            }
            if (floor?.data?.moreIcon_dark) {
              delete floor.data.moreIcon_dark;
            }
            if (floor?.data?.moreText) {
              floor.data.moreText = " ";
            }
          }
        }
        newFloors.push(floor);
      }
    }
    obj.floors = newFloors;
  }
} else if (url.includes("functionId=personinfoBusiness")) {
  // 个人页面
  if (obj?.floors?.length > 0) {
    let newFloors = [];
    for (let floor of obj.floors) {
      const items = [
        "bigSaleFloor", // 双十一
        "buyOften", // 常买常逛
        // "iconToolFloor", // 底部工具栏
        // "keyToolsFloor", // 浏览记录
        "marketTNFloor", // 商业推广
        "newAttentionCard", // 关注的频道
        "newBigSaleFloor", // 双十一
        "newStyleAttentionCard", // 新版关注的频道
        // "newWalletIdFloor", // 我的钱包
        "newsFloor", // 京东快讯
        "noticeFloor", // 顶部横幅
        // "orderIdFloor", // 我的订单
        "recommendfloor" // 我的推荐
      ];
      if (items?.includes(floor?.mId)) {
        continue;
      } else {
        if (floor?.mId === "basefloorinfo") {
          // 弹窗
          if (floor?.data?.commonPopup) {
            delete floor.data.commonPopup;
          }
          // 弹窗
          if (floor?.data?.commonPopup_dynamic) {
            delete floor.data.commonPopup_dynamic;
          }
          // 底部会员续费横幅
          if (floor?.data?.commonTips?.length > 0) {
            floor.data.commonTips = [];
          }
          // 弹窗
          if (floor?.data?.commonWindows?.length > 0) {
            floor.data.commonWindows = [];
          }
          if (floor?.data?.floatLayer) {
            delete floor.data.floatLayer;
          }
        } else if (floor?.mId === "iconToolFloor") {
          /*
          // 底部工具栏
          if (floor?.data?.nodes?.length > 0) {
            const sortLists = [
              "applezhushou", // apple助手 1-1-1
              "lingjindouxin", // 签到领豆 1-1-2
              "dongdongnongchangxin", // 京东农场 1-1-3
              "chongwangwang", // 宠汪汪 1-1-4
              "kehufuwu", // 客户服务 1-2-1
              "xianzhiguanjia", // 闲置换钱 1-2-2
              "wenyisheng", // 问医生 1-2-3
              "jijianfuwu", // 寄件服务 1-2-5
              "zhuanzuanhongbao", // 天天赚红包 2-2-1
              "huanletaojin" // 欢乐淘金 2-2-2
            ];
            let node = floor.data.nodes;
            if (node?.[0]?.length > 0) {
              // 第一组十个
              node[0] = node[0]
                .filter((i) => sortLists?.includes(i?.functionId))
                .sort((a, b) => sortLists.indexOf(a?.functionId) - sortLists.indexOf(b?.functionId));
            }
            if (node?.[1]?.length > 0) {
              // 第二组四个
              node[1] = node[1]
                .filter((i) => sortLists?.includes(i?.functionId))
                .sort((a, b) => sortLists.indexOf(a?.functionId) - sortLists.indexOf(b?.functionId));
            }
          }
          */
        } else if (floor?.mId === "orderIdFloor") {
          if (floor?.data?.commentRemindInfo?.infos?.length > 0) {
            // 发布评价的提醒
            floor.data.commentRemindInfo.infos = [];
          }
        } else if (floor?.mId === "userinfo") {
          // 个人页 顶部背景图
          // if (floor?.data?.bgImgInfo?.bgImg) {
          //   delete floor.data.bgImgInfo.bgImg;
          // }
          // 开通plus会员卡片
          if (floor?.data?.newPlusBlackCard) {
            delete floor.data.newPlusBlackCard;
          }
        }
        newFloors.push(floor);
      }
    }
    obj.floors = newFloors;
  }
  if (obj?.others?.floors?.length > 0) {
    // 个人页面 2024-04-18 12.6.2新版本更改路径
    let newFloors = [];
    for (let floor of obj.others.floors) {
      const items = [
        "bigSaleFloor", // 双十一
        "buyOften", // 常买常逛
        // "iconToolFloor", // 底部工具栏
        // "keyToolsFloor", // 浏览记录
        "newAttentionCard", // 关注的频道
        "newBigSaleFloor", // 双十一
        "newStyleAttentionCard", // 新版关注的频道
        // "newWalletIdFloor", // 我的钱包
        "newsFloor", // 京东快讯
        "noticeFloor", // 顶部横幅
        // "orderIdFloor", // 我的订单
        "recommendfloor" // 我的推荐
        // "userinfo", // 用户信息
      ];
      if (items?.includes(floor?.mId)) {
        continue;
      } else {
        if (floor?.mId === "basefloorinfo") {
          // 弹窗
          if (floor?.data?.commonPopup) {
            delete floor.data.commonPopup;
          }
          // 弹窗
          if (floor?.data?.commonPopup_dynamic) {
            delete floor.data.commonPopup_dynamic;
          }
          // 底部会员续费横幅
          if (floor?.data?.commonTips?.length > 0) {
            floor.data.commonTips = [];
          }
          // 弹窗
          if (floor?.data?.commonWindows?.length > 0) {
            floor.data.commonWindows = [];
          }
          // 右下角动图
          if (floor?.data?.floatLayer) {
            delete floor.data.floatLayer;
          }
        } else if (floor?.mId === "iconToolFloor") {
          /*
          // 底部工具栏
          if (floor?.data?.nodes?.length > 0) {
            const sortLists = [
              "applezhushou", // apple助手 1-1-1
              "lingjindouxin", // 签到领豆 1-1-2
              "dongdongnongchangxin", // 京东农场 1-1-3
              "chongwangwang", // 宠汪汪 1-1-4
              "kehufuwu", // 客户服务 1-2-1
              "xianzhiguanjia", // 闲置换钱 1-2-2
              "wenyisheng", // 问医生 1-2-3
              "jijianfuwu", // 寄件服务 1-2-5
              "zhuanzuanhongbao", // 天天赚红包 2-2-1
              "huanletaojin" // 欢乐淘金 2-2-2
            ];
            let node = floor.data.nodes;
            if (node?.[0]?.length > 0) {
              // 第一组十个
              node[0] = node[0]
                .filter((i) => sortLists?.includes(i?.functionId))
                .sort((a, b) => sortLists.indexOf(a?.functionId) - sortLists.indexOf(b?.functionId));
            }
            if (node?.[1]?.length > 0) {
              // 第二组四个
              node[1] = node[1]
                .filter((i) => sortLists?.includes(i?.functionId))
                .sort((a, b) => sortLists.indexOf(a?.functionId) - sortLists.indexOf(b?.functionId));
            }
          }
          */
        } else if (floor?.mId === "orderIdFloor") {
          if (floor?.data?.commentRemindInfo?.infos?.length > 0) {
            // 发布评价的提醒
            floor.data.commentRemindInfo.infos = [];
          }
        } else if (floor?.mId === "userinfo") {
          // 个人页 顶部背景图
          // if (floor?.data?.bgImgInfo?.bgImg) {
          //   delete floor.data.bgImgInfo.bgImg;
          // }
          // 开通plus会员卡片
          if (floor?.data?.newPlusBlackCard) {
            delete floor.data.newPlusBlackCard;
          }
        }
        newFloors.push(floor);
      }
    }
    obj.others.floors = newFloors;
  }
} else if (url.includes("functionId=start")) {
  // 开屏广告
  if (obj?.images?.length > 0) {
    obj.images = [];
  }
  if (obj?.showTimesDaily) {
    obj.showTimesDaily = 0;
  }
} else if (url.includes("functionId=welcomeHome")) {
  // 首页配置
  if (obj?.floorList?.length > 0) {
    const delItems = [
      "bottomXview", // 底部悬浮通栏推广
      "float", // 悬浮推广小圆图
      "photoCeiling", // 顶部通栏动图推广
      // "recommend", // 为你推荐
      "ruleFloat", // 资质与规则
      "topRotate", // 左上角logo
      "tabBarAtmosphere" // 底部悬浮通栏推广
    ];
    // 首页 图层列表
    obj.floorList = obj.floorList.filter((i) => !delItems?.includes(i?.type));
  }
  // 首页 顶部背景图
  // if (obj?.topBgImgBig) {
  //   delete obj.topBgImgBig;
  // }  // 首页 下拉二楼
  if (obj?.webViewFloorList?.length > 0) {
    obj.webViewFloorList = [];
  }
}


// 西八追加净化：我的页盲盒条/等待收货条、首页模块
try {
  const walk = (x) => {
    if (Array.isArray(x)) {
      for (let i = x.length - 1; i >= 0; i--) {
        const v = x[i];
        const t = v && typeof v === "object" ? JSON.stringify(v).slice(0, 400) : "";
        if (t && /学生专区|黑色星期五|礼遇季/.test(t) && (v.title || v.name || v.floorName || v.type)) { x.splice(i, 1); continue; }
        walk(v);
      }
    } else if (x && typeof x === "object") {
      for (const k of Object.keys(x)) walk(x[k]);
    }
  };
  if (url.includes("functionId=personinfoBusiness") && obj?.floors) {
    for (const f of obj.floors) {
      const tn = f?.data?.tnData;
      if (!tn) continue;
      if (tn.logisticsInfo) delete tn.logisticsInfo;
      if (Array.isArray(tn.cardList)) tn.cardList = tn.cardList.filter(c => !JSON.stringify(c).includes("盲盒"));
      // 2026-12-26 我的页新年购物季横幅(bigSaleFloor)与提醒条(cardList/cardListStatic推广条)
      if (tn.bigSaleFloor) delete tn.bigSaleFloor;
      if (Array.isArray(tn.cardList)) tn.cardList = [];
      if (Array.isArray(tn.cardListStatic)) tn.cardListStatic = [];
    }
  }
  if (url.includes("functionId=welcomeHome")) {
    if (obj?.multipleTabs?.content?.data) {
      obj.multipleTabs.content.data = obj.multipleTabs.content.data.filter(t => t.tabName !== "新品");
      for (const t of obj.multipleTabs.content.data) { delete t.searchWordImg; delete t.ildlottieUrl; delete t.labelNormal; delete t.labelDark; delete t.labelDeep; t.keepLabel = 0; }
    }
    delete obj.topRightAd; delete obj.rightTopAd;
    // 2026-12-27 右上角药丸轮播真身=promotionTabs(巅峰秒杀/服饰保暖/小天才手表轮换)，清数据保留结构
    if (obj?.promotionTabs?.content?.data) obj.promotionTabs.content.data = [];
    // 2026-12-27 首页右上角轮播: multipleTabs rightCorner + 各楼层 banners/outBanner(bannerPos=right)
    if (obj?.multipleTabs) { obj.multipleTabs.rightCornerImg = ""; obj.multipleTabs.rightCorner = ""; obj.multipleTabs.rightCornerColor = ""; }
    // 只清 promo-banner 楼层的 banners/outBanner，不动 topTab 分类 rightCorner 与 searchIcon
    const clearPromo = x => {
      if (Array.isArray(x)) x.forEach(clearPromo);
      else if (x && typeof x === "object") {
        if (x.businessType === "promo-banner") {
          const clr = y => {
            if (Array.isArray(y)) y.forEach(clr);
            else if (y && typeof y === "object") {
              if (Array.isArray(y.banners)) y.banners = [];
              if (y.outBanner) delete y.outBanner;
              Object.values(y).forEach(clr);
            }
          };
          clr(x);
        } else Object.values(x).forEach(clearPromo);
      }
    };
    clearPromo(obj);
    if (Array.isArray(obj?.floorList)) {
      // 只过滤 hybrid 营销楼层，dynamicIcon 图标栏(含秒杀)绝不动；新年购物季=p promo-banner楼层，学生专区文案为学生专享/学生试用权益
      obj.floorList = obj.floorList.filter(f => {
        if (f?.type !== "hybrid") return true;
        const sf = f?.content?.subFloors || [];
        if (sf.some(x => x?.businessType === "promo-banner")) return false;
        return !/领60元优惠|学生专区|学生专享|学生试用|礼遇季|品质生活|直播低价|爆品好价|新年购物季/.test(JSON.stringify(f));
      });
    }
  }
  if (url.includes("functionId=getTabHomeInfo")) walk(obj);
  if (url.includes("functionId=start") || url.includes("functionId=homeArea") || url.includes("functionId=clientImage")) {
    const cb = x => { if (Array.isArray(x)) x.forEach(cb); else if (x && typeof x === "object") { if (Array.isArray(x.banners)) x.banners=[]; if (x.outBanner) delete x.outBanner; Object.values(x).forEach(cb); } };
    cb(obj);
  }

  if (/functionId=uniformRecommend/i.test(url)) {
    // 2026-12-27 推荐流惊喜优惠券领券卡: 只保留商品卡(sku_card且有价格),删领券/广告卡
    const isCouponCard = w => {
      if (!w || typeof w !== "object") return false;
      const t = JSON.stringify(w);
      if (/惊喜优惠券|立即领取|surpriseCoupon|couponCard/i.test(t)) return true;
      if (w.expoBizType && w.expoBizType !== "sku_card") return true;
      if (!w.wareId && !w.jdPrice && !w.wname) return true;
      return false;
    };
    if (Array.isArray(obj?.wareInfoList)) obj.wareInfoList = obj.wareInfoList.filter(w => !isCouponCard(w));
    if (obj?.tsConfig) { delete obj.tsConfig.nextCouponText; }
  }
} catch (e) {}

$done(obj ? { body: JSON.stringify(obj) } : {});
