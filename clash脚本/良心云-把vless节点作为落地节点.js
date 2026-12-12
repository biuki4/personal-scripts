function main(config) {
  if (!config) {
    return config;
  }

  const infoKeywords = ['剩余流量', '距离下次重置', '套餐到期'];
  const dropGroupNames = new Set(['自动选择', '故障转移']);

  // 自建 vless 节点模板（198.44.56.54:6030）
  const baseVless = {
    type: 'vless',
    server: '198.44.56.54',
    port: 6030,
    uuid: '1160a23f-c30f-4cf9-ae8f-1a3cad7f2a1c',
    network: 'tcp',
    tls: true,
    udp: true,
    flow: 'xtls-rprx-vision',
    servername: 'www.apple.com',
    'client-fingerprint': 'chrome',
    'reality-opts': {
      'public-key': 'tget8VYEGCSZN8WH2vMXlXw3sIAXbykzxDHA4Dbz6Tc',
      'short-id': '6a5d48',
    },
  };

  const rawProxies = Array.isArray(config.proxies) ? config.proxies : [];

  // 1. 保留包含香港在内的原始节点，清理可能残留的 dialer-proxy
  const validOriginals = rawProxies
    .filter((p) => p && p.name && p.name !== 'vless')
    .map((p) => {
      const copy = { ...p };
      delete copy['dialer-proxy'];
      return copy;
    });

  // 2. 拆分出三个信息伪节点 vs 需生成落地节点的良心云节点
  const infoProxies = validOriginals.filter((p) =>
    infoKeywords.some((kw) => p.name.includes(kw))
  );
  const frontProxies = validOriginals.filter(
    (p) => !infoKeywords.some((kw) => p.name.includes(kw))
  );

  // 3. 为每个前置良心云节点生成对应的落地节点（先走前置节点 -> 再走 vless 落地）
  const landingProxies = frontProxies.map((fp) => ({
    ...baseVless,
    name: `落地-${fp.name}`,
    'dialer-proxy': fp.name,
  }));

  // 4. 独立 vless 节点（可选直连或备用）
  const directVless = {
    ...baseVless,
    name: 'vless',
  };

  // 5. 写入 proxies（落地节点 + 信息节点 + vless + 原始前置节点）
  config.proxies = [
    ...landingProxies,
    ...infoProxies,
    directVless,
    ...frontProxies,
  ];

  // 主分组展示：落地节点 + 信息伪节点 + vless（不含原始无落地良心云节点）
  const mainGroupProxies = [
    ...landingProxies.map((p) => p.name),
    ...infoProxies.map((p) => p.name),
    directVless.name,
  ];

  // 单独分组：原始无落地良心云节点
  const rawGroupName = '原始前置节点';
  const rawGroupProxies = frontProxies.map((p) => p.name);

  const existingGroups = Array.isArray(config['proxy-groups'])
    ? config['proxy-groups']
    : [];

  const updatedGroups = existingGroups
    .filter(
      (g) => g && g.name && g.name !== rawGroupName && !dropGroupNames.has(g.name)
    )
    .map((group) => ({
      ...group,
      proxies: [...mainGroupProxies],
    }));

  if (rawGroupProxies.length > 0) {
    updatedGroups.push({
      name: rawGroupName,
      type: 'select',
      proxies: rawGroupProxies,
    });
  }

  config['proxy-groups'] = updatedGroups;

  return config;
}