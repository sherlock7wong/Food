(function attachApp(root) {
  const STORAGE_KEY = "healthy-recipe-app-state-v1";
  const weekdays = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
  const mealSlots = [
    ["breakfast", "早餐"],
    ["lunch", "午餐"],
    ["dinner", "晚餐"],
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
      plan: null,
      currentView: "home",
      activeTrip: "main",
      recipeFilter: "all",
      recipeSearch: "",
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

  function getSeedRecipes() {
    return seedRecipeInputs.map((recipe) => normalizeRecipe({ ...recipe, source: "seed" }));
  }

  function generateWeekPlan(recipes, weekStart, options = {}) {
    const usable = Array.isArray(recipes) ? recipes : [];
    if (usable.length === 0) return null;

    const mains = usable.filter((recipe) => recipe.types.includes("main"));
    const breakfasts = usable.filter((recipe) => recipe.types.includes("breakfast"));
    const mainPool = mains.length > 0 ? mains : usable;
    const breakfastPool = breakfasts.length > 0 ? breakfasts : mainPool;
    const seed = getWeekSeed(weekStart) + cleanNumber(options.offset, 0);
    const dinners = weekdays.map((_, index) => mainPool[(seed + index) % mainPool.length].id);

    return weekdays.map((day, index) => ({
      day,
      breakfast: breakfastPool[(seed + index) % breakfastPool.length].id,
      lunch: index === 0 ? dinners[6] : dinners[index - 1],
      dinner: dinners[index],
    }));
  }

  function buildShoppingGroups(plan, recipes, servings = 2, topUpDay = "周三") {
    const groups = { main: [], topUp: [] };
    if (!Array.isArray(plan) || !Array.isArray(recipes)) return groups;

    const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]));
    const topUpIndex = Math.max(1, weekdays.indexOf(topUpDay));
    const buckets = { main: new Map(), topUp: new Map() };

    plan.forEach((dayPlan, dayIndex) => {
      const trip = dayIndex > topUpIndex ? "topUp" : "main";
      addMealIngredients(buckets[trip], byId.get(dayPlan.breakfast), servings);
      addMealIngredients(buckets[trip], byId.get(dayPlan.dinner), servings * 2);
      if (dayIndex === 0) addMealIngredients(buckets[trip], byId.get(dayPlan.lunch), servings);
    });

    groups.main = sortShoppingItems([...buckets.main.values()]);
    groups.topUp = sortShoppingItems([...buckets.topUp.values()]);
    return groups;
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
      customRecipes: state.customRecipes,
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

  function addMealIngredients(bucket, recipe, multiplier) {
    if (!recipe) return;
    recipe.ingredients.forEach((ingredient) => {
      if (ingredient.pantry) return;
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
    const savedRecipes = Array.isArray(saved.customRecipes)
      ? saved.customRecipes.map(normalizeRecipe)
      : [];
    const customRecipes = upsertRecipes(getSeedRecipes(), savedRecipes);

    return {
      ...defaults,
      ...saved,
      servings: 2,
      targetMe: cleanNumber(saved.targetMe, defaults.targetMe),
      targetPartner: cleanNumber(saved.targetPartner, defaults.targetPartner),
      riceEnergy: cleanNumber(saved.riceEnergy, defaults.riceEnergy),
      customRecipes,
      plan: isPlanUsable(saved.plan, customRecipes) ? saved.plan : null,
      currentView: viewList.includes(saved.currentView) ? saved.currentView : defaults.currentView,
      activeTrip: saved.activeTrip === "topUp" ? "topUp" : "main",
      recipeFilter: ["all", "breakfast", "main"].includes(saved.recipeFilter) ? saved.recipeFilter : "all",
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

      elements.navButtons.forEach((button) => {
        button.classList.toggle("is-active", button.dataset.view === state.currentView);
      });

      renderToday();
      renderMetrics();
      renderPlan();
      renderTripTabs();
      renderShopping();
      renderFilters();
      renderRecipes();
      renderSync();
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
        .map(([slot, label]) => renderMealCard(labelForSlot(slot, label, todayIndex), getRecipe(dayPlan[slot]), todayIndex, slot))
        .join("");
    }

    function renderMetrics() {
      const recipes = getRecipes();
      const shopping = buildShoppingGroups(state.plan, recipes, state.servings, state.topUpDay);
      const items = [...shopping.main, ...shopping.topUp];
      const checkedCount = items.filter((item) => state.checks[itemKey(item)]).length;
      const checkedRate = items.length ? Math.round((checkedCount / items.length) * 100) : 0;

      elements.recipeMetric.textContent = `${recipes.length} 道`;
      elements.customMetric.textContent = recipes.length ? "全部为你手动添加或导入的菜谱" : "当前为空";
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
                  return `
                    <div class="plan-row">
                      <span>${label}</span>
                      <button type="button" data-swap-day="${index}" data-swap-slot="${slot}">${escapeHtml(recipe?.name || "未安排")}</button>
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

    function renderShopping() {
      const recipes = getRecipes();
      const groups = buildShoppingGroups(state.plan, recipes, state.servings, state.topUpDay);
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
                  return `
                    <label class="shopping-item">
                      <input type="checkbox" data-check="${escapeAttr(key)}" ${state.checks[key] ? "checked" : ""} />
                      <span>${escapeHtml(item.name)}</span>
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
      elements.recipeFilters.innerHTML = filters
        .map(([filter, label]) => `<button class="chip ${state.recipeFilter === filter ? "is-active" : ""}" type="button" data-filter="${filter}">${label}</button>`)
        .join("");
    }

    function renderRecipes() {
      const recipes = getFilteredRecipes();
      if (!getRecipes().length) {
        elements.recipeGrid.innerHTML = emptyBlock("菜谱库为空", "这个版本没有预置菜谱。你可以手动添加，或粘贴 AI 生成的 JSON 导入。");
        return;
      }
      if (!recipes.length) {
        elements.recipeGrid.innerHTML = emptyBlock("没有匹配结果", "换一个关键词或筛选条件。");
        return;
      }

      elements.recipeGrid.innerHTML = recipes
        .map((recipe) => `
          <article class="recipe-card">
            <header>
              <div>
                <span class="tag-line">${recipe.types.map(typeLabel).join(" / ")}</span>
                <h4>${escapeHtml(recipe.name)}</h4>
              </div>
              ${recipe.source === "custom" ? `<button class="icon-btn danger" type="button" aria-label="删除菜谱" data-delete-recipe="${escapeAttr(recipe.id)}">删除</button>` : ""}
            </header>
            <p>${Math.round(recipe.energyKj)} kJ/人 · 蛋白质 ${Math.round(recipe.protein)} g</p>
            <div class="tags">${recipe.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("") || "<span>未标标签</span>"}</div>
            <div class="recipe-detail">
              <strong>食材</strong>
              <p>${recipe.ingredients.map((item) => item.name).join("、") || "未填写"}</p>
            </div>
            <div class="recipe-detail">
              <strong>做法</strong>
              <ol>${recipe.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("") || "<li>未填写</li>"}</ol>
            </div>
          </article>`)
        .join("");
    }

    function renderSync() {
      elements.syncStatus.textContent = state.syncCode ? "已有同步码，可复制保存或发给另一台设备导入。" : "未创建同步码。";
    }

    function getFilteredRecipes() {
      const query = state.recipeSearch.toLowerCase();
      return getRecipes().filter((recipe) => {
        const matchesFilter = state.recipeFilter === "all" || recipe.types.includes(state.recipeFilter);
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
        state.customRecipes = upsertRecipes(state.customRecipes, [recipe]);
        state.plan = state.plan || generateWeekPlan(state.customRecipes, state.weekStart);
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
        state.customRecipes = upsertRecipes(state.customRecipes, recipes);
        state.plan = generateWeekPlan(state.customRecipes, state.weekStart);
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
      const prompt = `请生成健康菜谱 JSON 数组。每道菜使用字段：name, types, energyKj, protein, tags, ingredients, steps。types 只能包含 breakfast 或 main。ingredients 每项包含 name, amount, unit, store, pantry。不要输出 Markdown，只输出 JSON。`;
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
      state.plan = generateWeekPlan(recipes, state.weekStart, { offset: Date.now() % 1000 });
      state.checks = {};
      showToast("已生成一周计划。");
      saveAndRender();
    }

    function swapRecipe(dayIndex, slot) {
      const recipes = getRecipes();
      const current = state.plan?.[dayIndex]?.[slot];
      const pool = recipes.filter((recipe) => slot === "breakfast" ? recipe.types.includes("breakfast") : recipe.types.includes("main"));
      const usablePool = pool.length ? pool : recipes;
      if (!usablePool.length || !state.plan?.[dayIndex]) return;
      const currentIndex = usablePool.findIndex((recipe) => recipe.id === current);
      const next = usablePool[(currentIndex + 1 + usablePool.length) % usablePool.length];
      state.plan[dayIndex][slot] = next.id;
      state.checks = {};
      saveAndRender();
    }

    function deleteRecipe(id) {
      state.customRecipes = state.customRecipes.filter((recipe) => recipe.id !== id);
      if (!isPlanUsable(state.plan, state.customRecipes)) state.plan = null;
      state.checks = {};
      showToast("已删除菜谱。");
      saveAndRender();
    }

    elements.mainDay.innerHTML = weekdays.map((day) => `<option value="${day}">${day}</option>`).join("");
    elements.topUpDay.innerHTML = weekdays.map((day) => `<option value="${day}">${day}</option>`).join("");

    elements.weekStart.addEventListener("change", () => {
      state.weekStart = elements.weekStart.value || getMondayIso(new Date());
      state.plan = getRecipes().length ? generateWeekPlan(getRecipes(), state.weekStart) : null;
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
    elements.recipeSearch.addEventListener("input", () => {
      state.recipeSearch = elements.recipeSearch.value;
      saveAndRender();
    });
    elements.recipeForm.addEventListener("submit", addRecipeFromForm);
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
      }
    });

    document.addEventListener("change", (event) => {
      const checkbox = event.target.closest("[data-check]");
      if (!checkbox) return;
      state.checks[checkbox.dataset.check] = checkbox.checked;
      saveAndRender();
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
      recipeMetric: document.querySelector("#recipeMetric"),
      customMetric: document.querySelector("#customMetric"),
      calorieMetric: document.querySelector("#calorieMetric"),
      calorieSummary: document.querySelector("#calorieSummary"),
      tripSummary: document.querySelector("#tripSummary"),
      checkedMetric: document.querySelector("#checkedMetric"),
      checkedSummary: document.querySelector("#checkedSummary"),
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
    };
  }

  function emptyBlock(title, text) {
    return `
      <div class="empty-state">
        <strong>${escapeHtml(title)}</strong>
        <p>${escapeHtml(text)}</p>
      </div>`;
  }

  function renderMealCard(label, recipe, dayIndex, slot) {
    if (!recipe) {
      return `
        <article class="meal-card">
          <header><span>${escapeHtml(label)}</span><h4>未安排</h4></header>
          <div class="meal-body"><p>这个餐位没有可用菜谱。</p></div>
        </article>`;
    }
    return `
      <article class="meal-card">
        <header>
          <div>
            <span>${escapeHtml(label)}</span>
            <h4>${escapeHtml(recipe.name)}</h4>
          </div>
          <strong>${Math.round(recipe.energyKj)} kJ</strong>
        </header>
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
    if (slot === "lunch") return todayIndex === 0 ? "午餐 · 备餐" : "午餐 · 昨晚带饭";
    if (slot === "dinner") return "晚餐 · 做 4 份";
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
    getSeedRecipes,
    generateWeekPlan,
    buildShoppingGroups,
    encodeSyncState,
    decodeSyncState,
    initApp,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.HealthyRecipeApp = api;
  if (typeof document !== "undefined") document.addEventListener("DOMContentLoaded", initApp);
})(typeof window !== "undefined" ? window : globalThis);
