/* Translations. English is the default text written in index.html;
   `zh` overrides elements marked with data-i18n / data-i18n-attr.
   `en` here only holds strings that script.js generates at runtime. */
window.I18N = {
  en: {
    "doc.title": "YUE Sicheng · SUSTech",
    "toast.placeholder": "{name} link is a placeholder — set its href in index.html",
    "toast.copied": "Copied {value}",
    "toast.copyFail": "Copy failed — select the address manually",
    "theme.toNight": "Switch to night mode",
    "theme.toDay": "Switch to day mode",
    "field.toCells": "Background: neural network. Switch to cells",
    "field.toNeural": "Background: cells. Switch to neural network",
    "heat.total": "{n} contributions in the last {w} weeks",
    "heat.cell": "{n} contributions on {date}",
    "heat.days": "days",
    "heat.daysOne": "day",
    "heat.months": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    "heat.weekdays": ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    "heat.dayLabels": ["", "Mon", "", "Wed", "", "Fri", ""]
  },

  zh: {
    "doc.title": "YUE Sicheng · 南方科技大学",
    "toast.placeholder": "「{name}」还是占位链接，请在 index.html 中设置 href",
    "toast.copied": "已复制 {value}",
    "toast.copyFail": "复制失败，请手动选择地址",
    "theme.toNight": "切换到夜间模式",
    "theme.toDay": "切换到白天模式",
    "field.toCells": "背景：神经网络。点击切换为细胞",
    "field.toNeural": "背景：细胞。点击切换为神经网络",
    "field.neural": "神经元",
    "field.cells": "细胞",
    "heat.total": "最近 {w} 周共 {n} 次贡献",
    "heat.cell": "{date}：{n} 次贡献",
    "heat.days": "天",
    "heat.daysOne": "天",
    "heat.months": ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
    "heat.weekdays": ["周日", "周一", "周二", "周三", "周四", "周五", "周六"],
    "heat.dayLabels": ["", "一", "", "三", "", "五", ""],

    /* placeholder names shown in toasts (kept for future links) */
    "ph.CV": "简历",
    "ph.Email": "邮箱",
    "ph.Google Scholar": "谷歌学术",

    /* chrome */
    "skip": "跳到正文",
    "nav.about": "关于",
    "nav.research": "研究",
    "nav.news": "动态",
    "nav.projects": "项目",
    "a11y.backTop": "YUE Sicheng — 回到顶部",
    "a11y.sections": "页面导航",
    "a11y.profile": "个人信息",
    "a11y.lang": "语言",
    "visits.title": "访问量",

    /* profile */
    "profile.affil": "南方科技大学（SUSTech）",
    "profile.role": "硕士研究生 · 生物医学工程系",
    "profile.bio": "我的方向是可信医疗 AI：不确定性感知的医学影像分析、医学基础模型，以及辅助临床决策的智能体系统。",
    "profile.loc": "中国 · 深圳",
    "profile.status": "欢迎合作",
    "social.github": "GitHub",
    "social.scholar": "谷歌学术",
    "social.scholarLabel": "谷歌学术",
    "social.email": "邮箱",
    "social.emailLabel": "邮箱",

    "contact.title": "联系方式",
    "contact.email": "邮箱",
    "contact.copy": "复制邮箱地址",

    "edu.title": "教育经历",
    "edu.d1": "2026.09 — 至今",
    "edu.deg1": "生物医学工程 硕士",
    "edu.school1": "南方科技大学",
    "edu.d2": "2022.09 — 2026.06",
    "edu.deg2": "计算机科学与技术 工学学士",
    "edu.school2": "河南大学",

    /* about / now */
    "about.title": "关于我",
    "about.lead": "我是 <em>YUE Sicheng</em>，南方科技大学生物医学工程系硕士研究生，在深圳。我的研究只想回答一个问题：医学模型什么时候才值得信任？",
    "about.text": "我做医学影像的不确定性建模——分割与配准；也在做医学基础模型和多智能体协作，让几个智能体就同一个病例互相质疑、交叉验证。来南科大之前，我在河南大学读计算机。欢迎做临床可用 AI 的朋友来找我聊。",
    "about.k1": "医学影像",
    "about.k2": "医学可信 AI",
    "about.k3": "基础模型",
    "about.k4": "多智能体",
    "now.title": "近况",
    "now.l1": "正在做",
    "now.v1": "面向医学影像的多智能体协作",
    "now.l2": "在读",
    "now.v2": "医学基础模型与脑电表征学习",
    "now.l3": "欢迎",
    "now.v3": "科研合作",

    /* research */
    "research.title": "研究方向",
    "research.t1": "医学影像分析",
    "research.p1": "对临床影像做分割与配准，重点解决跨设备、跨中心、小样本标注下的稳健性。",
    "research.t2": "医学可信 AI",
    "research.p2": "让模型量化自身不确定性、识别失效，并知道什么时候该交给医生。",
    "research.t3": "医学基础模型",
    "research.p3": "把大模型预训练、适配到医学影像与生理信号上，并检查它究竟学到了什么。",
    "research.t4": "多智能体协作",
    "research.p4": "让多个 LLM 智能体在影像与诊断流程中分工、互评、交叉验证。",
    "pill.uncertainty": "不确定性",
    "pill.calibration": "校准",
    "pill.multimodal": "多模态",
    "pill.eeg": "脑电",
    "pill.agents": "LLM 智能体",
    "pill.workflows": "工作流",

    /* news */
    "news.title": "动态",
    "news.n1": "<strong>个人主页上线</strong>：轻量静态站点，无任何追踪。",
    "news.n2": "在南方科技大学开始<strong>生物医学工程</strong>硕士阶段。",
    "news.n3": "从<strong>河南大学</strong>毕业，获计算机科学与技术工学学士学位。",

    /* skills */
    "skills.title": "技能与工具",
    "skills.g1": "编程语言",
    "skills.g2": "框架与库",
    "skills.g3": "工作流",
    "skills.g4": "写作与科研",

    /* github + heatmap */
    "gh.note": "数据截至 2026-12-08",
    "gh.repos": "仓库",
    "gh.stars": "星标",
    "gh.followers": "关注者",
    "gh.commits": "提交",
    "heat.title": "贡献热力图",
    "heat.note": "真实数据 · 更新于 2026-12-08",
    "heat.aria": "贡献热力图",
    "heat.less": "少",
    "heat.more": "多",
    "heat.active": "活跃天数",
    "heat.streak": "最长连续",
    "heat.busiest": "最活跃",
    "heat.noscript": "热力图由本地脚本绘制，开启 JavaScript 后可见。",

    /* projects */
    "projects.title": "项目",
    "projects.all": "全部仓库",
    "proj.t1": "个人学术主页",
    "proj.p1": "中英双语静态站点：无构建步骤、无 cookie、无第三方脚本，背景是可切换的 canvas 效果。",
    "proj.code": "代码",

    /* cta + footer */
    "cta.title": "一起合作吧",
    "cta.text": "有合作意向，或者想聊聊研究？发邮件是联系我最快的方式。",
    "cta.scholar": "谷歌学术",
    "cta.email": "发邮件",
    "footer.name": "YUE Sicheng · 南方科技大学",
    "footer.note": "纯静态站点 · 无 cookie · 无第三方脚本"
  }
};
