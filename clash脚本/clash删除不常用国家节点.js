// Clash Verge Rev 脚本模式
function main(config) {
  // 1. 完整排除关键词列表（包含你新要求的五个国家）
  const keywordsToRemove = [
    // --- 第一批：港、日、德、法 ---
    "香港", "HK", "Hong Kong", "HKBN", "HGC",
    "日本", "JP", "Japan", "Tokyo", "Osaka", "东京", "大阪",
    "德国", "DE", "Germany", "Frankfurt", "法兰克福",
    "法国", "FR", "France", "Paris", "巴黎",
    
    // --- 第二批：澳、印、泰、印尼、马、巴、土、俄、韩 ---
    "澳门", "MO", "Macao", "Macau",
    "印度", "India", "IND", "Mumbai", "孟买",
    "泰国", "TH", "Thailand", "Bangkok", "曼谷",
    "印度尼西亚", "印尼", "ID", "Indonesia", "Jakarta", "雅加达",
    "马来西亚", "MY", "Malaysia", "Kuala Lumpur", "吉隆坡",
    "巴基斯坦", "PK", "Pakistan",
    "土耳其", "TR", "Turkey", "Istanbul", "伊斯坦布尔",
    "俄罗斯", "RU", "Russia", "Moscow", "莫斯科",
    "韩国", "KR", "Korea", "Seoul", "首尔",

    // --- 第三批（新增）：埃、越、荷、英、阿 ---
    "埃及", "EG", "Egypt", "Cairo", "开罗",
    "越南", "VN", "Vietnam", "Ho Chi Minh", "Hanoi", "胡志明", "河内",
    "荷兰", "NL", "Netherlands", "Amsterdam", "阿姆斯特丹",
    "英国", "UK", "Great Britain", "United Kingdom", "London", "伦敦",
    "阿根廷", "AR", "Argentina", "Buenos Aires"
  ];

  // 2. 过滤主代理列表 (proxies)
  if (config.proxies && Array.isArray(config.proxies)) {
    const beforeCount = config.proxies.length;
    
    config.proxies = config.proxies.filter(proxy => {
      // 只要节点名称包含列表中任何一个词（忽略大小写），就剔除
      return !keywordsToRemove.some(kw => 
        proxy.name.toLowerCase().includes(kw.toLowerCase())
      );
    });

    console.log(`过滤报告：已移除 ${beforeCount - config.proxies.length} 个节点，剩余 ${config.proxies.length} 个。`);
  }

  // 3. 同步清理策略组 (proxy-groups) 中的节点引用
  if (config["proxy-groups"] && Array.isArray(config["proxy-groups"])) {
    config["proxy-groups"].forEach(group => {
      if (group.proxies) {
        group.proxies = group.proxies.filter(proxyName => {
          // 保留仍然存在的节点、系统内置策略、以及其他策略组（嵌套）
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