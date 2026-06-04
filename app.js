(function attachApp(root) {
  const STORAGE_KEY = "healthy-recipe-app-state-v1";
  const weekdays = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
  const mealSlots = [
    ["breakfast", "早餐"],
    ["lunch", "午餐"],
    ["dinner", "晚餐"],
  ];
  const healthConditionOptions = ["高血压", "控糖", "痛风/尿酸", "肾病", "胃不舒服", "高血脂/脂肪肝", "胃酸反流", "便秘", "贫血", "孕期慎食", "减脂", "增肌"];
  const healthGoalOptions = ["低盐", "低糖", "低脂", "控油", "高蛋白", "高纤维", "补铁", "少辣", "少刺激", "清淡"];
  const healthStrictnessValues = ["notice", "light", "normal", "careful", "strict"];
  const healthStrictnessLabels = {
    notice: "仅标注，不影响排餐",
    light: "宽松，优先适合但不强制过滤",
    normal: "标准，排餐避开不建议",
    careful: "谨慎，有低风险菜时不用需注意",
    strict: "严格，优先只用适合菜",
  };
  const healthRules = {
    高血压: {
      caution: ["剁椒", "泡椒", "腊", "豆豉", "酸豆角", "酸萝卜", "咸", "酱油", "盐", "辣酱", "火腿", "午餐肉"],
      prefer: ["清淡", "蒸菜", "低盐"],
      reason: "高血压或低盐需求通常要控制盐、酱料和加工腌制食物。",
    },
    控糖: {
      caution: ["糖", "蜂蜜", "果汁", "甜", "白米饭", "糯米", "米粉", "面包", "面条", "饼", "土豆", "南瓜"],
      prefer: ["全麦", "燕麦", "糙米", "荞麦", "高蛋白", "蔬菜"],
      reason: "控糖需要关注精制碳水、含糖食物和单餐碳水量。",
    },
    "痛风/尿酸": {
      avoid: ["内脏", "动物内脏", "啤酒"],
      caution: ["虾", "虾仁", "海鲜", "贝", "鱼籽", "浓汤", "高汤", "沙丁鱼", "凤尾鱼"],
      prefer: ["鸡胸", "鸡蛋", "蔬菜", "低脂"],
      reason: "痛风或尿酸偏高时，海鲜、内脏和浓汤类食物需要谨慎。",
    },
    肾病: {
      caution: ["豆腐", "香干", "豆制品", "奶", "酸奶", "坚果", "花生", "全麦", "燕麦", "香蕉", "土豆", "番茄", "菠菜", "菌菇", "高蛋白", "虾", "鱼", "牛肉", "鸡胸"],
      prefer: ["清淡"],
      reason: "肾病饮食和分期、化验指标有关，蛋白质、钾、磷和钠都可能需要个别控制。",
    },
    胃不舒服: {
      caution: ["剁椒", "泡椒", "辣椒", "酸辣", "咖喱", "凉拌", "冰", "醋", "酸豆角", "酸萝卜"],
      prefer: ["蒸菜", "清淡", "汤菜", "热食"],
      reason: "胃不舒服时，辛辣、过酸、生冷食物更容易刺激肠胃。",
    },
    "高血脂/脂肪肝": {
      caution: ["五花", "肥肉", "排骨", "动物油", "黄油", "奶油", "油炸", "香肠", "腊", "肥牛", "肥羊"],
      prefer: ["低脂", "控油", "蒸菜", "清淡", "鱼", "鸡胸", "蔬菜", "燕麦"],
      maxEnergyKj: 2300,
      reason: "高血脂或脂肪肝通常要控制油脂、加工肉、肥肉和油炸食物。",
    },
    胃酸反流: {
      caution: ["辣椒", "酸辣", "泡椒", "剁椒", "醋", "咖啡", "薄荷", "油炸", "肥肉", "番茄", "柠檬"],
      prefer: ["清淡", "蒸菜", "少油", "汤菜", "热食"],
      reason: "胃酸反流时，辛辣、过酸、咖啡因和高油脂食物更容易诱发不适。",
    },
    便秘: {
      caution: ["油炸", "肥肉", "白米饭", "精制"],
      prefer: ["高纤维", "蔬菜", "全麦", "燕麦", "糙米", "红薯", "豆"],
      reason: "便秘时更适合增加膳食纤维和饮水，减少过油和精制主食。",
    },
    贫血: {
      caution: ["茶", "咖啡"],
      prefer: ["补铁", "牛肉", "瘦肉", "猪肝", "菠菜", "鸡蛋", "豆腐", "高蛋白"],
      reason: "贫血时要关注铁和蛋白质来源，茶和咖啡可能影响部分铁吸收。",
    },
    孕期慎食: {
      avoid: ["酒", "啤酒", "生食", "生鱼", "生腌"],
      caution: ["咖啡", "凉拌", "半熟蛋", "海鲜", "内脏", "高汞鱼", "腌制", "泡椒", "剁椒"],
      prefer: ["熟透", "鸡蛋", "牛奶", "瘦肉", "蔬菜", "清淡"],
      reason: "孕期要特别注意食材熟透、咖啡因、酒精、生食和高风险食材。",
    },
    减脂: {
      caution: ["排骨", "腊", "香肠", "五花", "肥肉", "油炸"],
      prefer: ["减脂", "低脂", "低卡", "高蛋白"],
      maxEnergyKj: 2200,
      reason: "减脂目标下，油脂较高或单餐热量偏高的菜需要控制频率和份量。",
    },
    增肌: {
      prefer: ["高蛋白", "鸡胸", "牛肉", "鸡蛋", "鱼", "虾"],
      minProtein: 30,
      reason: "增肌目标更需要稳定蛋白质来源。",
    },
  };
  const healthGoalRules = {
    低盐: healthRules.高血压,
    低糖: healthRules.控糖,
    低脂: healthRules.减脂,
    控油: healthRules["高血脂/脂肪肝"],
    高蛋白: healthRules.增肌,
    高纤维: healthRules.便秘,
    补铁: healthRules.贫血,
    少辣: healthRules.胃不舒服,
    少刺激: healthRules.胃酸反流,
    清淡: healthRules.胃不舒服,
  };
  const replacementRules = [
    { terms: ["腊", "香肠", "火腿", "午餐肉", "五花", "肥肉", "肥牛", "肥羊"], suggestion: "把加工肉或肥肉换成鸡胸肉、瘦肉、鱼肉或鸡蛋。" },
    { terms: ["油炸", "动物油", "黄油", "奶油"], suggestion: "把油炸或高油做法改成蒸、煮、炖或少油快炒。" },
    { terms: ["白米饭", "糯米", "米粉", "面包", "面条", "饼"], suggestion: "主食减量，优先换成燕麦、糙米、全麦或荞麦。" },
    { terms: ["剁椒", "泡椒", "辣椒", "酸辣", "咖喱", "辣酱"], suggestion: "把重辣改成不辣或微辣，用葱姜蒜、香菇、番茄少量提味。" },
    { terms: ["酱油", "盐", "咸", "豆豉", "酸豆角", "酸萝卜", "腌制"], suggestion: "减少盐和酱料，用新鲜香草、葱姜蒜或柠檬少量提味。" },
    { terms: ["糖", "蜂蜜", "果汁", "甜"], suggestion: "去掉额外糖，甜味优先来自少量完整水果。" },
    { terms: ["虾", "虾仁", "海鲜", "贝", "内脏", "浓汤", "高汤"], suggestion: "痛风或尿酸偏高时，优先换成鸡蛋、鸡胸肉或普通蔬菜。" },
    { terms: ["咖啡", "茶"], suggestion: "把咖啡或浓茶换成温水、淡牛奶或无糖低刺激饮品。" },
    { terms: ["生食", "生鱼", "生腌", "半熟蛋", "凉拌"], suggestion: "孕期或肠胃不适时，食材要做熟做透，避免生冷和半熟。" },
  ];
  const seedRecipeInputs = [
    {
      id: "seed-xiang-001",
      name: "剁椒蒸鱼块",
      types: ["main"],
      energyKj: 1850,
      protein: 38,
      tags: ["湘菜", "蒸菜", "高蛋白"],
      ingredients: [
        { name: "草鱼块", amount: 180, unit: "g", store: "超市" },
        { name: "剁椒", amount: 25, unit: "g", store: "超市" },
        { name: "姜", amount: 6, unit: "g", store: "已有" },
        { name: "葱", amount: 8, unit: "g", store: "已有" },
      ],
      steps: ["鱼块用姜片和少量盐腌 10 分钟。", "铺剁椒，水开后蒸 8-10 分钟。", "出锅撒葱花，淋少量热油或省略热油。"],
    },
    {
      id: "seed-xiang-002",
      name: "小炒黄牛肉瘦版",
      types: ["main"],
      energyKj: 2100,
      protein: 42,
      tags: ["湘菜", "牛肉", "快手"],
      ingredients: [
        { name: "瘦牛肉", amount: 170, unit: "g", store: "超市" },
        { name: "青椒", amount: 80, unit: "g", store: "超市" },
        { name: "香菜", amount: 15, unit: "g", store: "超市" },
        { name: "蒜", amount: 6, unit: "g", store: "已有" },
      ],
      steps: ["牛肉切薄片，用生抽和少量淀粉抓匀。", "热锅少油，先快炒牛肉至变色盛出。", "炒香蒜和青椒，回锅牛肉，加香菜快速翻匀。"],
    },
    {
      id: "seed-xiang-003",
      name: "湘味香干芹菜炒瘦肉",
      types: ["main"],
      energyKj: 1950,
      protein: 34,
      tags: ["湘菜", "豆制品", "家常"],
      ingredients: [
        { name: "瘦猪肉", amount: 120, unit: "g", store: "超市" },
        { name: "香干", amount: 120, unit: "g", store: "超市" },
        { name: "芹菜", amount: 120, unit: "g", store: "超市" },
        { name: "小米椒", amount: 8, unit: "g", store: "超市" },
      ],
      steps: ["瘦肉切丝，香干和芹菜切段。", "少油滑炒瘦肉至变色。", "加入香干、芹菜和小米椒翻炒，用生抽调味。"],
    },
    {
      id: "seed-xiang-004",
      name: "酸辣鸡胗",
      types: ["main"],
      energyKj: 1780,
      protein: 36,
      tags: ["湘菜", "酸辣", "高蛋白"],
      ingredients: [
        { name: "鸡胗", amount: 180, unit: "g", store: "超市" },
        { name: "泡椒", amount: 20, unit: "g", store: "超市" },
        { name: "芹菜", amount: 80, unit: "g", store: "超市" },
        { name: "蒜", amount: 6, unit: "g", store: "已有" },
      ],
      steps: ["鸡胗切薄片，焯水 30 秒后沥干。", "少油炒香蒜和泡椒。", "加入鸡胗和芹菜大火快炒，用醋和生抽收味。"],
    },
    {
      id: "seed-xiang-005",
      name: "口味虾仁魔芋",
      types: ["main"],
      energyKj: 1650,
      protein: 34,
      tags: ["湘菜", "虾仁", "低脂"],
      ingredients: [
        { name: "虾仁", amount: 170, unit: "g", store: "超市" },
        { name: "魔芋结", amount: 150, unit: "g", store: "超市" },
        { name: "青椒", amount: 70, unit: "g", store: "超市" },
        { name: "豆瓣酱", amount: 8, unit: "g", store: "已有" },
      ],
      steps: ["魔芋结焯水去味，虾仁擦干。", "少油炒香豆瓣酱，加入虾仁翻炒。", "加入魔芋和青椒炒匀，加少量水焖 2 分钟。"],
    },
    {
      id: "seed-xiang-006",
      name: "湘西外婆菜鸡蛋豆腐",
      types: ["main"],
      energyKj: 1900,
      protein: 30,
      tags: ["湘菜", "豆腐", "家常"],
      ingredients: [
        { name: "北豆腐", amount: 180, unit: "g", store: "超市" },
        { name: "鸡蛋", amount: 1, unit: "个", store: "超市" },
        { name: "外婆菜", amount: 35, unit: "g", store: "超市" },
        { name: "青椒", amount: 60, unit: "g", store: "超市" },
      ],
      steps: ["豆腐切块，鸡蛋打散。", "少油煎豆腐和鸡蛋至定型。", "加入外婆菜和青椒翻炒，少量生抽调味。"],
    },
    {
      id: "seed-xiang-007",
      name: "辣椒炒鸡胸",
      types: ["main"],
      energyKj: 1750,
      protein: 43,
      tags: ["湘菜", "鸡胸", "高蛋白"],
      ingredients: [
        { name: "鸡胸肉", amount: 180, unit: "g", store: "超市" },
        { name: "螺丝椒", amount: 120, unit: "g", store: "超市" },
        { name: "蒜", amount: 6, unit: "g", store: "已有" },
        { name: "生抽", amount: 8, unit: "ml", store: "已有" },
      ],
      steps: ["鸡胸切片，用生抽和胡椒腌 10 分钟。", "少油快炒鸡胸至刚熟盛出。", "炒香螺丝椒和蒜，回锅鸡胸翻匀。"],
    },
    {
      id: "seed-xiang-008",
      name: "酸豆角肉末蒸蛋",
      types: ["main"],
      energyKj: 1880,
      protein: 31,
      tags: ["湘菜", "蒸蛋", "备餐"],
      ingredients: [
        { name: "瘦肉末", amount: 100, unit: "g", store: "超市" },
        { name: "鸡蛋", amount: 2, unit: "个", store: "超市" },
        { name: "酸豆角", amount: 45, unit: "g", store: "超市" },
        { name: "葱", amount: 6, unit: "g", store: "已有" },
      ],
      steps: ["鸡蛋加温水打匀，过滤到碗中。", "肉末和酸豆角炒香后铺在蛋液上。", "中火蒸 10-12 分钟，出锅撒葱花。"],
    },
    {
      id: "seed-xiang-009",
      name: "剁椒蒸鸡腿肉",
      types: ["main"],
      energyKj: 2200,
      protein: 40,
      tags: ["湘菜", "鸡腿", "蒸菜"],
      ingredients: [
        { name: "去皮鸡腿肉", amount: 180, unit: "g", store: "超市" },
        { name: "剁椒", amount: 25, unit: "g", store: "超市" },
        { name: "金针菇", amount: 120, unit: "g", store: "超市" },
        { name: "姜", amount: 6, unit: "g", store: "已有" },
      ],
      steps: ["金针菇铺底，鸡腿肉切块放上。", "加姜丝和剁椒，水开蒸 12 分钟。", "出锅拌匀，让汤汁裹住鸡肉和金针菇。"],
    },
    {
      id: "seed-xiang-010",
      name: "攸县香干炒鸡丝",
      types: ["main"],
      energyKj: 1960,
      protein: 39,
      tags: ["湘菜", "香干", "鸡肉"],
      ingredients: [
        { name: "鸡胸肉", amount: 140, unit: "g", store: "超市" },
        { name: "攸县香干", amount: 130, unit: "g", store: "超市" },
        { name: "红椒", amount: 60, unit: "g", store: "超市" },
        { name: "蒜苗", amount: 50, unit: "g", store: "超市" },
      ],
      steps: ["鸡胸肉切丝腌 10 分钟，香干切片。", "少油炒鸡丝至变色。", "加入香干、红椒和蒜苗翻炒，用生抽收味。"],
    },
    {
      id: "seed-xiang-011",
      name: "擂辣椒皮蛋豆腐",
      types: ["main"],
      energyKj: 1720,
      protein: 24,
      tags: ["湘菜", "凉拌", "豆腐"],
      ingredients: [
        { name: "内酯豆腐", amount: 220, unit: "g", store: "超市" },
        { name: "皮蛋", amount: 1, unit: "个", store: "超市" },
        { name: "青椒", amount: 100, unit: "g", store: "超市" },
        { name: "蒜", amount: 6, unit: "g", store: "已有" },
      ],
      steps: ["青椒干锅煎软后撕条。", "豆腐切块，皮蛋切瓣。", "青椒、蒜、醋和生抽捣拌成汁，淋在豆腐皮蛋上。"],
    },
    {
      id: "seed-xiang-012",
      name: "湘味酸萝卜鸭胸",
      types: ["main"],
      energyKj: 2150,
      protein: 39,
      tags: ["湘菜", "鸭胸", "酸辣"],
      ingredients: [
        { name: "去皮鸭胸", amount: 170, unit: "g", store: "超市" },
        { name: "酸萝卜", amount: 80, unit: "g", store: "超市" },
        { name: "青椒", amount: 70, unit: "g", store: "超市" },
        { name: "姜", amount: 6, unit: "g", store: "已有" },
      ],
      steps: ["鸭胸切片，用姜和胡椒腌 10 分钟。", "少油炒鸭胸至变色。", "加入酸萝卜和青椒快炒，用少量生抽调味。"],
    },
    {
      id: "seed-xiang-013",
      name: "剁椒蒸茄子鸡肉末",
      types: ["main"],
      energyKj: 1850,
      protein: 33,
      tags: ["湘菜", "茄子", "蒸菜"],
      ingredients: [
        { name: "鸡肉末", amount: 140, unit: "g", store: "超市" },
        { name: "茄子", amount: 220, unit: "g", store: "超市" },
        { name: "剁椒", amount: 20, unit: "g", store: "超市" },
        { name: "蒜", amount: 6, unit: "g", store: "已有" },
      ],
      steps: ["茄子切条铺盘，鸡肉末加蒜末拌匀。", "鸡肉末铺在茄子上，加剁椒。", "水开蒸 12 分钟，出锅后拌匀。"],
    },
    {
      id: "seed-xiang-014",
      name: "湘味藕片炒牛肉",
      types: ["main"],
      energyKj: 2050,
      protein: 39,
      tags: ["湘菜", "牛肉", "脆爽"],
      ingredients: [
        { name: "瘦牛肉", amount: 150, unit: "g", store: "超市" },
        { name: "莲藕", amount: 160, unit: "g", store: "超市" },
        { name: "红椒", amount: 60, unit: "g", store: "超市" },
        { name: "蒜", amount: 6, unit: "g", store: "已有" },
      ],
      steps: ["牛肉切片腌好，莲藕切薄片焯水。", "少油快炒牛肉至变色盛出。", "炒莲藕和红椒，回锅牛肉，加醋和生抽调味。"],
    },
    {
      id: "seed-xiang-015",
      name: "湘味黄瓜拌鸡丝",
      types: ["main"],
      energyKj: 1450,
      protein: 40,
      tags: ["湘菜", "凉拌", "鸡胸"],
      ingredients: [
        { name: "鸡胸肉", amount: 170, unit: "g", store: "超市" },
        { name: "黄瓜", amount: 160, unit: "g", store: "超市" },
        { name: "小米椒", amount: 8, unit: "g", store: "超市" },
        { name: "蒜", amount: 6, unit: "g", store: "已有" },
      ],
      steps: ["鸡胸煮熟或蒸熟后撕成丝。", "黄瓜拍碎，小米椒和蒜切碎。", "用醋、生抽和少量辣椒油拌匀。"],
    },
    {
      id: "seed-xiang-016",
      name: "豆豉辣椒蒸排骨",
      types: ["main"],
      energyKj: 2450,
      protein: 36,
      tags: ["湘菜", "排骨", "蒸菜"],
      ingredients: [
        { name: "小排骨", amount: 180, unit: "g", store: "超市" },
        { name: "豆豉", amount: 10, unit: "g", store: "超市" },
        { name: "红椒", amount: 40, unit: "g", store: "超市" },
        { name: "土豆", amount: 120, unit: "g", store: "超市" },
      ],
      steps: ["排骨泡去血水，加豆豉和蒜末腌 20 分钟。", "土豆切片铺底，排骨放上。", "水开蒸 25 分钟，出锅撒红椒碎。"],
    },
    {
      id: "seed-xiang-017",
      name: "湖南米豆腐炒鸡蛋",
      types: ["main"],
      energyKj: 1820,
      protein: 23,
      tags: ["湘菜", "米豆腐", "家常"],
      ingredients: [
        { name: "米豆腐", amount: 220, unit: "g", store: "超市" },
        { name: "鸡蛋", amount: 2, unit: "个", store: "超市" },
        { name: "青椒", amount: 80, unit: "g", store: "超市" },
        { name: "豆瓣酱", amount: 8, unit: "g", store: "已有" },
      ],
      steps: ["米豆腐切块，鸡蛋炒成块。", "少油炒香豆瓣酱和青椒。", "加入米豆腐和鸡蛋轻炒，避免炒碎。"],
    },
    {
      id: "seed-xiang-018",
      name: "紫苏煎鱼减油版",
      types: ["main"],
      energyKj: 2000,
      protein: 37,
      tags: ["湘菜", "鱼", "紫苏"],
      ingredients: [
        { name: "鲈鱼片", amount: 180, unit: "g", store: "超市" },
        { name: "紫苏叶", amount: 10, unit: "g", store: "超市" },
        { name: "青椒", amount: 70, unit: "g", store: "超市" },
        { name: "姜", amount: 6, unit: "g", store: "已有" },
      ],
      steps: ["鱼片擦干，用姜和少量盐腌 10 分钟。", "不粘锅少油把鱼片两面煎定型。", "加入紫苏、青椒和少量水焖 2 分钟。"],
    },
    {
      id: "seed-xiang-019",
      name: "湘味空心菜牛肉末",
      types: ["main"],
      energyKj: 1680,
      protein: 32,
      tags: ["湘菜", "牛肉末", "蔬菜"],
      ingredients: [
        { name: "瘦牛肉末", amount: 120, unit: "g", store: "超市" },
        { name: "空心菜", amount: 250, unit: "g", store: "超市" },
        { name: "小米椒", amount: 8, unit: "g", store: "超市" },
        { name: "蒜", amount: 6, unit: "g", store: "已有" },
      ],
      steps: ["空心菜切段，牛肉末加生抽拌匀。", "少油炒香牛肉末和蒜。", "加入空心菜和小米椒大火快炒至断生。"],
    },
    {
      id: "seed-xiang-020",
      name: "腊味风味鸡胸炒花菜",
      types: ["main"],
      energyKj: 1880,
      protein: 42,
      tags: ["湘菜", "鸡胸", "花菜"],
      ingredients: [
        { name: "鸡胸肉", amount: 170, unit: "g", store: "超市" },
        { name: "花菜", amount: 220, unit: "g", store: "超市" },
        { name: "烟熏辣椒粉", amount: 3, unit: "g", store: "超市" },
        { name: "蒜苗", amount: 50, unit: "g", store: "超市" },
      ],
      steps: ["花菜焯水 1 分钟，鸡胸切片。", "少油炒鸡胸至变色，加入烟熏辣椒粉。", "加入花菜和蒜苗翻炒，做出腊味风格。"],
    },
    {
      id: "seed-fat-001",
      name: "柠檬黑椒鸡胸藜麦碗",
      types: ["main"],
      energyKj: 1850,
      protein: 43,
      tags: ["减脂", "高蛋白", "鸡胸"],
      ingredients: [
        { name: "鸡胸肉", amount: 170, unit: "g", store: "超市" },
        { name: "熟藜麦", amount: 90, unit: "g", store: "超市" },
        { name: "西兰花", amount: 160, unit: "g", store: "超市" },
        { name: "柠檬汁", amount: 10, unit: "ml", store: "超市" },
      ],
      steps: ["鸡胸用柠檬汁、黑胡椒和少量盐腌 15 分钟。", "鸡胸煎熟或蒸熟后切片。", "搭配熟藜麦和焯熟西兰花装碗。"],
    },
    {
      id: "seed-fat-002",
      name: "虾仁西兰花糙米饭",
      types: ["main"],
      energyKj: 1750,
      protein: 36,
      tags: ["减脂", "虾仁", "低脂"],
      ingredients: [
        { name: "虾仁", amount: 170, unit: "g", store: "超市" },
        { name: "西兰花", amount: 180, unit: "g", store: "超市" },
        { name: "熟糙米饭", amount: 100, unit: "g", store: "超市" },
        { name: "蒜", amount: 5, unit: "g", store: "已有" },
      ],
      steps: ["虾仁用黑胡椒和蒜末腌 5 分钟。", "西兰花焯熟，虾仁少油煎熟。", "和糙米饭装盘，用柠檬汁提味。"],
    },
    {
      id: "seed-fat-003",
      name: "番茄牛肉豆腐汤",
      types: ["main"],
      energyKj: 1680,
      protein: 38,
      tags: ["减脂", "汤菜", "牛肉"],
      ingredients: [
        { name: "瘦牛肉片", amount: 140, unit: "g", store: "超市" },
        { name: "嫩豆腐", amount: 180, unit: "g", store: "超市" },
        { name: "番茄", amount: 220, unit: "g", store: "超市" },
        { name: "娃娃菜", amount: 120, unit: "g", store: "超市" },
      ],
      steps: ["番茄炒软或煮软出汤。", "加入清水、豆腐和娃娃菜煮开。", "下牛肉片烫熟，少盐和胡椒调味。"],
    },
    {
      id: "seed-fat-004",
      name: "鸡蛋金枪鱼生菜卷",
      types: ["main"],
      energyKj: 1550,
      protein: 37,
      tags: ["减脂", "金枪鱼", "快手"],
      ingredients: [
        { name: "水浸金枪鱼", amount: 120, unit: "g", store: "超市" },
        { name: "鸡蛋", amount: 1, unit: "个", store: "超市" },
        { name: "生菜", amount: 160, unit: "g", store: "超市" },
        { name: "黄瓜", amount: 120, unit: "g", store: "超市" },
      ],
      steps: ["鸡蛋煮熟切片，金枪鱼沥干。", "生菜洗净，黄瓜切条。", "用生菜包金枪鱼、鸡蛋和黄瓜，少量酸奶芥末调味。"],
    },
    {
      id: "seed-fat-005",
      name: "低脂鸡肉丸冬瓜汤",
      types: ["main"],
      energyKj: 1450,
      protein: 39,
      tags: ["减脂", "鸡肉丸", "汤菜"],
      ingredients: [
        { name: "鸡肉末", amount: 170, unit: "g", store: "超市" },
        { name: "冬瓜", amount: 260, unit: "g", store: "超市" },
        { name: "蛋清", amount: 1, unit: "个", store: "超市" },
        { name: "姜", amount: 5, unit: "g", store: "已有" },
      ],
      steps: ["鸡肉末加蛋清、姜末和胡椒搅上劲。", "冬瓜煮开后挤入鸡肉丸。", "煮至丸子浮起，少盐调味。"],
    },
    {
      id: "seed-fat-006",
      name: "香煎三文鱼芦笋",
      types: ["main"],
      energyKj: 2350,
      protein: 36,
      tags: ["减脂", "三文鱼", "优质脂肪"],
      ingredients: [
        { name: "三文鱼", amount: 160, unit: "g", store: "超市" },
        { name: "芦笋", amount: 180, unit: "g", store: "超市" },
        { name: "圣女果", amount: 120, unit: "g", store: "超市" },
        { name: "柠檬汁", amount: 10, unit: "ml", store: "超市" },
      ],
      steps: ["三文鱼撒黑胡椒和少量盐。", "不粘锅少油煎三文鱼两面。", "芦笋和圣女果同锅煎熟，淋柠檬汁。"],
    },
    {
      id: "seed-fat-007",
      name: "鸡胸鹰嘴豆沙拉",
      types: ["main"],
      energyKj: 1900,
      protein: 41,
      tags: ["减脂", "沙拉", "高蛋白"],
      ingredients: [
        { name: "鸡胸肉", amount: 150, unit: "g", store: "超市" },
        { name: "熟鹰嘴豆", amount: 80, unit: "g", store: "超市" },
        { name: "生菜", amount: 120, unit: "g", store: "超市" },
        { name: "番茄", amount: 150, unit: "g", store: "超市" },
      ],
      steps: ["鸡胸蒸熟或煎熟后切片。", "生菜和番茄切好，加入鹰嘴豆。", "用醋、黑胡椒和少量橄榄油拌匀。"],
    },
    {
      id: "seed-fat-008",
      name: "魔芋鸡丝凉面",
      types: ["main"],
      energyKj: 1250,
      protein: 38,
      tags: ["减脂", "魔芋", "凉拌"],
      ingredients: [
        { name: "鸡胸肉", amount: 160, unit: "g", store: "超市" },
        { name: "魔芋面", amount: 180, unit: "g", store: "超市" },
        { name: "黄瓜", amount: 120, unit: "g", store: "超市" },
        { name: "胡萝卜", amount: 60, unit: "g", store: "超市" },
      ],
      steps: ["鸡胸煮熟撕丝，魔芋面焯水沥干。", "黄瓜和胡萝卜切丝。", "用醋、生抽、蒜末和少量芝麻酱拌匀。"],
    },
    {
      id: "seed-fat-009",
      name: "清蒸鳕鱼南瓜盘",
      types: ["main"],
      energyKj: 1650,
      protein: 35,
      tags: ["减脂", "鳕鱼", "蒸菜"],
      ingredients: [
        { name: "鳕鱼", amount: 170, unit: "g", store: "超市" },
        { name: "南瓜", amount: 180, unit: "g", store: "超市" },
        { name: "西葫芦", amount: 120, unit: "g", store: "超市" },
        { name: "姜", amount: 5, unit: "g", store: "已有" },
      ],
      steps: ["南瓜先蒸 8 分钟。", "加入鳕鱼、西葫芦和姜丝继续蒸 7 分钟。", "出锅用少量生抽和柠檬汁调味。"],
    },
    {
      id: "seed-fat-010",
      name: "牛肉菌菇荞麦面",
      types: ["main"],
      energyKj: 2050,
      protein: 40,
      tags: ["减脂", "荞麦面", "牛肉"],
      ingredients: [
        { name: "瘦牛肉", amount: 140, unit: "g", store: "超市" },
        { name: "荞麦面", amount: 70, unit: "g", store: "超市" },
        { name: "蘑菇", amount: 160, unit: "g", store: "超市" },
        { name: "菠菜", amount: 100, unit: "g", store: "超市" },
      ],
      steps: ["荞麦面煮熟过凉水。", "蘑菇和菠菜煮熟，牛肉片烫熟。", "用清汤、生抽和胡椒调味后合并。"],
    },
    {
      id: "seed-fat-011",
      name: "豆腐虾仁蒸蛋",
      types: ["main"],
      energyKj: 1500,
      protein: 35,
      tags: ["减脂", "蒸蛋", "虾仁"],
      ingredients: [
        { name: "嫩豆腐", amount: 180, unit: "g", store: "超市" },
        { name: "虾仁", amount: 120, unit: "g", store: "超市" },
        { name: "鸡蛋", amount: 1, unit: "个", store: "超市" },
        { name: "葱", amount: 5, unit: "g", store: "已有" },
      ],
      steps: ["鸡蛋加温水打匀，豆腐切块放入碗中。", "倒入蛋液，水开蒸 8 分钟。", "放虾仁再蒸 3 分钟，出锅撒葱。"],
    },
    {
      id: "seed-fat-012",
      name: "鸡胸彩椒燕麦饭",
      types: ["main"],
      energyKj: 1780,
      protein: 42,
      tags: ["减脂", "燕麦饭", "鸡胸"],
      ingredients: [
        { name: "鸡胸肉", amount: 170, unit: "g", store: "超市" },
        { name: "熟燕麦饭", amount: 90, unit: "g", store: "超市" },
        { name: "彩椒", amount: 140, unit: "g", store: "超市" },
        { name: "洋葱", amount: 60, unit: "g", store: "超市" },
      ],
      steps: ["鸡胸切丁，用黑胡椒和生抽腌制。", "少油炒鸡胸和彩椒洋葱。", "加入熟燕麦饭翻匀，控制盐量。"],
    },
    {
      id: "seed-fat-013",
      name: "番茄鸡蛋虾滑汤",
      types: ["main"],
      energyKj: 1600,
      protein: 34,
      tags: ["减脂", "汤菜", "虾滑"],
      ingredients: [
        { name: "虾滑", amount: 140, unit: "g", store: "超市" },
        { name: "鸡蛋", amount: 1, unit: "个", store: "超市" },
        { name: "番茄", amount: 220, unit: "g", store: "超市" },
        { name: "菠菜", amount: 100, unit: "g", store: "超市" },
      ],
      steps: ["番茄煮软出汤。", "挤入虾滑煮至浮起。", "淋入蛋液，加入菠菜煮软。"],
    },
    {
      id: "seed-fat-014",
      name: "低脂牛肉生菜拌饭",
      types: ["main"],
      energyKj: 1900,
      protein: 38,
      tags: ["减脂", "牛肉", "拌饭"],
      ingredients: [
        { name: "瘦牛肉末", amount: 140, unit: "g", store: "超市" },
        { name: "熟糙米饭", amount: 100, unit: "g", store: "超市" },
        { name: "生菜", amount: 150, unit: "g", store: "超市" },
        { name: "玉米粒", amount: 50, unit: "g", store: "超市" },
      ],
      steps: ["牛肉末少油炒熟，用黑胡椒和生抽调味。", "生菜切碎，和糙米饭、玉米粒装碗。", "铺牛肉末，拌匀后食用。"],
    },
    {
      id: "seed-fat-015",
      name: "鸡胸豆芽海带汤",
      types: ["main"],
      energyKj: 1380,
      protein: 39,
      tags: ["减脂", "汤菜", "低卡"],
      ingredients: [
        { name: "鸡胸肉", amount: 160, unit: "g", store: "超市" },
        { name: "豆芽", amount: 180, unit: "g", store: "超市" },
        { name: "海带结", amount: 100, unit: "g", store: "超市" },
        { name: "姜", amount: 5, unit: "g", store: "已有" },
      ],
      steps: ["鸡胸煮熟撕成丝。", "锅中加水、姜片和海带结煮开。", "加入豆芽和鸡丝煮 2 分钟，少盐调味。"],
    },
    {
      id: "seed-fat-016",
      name: "香煎鸡胸蘑菇菠菜",
      types: ["main"],
      energyKj: 1700,
      protein: 44,
      tags: ["减脂", "鸡胸", "高蛋白"],
      ingredients: [
        { name: "鸡胸肉", amount: 180, unit: "g", store: "超市" },
        { name: "蘑菇", amount: 160, unit: "g", store: "超市" },
        { name: "菠菜", amount: 120, unit: "g", store: "超市" },
        { name: "黑胡椒", amount: 1, unit: "g", store: "已有" },
      ],
      steps: ["鸡胸用黑胡椒和少量盐腌制。", "不粘锅少油煎熟鸡胸。", "同锅炒蘑菇和菠菜，搭配鸡胸装盘。"],
    },
    {
      id: "seed-fat-017",
      name: "酸奶咖喱鸡胸花菜",
      types: ["main"],
      energyKj: 1820,
      protein: 43,
      tags: ["减脂", "咖喱", "鸡胸"],
      ingredients: [
        { name: "鸡胸肉", amount: 170, unit: "g", store: "超市" },
        { name: "花菜", amount: 220, unit: "g", store: "超市" },
        { name: "无糖酸奶", amount: 60, unit: "g", store: "超市" },
        { name: "咖喱粉", amount: 5, unit: "g", store: "超市" },
      ],
      steps: ["鸡胸切块，用酸奶和咖喱粉腌 15 分钟。", "花菜焯水至半熟。", "少油炒鸡胸，加入花菜和少量水焖熟。"],
    },
    {
      id: "seed-fat-018",
      name: "虾仁豆腐西葫芦锅",
      types: ["main"],
      energyKj: 1520,
      protein: 36,
      tags: ["减脂", "虾仁", "豆腐"],
      ingredients: [
        { name: "虾仁", amount: 140, unit: "g", store: "超市" },
        { name: "北豆腐", amount: 160, unit: "g", store: "超市" },
        { name: "西葫芦", amount: 180, unit: "g", store: "超市" },
        { name: "番茄", amount: 120, unit: "g", store: "超市" },
      ],
      steps: ["番茄煮软成汤底。", "加入豆腐和西葫芦煮 4 分钟。", "加入虾仁煮熟，用胡椒调味。"],
    },
    {
      id: "seed-fat-019",
      name: "牛肉藜麦彩蔬碗",
      types: ["main"],
      energyKj: 1980,
      protein: 39,
      tags: ["减脂", "藜麦", "牛肉"],
      ingredients: [
        { name: "瘦牛肉", amount: 140, unit: "g", store: "超市" },
        { name: "熟藜麦", amount: 90, unit: "g", store: "超市" },
        { name: "西兰花", amount: 120, unit: "g", store: "超市" },
        { name: "胡萝卜", amount: 80, unit: "g", store: "超市" },
      ],
      steps: ["牛肉切片，用黑胡椒和生抽腌制。", "西兰花和胡萝卜焯熟。", "牛肉煎熟后与藜麦和彩蔬装碗。"],
    },
    {
      id: "seed-fat-020",
      name: "鸡丝紫甘蓝荞麦沙拉",
      types: ["main"],
      energyKj: 1720,
      protein: 38,
      tags: ["减脂", "沙拉", "荞麦"],
      ingredients: [
        { name: "鸡胸肉", amount: 150, unit: "g", store: "超市" },
        { name: "熟荞麦面", amount: 90, unit: "g", store: "超市" },
        { name: "紫甘蓝", amount: 120, unit: "g", store: "超市" },
        { name: "黄瓜", amount: 100, unit: "g", store: "超市" },
      ],
      steps: ["鸡胸蒸熟撕丝，荞麦面煮熟过凉。", "紫甘蓝和黄瓜切丝。", "用醋、柠檬汁、生抽和少量芝麻油拌匀。"],
    },
    {
      id: "seed-breakfast-001",
      name: "燕麦酸奶蓝莓杯",
      types: ["breakfast"],
      energyKj: 1350,
      protein: 24,
      tags: ["早餐", "燕麦", "高蛋白"],
      ingredients: [
        { name: "即食燕麦", amount: 45, unit: "g", store: "超市" },
        { name: "无糖酸奶", amount: 180, unit: "g", store: "超市" },
        { name: "蓝莓", amount: 60, unit: "g", store: "超市" },
        { name: "奇亚籽", amount: 8, unit: "g", store: "超市" },
      ],
      steps: ["燕麦、酸奶和奇亚籽混合。", "冷藏 10 分钟或提前一晚准备。", "吃前加入蓝莓，拌匀即可。"],
    },
    {
      id: "seed-breakfast-002",
      name: "鸡蛋菠菜全麦卷",
      types: ["breakfast"],
      energyKj: 1600,
      protein: 28,
      tags: ["早餐", "鸡蛋", "全麦"],
      ingredients: [
        { name: "全麦饼", amount: 1, unit: "张", store: "超市" },
        { name: "鸡蛋", amount: 2, unit: "个", store: "超市" },
        { name: "菠菜", amount: 80, unit: "g", store: "超市" },
        { name: "番茄", amount: 80, unit: "g", store: "超市" },
      ],
      steps: ["菠菜焯软，鸡蛋炒成嫩蛋。", "全麦饼加热 20 秒。", "铺入鸡蛋、菠菜和番茄后卷起。"],
    },
    {
      id: "seed-breakfast-003",
      name: "豆腐鸡蛋蔬菜羹",
      types: ["breakfast"],
      energyKj: 1280,
      protein: 25,
      tags: ["早餐", "豆腐", "热食"],
      ingredients: [
        { name: "嫩豆腐", amount: 180, unit: "g", store: "超市" },
        { name: "鸡蛋", amount: 1, unit: "个", store: "超市" },
        { name: "小白菜", amount: 100, unit: "g", store: "超市" },
        { name: "玉米粒", amount: 40, unit: "g", store: "超市" },
      ],
      steps: ["豆腐切小块，小白菜切碎。", "锅中加水煮开，放豆腐、小白菜和玉米粒。", "淋入蛋液，少盐和胡椒调味。"],
    },
    {
      id: "seed-breakfast-004",
      name: "金枪鱼牛油果吐司",
      types: ["breakfast"],
      energyKj: 1720,
      protein: 30,
      tags: ["早餐", "金枪鱼", "吐司"],
      ingredients: [
        { name: "全麦吐司", amount: 2, unit: "片", store: "超市" },
        { name: "水浸金枪鱼", amount: 90, unit: "g", store: "超市" },
        { name: "牛油果", amount: 60, unit: "g", store: "超市" },
        { name: "黄瓜", amount: 60, unit: "g", store: "超市" },
      ],
      steps: ["金枪鱼沥干，牛油果压成泥。", "全麦吐司烤热。", "涂牛油果泥，铺金枪鱼和黄瓜片。"],
    },
    {
      id: "seed-breakfast-005",
      name: "香蕉蛋白燕麦煎饼",
      types: ["breakfast"],
      energyKj: 1550,
      protein: 27,
      tags: ["早餐", "燕麦", "煎饼"],
      ingredients: [
        { name: "香蕉", amount: 1, unit: "根", store: "超市" },
        { name: "鸡蛋", amount: 1, unit: "个", store: "超市" },
        { name: "燕麦粉", amount: 45, unit: "g", store: "超市" },
        { name: "蛋白粉", amount: 15, unit: "g", store: "超市" },
      ],
      steps: ["香蕉压泥，与鸡蛋、燕麦粉和蛋白粉混合。", "不粘锅小火摊成小饼。", "两面煎熟，可配少量酸奶。"],
    },
    {
      id: "seed-breakfast-006",
      name: "鸡胸玉米蛋饼",
      types: ["breakfast"],
      energyKj: 1500,
      protein: 34,
      tags: ["早餐", "鸡胸", "蛋饼"],
      ingredients: [
        { name: "熟鸡胸肉", amount: 90, unit: "g", store: "超市" },
        { name: "鸡蛋", amount: 2, unit: "个", store: "超市" },
        { name: "玉米粒", amount: 50, unit: "g", store: "超市" },
        { name: "胡萝卜", amount: 40, unit: "g", store: "超市" },
      ],
      steps: ["熟鸡胸撕碎，胡萝卜切小丁。", "鸡蛋打散，加入鸡胸、玉米和胡萝卜。", "不粘锅小火煎成蛋饼。"],
    },
    {
      id: "seed-breakfast-007",
      name: "虾仁蔬菜粥",
      types: ["breakfast"],
      energyKj: 1420,
      protein: 29,
      tags: ["早餐", "虾仁", "粥"],
      ingredients: [
        { name: "虾仁", amount: 110, unit: "g", store: "超市" },
        { name: "熟糙米饭", amount: 100, unit: "g", store: "超市" },
        { name: "青菜", amount: 100, unit: "g", store: "超市" },
        { name: "蘑菇", amount: 80, unit: "g", store: "超市" },
      ],
      steps: ["熟糙米饭加水煮开。", "加入蘑菇和青菜煮软。", "放入虾仁煮熟，用胡椒调味。"],
    },
    {
      id: "seed-breakfast-008",
      name: "紫薯鸡蛋酸奶盘",
      types: ["breakfast"],
      energyKj: 1480,
      protein: 26,
      tags: ["早餐", "紫薯", "酸奶"],
      ingredients: [
        { name: "紫薯", amount: 160, unit: "g", store: "超市" },
        { name: "鸡蛋", amount: 2, unit: "个", store: "超市" },
        { name: "无糖酸奶", amount: 120, unit: "g", store: "超市" },
        { name: "坚果碎", amount: 8, unit: "g", store: "超市" },
      ],
      steps: ["紫薯蒸熟切块，鸡蛋煮熟。", "酸奶倒入碗中。", "摆入紫薯和鸡蛋，撒少量坚果碎。"],
    },
    {
      id: "seed-breakfast-009",
      name: "牛肉番茄全麦三明治",
      types: ["breakfast"],
      energyKj: 1780,
      protein: 33,
      tags: ["早餐", "牛肉", "三明治"],
      ingredients: [
        { name: "全麦吐司", amount: 2, unit: "片", store: "超市" },
        { name: "瘦牛肉片", amount: 90, unit: "g", store: "超市" },
        { name: "番茄", amount: 100, unit: "g", store: "超市" },
        { name: "生菜", amount: 60, unit: "g", store: "超市" },
      ],
      steps: ["牛肉片煎熟，用黑胡椒调味。", "全麦吐司烤热，番茄切片。", "夹入牛肉、生菜和番茄，压紧后切半。"],
    },
    {
      id: "seed-breakfast-010",
      name: " cottage cheese 水果碗",
      types: ["breakfast"],
      energyKj: 1320,
      protein: 31,
      tags: ["早餐", "奶酪", "快手"],
      ingredients: [
        { name: "cottage cheese", amount: 180, unit: "g", store: "超市" },
        { name: "苹果", amount: 120, unit: "g", store: "超市" },
        { name: "草莓", amount: 80, unit: "g", store: "超市" },
        { name: "燕麦片", amount: 25, unit: "g", store: "超市" },
      ],
      steps: ["苹果切丁，草莓切半。", "cottage cheese 放入碗中。", "加入水果和燕麦片，拌匀即可。"],
    },
  ];

  function createInitialState(todayIso) {
    return {
      plannerVersion: 1,
      weekStart: getMondayIso(todayIso ? parseIsoDate(todayIso) : new Date()),
      mainDay: "周日",
      topUpDay: "周三",
      servings: 2,
      targetMe: 9400,
      targetPartner: 6700,
      riceEnergy: 650,
      customRecipes: getSeedRecipes(),
      deletedRecipeIds: [],
      pantryItems: [],
      plan: null,
      currentView: "home",
      activeTrip: "main",
      recipeFilter: "all",
      recipeSearch: "",
      healthProfile: normalizeHealthProfile(),
      checks: {},
      syncCode: "",
    };
  }

  function normalizeRecipe(input) {
    if (!input || typeof input !== "object") {
      throw new Error("菜谱必须是对象。");
    }

    const name = cleanText(input.name);
    if (!name) throw new Error("菜谱缺少菜名。");

    const types = normalizeTypes(input.types);
    const energyKj = cleanNumber(input.energyKj ?? input.energy ?? input.calories, 0);
    const protein = cleanNumber(input.protein, 0);
    const tags = normalizeTextList(input.tags);
    const ingredients = normalizeIngredients(input.ingredients);
    const steps = normalizeTextList(input.steps);
    const seed = `${name}|${types.join(",")}|${energyKj}|${tags.join(",")}`;

    return {
      id: cleanText(input.id) || `r-${hashText(seed)}`,
      name,
      types,
      energyKj,
      protein,
      tags,
      ingredients,
      steps,
      source: cleanText(input.source) || "custom",
    };
  }

  function importRecipesFromJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    const items = Array.isArray(parsed) ? parsed : [parsed];
    return items.map(normalizeRecipe);
  }

  function normalizeHealthProfile(input = {}) {
    const notes = cleanText(input.notes);
    const inferred = inferHealthTerms(notes);
    const conditions = uniqueText([
      ...normalizeTextList(input.conditions).map(normalizeHealthCondition).filter(Boolean),
      ...inferred.conditions,
    ]);
    const goals = uniqueText(normalizeTextList(input.goals).map(normalizeHealthGoal).filter(Boolean));
    const allergies = uniqueText(normalizeTextList(input.allergies));
    const avoidIngredients = uniqueText([
      ...normalizeTextList(input.avoidIngredients),
      ...inferred.avoidIngredients,
    ]);
    const strictness = healthStrictnessValues.includes(input.strictness) ? input.strictness : "normal";

    return {
      conditions,
      allergies,
      avoidIngredients,
      goals,
      strictness,
      notes,
    };
  }

  function analyzeRecipeForHealth(recipe, inputProfile = {}) {
    const profile = normalizeHealthProfile(inputProfile);
    const text = getRecipeHealthText(recipe);
    const reasons = [];
    const positives = [];
    const suggestions = [];
    const matchedTerms = [];

    findTermMatches(text, profile.allergies).forEach((term) => {
      matchedTerms.push(term);
      reasons.push(`含 ${term}，已列为过敏食材，最好避开。`);
      suggestions.push(`去掉 ${term}，换成不过敏且同类的安全食材。`);
    });

    findTermMatches(text, profile.avoidIngredients).forEach((term) => {
      matchedTerms.push(term);
      reasons.push(`包含忌口食材 ${term}，不建议安排。`);
      suggestions.push(`去掉 ${term}，换成健康档案允许的食材。`);
    });

    profile.conditions.forEach((condition) => applyHealthRule(recipe, text, condition, healthRules[condition], reasons, positives, matchedTerms, suggestions));
    profile.goals.forEach((goal) => applyHealthRule(recipe, text, goal, healthGoalRules[goal], reasons, positives, matchedTerms, suggestions));

    const uniqueReasons = uniqueText(reasons);
    const uniquePositives = uniqueText(positives);
    const uniqueSuggestions = uniqueText(suggestions);
    const hasDirectAvoid = profile.allergies.some((term) => textIncludesTerm(text, term))
      || profile.avoidIngredients.some((term) => textIncludesTerm(text, term))
      || profile.conditions.some((condition) => hasAvoidRuleMatch(text, healthRules[condition]));
    const level = hasDirectAvoid ? "avoid" : uniqueReasons.length ? "caution" : uniquePositives.length ? "good" : "neutral";

    return {
      level,
      label: healthLevelLabel(level),
      reasons: uniqueReasons,
      positives: uniquePositives,
      suggestions: uniqueSuggestions,
      matchedTerms: uniqueText(matchedTerms),
    };
  }

  function getSeedRecipes() {
    return seedRecipeInputs.map((recipe) => normalizeRecipe({ ...recipe, source: "seed" }));
  }

  function generateWeekPlan(recipes, weekStart, options = {}) {
    const usable = Array.isArray(recipes) ? recipes : [];
    if (usable.length === 0) return null;

    const mains = usable.filter((recipe) => recipe.types.includes("main"));
    const breakfasts = usable.filter((recipe) => recipe.types.includes("breakfast"));
    const profile = normalizeHealthProfile(options.healthProfile);
    const mainPool = getHealthAdjustedMealPool(mains.length > 0 ? mains : usable, profile);
    const breakfastPool = getHealthAdjustedMealPool(breakfasts.length > 0 ? breakfasts : mainPool, profile);
    const seed = getWeekSeed(weekStart) + cleanNumber(options.offset, 0);
    const lunchOffset = mainPool.length > 1 ? Math.max(1, Math.ceil(mainPool.length / 2)) : 0;
    const dinners = weekdays.map((_, index) => mainPool[(seed + index) % mainPool.length].id);
    const lunches = weekdays.map((_, index) => {
      const excluded = new Set([dinners[index]]);
      if (index > 0) excluded.add(dinners[index - 1]);
      return pickMealId(mainPool, seed + index + lunchOffset, excluded);
    });

    return weekdays.map((day, index) => ({
      day,
      breakfast: breakfastPool[(seed + index) % breakfastPool.length].id,
      lunch: lunches[index],
      dinner: dinners[index],
    }));
  }

  function pickMealId(pool, startIndex, excludedIds = new Set()) {
    if (!Array.isArray(pool) || !pool.length) return "";
    for (let offset = 0; offset < pool.length; offset += 1) {
      const recipe = pool[(startIndex + offset) % pool.length];
      if (!excludedIds.has(recipe.id)) return recipe.id;
    }
    return pool[startIndex % pool.length].id;
  }

  function buildShoppingGroups(plan, recipes, servings = 2, topUpDay = "周三", pantryItems = []) {
    const groups = { main: [], topUp: [] };
    if (!Array.isArray(plan) || !Array.isArray(recipes)) return groups;

    const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]));
    const topUpIndex = getTopUpIndex(topUpDay);
    const pantryNames = normalizePantryItems(pantryItems);
    const buckets = { main: new Map(), topUp: new Map() };

    plan.forEach((dayPlan, dayIndex) => {
      const trip = getShoppingTripForDay(dayIndex, topUpIndex);
      addMealIngredients(buckets[trip], byId.get(dayPlan.breakfast), servings, pantryNames);
      addMealIngredients(buckets[trip], byId.get(dayPlan.lunch), servings, pantryNames);
      addMealIngredients(buckets[trip], byId.get(dayPlan.dinner), servings, pantryNames);
    });

    groups.main = sortShoppingItems([...buckets.main.values()]);
    groups.topUp = sortShoppingItems([...buckets.topUp.values()]);
    return groups;
  }

  function getTopUpIndex(topUpDay) {
    const index = weekdays.indexOf(topUpDay);
    return index >= 0 ? index : weekdays.indexOf("周三");
  }

  function getShoppingTripForDay(dayIndex, topUpIndex) {
    return dayIndex > topUpIndex ? "topUp" : "main";
  }

  function encodeSyncState(state) {
    const payload = {
      plannerVersion: state.plannerVersion,
      weekStart: state.weekStart,
      mainDay: state.mainDay,
      topUpDay: state.topUpDay,
      servings: state.servings,
      targetMe: state.targetMe,
      targetPartner: state.targetPartner,
      riceEnergy: state.riceEnergy,
      healthProfile: normalizeHealthProfile(state.healthProfile),
      customRecipes: state.customRecipes,
      deletedRecipeIds: state.deletedRecipeIds,
      pantryItems: state.pantryItems,
      plan: state.plan,
      checks: state.checks,
      savedAt: new Date().toISOString(),
    };
    return utf8ToBase64(JSON.stringify(payload));
  }

  function decodeSyncState(code) {
    if (!cleanText(code)) throw new Error("同步码为空。");
    const payload = JSON.parse(base64ToUtf8(code.replace(/\s/g, "")));
    const fallback = createInitialState();
    return normalizeState({ ...fallback, ...payload });
  }

  function cleanText(value) {
    return String(value ?? "").trim();
  }

  function cleanNumber(value, fallback = 0) {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
  }

  function normalizeTypes(types) {
    const list = normalizeTextList(types).filter((type) => ["breakfast", "main"].includes(type));
    return list.length > 0 ? [...new Set(list)] : ["main"];
  }

  function normalizeTextList(value) {
    if (Array.isArray(value)) return value.map(cleanText).filter(Boolean);
    if (typeof value === "string") {
      return value
        .split(/[\n,，、]/)
        .map(cleanText)
        .filter(Boolean);
    }
    return [];
  }

  function normalizeHealthCondition(value) {
    const text = cleanText(value);
    if (!text) return "";
    if (/高血压|血压高/.test(text)) return "高血压";
    if (/糖尿病|控糖|血糖/.test(text)) return "控糖";
    if (/痛风|尿酸/.test(text)) return "痛风/尿酸";
    if (/肾病|肾功能|肾脏|慢性肾/.test(text)) return "肾病";
    if (/高血脂|脂肪肝|血脂|胆固醇|甘油三酯/.test(text)) return "高血脂/脂肪肝";
    if (/胃酸反流|反酸|烧心|反流/.test(text)) return "胃酸反流";
    if (/便秘|排便/.test(text)) return "便秘";
    if (/贫血|缺铁/.test(text)) return "贫血";
    if (/孕期|怀孕|孕妇|妊娠/.test(text)) return "孕期慎食";
    if (/胃|肠胃|胃炎/.test(text)) return "胃不舒服";
    if (/减脂|减肥|减重|体重/.test(text)) return "减脂";
    if (/增肌|健身|力量训练/.test(text)) return "增肌";
    return healthConditionOptions.includes(text) ? text : "";
  }

  function normalizeHealthGoal(value) {
    const text = cleanText(value);
    if (!text) return "";
    if (/低盐|少盐|控盐/.test(text)) return "低盐";
    if (/低糖|少糖|控糖/.test(text)) return "低糖";
    if (/低脂|少油|少脂/.test(text)) return "低脂";
    if (/控油|少油/.test(text)) return "控油";
    if (/高蛋白|蛋白/.test(text)) return "高蛋白";
    if (/高纤维|纤维|膳食纤维/.test(text)) return "高纤维";
    if (/补铁|铁/.test(text)) return "补铁";
    if (/少辣|不辣|控辣/.test(text)) return "少辣";
    if (/少刺激|温和|不刺激/.test(text)) return "少刺激";
    if (/清淡/.test(text)) return "清淡";
    return healthGoalOptions.includes(text) ? text : "";
  }

  function inferHealthTerms(notes) {
    const conditions = [];
    const avoidIngredients = [];
    const text = cleanText(notes);
    if (!text) return { conditions, avoidIngredients };

    healthConditionOptions.forEach((condition) => {
      const matched = normalizeHealthCondition(condition);
      if (matched && textIncludesTerm(text, matched)) conditions.push(matched);
    });
    ["高血压", "血压高", "糖尿病", "血糖", "控糖", "痛风", "尿酸", "肾病", "肾功能", "高血脂", "脂肪肝", "胃酸反流", "反酸", "烧心", "便秘", "贫血", "缺铁", "孕期", "怀孕", "胃", "肠胃", "减脂", "减肥", "增肌"].forEach((term) => {
      const matched = normalizeHealthCondition(term);
      if (matched && textIncludesTerm(text, term)) conditions.push(matched);
    });
    ["海鲜", "内脏", "动物内脏", "啤酒", "花生", "虾仁", "虾", "辣椒", "咖啡", "生食", "生鱼", "生腌", "半熟蛋"].forEach((term) => {
      if (textIncludesTerm(text, term) && /(少吃|不吃|避免|忌口|不能吃|别吃|限制)/.test(text)) avoidIngredients.push(term);
    });

    const inferredConditions = uniqueText(conditions);
    return {
      conditions: inferredConditions.includes("胃酸反流")
        ? inferredConditions.filter((condition) => condition !== "胃不舒服")
        : inferredConditions,
      avoidIngredients: uniqueText(avoidIngredients),
    };
  }

  function getRecipeHealthText(recipe) {
    if (!recipe) return "";
    return [
      recipe.name,
      ...(Array.isArray(recipe.tags) ? recipe.tags : []),
      ...(Array.isArray(recipe.steps) ? recipe.steps : []),
      ...(Array.isArray(recipe.ingredients) ? recipe.ingredients.map((ingredient) => ingredient.name) : []),
    ].join(" ");
  }

  function applyHealthRule(recipe, text, label, rule, reasons, positives, matchedTerms, suggestions) {
    if (!rule) return;
    const target = recipe || {};
    const avoidMatches = findTermMatches(text, rule.avoid || []);
    const cautionMatches = findTermMatches(text, rule.caution || []);
    const preferMatches = findTermMatches(text, rule.prefer || []);

    if (avoidMatches.length) {
      matchedTerms.push(...avoidMatches);
      reasons.push(`${label}需避开：${avoidMatches.join("、")}。${rule.reason}`);
      addReplacementSuggestions(avoidMatches, suggestions);
    }
    if (cautionMatches.length) {
      matchedTerms.push(...cautionMatches);
      reasons.push(`${label}需注意：${cautionMatches.join("、")}。${rule.reason}`);
      addReplacementSuggestions(cautionMatches, suggestions);
    }
    if (rule.maxEnergyKj && cleanNumber(target.energyKj, 0) > rule.maxEnergyKj) {
      reasons.push(`${label}需注意：这道菜约 ${Math.round(target.energyKj)} kJ/人，单餐热量偏高。`);
      suggestions.push("控制份量，减少油脂和精制主食，搭配更多蔬菜。");
    }
    if (preferMatches.length) {
      positives.push(`${label}较匹配：${preferMatches.join("、")}。`);
    }
    if (rule.minProtein && cleanNumber(target.protein, 0) >= rule.minProtein) {
      positives.push(`${label}较匹配：蛋白质约 ${Math.round(target.protein)} g/人。`);
    }
  }

  function addReplacementSuggestions(terms, suggestions) {
    replacementRules.forEach((rule) => {
      if (terms.some((term) => rule.terms.some((candidate) => textIncludesTerm(term, candidate) || textIncludesTerm(candidate, term)))) {
        suggestions.push(rule.suggestion);
      }
    });
  }

  function getHealthAdjustedMealPool(recipes, profile) {
    if (!Array.isArray(recipes) || !recipes.length || !isHealthProfileActive(profile)) return recipes;
    const scored = recipes.map((recipe, index) => ({
      recipe,
      index,
      analysis: analyzeRecipeForHealth(recipe, profile),
    }));
    const nonAvoid = scored.filter((item) => item.analysis.level !== "avoid");
    const lowRisk = nonAvoid.filter((item) => item.analysis.level !== "caution");
    const good = scored.filter((item) => item.analysis.level === "good");
    const source = profile.strictness === "notice"
      ? scored
      : profile.strictness === "light"
        ? scored
        : profile.strictness === "strict" && good.length
          ? good
          : profile.strictness === "strict" && lowRisk.length
            ? lowRisk
            : profile.strictness === "careful" && lowRisk.length
              ? lowRisk
              : nonAvoid.length
                ? nonAvoid
                : scored;
    if (profile.strictness === "notice") {
      return source.map((item) => item.recipe);
    }
    return source
      .sort((left, right) => healthLevelRank(left.analysis.level) - healthLevelRank(right.analysis.level) || left.index - right.index)
      .map((item) => item.recipe);
  }

  function isHealthProfileActive(profile) {
    const normalized = normalizeHealthProfile(profile);
    return Boolean(
      normalized.conditions.length
        || normalized.allergies.length
        || normalized.avoidIngredients.length
        || normalized.goals.length
        || normalized.notes,
    );
  }

  function healthLevelRank(level) {
    return { good: 0, neutral: 1, caution: 2, avoid: 3 }[level] ?? 1;
  }

  function healthLevelLabel(level) {
    return { good: "适合", neutral: "普通", caution: "需注意", avoid: "不建议" }[level] || "普通";
  }

  function hasAvoidRuleMatch(text, rule) {
    return Boolean(rule && findTermMatches(text, rule.avoid || []).length);
  }

  function findTermMatches(text, terms) {
    return uniqueText((terms || []).filter((term) => textIncludesTerm(text, term)));
  }

  function textIncludesTerm(text, term) {
    const source = cleanText(text).toLowerCase();
    const needle = cleanText(term).toLowerCase();
    return Boolean(needle && source.includes(needle));
  }

  function uniqueText(values) {
    return [...new Set((values || []).map(cleanText).filter(Boolean))];
  }

  function normalizePantryItems(value) {
    return uniqueText(normalizeTextList(value));
  }

  function normalizePantryName(value) {
    return cleanText(value).toLowerCase();
  }

  function isKnownPantryIngredient(name, pantryItems) {
    const target = normalizePantryName(name);
    if (!target) return false;
    return normalizePantryItems(pantryItems).some((item) => {
      const pantryName = normalizePantryName(item);
      return target === pantryName || target.includes(pantryName) || pantryName.includes(target);
    });
  }

  function normalizeIngredients(value) {
    const rows = Array.isArray(value) ? value : typeof value === "string" ? value.split(/\n+/) : [];
    return rows
      .map((item) => {
        if (typeof item === "string") {
          const [name, amount, unit, store] = item.split("|").map(cleanText);
          const normalizedStore = store || "超市";
          return { name, amount: cleanNumber(amount, 0), unit: unit || "份", store: normalizedStore, pantry: isPantryStore(normalizedStore) };
        }
        const normalizedStore = cleanText(item?.store) || "超市";
        return {
          name: cleanText(item?.name),
          amount: cleanNumber(item?.amount, 0),
          unit: cleanText(item?.unit) || "份",
          store: normalizedStore,
          pantry: Boolean(item?.pantry) || isPantryStore(normalizedStore),
        };
      })
      .filter((item) => item.name);
  }

  function isPantryStore(store) {
    return /^(已有|常备|家里|pantry)$/i.test(cleanText(store));
  }

  function hashText(text) {
    let hash = 0;
    for (let index = 0; index < text.length; index += 1) {
      hash = (hash * 31 + text.charCodeAt(index)) >>> 0;
    }
    return hash.toString(36);
  }

  function parseIsoDate(iso) {
    const [year, month, day] = cleanText(iso).split("-").map(Number);
    if (!year || !month || !day) return new Date();
    return new Date(year, month - 1, day);
  }

  function formatIsoDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function getMondayIso(date) {
    const copy = new Date(date);
    const day = copy.getDay() || 7;
    copy.setDate(copy.getDate() - day + 1);
    return formatIsoDate(copy);
  }

  function addDays(date, amount) {
    const copy = new Date(date);
    copy.setDate(copy.getDate() + amount);
    return copy;
  }

  function getWeekSeed(weekStart) {
    const date = parseIsoDate(weekStart);
    const start = new Date(date.getFullYear(), 0, 1);
    return Math.floor((date - start) / 86400000 / 7);
  }

  function addMealIngredients(bucket, recipe, multiplier, pantryItems = []) {
    if (!recipe) return;
    recipe.ingredients.forEach((ingredient) => {
      if (ingredient.pantry || isKnownPantryIngredient(ingredient.name, pantryItems)) return;
      const key = `${ingredient.store}|${ingredient.name}|${ingredient.unit}`;
      const existing = bucket.get(key) || {
        id: hashText(key),
        name: ingredient.name,
        store: ingredient.store,
        unit: ingredient.unit,
        amount: 0,
      };
      existing.amount += ingredient.amount * multiplier;
      bucket.set(key, existing);
    });
  }

  function sortShoppingItems(items) {
    return items.sort((a, b) => a.store.localeCompare(b.store, "zh-Hans") || a.name.localeCompare(b.name, "zh-Hans"));
  }

  function utf8ToBase64(text) {
    if (typeof Buffer !== "undefined") return Buffer.from(text, "utf8").toString("base64");
    const bytes = new TextEncoder().encode(text);
    let binary = "";
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });
    return btoa(binary);
  }

  function base64ToUtf8(text) {
    if (typeof Buffer !== "undefined") return Buffer.from(text, "base64").toString("utf8");
    const binary = atob(text);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  function normalizeState(saved) {
    const defaults = createInitialState();
    const viewList = ["home", "shopping", "recipes", "settings"];
    const deletedRecipeIds = normalizeTextList(saved.deletedRecipeIds);
    const deletedIds = new Set(deletedRecipeIds);
    const pantryItems = normalizePantryItems(saved.pantryItems);
    const savedRecipes = Array.isArray(saved.customRecipes)
      ? saved.customRecipes.map(normalizeRecipe)
      : [];
    const customRecipes = upsertRecipes(getSeedRecipes(), savedRecipes)
      .filter((recipe) => !deletedIds.has(recipe.id));
    const healthProfile = normalizeHealthProfile(saved.healthProfile);
    const recipeFilters = ["all", "breakfast", "main", "healthGood", "healthCaution", "healthAvoid"];
    const recipeFilter = recipeFilters.includes(saved.recipeFilter) ? saved.recipeFilter : "all";

    return {
      ...defaults,
      ...saved,
      servings: 2,
      targetMe: cleanNumber(saved.targetMe, defaults.targetMe),
      targetPartner: cleanNumber(saved.targetPartner, defaults.targetPartner),
      riceEnergy: cleanNumber(saved.riceEnergy, defaults.riceEnergy),
      healthProfile,
      customRecipes,
      deletedRecipeIds,
      pantryItems,
      plan: isPlanUsable(saved.plan, customRecipes) ? saved.plan : null,
      currentView: viewList.includes(saved.currentView) ? saved.currentView : defaults.currentView,
      activeTrip: saved.activeTrip === "topUp" ? "topUp" : "main",
      recipeFilter: isHealthProfileActive(healthProfile) ? recipeFilter : ["healthGood", "healthCaution", "healthAvoid"].includes(recipeFilter) ? "all" : recipeFilter,
      recipeSearch: cleanText(saved.recipeSearch),
      checks: saved.checks && typeof saved.checks === "object" ? saved.checks : {},
      syncCode: cleanText(saved.syncCode),
    };
  }

  function isPlanUsable(plan, recipes) {
    if (!Array.isArray(plan) || plan.length !== 7) return false;
    const ids = new Set(recipes.map((recipe) => recipe.id));
    return plan.every((day) => day.breakfast && day.lunch && day.dinner && ids.has(day.breakfast) && ids.has(day.lunch) && ids.has(day.dinner));
  }

  function deleteRecipeFromState(state, id) {
    const recipeId = cleanText(id);
    if (!recipeId) return state;

    const currentRecipes = Array.isArray(state.customRecipes) ? state.customRecipes : [];
    const customRecipes = currentRecipes.filter((recipe) => recipe.id !== recipeId);
    const deletedRecipeIds = [...new Set([...normalizeTextList(state.deletedRecipeIds), recipeId])];
    const plan = isPlanUsable(state.plan, customRecipes)
      ? state.plan
      : state.plan && customRecipes.length
        ? generateWeekPlan(customRecipes, state.weekStart, { healthProfile: state.healthProfile })
        : null;

    return {
      ...state,
      customRecipes,
      deletedRecipeIds,
      plan,
      checks: {},
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? normalizeState(JSON.parse(raw)) : createInitialState();
    } catch {
      return createInitialState();
    }
  }

  function initApp() {
    if (typeof document === "undefined") return;
    const elements = getElements();
    if (!elements.appShell) return;

    let state = loadState();

    const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    const saveAndRender = () => {
      save();
      render();
    };
    const getRecipes = () => state.customRecipes;
    const getRecipe = (id) => getRecipes().find((recipe) => recipe.id === id);

    function render() {
      state = normalizeState(state);
      elements.appShell.dataset.view = state.currentView;
      elements.weekStart.value = state.weekStart;
      elements.mainDay.value = state.mainDay;
      elements.topUpDay.value = state.topUpDay;
      elements.targetMe.value = state.targetMe;
      elements.targetPartner.value = state.targetPartner;
      elements.riceEnergy.value = state.riceEnergy;
      elements.recipeSearch.value = state.recipeSearch;
      elements.syncCode.value = state.syncCode;
      elements.healthAllergies.value = state.healthProfile.allergies.join(", ");
      elements.healthAvoidIngredients.value = state.healthProfile.avoidIngredients.join(", ");
      elements.healthNotes.value = state.healthProfile.notes;
      elements.healthStrictness.value = state.healthProfile.strictness;

      elements.navButtons.forEach((button) => {
        button.classList.toggle("is-active", button.dataset.view === state.currentView);
      });

      renderHealthProfile();
      renderPantryItems();
      renderToday();
      renderMetrics();
      renderPlan();
      renderTripTabs();
      renderShopping();
      renderFilters();
      renderRecipes();
      renderSync();
    }

    function renderHealthProfile() {
      const profile = normalizeHealthProfile(state.healthProfile);
      state.healthProfile = profile;
      const active = isHealthProfileActive(profile);
      elements.healthConditionInputs.forEach((input) => {
        input.checked = profile.conditions.includes(input.value);
      });
      elements.healthGoalInputs.forEach((input) => {
        input.checked = profile.goals.includes(input.value);
      });

      if (!active) {
        elements.healthSummary.textContent = "未设置健康档案，菜谱和周计划按默认规则生成。";
        elements.healthSummary.dataset.level = "neutral";
        return;
      }

      const parts = [
        profile.conditions.length ? `健康问题：${profile.conditions.join("、")}` : "",
        profile.goals.length ? `目标：${profile.goals.join("、")}` : "",
        profile.allergies.length ? `过敏：${profile.allergies.join("、")}` : "",
        profile.avoidIngredients.length ? `忌口：${profile.avoidIngredients.join("、")}` : "",
        `强度：${getHealthStrictnessLabel(profile.strictness)}`,
      ].filter(Boolean);
      elements.healthSummary.textContent = parts.join("；") || "已启用补充说明，排餐时会参考。";
      elements.healthSummary.dataset.level = "good";
    }

    function renderToday() {
      const recipes = getRecipes();
      if (!isPlanUsable(state.plan, recipes)) {
        elements.todaySummary.textContent = "菜谱库为空，先添加或导入菜谱。";
        elements.todayPanel.innerHTML = emptyBlock("还没有今日食谱", "添加健康菜谱后，可以一键生成本周早餐、午餐和晚餐。");
        return;
      }

      const weekStart = parseIsoDate(state.weekStart);
      const todayIndex = getTodayIndex(weekStart);
      const dayPlan = state.plan[todayIndex];
      const total = getDayTotal(dayPlan, getRecipe) + state.riceEnergy * 2;
      const dateText = formatMonthDay(addDays(weekStart, todayIndex));
      elements.todaySummary.textContent = `${weekdays[todayIndex]} ${dateText} · 约 ${Math.round(total)} kJ/人`;
      elements.todayPanel.innerHTML = mealSlots
        .map(([slot, label]) => renderMealCard(labelForSlot(slot, label, todayIndex), getRecipe(dayPlan[slot]), todayIndex, slot, state.healthProfile))
        .join("");
    }

    function renderMetrics() {
      const recipes = getRecipes();
      const shopping = buildShoppingGroups(state.plan, recipes, state.servings, state.topUpDay, state.pantryItems);
      const items = [...shopping.main, ...shopping.topUp];
      const checkedCount = items.filter((item) => state.checks[itemKey(item)]).length;
      const checkedRate = items.length ? Math.round((checkedCount / items.length) * 100) : 0;

      elements.recipeMetric.textContent = `${recipes.length} 道`;
      elements.customMetric.textContent = getHealthMetricText(recipes, state.healthProfile);
      elements.calorieMetric.textContent = isPlanUsable(state.plan, recipes) ? `${Math.round(getAverageDailyEnergy(state.plan, getRecipe, state.riceEnergy))} kJ` : "0 kJ";
      elements.calorieSummary.textContent = "每人每天粗估，含午/晚餐米饭";
      elements.tripSummary.textContent = `${state.mainDay}大采购，${state.topUpDay}补货`;
      elements.checkedMetric.textContent = `${checkedRate}%`;
      elements.checkedSummary.textContent = items.length ? `${checkedCount}/${items.length} 项已勾选` : "还没有购物项";
    }

    function renderPlan() {
      const recipes = getRecipes();
      if (!isPlanUsable(state.plan, recipes)) {
        elements.planGrid.innerHTML = emptyBlock("还没有周计划", "菜谱库为空时不会自动排餐，避免生成无效计划。");
        return;
      }

      elements.planGrid.innerHTML = state.plan
        .map((day, index) => {
          const date = formatMonthDay(addDays(parseIsoDate(state.weekStart), index));
          return `
            <article class="plan-card">
              <header>
                <span>${day.day}</span>
                <strong>${date}</strong>
              </header>
              ${mealSlots
                .map(([slot, label]) => {
                  const recipe = getRecipe(day[slot]);
                  const analysis = isHealthProfileActive(state.healthProfile) ? analyzeRecipeForHealth(recipe, state.healthProfile) : null;
                  const labelSuffix = analysis && analysis.level !== "neutral" ? ` · ${analysis.label}` : "";
                  const healthClass = analysis ? ` health-${analysis.level}` : "";
                  return `
                    <div class="plan-row">
                      <span>${label}</span>
                      <button class="${healthClass.trim()}" type="button" data-swap-day="${index}" data-swap-slot="${slot}">${escapeHtml(`${recipe?.name || "未安排"}${labelSuffix}`)}</button>
                    </div>`;
                })
                .join("")}
            </article>`;
        })
        .join("");
    }

    function renderTripTabs() {
      const tabs = [
        ["main", `${state.mainDay}大采购`],
        ["topUp", `${state.topUpDay}补货`],
      ];
      elements.tripTabs.innerHTML = tabs
        .map(([trip, label]) => `<button class="chip ${state.activeTrip === trip ? "is-active" : ""}" type="button" data-trip="${trip}">${label}</button>`)
        .join("");
    }

    function renderPantryItems() {
      const items = normalizePantryItems(state.pantryItems);
      state.pantryItems = items;
      elements.pantryList.innerHTML = items.length
        ? items
            .map((item) => `
              <div class="pantry-item">
                <span>${escapeHtml(item)}</span>
                <button class="icon-btn danger" type="button" data-delete-pantry="${escapeAttr(item)}" aria-label="删除已有材料 ${escapeAttr(item)}">删除</button>
              </div>`)
            .join("")
        : `<p class="pantry-empty">还没有添加已有材料。</p>`;
    }

    function renderShopping() {
      const recipes = getRecipes();
      const groups = buildShoppingGroups(state.plan, recipes, state.servings, state.topUpDay, state.pantryItems);
      const items = groups[state.activeTrip] || [];
      if (!items.length) {
        elements.shoppingLists.innerHTML = emptyBlock("购物清单为空", "生成周计划后，这里会按大采购和补货自动拆分。");
        return;
      }

      const byStore = groupBy(items, (item) => item.store);
      elements.shoppingLists.innerHTML = [...byStore.entries()]
        .map(([store, storeItems]) => `
          <article class="store-card">
            <header>
              <span>${escapeHtml(store)}</span>
              <strong>${storeItems.length} 项</strong>
            </header>
            <div class="shopping-items">
              ${storeItems
                .map((item) => {
                  const key = itemKey(item);
                  const analysis = analyzeIngredientForHealth(item, state.healthProfile);
                  const healthNote = isHealthProfileActive(state.healthProfile) && analysis.level !== "neutral"
                    ? `<em class="shopping-health health-${analysis.level}">${escapeHtml(analysis.label)}</em>`
                    : "";
                  return `
                    <label class="shopping-item">
                      <input type="checkbox" data-check="${escapeAttr(key)}" ${state.checks[key] ? "checked" : ""} />
                      <span>${escapeHtml(item.name)}${healthNote}</span>
                      <strong>${formatAmount(item.amount)} ${escapeHtml(item.unit)}</strong>
                    </label>`;
                })
                .join("")}
            </div>
          </article>`)
        .join("");
    }

    function renderFilters() {
      const filters = [
        ["all", "全部"],
        ["breakfast", "早餐"],
        ["main", "中/晚餐"],
      ];
      if (isHealthProfileActive(state.healthProfile)) {
        filters.push(["healthGood", "适合我"], ["healthCaution", "需注意"], ["healthAvoid", "不建议"]);
      }
      elements.recipeFilters.innerHTML = filters
        .map(([filter, label]) => `<button class="chip ${state.recipeFilter === filter ? "is-active" : ""}" type="button" data-filter="${filter}">${label}</button>`)
        .join("");
    }

    function renderRecipes() {
      const recipes = getFilteredRecipes();
      if (!getRecipes().length) {
        elements.recipeGrid.innerHTML = emptyBlock("菜谱库为空", "你可以手动添加，或粘贴 AI 生成的 JSON 导入。");
        return;
      }
      if (!recipes.length) {
        elements.recipeGrid.innerHTML = emptyBlock("没有匹配结果", "换一个关键词或筛选条件。");
        return;
      }

      elements.recipeGrid.innerHTML = recipes
        .map((recipe) => {
          const analysis = isHealthProfileActive(state.healthProfile) ? analyzeRecipeForHealth(recipe, state.healthProfile) : null;
          return `
            <article class="recipe-card">
              <header>
                <div>
                  <span class="tag-line">${recipe.types.map(typeLabel).join(" / ")}</span>
                  <h4>${escapeHtml(recipe.name)}</h4>
                </div>
                <button class="icon-btn danger" type="button" aria-label="删除菜谱" data-delete-recipe="${escapeAttr(recipe.id)}">删除</button>
              </header>
              <p>${Math.round(recipe.energyKj)} kJ/人 · 蛋白质 ${Math.round(recipe.protein)} g</p>
              ${analysis ? renderHealthResult(analysis) : ""}
              <div class="tags">${recipe.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("") || "<span>未标标签</span>"}</div>
              <div class="recipe-detail">
                <strong>食材</strong>
                <p>${recipe.ingredients.map((item) => item.name).join("、") || "未填写"}</p>
              </div>
              <div class="recipe-detail">
                <strong>做法</strong>
                <ol>${recipe.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("") || "<li>未填写</li>"}</ol>
              </div>
            </article>`;
        })
        .join("");
    }

    function renderSync() {
      elements.syncStatus.textContent = state.syncCode ? "已有同步码，可复制保存或发给另一台设备导入。" : "未创建同步码。";
    }

    function getFilteredRecipes() {
      const query = state.recipeSearch.toLowerCase();
      return getRecipes().filter((recipe) => {
        const analysis = isHealthProfileActive(state.healthProfile) ? analyzeRecipeForHealth(recipe, state.healthProfile) : null;
        const matchesHealthFilter = state.recipeFilter === "healthGood"
          ? analysis && ["good", "neutral"].includes(analysis.level)
          : state.recipeFilter === "healthCaution"
            ? analysis?.level === "caution"
            : state.recipeFilter === "healthAvoid"
              ? analysis?.level === "avoid"
              : false;
        const matchesFilter = state.recipeFilter === "all" || recipe.types.includes(state.recipeFilter) || matchesHealthFilter;
        const haystack = `${recipe.name} ${recipe.tags.join(" ")} ${recipe.ingredients.map((item) => item.name).join(" ")}`.toLowerCase();
        return matchesFilter && (!query || haystack.includes(query));
      });
    }

    function addRecipeFromForm(event) {
      event.preventDefault();
      try {
        const recipe = normalizeRecipe({
          name: elements.recipeName.value,
          types: [
            elements.typeBreakfast.checked ? "breakfast" : "",
            elements.typeMain.checked ? "main" : "",
          ],
          energyKj: elements.recipeEnergy.value,
          protein: elements.recipeProtein.value,
          tags: elements.recipeTags.value,
          ingredients: elements.recipeIngredients.value,
          steps: elements.recipeSteps.value,
        });
        state.deletedRecipeIds = state.deletedRecipeIds.filter((id) => id !== recipe.id);
        state.customRecipes = upsertRecipes(state.customRecipes, [recipe]);
        state.plan = state.plan || generateWeekPlan(state.customRecipes, state.weekStart, { healthProfile: state.healthProfile });
        elements.recipeForm.reset();
        elements.typeMain.checked = true;
        state.currentView = "recipes";
        showToast("已加入菜谱库。");
        saveAndRender();
      } catch (error) {
        showToast(error.message);
      }
    }

    function importRecipes() {
      try {
        const recipes = importRecipesFromJson(elements.aiImport.value);
        const incomingIds = new Set(recipes.map((recipe) => recipe.id));
        state.deletedRecipeIds = state.deletedRecipeIds.filter((id) => !incomingIds.has(id));
        state.customRecipes = upsertRecipes(state.customRecipes, recipes);
        state.plan = generateWeekPlan(state.customRecipes, state.weekStart, { healthProfile: state.healthProfile });
        state.currentView = "recipes";
        showToast(`已导入 ${recipes.length} 道菜。`);
        saveAndRender();
      } catch (error) {
        showToast(`导入失败：${error.message}`);
      }
    }

    function exportRecipes() {
      const json = JSON.stringify(state.customRecipes, null, 2);
      elements.aiImport.value = json;
      copyText(json);
      showToast("已把当前菜谱 JSON 放入导入框，并尝试复制到剪贴板。");
    }

    function copyAiPrompt() {
      const healthText = isHealthProfileActive(state.healthProfile)
        ? `当前健康档案：${formatHealthProfile(state.healthProfile)}。生成菜谱时避开过敏和忌口食材，对需谨慎的食材给出替代方案，并在 tags 中加入低盐、低糖、低脂、高蛋白、清淡等真实匹配标签。`
        : "";
      const prompt = `请生成健康菜谱 JSON 数组。${healthText}每道菜使用字段：name, types, energyKj, protein, tags, ingredients, steps。types 只能包含 breakfast 或 main。ingredients 要完整列出主料、配菜、配料和调味材料；每项包含 name, amount, unit, store, pantry。需要采购的调味料不要标记 pantry；只有家里常备或无需采购的材料才设置 pantry:true 或 store:"已有"。不要输出 Markdown，只输出 JSON。`;
      elements.aiImport.value = prompt;
      copyText(prompt);
      showToast("AI 提示词已放入文本框，并尝试复制到剪贴板。");
    }

    function createSyncCode() {
      state.syncCode = encodeSyncState(state);
      saveAndRender();
      elements.syncCode.select();
      copyText(state.syncCode);
      showToast("同步码已生成，并尝试复制到剪贴板。");
    }

    function connectSyncCode() {
      try {
        state = decodeSyncState(elements.syncCode.value);
        state.syncCode = elements.syncCode.value.trim();
        showToast("已导入同步码。");
        saveAndRender();
      } catch (error) {
        showToast(`同步码无效：${error.message}`);
      }
    }

    function generatePlan() {
      const recipes = getRecipes();
      if (!recipes.length) {
        state.currentView = "recipes";
        showToast("菜谱库为空，先添加或导入菜谱。");
        saveAndRender();
        return;
      }
      state.plan = generateWeekPlan(recipes, state.weekStart, { offset: Date.now() % 1000, healthProfile: state.healthProfile });
      state.checks = {};
      showToast("已生成一周计划。");
      saveAndRender();
    }

    function swapRecipe(dayIndex, slot) {
      const recipes = getRecipes();
      const current = state.plan?.[dayIndex]?.[slot];
      const pool = recipes.filter((recipe) => slot === "breakfast" ? recipe.types.includes("breakfast") : recipe.types.includes("main"));
      const usablePool = getHealthAdjustedMealPool(pool.length ? pool : recipes, state.healthProfile);
      if (!usablePool.length || !state.plan?.[dayIndex]) return;
      const currentIndex = usablePool.findIndex((recipe) => recipe.id === current);
      const next = usablePool[(currentIndex + 1 + usablePool.length) % usablePool.length];
      state.plan[dayIndex][slot] = next.id;
      state.checks = {};
      saveAndRender();
    }

    function updateHealthProfile(options = {}) {
      state.healthProfile = normalizeHealthProfile({
        conditions: elements.healthConditionInputs.filter((input) => input.checked).map((input) => input.value),
        goals: elements.healthGoalInputs.filter((input) => input.checked).map((input) => input.value),
        allergies: elements.healthAllergies.value,
        avoidIngredients: elements.healthAvoidIngredients.value,
        notes: elements.healthNotes.value,
        strictness: elements.healthStrictness.value,
      });
      if (options.regenerate && getRecipes().length) {
        state.plan = generateWeekPlan(getRecipes(), state.weekStart, { offset: Date.now() % 1000, healthProfile: state.healthProfile });
        state.checks = {};
      }
      saveAndRender();
    }

    function deleteRecipe(id) {
      const recipe = state.customRecipes.find((item) => item.id === id);
      if (!recipe) {
        showToast("菜谱不存在。");
        return;
      }
      state = deleteRecipeFromState(state, id);
      showToast("已删除菜谱。");
      saveAndRender();
    }

    function addPantryItems(event) {
      event.preventDefault();
      const incoming = normalizePantryItems(elements.pantryItemName.value);
      if (!incoming.length) {
        showToast("请输入已有材料。");
        return;
      }
      state.pantryItems = normalizePantryItems([...state.pantryItems, ...incoming]);
      elements.pantryItemName.value = "";
      state.checks = {};
      showToast(`已添加 ${incoming.length} 项已有材料。`);
      saveAndRender();
    }

    function deletePantryItem(item) {
      const target = cleanText(item);
      state.pantryItems = normalizePantryItems(state.pantryItems).filter((name) => name !== target);
      state.checks = {};
      showToast("已移除已有材料。");
      saveAndRender();
    }

    elements.mainDay.innerHTML = weekdays.map((day) => `<option value="${day}">${day}</option>`).join("");
    elements.topUpDay.innerHTML = weekdays.map((day) => `<option value="${day}">${day}</option>`).join("");
    elements.healthConditions.innerHTML = healthConditionOptions
      .map((condition) => `<label><input type="checkbox" value="${escapeAttr(condition)}" data-health-condition /> ${escapeHtml(condition)}</label>`)
      .join("");
    elements.healthGoals.innerHTML = healthGoalOptions
      .map((goal) => `<label><input type="checkbox" value="${escapeAttr(goal)}" data-health-goal /> ${escapeHtml(goal)}</label>`)
      .join("");

    elements.weekStart.addEventListener("change", () => {
      state.weekStart = elements.weekStart.value || getMondayIso(new Date());
      state.plan = getRecipes().length ? generateWeekPlan(getRecipes(), state.weekStart, { healthProfile: state.healthProfile }) : null;
      state.checks = {};
      saveAndRender();
    });
    elements.mainDay.addEventListener("change", () => {
      state.mainDay = elements.mainDay.value;
      saveAndRender();
    });
    elements.topUpDay.addEventListener("change", () => {
      state.topUpDay = elements.topUpDay.value;
      state.checks = {};
      saveAndRender();
    });
    elements.targetMe.addEventListener("change", () => {
      state.targetMe = cleanNumber(elements.targetMe.value, state.targetMe);
      saveAndRender();
    });
    elements.targetPartner.addEventListener("change", () => {
      state.targetPartner = cleanNumber(elements.targetPartner.value, state.targetPartner);
      saveAndRender();
    });
    elements.riceEnergy.addEventListener("change", () => {
      state.riceEnergy = cleanNumber(elements.riceEnergy.value, state.riceEnergy);
      saveAndRender();
    });
    elements.healthAllergies.addEventListener("change", () => updateHealthProfile());
    elements.healthAvoidIngredients.addEventListener("change", () => updateHealthProfile());
    elements.healthNotes.addEventListener("change", () => updateHealthProfile());
    elements.healthStrictness.addEventListener("change", () => updateHealthProfile());
    elements.applyHealthProfile.addEventListener("click", () => {
      updateHealthProfile({ regenerate: true });
      showToast("已按健康档案重排本周。");
    });
    elements.recipeSearch.addEventListener("input", () => {
      state.recipeSearch = elements.recipeSearch.value;
      saveAndRender();
    });
    elements.recipeForm.addEventListener("submit", addRecipeFromForm);
    elements.pantryForm.addEventListener("submit", addPantryItems);
    elements.importRecipes.addEventListener("click", importRecipes);
    elements.exportRecipes.addEventListener("click", exportRecipes);
    elements.copyAiPrompt.addEventListener("click", copyAiPrompt);
    elements.generatePlan.addEventListener("click", generatePlan);
    elements.createSyncCode.addEventListener("click", createSyncCode);
    elements.connectSyncCode.addEventListener("click", connectSyncCode);
    elements.saveSyncCode.addEventListener("click", createSyncCode);
    elements.loadSyncCode.addEventListener("click", connectSyncCode);

    document.addEventListener("click", (event) => {
      const nav = event.target.closest(".app-nav-btn[data-view]");
      const trip = event.target.closest("[data-trip]");
      const filter = event.target.closest("[data-filter]");
      const swap = event.target.closest("[data-swap-day]");
      const deleted = event.target.closest("[data-delete-recipe]");
      const deletedPantry = event.target.closest("[data-delete-pantry]");

      if (nav) {
        state.currentView = nav.dataset.view;
        saveAndRender();
      } else if (trip) {
        state.activeTrip = trip.dataset.trip;
        saveAndRender();
      } else if (filter) {
        state.recipeFilter = filter.dataset.filter;
        saveAndRender();
      } else if (swap) {
        swapRecipe(Number(swap.dataset.swapDay), swap.dataset.swapSlot);
      } else if (deleted) {
        deleteRecipe(deleted.dataset.deleteRecipe);
      } else if (deletedPantry) {
        deletePantryItem(deletedPantry.dataset.deletePantry);
      }
    });

    document.addEventListener("change", (event) => {
      const checkbox = event.target.closest("[data-check]");
      const healthCondition = event.target.closest("[data-health-condition]");
      const healthGoal = event.target.closest("[data-health-goal]");
      if (checkbox) {
        state.checks[checkbox.dataset.check] = checkbox.checked;
        saveAndRender();
      } else if (healthCondition || healthGoal) {
        updateHealthProfile();
      }
    });

    function showToast(message) {
      elements.toast.textContent = message;
      elements.toast.classList.add("is-visible");
      window.clearTimeout(showToast.timer);
      showToast.timer = window.setTimeout(() => elements.toast.classList.remove("is-visible"), 2200);
    }

    render();
  }

  function getElements() {
    return {
      appShell: document.querySelector(".app-shell"),
      navButtons: [...document.querySelectorAll(".app-nav-btn[data-view]")],
      todayPanel: document.querySelector("#todayPanel"),
      todaySummary: document.querySelector("#todaySummary"),
      weekStart: document.querySelector("#weekStart"),
      mainDay: document.querySelector("#mainDay"),
      topUpDay: document.querySelector("#topUpDay"),
      targetMe: document.querySelector("#targetMe"),
      targetPartner: document.querySelector("#targetPartner"),
      riceEnergy: document.querySelector("#riceEnergy"),
      healthSummary: document.querySelector("#healthSummary"),
      healthConditions: document.querySelector("#healthConditions"),
      healthGoals: document.querySelector("#healthGoals"),
      healthAllergies: document.querySelector("#healthAllergies"),
      healthAvoidIngredients: document.querySelector("#healthAvoidIngredients"),
      healthNotes: document.querySelector("#healthNotes"),
      healthStrictness: document.querySelector("#healthStrictness"),
      applyHealthProfile: document.querySelector("#applyHealthProfile"),
      recipeMetric: document.querySelector("#recipeMetric"),
      customMetric: document.querySelector("#customMetric"),
      calorieMetric: document.querySelector("#calorieMetric"),
      calorieSummary: document.querySelector("#calorieSummary"),
      tripSummary: document.querySelector("#tripSummary"),
      checkedMetric: document.querySelector("#checkedMetric"),
      checkedSummary: document.querySelector("#checkedSummary"),
      pantryForm: document.querySelector("#pantryForm"),
      pantryItemName: document.querySelector("#pantryItemName"),
      pantryList: document.querySelector("#pantryList"),
      planGrid: document.querySelector("#planGrid"),
      tripTabs: document.querySelector("#tripTabs"),
      shoppingLists: document.querySelector("#shoppingLists"),
      recipeFilters: document.querySelector("#recipeFilters"),
      recipeSearch: document.querySelector("#recipeSearch"),
      recipeGrid: document.querySelector("#recipeGrid"),
      recipeForm: document.querySelector("#recipeForm"),
      recipeName: document.querySelector("#recipeName"),
      typeBreakfast: document.querySelector("#typeBreakfast"),
      typeMain: document.querySelector("#typeMain"),
      recipeEnergy: document.querySelector("#recipeEnergy"),
      recipeProtein: document.querySelector("#recipeProtein"),
      recipeTags: document.querySelector("#recipeTags"),
      recipeIngredients: document.querySelector("#recipeIngredients"),
      recipeSteps: document.querySelector("#recipeSteps"),
      aiImport: document.querySelector("#aiImport"),
      importRecipes: document.querySelector("#importRecipes"),
      exportRecipes: document.querySelector("#exportRecipes"),
      copyAiPrompt: document.querySelector("#copyAiPrompt"),
      syncStatus: document.querySelector("#syncStatus"),
      syncCode: document.querySelector("#syncCode"),
      createSyncCode: document.querySelector("#createSyncCode"),
      connectSyncCode: document.querySelector("#connectSyncCode"),
      saveSyncCode: document.querySelector("#saveSyncCode"),
      loadSyncCode: document.querySelector("#loadSyncCode"),
      generatePlan: document.querySelector("#generatePlan"),
      toast: document.querySelector("#toast"),
      get healthConditionInputs() {
        return [...document.querySelectorAll("[data-health-condition]")];
      },
      get healthGoalInputs() {
        return [...document.querySelectorAll("[data-health-goal]")];
      },
    };
  }

  function emptyBlock(title, text) {
    return `
      <div class="empty-state">
        <strong>${escapeHtml(title)}</strong>
        <p>${escapeHtml(text)}</p>
      </div>`;
  }

  function renderHealthResult(analysis) {
    if (!analysis) return "";
    const notes = analysis.reasons.length ? analysis.reasons : analysis.positives;
    const suggestions = analysis.suggestions || [];
    return `
      <div class="health-result health-${analysis.level}">
        <span>${escapeHtml(analysis.label)}</span>
        ${notes.length ? `<p>${escapeHtml(notes.slice(0, 2).join(" "))}</p>` : ""}
        ${suggestions.length ? `<p class="health-suggestion">建议：${escapeHtml(suggestions.slice(0, 2).join(" "))}</p>` : ""}
      </div>`;
  }

  function analyzeIngredientForHealth(item, healthProfile) {
    return analyzeRecipeForHealth({
      name: item?.name || "",
      types: ["main"],
      energyKj: 0,
      protein: 0,
      tags: [],
      ingredients: item ? [item] : [],
      steps: [],
    }, healthProfile);
  }

  function getHealthMetricText(recipes, healthProfile) {
    if (!recipes.length) return "当前为空";
    if (!isHealthProfileActive(healthProfile)) return "全部为你手动添加或导入的菜谱";
    const stats = recipes.reduce((result, recipe) => {
      const level = analyzeRecipeForHealth(recipe, healthProfile).level;
      result[level] = (result[level] || 0) + 1;
      return result;
    }, {});
    return `适合 ${cleanNumber(stats.good) + cleanNumber(stats.neutral)} 道，需注意 ${cleanNumber(stats.caution)} 道，不建议 ${cleanNumber(stats.avoid)} 道`;
  }

  function formatHealthProfile(profile) {
    const normalized = normalizeHealthProfile(profile);
    if (!isHealthProfileActive(normalized)) return "未设置";
    return [
      normalized.conditions.length ? `健康问题：${normalized.conditions.join("、")}` : "",
      normalized.goals.length ? `饮食目标：${normalized.goals.join("、")}` : "",
      normalized.allergies.length ? `过敏食材：${normalized.allergies.join("、")}` : "",
      normalized.avoidIngredients.length ? `忌口食材：${normalized.avoidIngredients.join("、")}` : "",
      `执行强度：${getHealthStrictnessLabel(normalized.strictness)}`,
      normalized.notes ? `补充说明：${normalized.notes}` : "",
    ].filter(Boolean).join("；");
  }

  function getHealthStrictnessLabel(strictness) {
    return healthStrictnessLabels[strictness] || healthStrictnessLabels.normal;
  }

  function renderMealCard(label, recipe, dayIndex, slot, healthProfile) {
    if (!recipe) {
      return `
        <article class="meal-card">
          <header><span>${escapeHtml(label)}</span><h4>未安排</h4></header>
          <div class="meal-body"><p>这个餐位没有可用菜谱。</p></div>
        </article>`;
    }
    const analysis = isHealthProfileActive(healthProfile) ? analyzeRecipeForHealth(recipe, healthProfile) : null;
    return `
      <article class="meal-card">
        <header>
          <div>
            <span>${escapeHtml(label)}</span>
            <h4>${escapeHtml(recipe.name)}</h4>
          </div>
          <strong>${Math.round(recipe.energyKj)} kJ</strong>
        </header>
        ${analysis ? renderHealthResult(analysis) : ""}
        <div class="meal-body">
          <div>
            <b>食材</b>
            <p>${escapeHtml(recipe.ingredients.map((ingredient) => ingredient.name).join("、") || "未填写")}</p>
          </div>
          <div>
            <b>步骤</b>
            <ol>${recipe.steps.slice(0, 3).map((step) => `<li>${escapeHtml(step)}</li>`).join("") || "<li>未填写</li>"}</ol>
          </div>
        </div>
        <button type="button" data-swap-day="${dayIndex}" data-swap-slot="${slot}">换一个</button>
      </article>`;
  }

  function labelForSlot(slot, label, todayIndex) {
    if (slot === "lunch") return "午餐 · 单独安排";
    if (slot === "dinner") return "晚餐 · 单独安排";
    return label;
  }

  function getTodayIndex(weekStart) {
    const diff = Math.floor((stripTime(new Date()) - stripTime(weekStart)) / 86400000);
    if (diff < 0 || diff > 6) return 0;
    return diff;
  }

  function stripTime(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function getDayTotal(dayPlan, getRecipe) {
    if (!dayPlan) return 0;
    return mealSlots.reduce((total, [slot]) => total + cleanNumber(getRecipe(dayPlan[slot])?.energyKj, 0), 0);
  }

  function getAverageDailyEnergy(plan, getRecipe, riceEnergy) {
    if (!Array.isArray(plan) || !plan.length) return 0;
    const total = plan.reduce((sum, day) => sum + getDayTotal(day, getRecipe) + riceEnergy * 2, 0);
    return total / plan.length;
  }

  function groupBy(items, getKey) {
    const map = new Map();
    items.forEach((item) => {
      const key = getKey(item);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
    });
    return map;
  }

  function itemKey(item) {
    return `${item.store}|${item.name}|${item.unit}|${Math.round(item.amount * 100)}`;
  }

  function upsertRecipes(current, incoming) {
    const map = new Map(current.map((recipe) => [recipe.id, recipe]));
    incoming.forEach((recipe) => map.set(recipe.id, recipe));
    return [...map.values()];
  }

  function typeLabel(type) {
    return type === "breakfast" ? "早餐" : "中/晚餐";
  }

  function formatAmount(amount) {
    if (!amount) return "按需";
    return Number.isInteger(amount) ? String(amount) : amount.toFixed(1).replace(/\.0$/, "");
  }

  function formatMonthDay(date) {
    return `${date.getMonth() + 1}/${date.getDate()}`;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function escapeAttr(value) {
    return escapeHtml(value);
  }

  function copyText(text) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  }

  const api = {
    createInitialState,
    normalizeRecipe,
    importRecipesFromJson,
    normalizeHealthProfile,
    analyzeRecipeForHealth,
    getSeedRecipes,
    generateWeekPlan,
    buildShoppingGroups,
    encodeSyncState,
    decodeSyncState,
    deleteRecipeFromState,
    initApp,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.HealthyRecipeApp = api;
  if (typeof document !== "undefined") document.addEventListener("DOMContentLoaded", initApp);
})(typeof window !== "undefined" ? window : globalThis);
