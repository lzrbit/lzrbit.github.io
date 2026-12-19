/* Publications: data, area filter, author links and one-click BibTeX.
 *
 * To add a paper, add one object to PUBS (newest first within a year):
 *   key      BibTeX key
 *   area     "robotics" | "av" | "mobility"
 *   type     "journal" | "conference" | "preprint" | "review" | "book"
 *   year     the year heading it is listed under
 *   title    paper title
 *   authors  full names, in order; "et al." as the last item if the list is not public yet
 *   highlight  true to mark the entry with a red [Highlight] label, as in the CV
 *   cofirst  how many leading authors contributed equally (omit when I am the sole first author)
 *   venue    what is shown under the authors (HTML allowed; journal names in <em>)
 *   links    [[label, url], ...]
 *   bib      BibTeX entry type and fields (title, author and year are filled in automatically)
 *
 * To link an author to a homepage, add the full name to PEOPLE.
 */
(function () {
  "use strict";

  var ME = "Zirui Li";

  // Homepages of co-authors. Names without an entry are shown as plain text.
  var PEOPLE = {
    "Yangang Ren": "https://scholar.google.com/citations?user=Emu_cngAAAAJ&hl=en",
    "Zhi Hou": "https://scholar.google.com/citations?user=vpjnH7AAAAAJ&hl=en",
    "Runjia Tan": "https://scholar.google.com/citations?user=MiIXepAAAAAJ&hl=en",
    "Boyu Ma": "https://scholar.google.com/citations?user=G_A_uvwAAAAJ&hl=en",
    "Zhehao Jin": "https://scholar.google.com/citations?user=C59LEscAAAAJ&hl=en",
    "Guang Chen": "https://scholar.google.com/citations?user=yO82m38AAAAJ&hl=en",
    "Haoran Xu": "https://scholar.google.com/citations?user=ThZrdycAAAAJ&hl=en",
    "Zitong Shan": "https://scholar.google.com/citations?user=aD0rPuYAAAAJ&hl=en",
    "Riender Happee": "https://scholar.google.com/citations?user=LzbvmSgAAAAJ&hl=en",
    "Han Yu": "https://scholar.google.com/citations?user=eXgoTXMAAAAJ&hl=en",
    "Bin Yang": "https://scholar.google.com/citations?user=qjBQhoUAAAAJ&hl=en",
    "Zheyu Zhang": "https://scholar.google.com/citations?user=TRPgAMMAAAAJ&hl=en",
    "Shanzhi Chen": "https://scholar.google.com/citations?user=6j02EGoAAAAJ&hl=en",
    "Andrea Cavallaro": "https://people.epfl.ch/andrea.cavallaro",
    "Boyang Wang": "https://me.bit.edu.cn/szdw/jsml/jlgcx/qjyjs/qjyjsqnjs/4fd41204533e4bf582b542a73d1ae5ef.htm",
    "Chao Lu": "https://me.bit.edu.cn/szdw/jsml/jlgcx/qjyjs/sssds2/786e1bb208684f64a584d48b10290062.htm",
    "Chen Lv": "https://lvchen.wixsite.com/automan",
    "Cheng Gong": "https://scholar.google.com/citations?user=iYL0_QYAAAAJ&hl=en",
    "Chenguang Yang": "https://www.polyu.edu.hk/comp/people/academic-staff/prof-yang-chenguang-charlie/",
    "Dongming Wu": "https://wudongming97.github.io/",
    "Guodong Du": "https://scholar.google.com/citations?user=hEQCPmgAAAAJ&hl=en",
    "Guopeng Li": "https://scholar.google.com/citations?user=FRYYcAUAAAAJ&hl=en",
    "Haochen Liu": "https://georgeliu233.github.io/",
    "Haohan Yang": "https://scholar.google.com/citations?user=KmKMahwAAAAJ&hl=en",
    "Heye Huang": "https://huangheye.github.io/",
    "Ji Zhang": "https://www.jizhang-cmu.com/",
    "Jianfei Yang": "https://marsyang.site/",
    "Jianwei Gong": "https://me.bit.edu.cn/szdw/jsml/jlgcx/qjyjs/bssds2/f767fddeb7864d2b979b14a644e17a4d.htm",
    "Jindou Jia": "https://jiajindou.github.io/",
    "Jinghang Li": "https://jinghangli.github.io/",
    "Jingsong Liang": "http://jingsongliang.com/",
    "Jingyi Xu": "https://bit-xjy.github.io/",
    "Junqiang Xi": "https://me.bit.edu.cn/szdw/jsml/jlgcx/qjyjs/bssds2/63d2de6b125e44c79611affc9ee3cd22.htm",
    "Jyotirmaya Ijaradar": "https://tu-dresden.de/bu/verkehr/vis/vpa/die-professur/Beschaeftigte/Jyotirmaya-Ijaradar-MSc",
    "Lei Yang": "https://yanglei18.github.io/",
    "Marco Pavone": "https://web.stanford.edu/~pavone/",
    "Matthias Körner": "https://tu-dresden.de/bu/verkehr/vis/vpa/die-professur/Beschaeftigte/koerner",
    "Meng Wang": "https://tu-dresden.de/bu/verkehr/vis/vpa/die-professur/head-of-chair",
    "Qihang Huang": "https://scholar.google.com/citations?user=4Njqt5oAAAAJ&hl=en",
    "Sebastian Pape": "https://tu-dresden.de/bu/verkehr/vis/vpa/die-professur/Beschaeftigte/pape",
    "Shengbo Eben Li": "https://eng.svm.tsinghua.edu.cn/info/1025/1073.htm",
    "Victor L. Knoop": "https://www.victorknoop.eu/",
    "Xiaocong Zhao": "https://zxc-tju.github.io/",
    "Xiaolin He": "https://research.tudelft.nl/en/persons/x-he",
    "Xinwei Wang": "https://www.sems.qmul.ac.uk/staff/x.wang",
    "Yang Guan": "https://eng.svm.tsinghua.edu.cn/info/1025/1103.htm",
    "Yanjun Huang": "https://faculty.tongji.edu.cn/huangyanjun/en/index.htm",
    "Yunlong Lin": "https://scholar.google.com/citations?user=ogu5Tm4AAAAJ&hl=en",
    "Yuxin Cai": "https://yuxin916.github.io/",
    "Zhan Chen": "https://scholar.google.com/citations?user=BmoBr0AAAAAJ&hl=en",
    "Zhidong Wang": "https://scholar.google.com/citations?user=h4PuxqYAAAAJ&hl=en",
    "Zhiyu Huang": "https://mczhi.github.io/",
    "Ziwei Liu": "https://liuziwei7.github.io/",
    "Ziying Song": "https://modaxiansheng.github.io/academic-homepage/"
  };

  var AREAS = [
    { id: "all", label: "All" },
    { id: "robotics", label: "Robotics" },
    { id: "av", label: "Automated Vehicles" },
    { id: "mobility", label: "Smart Mobility" }
  ];

  var TYPE_LABEL = {
    journal: "Journal",
    conference: "Conference",
    preprint: "Preprint",
    review: "Under review",
    book: "Book"
  };

  var T_ITS = "IEEE Transactions on Intelligent Transportation Systems";
  var GEIT = "Green Energy and Intelligent Transportation";

  var PUBS = [
    /* ------------------------------- 2026 ------------------------------- */
    {
      key: "li2026chef", area: "robotics", type: "preprint", year: 2026, cofirst: 3,
      title: "No Single Recipe: Agentic Configuration Selection for Post-Training Vision-Language-Action Policies",
      authors: ["Zirui Li", "Yujie Yan", "Haoran Xu", "Yangang Ren", "Ziwei Liu", "Chen Lv"],
      venue: "arXiv version coming soon, 2026",
      links: [["Code", "https://github.com/lzrbit/chef"], ["Data", "https://huggingface.co/datasets/lzrbit/chef"], ["Project", "chef/"]],
      bib: { type: "misc", fields: { note: "Preprint", url: "https://lzrbit.github.io/chef/" } }
    },
    {
      key: "li2026alter", area: "robotics", type: "preprint", year: 2026,
      title: "Learn, Then Edit: LLM-Agent Weight-Space Programming for Continual VLA Learning",
      authors: ["Zirui Li", "Zhiqi Mao", "Dongming Wu", "Qihang Huang", "Yangang Ren", "Boyu Ma", "Ziwei Liu", "Chen Lv"],
      venue: "arXiv:2612.16706, 2026",
      links: [["arXiv", "https://arxiv.org/abs/2612.16706"], ["Code", "https://github.com/lzrbit/ALTER"], ["Project", "ALTER/"]],
      bib: { type: "article", fields: { journal: "arXiv preprint arXiv:2612.16706" } }
    },
    {
      key: "li2026loss", area: "robotics", type: "preprint", year: 2026,
      title: "Loss Goes Down, the Robot Picks the Wrong Bowl: Embodied Priors Make Coding Agents Lifelong Robot Learners",
      authors: ["Zirui Li", "Zhiqi Mao", "Kuiyu Chen", "Zhi Hou", "Yangang Ren", "Dongming Wu", "Qihang Huang", "Ziwei Liu", "Chen Lv"],
      venue: "arXiv:2612.14682, 2026",
      links: [["arXiv", "https://arxiv.org/abs/2612.14682"]],
      bib: { type: "article", fields: { journal: "arXiv preprint arXiv:2612.14682" } }
    },
    {
      key: "li2026geoalignwam", area: "robotics", type: "review", year: 2026, cofirst: 2,
      title: "GeoAlign-WAM: A 4D World Action Model for Generalizable and Robust Robot Manipulation Using Video Foundation Prior",
      authors: ["Zirui Li", "Yujie Yan", "Zhi Hou", "Runjia Tan", "Lei Yang", "Yangang Ren", "Ziwei Liu", "Chen Lv"],
      venue: "arXiv:2612.16256 · under review at <em>Robotics and Autonomous Systems</em>",
      links: [["arXiv", "https://arxiv.org/abs/2612.16256"], ["Project", "GeoAlign-WAM/"]],
      bib: { type: "article", fields: { journal: "arXiv preprint arXiv:2612.16256" } }
    },
    {
      key: "li2026worldmodels", area: "robotics", type: "review", year: 2026,
      title: "World Models Across the Embodied Loop: A Survey from Agent-Centric Prediction to Environment-Enhanced Adaptation",
      authors: ["Zirui Li", "Boyu Ma", "Haochen Liu", "Zhehao Jin", "Zhidong Wang", "Lei Yang", "Xiaocong Zhao", "Zitong Shan", "Jingsong Liang", "Lan Yu", "Xuesong Tian", "Guang Chen", "Yang Guan", "Shengbo Eben Li", "Chenguang Yang", "Jianfei Yang", "Ziwei Liu", "Chen Lv"],
      venue: "<em>Preprints</em> 202612.1077 · submitted to <em>IEEE Transactions on Robotics</em>",
      links: [["Preprint", "https://www.preprints.org/manuscript/202612.1077"], ["Project", "wm-eai/"]],
      bib: { type: "article", fields: { journal: "Preprints", doi: "10.20944/preprints202612.1077.v2" } }
    },
    {
      key: "li2026continual", area: "robotics", type: "review", year: 2026, cofirst: 2,
      title: "Continual Learning for Embodied AI: A Comprehensive Review and Perspective",
      authors: ["Zirui Li", "Zhiqi Mao", "Haohan Yang", "Yuxin Cai", "Shuo Yang", "Heye Huang", "Jindou Jia", "Zhiyu Huang", "Yunlong Lin", "Yangang Ren", "Yuan Ji", "Ziying Song", "Dongyue Huang", "Dongming Wu", "Yanjun Huang", "Ji Zhang", "Andrea Cavallaro", "Marco Pavone", "Ziwei Liu", "Chen Lv"],
      venue: "Submitted to <em>The International Journal of Robotics Research</em>",
      links: [["Project", "cl-eai/"]],
      bib: { type: "misc", fields: { note: "Preprint", url: "https://lzrbit.github.io/cl-eai/" } }
    },
    {
      key: "li2026failpointx", area: "robotics", type: "preprint", year: 2026, cofirst: 2,
      title: "FailPoint-X: A Policy-Matched, Failure-Anchored Benchmark for Offline VLA Post-Training from Human Takeovers",
      authors: ["Zirui Li", "Yujie Yan", "Jingxuan Qian", "Yangang Ren", "Haizhou Yin", "Haoran Xu", "Chen Lv"],
      venue: "arXiv:2611.33769, 2026",
      links: [["arXiv", "https://arxiv.org/abs/2611.33769"], ["Code", "https://github.com/yujieyan81/failpoint-x"], ["Project", "FailPoint_X/"]],
      bib: { type: "article", fields: { journal: "arXiv preprint arXiv:2611.33769" } }
    },
    {
      key: "li2026ddfcl", area: "robotics", type: "review", year: 2026,
      title: "Dynamic Decentralized Federated Continual Learning",
      authors: ["Zirui Li", "et al."],
      venue: "Under review at <em>IEEE Journal of Selected Topics in Signal Processing</em>",
      links: [],
      bib: { type: "unpublished", fields: { note: "Manuscript under review" } }
    },
    {
      key: "li2026dense", area: "robotics", type: "review", year: 2026,
      title: "Beyond the Imitation Learning Plateau in Embodied Intelligence using Stage-based Dense Progress Reward",
      authors: ["Zirui Li", "et al."],
      venue: "Submitted to <em>IEEE Robotics and Automation Letters</em>",
      links: [],
      bib: { type: "unpublished", fields: { note: "Manuscript under review" } }
    },
    {
      key: "li2026drivesurgeon", area: "av", type: "preprint", year: 2026,
      title: "DriveSurgeon: LLM Agents Repair Autonomous Driving Policies by Weight Space Editing",
      authors: ["Zirui Li", "Zhiqi Mao", "Dongming Wu", "Qihang Huang", "Zhan Chen", "Zhidong Wang", "Zitong Shan", "Ziwei Liu", "Chen Lv"],
      venue: "arXiv:2612.16385, 2026",
      links: [["arXiv", "https://arxiv.org/abs/2612.16385"], ["Code", "https://github.com/lzrbit/DriveSurgeon"], ["Project", "DriveSurgeon/"]],
      bib: { type: "article", fields: { journal: "arXiv preprint arXiv:2612.16385" } }
    },
    {
      key: "li2026continualdrive", area: "av", type: "preprint", year: 2026, cofirst: 2,
      title: "ContinualDrive: A Deployment-Anchored, Multi-Axis Benchmark for Continual Updates of Learned Driving Planners",
      authors: ["Zirui Li", "Zhiqi Mao", "Yangang Ren", "Heye Huang", "Haohan Yang", "Qihang Huang", "Zhan Chen", "Chen Lv"],
      venue: "arXiv:2611.32529, 2026",
      links: [["arXiv", "https://arxiv.org/abs/2611.32529"], ["Code", "https://github.com/continualdrive/benchmark"], ["Project", "continualdrive/"]],
      bib: { type: "article", fields: { journal: "arXiv preprint arXiv:2611.32529" } }
    },
    {
      key: "lin2026h2c", area: "av", type: "journal", year: 2026, cofirst: 2,
      title: "H2C: Hippocampal Circuit-inspired Continual Learning for Lifelong Trajectory Prediction in Autonomous Driving",
      authors: ["Yunlong Lin", "Zirui Li", "Guodong Du", "Xiaocong Zhao", "Cheng Gong", "Xinwei Wang", "Chao Lu", "Jianwei Gong"],
      venue: "<em>" + T_ITS + "</em>, 2026",
      links: [["Paper", "https://ieeexplore.ieee.org/abstract/document/11481451"], ["arXiv", "https://arxiv.org/abs/2508.01158"], ["Code", "https://github.com/BIT-Jack/H2C-lifelong"]],
      bib: { type: "article", fields: { journal: T_ITS } }
    },
    {
      key: "li2026proactive", highlight: true, area: "av", type: "review", year: 2026,
      title: "Proactive Behaviour Planning through Interactive World Model for Safe Mobility with Mixed Autonomy",
      authors: ["Zirui Li", "et al."],
      venue: "Under second-round review at <em>Nature Communications</em>",
      links: [],
      bib: { type: "unpublished", fields: { note: "Manuscript under review" } }
    },
    {
      key: "he2026reading", highlight: true, area: "av", type: "review", year: 2026, cofirst: 2,
      title: "Reading Minds on the Road: Decoding Perceived Risk in Automated Vehicles through 140K Ratings",
      authors: ["Xiaolin He", "Zirui Li", "Xinwei Wang", "Riender Happee", "Meng Wang"],
      venue: "arXiv:2508.19121 · under review at <em>Nature Communications</em>",
      links: [["Preprint", "https://arxiv.org/abs/2508.19121"], ["Data", "https://doi.org/10.4121/242d9474-e522-4518-8917-8f284fc8a7a8"], ["Questionnaire", "https://tudelft.fra1.qualtrics.com/jfe/form/SV_bQ2JkNfOCMp2FLM"]],
      bib: { type: "article", fields: { journal: "arXiv preprint arXiv:2508.19121" } }
    },
    {
      key: "li2026cls", highlight: true, area: "av", type: "review", year: 2026,
      title: "Complementary Learning System Empowers Online Continual Learning of Vehicle Motion Forecasting in Smart Cities",
      authors: ["Zirui Li", "Yunlong Lin", "Guodong Du", "Xiaocong Zhao", "Cheng Gong", "Chen Lv", "Chao Lu", "Jianwei Gong"],
      venue: "arXiv:2508.19597 · under review at <em>Communications Engineering</em>",
      links: [["Preprint", "https://arxiv.org/abs/2508.19597"], ["Code", "https://github.com/lzrbit/Dual-LS"]],
      bib: { type: "article", fields: { journal: "arXiv preprint arXiv:2508.19597" } }
    },
    {
      key: "li2026taskorder", area: "av", type: "review", year: 2026,
      title: "What Is the Influence of Task Order in Continual Learning? An Empirical Study and Order-Aware Evaluation for Motion Forecasting",
      authors: ["Zirui Li", "Yunlong Lin", "Haohan Yang", "Xiaocong Zhao", "Chen Lv"],
      venue: "arXiv:2611.04309 · under review at <em>IEEE Transactions on Neural Networks and Learning Systems</em>",
      links: [["arXiv", "https://arxiv.org/abs/2611.04309"], ["Project", "task_order/"]],
      bib: { type: "article", fields: { journal: "arXiv preprint arXiv:2611.04309" } }
    },
    {
      key: "wang2026beyond", area: "av", type: "review", year: 2026, cofirst: 2,
      title: "Beyond Planning: Differentiable Control-in-the-loop End-to-End Autonomous Driving",
      authors: ["Zhidong Wang", "Zirui Li", "Zitong Shan", "Zhiqi Mao", "Qihang Huang", "Zhan Chen", "Jingsong Liang", "Han Yu", "Chen Lv"],
      venue: "arXiv:2610.18167 · under review at <em>IEEE Transactions on Vehicular Technology</em>",
      links: [["arXiv", "https://arxiv.org/abs/2610.18167"]],
      bib: { type: "article", fields: { journal: "arXiv preprint arXiv:2610.18167" } }
    },
    {
      key: "wang2026cross", area: "av", type: "review", year: 2026, cofirst: 2,
      title: "Cross-Embodiment Motion Planning by Coupling Body-Agnostic World Model with Differentiable Ego-Dynamics",
      authors: ["Zhidong Wang", "Zirui Li", "Haoran Xu", "Yujie Yan", "Zitong Shan", "Jingsong Liang", "Han Yu", "Chen Lv"],
      venue: "arXiv:2610.41330 · under review at <em>IEEE Robotics and Automation Letters</em>",
      links: [["arXiv", "https://arxiv.org/abs/2610.41330"]],
      bib: { type: "article", fields: { journal: "arXiv preprint arXiv:2610.41330" } }
    },
    {
      key: "li2026shared", highlight: true, area: "av", type: "review", year: 2026,
      title: "Shared Risk Patterns and Divergent Trust in Automated Driving: A Systematic Analysis of 179K Ratings across 29 Countries",
      authors: ["Zirui Li", "et al."],
      venue: "Under review at <em>Nature Human Behaviour</em>",
      links: [],
      bib: { type: "unpublished", fields: { note: "Manuscript under review" } }
    },
    {
      key: "li2026lifelong", highlight: true, area: "av", type: "book", year: 2026,
      title: "Lifelong Learning for Automated Vehicle Driving Behavior: Transfer Learning, Continual Adaptation, and Safe Deployment",
      authors: ["Zirui Li", "et al."],
      venue: "Monograph · <em>CRC Press</em>, in press, 2026",
      links: [],
      bib: { type: "book", fields: { publisher: "CRC Press", note: "In press" } }
    },
    {
      key: "li2026scene", highlight: true, area: "av", type: "book", year: 2026,
      title: "Intelligent Vehicle Scene Understanding and Motion Planning Technology",
      authors: ["Zirui Li"],
      venue: "Monograph, in Chinese · <em>China Machine Press</em>, in press, 2026 · SAE China Monograph Publishing Fund",
      links: [],
      bib: { type: "book", fields: { publisher: "China Machine Press", note: "In Chinese. In press" } }
    },
    {
      key: "li2026overstationarization", area: "mobility", type: "journal", year: 2026,
      title: "Exploring the Over-stationarization in Deep Learning-based Bus/Tram Arrival Time Prediction: Analysis and Non-stationary Effect Recovery",
      authors: ["Zirui Li", "Bin Yang", "Meng Wang"],
      venue: "<em>Artificial Intelligence for Transportation</em>, accepted, 2026",
      links: [["Preprint", "https://arxiv.org/abs/2509.06979"]],
      bib: { type: "article", fields: { journal: "Artificial Intelligence for Transportation", note: "Accepted" } }
    },
    {
      key: "li2026arrivalnet", area: "mobility", type: "review", year: 2026,
      title: "ArrivalNet: Predicting City-wide Bus/Tram Arrival Time with Two-dimensional Temporal Variation Modelling",
      authors: ["Zirui Li", "Patrick Wolf", "Meng Wang"],
      venue: "arXiv:2410.14742 · under review at <em>IEEE Open Journal of Intelligent Transportation Systems</em>",
      links: [["Preprint", "https://arxiv.org/abs/2410.14742"]],
      bib: { type: "article", fields: { journal: "arXiv preprint arXiv:2410.14742" } }
    },
    {
      key: "li2026rebound", highlight: true, area: "mobility", type: "review", year: 2026, cofirst: 2,
      title: "A Safety Rebound Effect: Autonomous Vehicles May Increase Local Traffic Conflict Risk",
      authors: ["M. Li", "Zirui Li", "et al."],
      venue: "Under review at <em>Nature Communications</em>",
      links: [],
      bib: { type: "unpublished", fields: { note: "Manuscript under review" } }
    },

    /* ------------------------------- 2024 ------------------------------- */
    {
      key: "li2024vru", area: "av", type: "journal", year: 2024,
      title: "Interactive Behavior Modeling for Vulnerable Road Users With Risk-Taking Styles in Urban Scenarios: A Heterogeneous Graph Learning Approach",
      authors: ["Zirui Li", "Jianwei Gong", "Zheyu Zhang", "Chao Lu", "Victor L. Knoop", "Meng Wang"],
      venue: "<em>" + T_ITS + "</em>, 25(8): 8538–8555, 2024",
      links: [["Paper", "https://ieeexplore.ieee.org/document/10537107"], ["PDF", "publications/J9/file.pdf"]],
      bib: { type: "article", fields: { journal: T_ITS, volume: "25", number: "8", pages: "8538--8555" } }
    },
    {
      key: "li2024primitives", area: "av", type: "journal", year: 2024,
      title: "Interactive Trajectory Primitives Representation and Extraction Based on Naturalistic Driving Data",
      authors: ["Zirui Li", "Haowen Wang", "Jianwei Gong", "Chao Lu", "Xiaocong Zhao", "Meng Wang"],
      venue: "<em>Automotive Engineering</em>, 46(8): 1382–1393, 2024 · in Chinese",
      links: [["Paper", "https://www.qichegongcheng.com/CN/10.19562/j.chinasae.qcgc.2024.08.005"], ["PDF", "publications/J10/file.pdf"]],
      bib: { type: "article", fields: { journal: "Automotive Engineering", volume: "46", number: "8", pages: "1382--1393", note: "In Chinese" } }
    },
    {
      key: "yan2024imputation", area: "mobility", type: "journal", year: 2024, cofirst: 2,
      title: "An Imputation-enhanced Hybrid Deep Learning Approach for Traffic Volume Prediction in Urban Networks: A Case Study in Dresden",
      authors: ["Peng Yan", "Zirui Li", "Jyotirmaya Ijaradar", "Sebastian Pape", "Matthias Körner", "Meng Wang"],
      venue: "<em>Data Science for Transportation</em>, 6(3): 22, 2024",
      links: [["Paper", "https://link.springer.com/article/10.1007/s42421-024-00104-2"], ["Platform", "https://tu-dresden.de/bu/verkehr/vis/vpa/labore/vamos-lab"], ["PDF", "publications/J11/file.pdf"]],
      bib: { type: "article", fields: { journal: "Data Science for Transportation", volume: "6", number: "3", pages: "22" } }
    },

    /* ------------------------------- 2023 ------------------------------- */
    {
      key: "gong2023msif", area: "av", type: "journal", year: 2023, cofirst: 2,
      title: "Leveraging Multi-Stream Information Fusion for Trajectory Prediction in Low-Illumination Scenarios: A Multi-Channel Graph Convolutional Approach",
      authors: ["Hailong Gong", "Zirui Li", "Chao Lu", "Guodong Du", "Jianwei Gong"],
      venue: "<em>" + T_ITS + "</em>, 25(5): 3854–3869, 2023",
      links: [["Paper", "https://ieeexplore.ieee.org/document/10310658"], ["Code", "https://github.com/GongHailong08/MSIF"], ["PDF", "publications/J7/file.pdf"]],
      bib: { type: "article", fields: { journal: T_ITS, volume: "25", number: "5", pages: "3854--3869" } }
    },
    {
      key: "lin2023dgsm", area: "av", type: "journal", year: 2023, cofirst: 2,
      title: "Continual Interactive Behavior Learning with Traffic Divergence Measurement: A Dynamic Gradient Scenario Memory Approach",
      authors: ["Yunlong Lin", "Zirui Li", "Cheng Gong", "Chao Lu", "Xinwei Wang", "Jianwei Gong"],
      venue: "<em>" + T_ITS + "</em>, 25(3): 2355–2372, 2023",
      links: [["Paper", "https://ieeexplore.ieee.org/abstract/document/10299595"], ["Code", "https://github.com/BIT-Jack/D-GSM"], ["PDF", "publications/J6/file.pdf"]],
      bib: { type: "article", fields: { journal: T_ITS, volume: "25", number: "3", pages: "2355--2372" } }
    },
    {
      key: "li2023continual", area: "av", type: "journal", year: 2023,
      title: "Continual Driver Behaviour Learning for Connected Vehicles and Intelligent Transportation Systems: Framework, Survey and Challenges",
      authors: ["Zirui Li", "Cheng Gong", "Yunlong Lin", "Guopeng Li", "Xinwei Wang", "Chao Lu", "Miao Wang", "Shanzhi Chen", "Jianwei Gong"],
      venue: "<em>" + GEIT + "</em>, 2(4): 100103, 2023",
      links: [["Paper", "https://www.sciencedirect.com/science/article/pii/S2773153723000397"], ["PDF", "publications/J8/file.pdf"]],
      bib: { type: "article", fields: { journal: GEIT, volume: "2", number: "4", pages: "100103" } }
    },

    /* ------------------------------- 2022 ------------------------------- */
    {
      key: "li2022braking", area: "av", type: "journal", year: 2022,
      title: "Personalized Driver Braking Behavior Modeling in the Car-Following Scenario: An Importance-Weight-Based Transfer Learning Approach",
      authors: ["Zirui Li", "Jianwei Gong", "Chao Lu", "Jinghang Li"],
      venue: "<em>IEEE Transactions on Industrial Electronics</em>, 69(10): 10704–10714, 2022",
      links: [["Paper", "https://ieeexplore.ieee.org/abstract/document/9700778"], ["PDF", "publications/J5/file.pdf"]],
      bib: { type: "article", fields: { journal: "IEEE Transactions on Industrial Electronics", volume: "69", number: "10", pages: "10704--10714" } }
    },
    {
      key: "xu2022ems", area: "av", type: "journal", year: 2022, cofirst: 2,
      title: "A Transferable Energy Management Strategy for Hybrid Electric Vehicles via Dueling Deep Deterministic Policy Gradient",
      authors: ["Jingyi Xu", "Zirui Li", "Guodong Du", "Qi Liu", "Li Gao", "Yanan Zhao"],
      venue: "<em>" + GEIT + "</em>, 1(2): 100018, 2022",
      links: [["Paper", "https://www.sciencedirect.com/science/article/pii/S2773153722000184"], ["Code", "https://github.com/BIT-XJY/RL-based-Transferable-EMS"], ["PDF", "publications/J4/file.pdf"]],
      bib: { type: "article", fields: { journal: GEIT, volume: "1", number: "2", pages: "100018" } }
    },
    {
      key: "li2022ensemble", area: "av", type: "conference", year: 2022,
      title: "An Ensemble Learning Framework for Vehicle Trajectory Prediction in Interactive Scenarios",
      authors: ["Zirui Li", "Yunlong Lin", "Cheng Gong", "Xinwei Wang", "Qi Liu", "Jianwei Gong", "Chao Lu"],
      venue: "<em>IEEE Intelligent Vehicles Symposium (IV)</em>, pp. 51–57, 2022",
      links: [["Paper", "https://ieeexplore.ieee.org/stamp/stamp.jsp?arnumber=9827070"], ["Code", "https://github.com/BIT-Jack/IETP"], ["PDF", "publications/C3/file.pdf"]],
      bib: { type: "inproceedings", fields: { booktitle: "2022 IEEE Intelligent Vehicles Symposium (IV)", pages: "51--57", organization: "IEEE" } }
    },

    /* ------------------------------- 2021 ------------------------------- */
    {
      key: "li2021hierarchical", area: "av", type: "journal", year: 2021,
      title: "A Hierarchical Framework for Interactive Behaviour Prediction of Heterogeneous Traffic Participants Based on Graph Neural Network",
      authors: ["Zirui Li", "Chao Lu", "Yangtian Yi", "Jianwei Gong"],
      venue: "<em>" + T_ITS + "</em>, 23(7): 9102–9114, 2021",
      links: [["Paper", "https://ieeexplore.ieee.org/document/9468360"], ["PDF", "publications/J3/file.pdf"]],
      bib: { type: "article", fields: { journal: T_ITS, volume: "23", number: "7", pages: "9102--9114" } }
    },
    {
      key: "li2021multitask", area: "av", type: "journal", year: 2021,
      title: "Interactive Behavior Prediction for Heterogeneous Traffic Participants in the Urban Road: A Graph-Neural-Network-based Multitask Learning Framework",
      authors: ["Zirui Li", "Jianwei Gong", "Chao Lu", "Yangtian Yi"],
      venue: "<em>IEEE/ASME Transactions on Mechatronics</em>, 26(3): 1339–1349, 2021",
      links: [["Paper", "https://ieeexplore.ieee.org/abstract/document/9406384"], ["PDF", "publications/J2/file.pdf"]],
      bib: { type: "article", fields: { journal: "IEEE/ASME Transactions on Mechatronics", volume: "26", number: "3", pages: "1339--1349" } }
    },

    /* ---------------------------- 2020 and earlier ---------------------------- */
    {
      key: "li2020iwgpr", area: "av", type: "journal", year: 2020,
      title: "Importance Weighted Gaussian Process Regression for Transferable Driver Behaviour Learning in the Lane Change Scenario",
      authors: ["Zirui Li", "Jianwei Gong", "Chao Lu", "Junqiang Xi"],
      venue: "<em>IEEE Transactions on Vehicular Technology</em>, 69(11): 12497–12509, 2020",
      links: [["Paper", "https://ieeexplore.ieee.org/document/9186674"], ["PDF", "publications/J1/file.pdf"]],
      bib: { type: "article", fields: { journal: "IEEE Transactions on Vehicular Technology", volume: "69", number: "11", pages: "12497--12509" } }
    },
    {
      key: "li2019transferable", area: "av", type: "conference", year: 2019,
      title: "Transferable Driver Behavior Learning via Distribution Adaption in the Lane Change Scenario",
      authors: ["Zirui Li", "Cheng Gong", "Chao Lu", "Jianwei Gong", "Junyan Lu", "Youzhi Xu", "Fengqing Hu"],
      venue: "<em>IEEE Intelligent Vehicles Symposium (IV)</em>, pp. 193–200, 2019",
      links: [["Paper", "https://ieeexplore.ieee.org/document/8813781"], ["PDF", "publications/C2/file.pdf"]],
      bib: { type: "inproceedings", fields: { booktitle: "2019 IEEE Intelligent Vehicles Symposium (IV)", pages: "193--200", organization: "IEEE" } }
    },
    {
      key: "li2018purepursuit", area: "av", type: "conference", year: 2018,
      title: "Development and Evaluation of Two Learning-based Personalized Driver Models for Pure Pursuit Path-tracking Behaviors",
      authors: ["Zirui Li", "Boyang Wang", "Jianwei Gong", "Tianyun Gao", "Chao Lu", "Gang Wang"],
      venue: "<em>IEEE Intelligent Vehicles Symposium (IV)</em>, pp. 79–84, 2018",
      links: [["Paper", "https://ieeexplore.ieee.org/abstract/document/8500618"], ["PDF", "publications/C1/file.pdf"]],
      bib: { type: "inproceedings", fields: { booktitle: "2018 IEEE Intelligent Vehicles Symposium (IV)", pages: "79--84", organization: "IEEE" } }
    }
  ];

  /* ------------------------------ rendering ------------------------------ */

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  // "Learn, Then Edit: LLM-Agent ..." -> braces around words BibTeX would otherwise lowercase.
  function protectCase(title) {
    return title.replace(/\b[A-Za-z0-9]+[A-Z][A-Za-z0-9]*\b|π/g, function (word) {
      return word === "π" ? "$\\pi$" : "{" + word + "}";
    });
  }

  function bibtex(pub) {
    var named = pub.authors.filter(function (a) { return a !== "et al."; });
    var author = named.join(" and ") + (named.length < pub.authors.length ? " and others" : "");
    var fields = [["title", protectCase(pub.title)], ["author", author]];
    Object.keys(pub.bib.fields).forEach(function (name) {
      fields.push([name, pub.bib.fields[name]]);
    });
    fields.push(["year", String(pub.year)]);
    var width = Math.max.apply(null, fields.map(function (f) { return f[0].length; }));
    var lines = fields.map(function (f) {
      return "  " + f[0] + new Array(width - f[0].length + 1).join(" ") + " = {" + f[1] + "}";
    });
    return "@" + pub.bib.type + "{" + pub.key + ",\n" + lines.join(",\n") + "\n}";
  }

  function legacyCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (error) { ok = false; }
    document.body.removeChild(area);
    return ok ? Promise.resolve() : Promise.reject(new Error("copy failed"));
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }

  // Equal contribution is marked only where I am not the first-listed author.
  function showCofirst(pub) {
    return !!pub.cofirst && pub.authors.indexOf(ME) > 0;
  }

  function renderAuthors(pub) {
    var box = el("div", "pub-authors");
    var marked = showCofirst(pub);
    pub.authors.forEach(function (name, index) {
      if (index) box.appendChild(document.createTextNode(", "));
      var node;
      if (name === ME) {
        node = el("span", "me", name);
      } else if (PEOPLE[name]) {
        node = el("a", null, name);
        node.href = PEOPLE[name];
        node.target = "_blank";
        node.rel = "noopener";
      } else {
        node = el("span", null, name);
      }
      box.appendChild(node);
      if (marked && index < pub.cofirst) {
        var mark = el("sup", null, "#");
        mark.title = "Equal contribution";
        box.appendChild(mark);
      }
    });
    return box;
  }

  function renderPub(pub) {
    var item = el("article", "pub");
    item.dataset.area = pub.area;
    var title = el("div", "pub-title");
    if (pub.highlight) {
      title.appendChild(el("span", "hl", "[Highlight]"));
      title.appendChild(document.createTextNode(" "));
    }
    title.appendChild(document.createTextNode(pub.title));
    item.appendChild(title);
    item.appendChild(renderAuthors(pub));

    var venue = el("div", "pub-venue");
    venue.innerHTML = pub.venue;
    item.appendChild(venue);

    var meta = el("div", "pub-meta");
    var areaLabel = AREAS.filter(function (a) { return a.id === pub.area; })[0].label;
    meta.appendChild(el("span", "tag area-" + pub.area, areaLabel));
    meta.appendChild(el("span", "tag", TYPE_LABEL[pub.type]));
    if (showCofirst(pub)) meta.appendChild(el("span", "tag cofirst", "Co-first author"));
    meta.appendChild(el("span", "spacer"));

    pub.links.forEach(function (link) {
      var a = el("a", "btn", link[0]);
      a.href = link[1];
      if (/^https?:/.test(link[1]) || /\.pdf$/.test(link[1])) {
        a.target = "_blank";
        a.rel = "noopener";
      }
      meta.appendChild(a);
    });

    var entry = bibtex(pub);
    var copy = el("button", "btn", "Copy BibTeX");
    copy.type = "button";
    copy.setAttribute("aria-label", "Copy the BibTeX entry of: " + pub.title);
    var box = null;
    copy.addEventListener("click", function () {
      // Show the entry as well, so it can still be selected by hand if copying is blocked.
      if (!box) {
        box = el("div", "bib-box");
        box.appendChild(el("pre", null, entry));
        item.appendChild(box);
      }
      copyText(entry).then(function () {
        copy.textContent = "Copied ✓";
        copy.classList.add("done");
      }, function () {
        copy.textContent = "Select and copy below";
      });
      window.setTimeout(function () {
        copy.textContent = "Copy BibTeX";
        copy.classList.remove("done");
      }, 2200);
    });
    meta.appendChild(copy);
    item.appendChild(meta);
    return item;
  }

  function init() {
    var list = document.getElementById("pub-list");
    var filters = document.getElementById("pub-filters");
    if (!list || !filters) return;

    var years = [];
    PUBS.forEach(function (pub) {
      if (years.indexOf(pub.year) < 0) years.push(pub.year);
    });
    years.sort(function (a, b) { return b - a; });

    var groups = years.map(function (year) {
      var group = el("div", "pub-group");
      group.appendChild(el("div", "pub-year", String(year)));
      PUBS.filter(function (pub) { return pub.year === year; }).forEach(function (pub) {
        group.appendChild(renderPub(pub));
      });
      list.appendChild(group);
      return group;
    });

    function apply(area) {
      groups.forEach(function (group) {
        var visible = 0;
        Array.prototype.forEach.call(group.querySelectorAll(".pub"), function (item) {
          var show = area === "all" || item.dataset.area === area;
          item.hidden = !show;
          if (show) visible += 1;
        });
        group.hidden = visible === 0;
      });
      Array.prototype.forEach.call(filters.children, function (button) {
        button.setAttribute("aria-pressed", String(button.dataset.area === area));
      });
    }

    AREAS.forEach(function (area) {
      var count = area.id === "all"
        ? PUBS.length
        : PUBS.filter(function (pub) { return pub.area === area.id; }).length;
      var button = el("button", "pub-filter", area.label);
      button.type = "button";
      button.dataset.area = area.id;
      button.appendChild(el("span", "count", String(count)));
      button.addEventListener("click", function () { apply(area.id); });
      filters.appendChild(button);
    });

    apply("all");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
