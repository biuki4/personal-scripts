// Clash Verge Rev 脚本模式
function main(config) {
  // 排除关键词列表
  const keywordsToRemove = [
    // 基础地区
    "香港", "HK", "Hong Kong", "HKBN", "HGC",
    "日本", "JP", "Japan", "Tokyo", "Osaka", "东京", "大阪",
    "德国", "DE", "Germany", "Frankfurt", "法兰克福",
    "法国", "FR", "France", "Paris", "巴黎",
    
    // 亚洲/东南亚
    "澳门", "MO", "Macao", "Macau",
    "韩国", "KR", "Korea", "Seoul", "首尔",
    "印度", "India", "IND", "Mumbai", "孟买",
    "泰国", "TH", "Thailand", "Bangkok", "曼谷",
    "印度尼西亚", "印尼", "ID", "Indonesia", "Jakarta", "雅加达",
    "马来西亚", "MY", "Malaysia", "Kuala Lumpur", "吉隆坡",
    "巴基斯坦", "PK", "Pakistan",
    "越南", "VN", "Vietnam", "Ho Chi Minh", "Hanoi", "胡志明", "河内",
    "菲律宾",
    "老挝", 
    "缅甸", 
    "泰国", 
    
    // 欧洲/美洲/中东
    "土耳其", "TR", "Turkey", "Istanbul", "伊斯坦布尔",
    "俄罗斯", "RU", "Russia", "Moscow", "莫斯科",
    "埃及", "EG", "Egypt", "Cairo", "开罗",
    "荷兰", "NL", "Netherlands", "Amsterdam", "阿姆斯特丹",
    "英国", "UK", "Great Britain", "United Kingdom", "London", "伦敦",
    "阿根廷", "AR", "Argentina", "Buenos Aires",
    "墨西哥", "MX", "Mexico",
    "迪拜", "Dubai", "UAE", "阿联酋", // 移除了容易误伤的 "AE"
    "智利", 
    "巴西", 
  ];

  // 1. 过滤 proxies
  if (config.proxies && Array.isArray(config.proxies)) {
    const beforeCount = config.proxies.length;
    config.proxies = config.proxies.filter(proxy => {
      return !keywordsToRemove.some(kw => 
        proxy.name.toLowerCase().includes(kw.toLowerCase())
      );
    });
    console.log(`[Script] 已移除节点: ${beforeCount - config.proxies.length} 个`);
  }

  // 2. 过滤 proxy-groups
  if (config["proxy-groups"] && Array.isArray(config["proxy-groups"])) {
    config["proxy-groups"].forEach(group => {
      if (group.proxies) {
        group.proxies = group.proxies.filter(proxyName => {
          const exists = config.proxies.some(p => p.name === proxyName);
          const isBuiltIn = ["DIRECT", "REJECT", "GLOBAL", "PASS"].includes(proxyName);
          const isGroup = config["proxy-groups"].some(g => g.name === proxyName);
          return exists || isBuiltIn || isGroup;
        });
      }
    });
  }

  return config;
}