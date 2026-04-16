import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Book, CheckCircle, ChevronRight,
  Cpu, Database, FileText, Filter, Zap,
  SquareTerminal, Users, Search, AlertCircle, ShieldAlert,
  ArrowRight, XCircle, ListFilter, AlertTriangle, ArrowUpRight, Check, Calendar, ChevronDown, Activity, Tag, FileClock
} from 'lucide-react';
import { format, subMonths, startOfMonth, endOfMonth, startOfQuarter, startOfYear, subQuarters, subYears } from 'date-fns';
import { zhCN } from 'date-fns/locale';

// --- MOCK DATA ---
const dashboardStats = {
  total: 1420,
  error: 64,
  errorRate: '4.51%',
  categories: [
    { id: 'SUM', label: '摘要规范', hit: 32, severity: 'high' },
    { id: 'CF', label: '现金流量', hit: 15, severity: 'high' },
    { id: 'ACC', label: '科目合理性', hit: 14, severity: 'medium' },
    { id: 'AST', label: '辅助核算', hit: 9, severity: 'medium' },
  ]
};

const problemCategories = [
  {
    id: 'SUM',
    label: '摘要规范问题 (SUM)',
    count: 28,
    subCategories: [
      { id: 'SUM_ALL', label: '全部摘要问题', count: 28 },
      { id: 'SUM007', label: '缺少关键业务对象', count: 18 },
      { id: 'SUM008', label: '差旅费用缺少地点', count: 7 },
      { id: 'SUM002', label: '存在空分录摘要', count: 3 },
    ]
  },
  {
    id: 'CF',
    label: '现金流量类 (CF)',
    count: 15,
    subCategories: [
      { id: 'CF_ALL', label: '全部现金流问题', count: 15 },
      { id: 'CF001', label: '非现金科目挂现金流', count: 5 },
      { id: 'CF006', label: '硬件类疑似不匹配', count: 10 },
    ]
  },
  {
    id: 'ACC',
    label: '科目合理性 (ACC)',
    count: 12,
    subCategories: [
      { id: 'ACC_ALL', label: '全部科目问题', count: 12 },
      { id: 'ACC001', label: '摘要与科目疑似偏离', count: 8 },
      { id: 'ACC002', label: '部门归属疑似不匹配', count: 4 },
    ]
  },
  {
    id: 'AST',
    label: '辅助核算类 (AST)',
    count: 9,
    subCategories: [
      { id: 'AST_ALL', label: '全部辅助核算问题', count: 9 },
      { id: 'AST001', label: '缺少必填辅助核算', count: 9 },
    ]
  }
];

const voucherQueue = [
  { id: 'V-202603-0012', date: '2026-03-15', rules: ['SUM007', 'CF006'], summary: '采购物料一批', amount: '¥ 45,000.00', level: 'high' },
  { id: 'V-202603-0054', date: '2026-03-18', rules: ['BIZ002'], summary: '支付物业押金及租金', amount: '¥ 12,000.00', level: 'high' },
  { id: 'V-202603-0080', date: '2026-03-21', rules: ['SUM008'], summary: '报销差旅费', amount: '¥ 3,450.00', level: 'medium' },
  { id: 'V-202603-0112', date: '2026-03-25', rules: ['ACC002'], summary: '支付研发测试服务器款', amount: '¥ 105,000.00', level: 'medium' },
];

const selectedVoucher = {
  id: 'V-202603-0012',
  book: '0001-默认账簿',
  date: '2026-03-15',
  period: '2026-03',
  entries: [
    {
      id: 1,
      summary: '采购物料一批',
      subject: '1403 原材料',
      aux: '供应商: 圆迈科技',
      debit: '45,000.00',
      credit: '',
      cashFlow: '',
      hasError: true,
      hitRules: ['SUM007', 'CF006']
    },
    {
      id: 2,
      summary: '采购物料一批',
      subject: '2202 应付账款',
      aux: '供应商: 圆迈科技',
      debit: '',
      credit: '45,000.00',
      cashFlow: '',
      hasError: false,
      hitRules: []
    },
    {
      id: 3,
      summary: '采购物料一批',
      subject: '1403 原材料',
      aux: '供应商: 圆迈科技',
      debit: '25,000.00',
      credit: '',
      cashFlow: '',
      hasError: true,
      hitRules: ['SUM007', 'CF006']
    }
  ],
  suggestions: [
    {
      rule: 'SUM007',
      title: '摘要缺少关键业务对象或用途',
      line: 1,
      desc: '摘要"采购物料一批"过于宽泛，未体现采购的具体硬件设备及用途。',
      suggestion: '建议修改为：【申请人】+【供应商简称】+【具体采购品类】。如：张三圆迈科技采购戴尔服务器2台。'
    },
    {
      rule: 'CF006',
      title: '采购或硬件类业务现金流量口径疑似不匹配',
      line: 1,
      desc: '供应商"圆迈科技"已被识别为硬件类，但未挂接"购买商品、接受劳务支付的现金"。',
      suggestion: '当前科目虽为原材料，但涉及现金收付时，建议补齐现金流量项目：购买商品、接受劳务支付的现金。'
    },
    {
      rule: 'SUM007',
      title: '摘要缺少关键业务对象或用途',
      line: 3,
      desc: '摘要"采购物料一批"过于宽泛，未体现采购的具体硬件设备及用途。',
      suggestion: '建议修改为：【申请人】+【供应商简称】+【具体采购品类】。如：张三圆迈科技采购戴尔服务器2台。'
    },
    {
      rule: 'CF006',
      title: '采购或硬件类业务现金流量口径疑似不匹配',
      line: 3,
      desc: '供应商"圆迈科技"已被识别为硬件类，但未挂接"购买商品、接受劳务支付的现金"。',
      suggestion: '当前科目虽为原材料，但涉及现金收付时，建议补齐现金流量项目：购买商品、接受劳务支付的现金。'
    }
  ],
  aiAnalysis: {
    status: 'completed',
    confidence: '98%',
    conclusion: '该凭证存在明显的摘要规范与现金流量挂接缺失问题，属于典型的供应链采购类错误。结合关联审批单（单号：OA-202603-912），该笔款项实际为采购研发部测试用服务器，建议按 AI 建议修正摘要并补全现金流。'
  }
};

// Brand Colors
const COLORS = {
  purple: '#6644F9',
  purpleDark: '#050533',
  purpleLight: '#E6E2FF',
  blue: '#5AC7FF',
  orange: '#FF8D57',
  pink: '#FF5A90',
  bg: '#F4F5F8',
  surface: '#FFFFFF',
  text: '#1D1E2C',
  textSecondary: '#646A73',
  border: '#E5E6EB'
};

// Helper function
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export default function App() {
  const [activeFilter, setActiveFilter] = useState({ major: 'ALL', minor: 'ALL' });
  const [expandedCategory, setExpandedCategory] = useState('SUM');
  const [activeVoucher, setActiveVoucher] = useState(voucherQueue[0].id);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [dateRange, setDateRange] = useState('2026-03');
  const [isDateMenuOpen, setIsDateMenuOpen] = useState(false);

  // Loading states
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingStage, setLoadingStage] = useState('');

  // Deduplicate suggestions
  const uniqueSuggestions = selectedVoucher.suggestions.filter((sug, index, self) =>
    index === self.findIndex((t) => t.rule === sug.rule && t.desc === sug.desc)
  );

  const handleDateQuickSelect = (type: string) => {
    const today = new Date();
    let formatStr = 'yyyy-MM';

    switch (type) {
      case 'currentMonth':
        setDateRange(format(today, formatStr));
        break;
      case 'prevMonth':
        setDateRange(format(subMonths(today, 1), formatStr));
        break;
      case 'currentQuarter':
        setDateRange(format(startOfQuarter(today), formatStr));
        break;
      case 'prevQuarter':
        setDateRange(format(startOfQuarter(subQuarters(today, 1)), formatStr));
        break;
      case 'currentYear':
        setDateRange(format(startOfYear(today), 'yyyy'));
        break;
      case 'prevYear':
        setDateRange(format(startOfYear(subYears(today, 1)), 'yyyy'));
        break;
    }
    setIsDateMenuOpen(false);
  };

  const handleAudit = async () => {
    setIsLoading(true);
    setLoadingProgress(0);

    try {
      setLoadingStage('正在加载凭证数据...');
      setLoadingProgress(20);
      await sleep(800);

      setLoadingStage('正在执行规则引擎分析...');
      setLoadingProgress(50);
      await sleep(1000);

      if (aiEnabled) {
        setLoadingStage('AI引擎深度推理中...');
        setLoadingProgress(80);
        await sleep(1200);
      }

      setLoadingStage('分析完成');
      setLoadingProgress(100);
      await sleep(300);

    } finally {
      setIsLoading(false);
      setLoadingProgress(0);
      setLoadingStage('');
    }
  };

  return (
    <div className="min-h-screen font-sans flex flex-col overflow-hidden" style={{ backgroundColor: COLORS.bg, color: COLORS.text }}>

      {/* Loading Overlay */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-8 shadow-2xl max-w-md w-full mx-4"
            >
              {/* Animated Icon */}
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 flex items-center justify-center" style={{ borderColor: COLORS.purpleLight }}>
                    <Cpu className="w-8 h-8 animate-pulse" style={{ color: COLORS.purple }} />
                  </div>
                  <div className="absolute inset-0 rounded-full border-4 border-transparent animate-spin" style={{ borderTopColor: COLORS.purple }}></div>
                </div>
              </div>

              {/* Progress Text */}
              <h3 className="text-center text-lg font-bold mb-2" style={{ color: COLORS.text }}>
                智能审核中
              </h3>
              <p className="text-center text-sm mb-6" style={{ color: COLORS.textSecondary }}>
                {loadingStage}
              </p>

              {/* Progress Bar */}
              <div className="relative h-2 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{
                    background: `linear-gradient(to right, ${COLORS.purple}, ${COLORS.blue})`
                  }}
                  initial={{ width: 0 }}
                  animate={{ width: `${loadingProgress}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                />
              </div>

              {/* Progress Percentage */}
              <div className="text-center mt-3 text-xs font-medium text-gray-400">
                {loadingProgress}%
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header */}
      <header className="h-14 bg-white border-b flex items-center justify-between px-6 z-10 shrink-0" style={{ borderColor: COLORS.border }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white shadow-lg" style={{ backgroundColor: COLORS.purple }}>
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold" style={{ color: COLORS.purpleDark }}>精准学财务 Agent</h1>
            <div className="flex items-center gap-2 text-[10px]" style={{ color: COLORS.textSecondary }}>
              <span>智能财务凭证审核台</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-xs font-medium" style={{ color: '#00B42A' }}>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            系统在线
          </div>
          <div className="flex items-center gap-2 text-xs" style={{ color: COLORS.textSecondary }}>
            <Users className="w-4 h-4" />
            <span>12 在线用户</span>
          </div>
          <div className="h-4 w-[1px]" style={{ backgroundColor: COLORS.border }} />
          <button className="text-xs hover:text-purple-600 transition-colors" style={{ color: COLORS.textSecondary }}>
            退出登录
          </button>
        </div>
      </header>

      {/* Control Panel */}
      <div className="bg-white border-b px-6 py-3 flex items-center justify-between z-20 shadow-sm shrink-0" style={{ borderColor: COLORS.border }}>
        <div className="flex gap-6 items-center">
          <div className="flex items-center gap-3">
            <label className="text-xs font-medium" style={{ color: COLORS.textSecondary }}>核算账簿</label>
            <select className="border rounded-md text-sm px-3 py-1.5 outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all w-48" style={{ borderColor: COLORS.border, color: COLORS.text }}>
              <option>0001 - 默认账簿</option>
              <option>0002 - 研发分册</option>
            </select>
          </div>

          <div className="flex items-center gap-3 relative">
            <label className="text-xs font-medium" style={{ color: COLORS.textSecondary }}>审核期间</label>
            <div className="flex items-center">
              <input
                type="month"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="border rounded-l-md text-sm px-3 py-1.5 outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all w-36 border-r-0"
                style={{ borderColor: COLORS.border, color: COLORS.text }}
              />
              <button
                onClick={() => setIsDateMenuOpen(!isDateMenuOpen)}
                className="border rounded-r-md px-2 py-1.5 hover:bg-gray-50 flex items-center justify-center transition-colors"
                style={{ borderColor: COLORS.border, color: COLORS.textSecondary }}
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            {/* Date Quick Select */}
            <AnimatePresence>
              {isDateMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-10 left-16 bg-white border rounded-lg shadow-lg p-2 w-72 grid grid-cols-2 gap-2 z-50"
                  style={{ borderColor: COLORS.border }}
                >
                  <button onClick={() => handleDateQuickSelect('currentMonth')} className="text-xs py-2 px-3 text-left hover:bg-purple-50 hover:text-purple-600 rounded-md transition-colors">本月</button>
                  <button onClick={() => handleDateQuickSelect('prevMonth')} className="text-xs py-2 px-3 text-left hover:bg-purple-50 hover:text-purple-600 rounded-md transition-colors">上月</button>
                  <button onClick={() => handleDateQuickSelect('currentQuarter')} className="text-xs py-2 px-3 text-left hover:bg-purple-50 hover:text-purple-600 rounded-md transition-colors">本季度</button>
                  <button onClick={() => handleDateQuickSelect('prevQuarter')} className="text-xs py-2 px-3 text-left hover:bg-purple-50 hover:text-purple-600 rounded-md transition-colors">上季度</button>
                  <button onClick={() => handleDateQuickSelect('currentYear')} className="text-xs py-2 px-3 text-left hover:bg-purple-50 hover:text-purple-600 rounded-md transition-colors">本年度</button>
                  <button onClick={() => handleDateQuickSelect('prevYear')} className="text-xs py-2 px-3 text-left hover:bg-purple-50 hover:text-purple-600 rounded-md transition-colors">上年度</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-xs font-medium" style={{ color: COLORS.textSecondary }}>分析引擎</label>
            <div className="flex bg-gray-100 rounded-md p-1 border" style={{ borderColor: COLORS.border }}>
              <button
                onClick={() => setAiEnabled(true)}
                className={`px-4 py-1 text-xs rounded-md transition-all font-medium ${aiEnabled ? 'bg-white shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                style={{ color: aiEnabled ? COLORS.purple : undefined }}
              >
                AI 深度分析
              </button>
              <button
                onClick={() => setAiEnabled(false)}
                className={`px-4 py-1 text-xs rounded-md transition-all font-medium ${!aiEnabled ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
              >
                仅规则分析
              </button>
            </div>
          </div>
        </div>

        <button
          onClick={handleAudit}
          disabled={isLoading}
          className={`text-white text-sm px-6 py-2 rounded-md transition-all flex items-center gap-2 shadow-lg font-medium ${
            isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-xl hover:scale-105'
          }`}
          style={{ backgroundColor: COLORS.purple }}
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>审核中...</span>
            </>
          ) : (
            <>
              <Search className="w-4 h-4" />
              查询并审核
            </>
          )}
        </button>
      </div>

      {/* Main Workspace - 3 Panes */}
      <div className="flex-1 flex overflow-hidden p-4 gap-4">

        {/* PANE 1: Problem Navigation */}
        <div className="w-64 bg-white border rounded-xl flex flex-col shrink-0 shadow-lg" style={{ borderColor: COLORS.border }}>
          <div className="p-4 border-b flex items-center gap-2 bg-gradient-to-r from-purple-50 to-white rounded-t-xl" style={{ borderColor: COLORS.border }}>
            <Filter className="w-4 h-4" style={{ color: COLORS.purple }} />
            <span className="text-sm font-bold" style={{ color: COLORS.text }}>问题看板</span>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            <button
              onClick={() => {
                setActiveFilter({ major: 'ALL', minor: 'ALL' });
                setExpandedCategory('');
              }}
              className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between transition-all group mb-2 ${
                activeFilter.major === 'ALL'
                ? 'bg-purple-50 text-purple-700 font-semibold border border-purple-200 shadow-sm'
                : 'bg-transparent hover:bg-gray-50 text-gray-600 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2">
                <AlertCircle className={`w-4 h-4 ${activeFilter.major === 'ALL' ? 'text-purple-500' : 'text-gray-400'}`} />
                <span className="text-xs">全部异常凭证</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                activeFilter.major === 'ALL' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-500'
              }`}>
                64
              </span>
            </button>

            {problemCategories.map(cat => (
              <div key={cat.id} className="space-y-1">
                <button
                  onClick={() => setExpandedCategory(expandedCategory === cat.id ? '' : cat.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between transition-all group ${
                    expandedCategory === cat.id || activeFilter.major === cat.id
                    ? 'bg-gray-50 text-gray-800 font-semibold'
                    : 'bg-transparent hover:bg-gray-50/50 text-gray-600'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <ChevronRight className={`w-3.5 h-3.5 transition-transform duration-200 ${expandedCategory === cat.id ? 'rotate-90 text-purple-500' : 'text-gray-400'}`} />
                    <span className="text-xs">{cat.label}</span>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    activeFilter.major === cat.id && expandedCategory !== cat.id
                    ? 'bg-purple-100 text-purple-700'
                    : 'bg-gray-100 text-gray-500'
                  }`}>
                    {cat.count}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {expandedCategory === cat.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="relative pl-4 ml-4 border-l-2 space-y-1 mt-1 mb-2 py-1" style={{ borderColor: COLORS.border }}>
                        {cat.subCategories.map(sub => (
                          <button
                            key={sub.id}
                            onClick={() => setActiveFilter({ major: cat.id, minor: sub.id })}
                            className={`w-full text-left px-3 py-2 rounded-md flex items-center justify-between transition-all relative ${
                              activeFilter.minor === sub.id
                              ? 'bg-purple-50 text-purple-700 font-semibold shadow-sm'
                              : 'hover:bg-gray-50 text-gray-500 hover:text-gray-700'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <div className={`absolute -left-[21px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border-2 border-white z-10 shadow-sm ${
                                activeFilter.minor === sub.id ? 'bg-purple-500 ring-2 ring-purple-200' : 'bg-gray-300'
                              }`} />
                              <span className="text-[11px]">{sub.label}</span>
                            </div>
                            <span className="text-[10px] text-gray-400 font-mono">{sub.count}</span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}

            {/* Normal vouchers */}
            <div className="pt-2 mt-2 border-t" style={{ borderColor: COLORS.border }}>
              <button
                onClick={() => {
                  setActiveFilter({ major: 'NORMAL', minor: 'NORMAL' });
                  setExpandedCategory('');
                }}
                className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between transition-all group ${
                  activeFilter.major === 'NORMAL'
                  ? 'bg-green-50 text-green-700 font-semibold border border-green-200 shadow-sm'
                  : 'bg-transparent hover:bg-gray-50 text-gray-600 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2">
                  <CheckCircle className={`w-4 h-4 ${activeFilter.major === 'NORMAL' ? 'text-green-500' : 'text-gray-400'}`} />
                  <span className="text-xs">正常凭证</span>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                  activeFilter.major === 'NORMAL' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                }`}>
                  1356
                </span>
              </button>
            </div>
          </div>

          {/* Global Stats */}
          <div className="p-4 border-t bg-gradient-to-br from-gray-50 to-purple-50/30 rounded-b-xl" style={{ borderColor: COLORS.border }}>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-[10px] mb-1 font-medium" style={{ color: COLORS.textSecondary }}>已审核凭证</div>
                <div className="text-lg font-bold" style={{ color: COLORS.text }}>{dashboardStats.total}</div>
              </div>
              <div>
                <div className="text-[10px] mb-1 font-medium" style={{ color: COLORS.textSecondary }}>发现问题率</div>
                <div className="text-lg font-bold" style={{ color: COLORS.orange }}>{dashboardStats.errorRate}</div>
              </div>
            </div>
          </div>
        </div>

        {/* PANE 2: Voucher Queue */}
        <div className="w-80 bg-white border rounded-xl flex flex-col shrink-0 shadow-lg relative overflow-hidden" style={{ borderColor: COLORS.border }}>
          <div className="absolute top-0 right-0 w-40 h-40 opacity-10 pointer-events-none blur-3xl" style={{ background: `radial-gradient(circle, ${COLORS.blue} 0%, transparent 70%)` }} />

          <div className="p-4 border-b flex items-center justify-between relative z-10 bg-gradient-to-r from-blue-50 to-white rounded-t-xl" style={{ borderColor: COLORS.border }}>
            <div className="flex items-center gap-2">
              <ListFilter className="w-4 h-4" style={{ color: COLORS.blue }} />
              <span className="text-sm font-bold" style={{ color: COLORS.text }}>待复核队列</span>
            </div>
            <span className="text-[10px] font-medium text-gray-500 bg-white border px-2 py-0.5 rounded-full shadow-sm">
              1 / 6 页
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 z-10">
            {voucherQueue.map(v => (
              <motion.div
                whileHover={{ y: -2, scale: 1.01 }}
                key={v.id}
                onClick={() => setActiveVoucher(v.id)}
                className={`cursor-pointer border rounded-xl p-4 transition-all relative overflow-hidden bg-white ${
                  activeVoucher === v.id
                  ? 'ring-4 shadow-xl'
                  : 'shadow-md hover:shadow-lg'
                }`}
                style={{
                  borderColor: activeVoucher === v.id ? COLORS.purple : COLORS.border,
                  ringColor: activeVoucher === v.id ? COLORS.purple + '30' : 'transparent'
                }}
              >
                {activeVoucher === v.id && (
                  <div className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-xl" style={{ backgroundColor: COLORS.purple }} />
                )}
                <div className="flex justify-between items-start mb-2">
                  <div className="font-bold text-sm" style={{ color: COLORS.text }}>{v.id}</div>
                  <div className="text-[10px] font-medium" style={{ color: COLORS.textSecondary }}>{v.date}</div>
                </div>
                <div className="text-xs mb-3 line-clamp-1" style={{ color: COLORS.textSecondary }}>{v.summary}</div>

                <div className="flex items-center justify-between mt-auto">
                  <div className="flex gap-1.5 flex-wrap max-w-[60%]">
                    {v.rules.map(r => (
                      <span key={r} className={`text-[10px] px-2 py-1 rounded-md border font-semibold ${
                        v.level === 'high'
                        ? 'bg-orange-50 text-orange-700 border-orange-200'
                        : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                        {r}
                      </span>
                    ))}
                  </div>
                  <div className="text-sm font-bold" style={{ color: COLORS.text }}>{v.amount}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* PANE 3: Voucher Details */}
        <div className="flex-1 bg-white border rounded-xl flex flex-col relative overflow-hidden shadow-lg min-w-0" style={{ borderColor: COLORS.border }}>
          <div className="absolute top-0 right-0 w-[600px] h-[600px] opacity-5 rounded-full blur-[120px] pointer-events-none" style={{ background: COLORS.purple }} />

          <div className="p-5 border-b flex justify-between items-center z-10 shrink-0 bg-gradient-to-r from-purple-50/30 to-white" style={{ borderColor: COLORS.border }}>
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-lg shadow-md" style={{ backgroundColor: COLORS.purpleLight, color: COLORS.purple }}>
                <FileClock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold" style={{ color: COLORS.text }}>记账凭证明细</h2>
                <div className="flex gap-4 text-xs mt-1" style={{ color: COLORS.textSecondary }}>
                  <span className="flex items-center gap-1 font-medium"><Tag className="w-3 h-3" /> {selectedVoucher.id}</span>
                  <span className="flex items-center gap-1 font-medium"><Book className="w-3 h-3" /> {selectedVoucher.book}</span>
                  <span className="flex items-center gap-1 font-medium"><Calendar className="w-3 h-3" /> {selectedVoucher.period}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button className="p-2 border rounded-lg hover:bg-gray-50 transition-colors shadow-sm" style={{ borderColor: COLORS.border, color: COLORS.textSecondary }}>
                <ChevronRight className="w-4 h-4 rotate-180" />
              </button>
              <button className="p-2 border rounded-lg hover:bg-gray-50 transition-colors shadow-sm" style={{ borderColor: COLORS.border, color: COLORS.textSecondary }}>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 z-10 space-y-6">

            {/* Voucher Table */}
            <div className="border rounded-xl overflow-hidden shadow-md bg-white" style={{ borderColor: COLORS.border }}>
              {/* Table Header */}
              <div className="grid grid-cols-[1.5fr_1fr_1fr_100px_100px_1fr] bg-gray-50/80 border-b text-[11px] font-bold text-gray-500 uppercase" style={{ borderColor: COLORS.border }}>
                <div className="p-3 border-r" style={{ borderColor: COLORS.border }}>摘要</div>
                <div className="p-3 border-r" style={{ borderColor: COLORS.border }}>会计科目</div>
                <div className="p-3 border-r" style={{ borderColor: COLORS.border }}>辅助核算项</div>
                <div className="p-3 border-r text-right" style={{ borderColor: COLORS.border }}>借方金额</div>
                <div className="p-3 border-r text-right" style={{ borderColor: COLORS.border }}>贷方金额</div>
                <div className="p-3">现金流量项目</div>
              </div>

              {/* Table Body */}
              <div className="divide-y" style={{ borderColor: COLORS.border }}>
                {selectedVoucher.entries.map((entry) => (
                  <div key={entry.id} className={`grid grid-cols-[1.5fr_1fr_1fr_100px_100px_1fr] text-xs relative group transition-colors ${entry.hasError ? 'bg-orange-50/40 hover:bg-orange-50/60' : 'hover:bg-gray-50'}`}>
                    {entry.hasError && (
                      <div className="absolute left-0 top-0 bottom-0 w-1.5" style={{ backgroundColor: COLORS.orange }} />
                    )}

                    <div className="p-3 border-r flex items-start gap-2" style={{ borderColor: COLORS.border, color: COLORS.text }}>
                      {entry.hasError && <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: COLORS.orange }} />}
                      <span className={entry.hasError ? 'font-semibold' : ''}>{entry.summary}</span>
                    </div>
                    <div className="p-3 border-r" style={{ borderColor: COLORS.border, color: COLORS.textSecondary }}>{entry.subject}</div>
                    <div className="p-3 border-r text-[11px]" style={{ borderColor: COLORS.border, color: COLORS.textSecondary }}>{entry.aux}</div>
                    <div className="p-3 border-r font-mono text-right font-semibold" style={{ borderColor: COLORS.border, color: COLORS.text }}>{entry.debit}</div>
                    <div className="p-3 border-r font-mono text-right font-semibold" style={{ borderColor: COLORS.border, color: COLORS.text }}>{entry.credit}</div>
                    <div className="p-3 flex items-center justify-between">
                      <span className="text-[11px]" style={{ color: COLORS.textSecondary }}>{entry.cashFlow || '-'}</span>
                      {entry.hasError && entry.hitRules.includes('CF006') && (
                        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS.orange }} />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Table Footer */}
              <div className="grid grid-cols-[1.5fr_1fr_1fr_100px_100px_1fr] bg-gray-50/80 border-t text-xs font-bold" style={{ borderColor: COLORS.border }}>
                <div className="p-3 border-r col-span-3 text-right text-gray-500 uppercase" style={{ borderColor: COLORS.border }}>合计 (Total)</div>
                <div className="p-3 border-r font-mono text-right" style={{ borderColor: COLORS.border, color: COLORS.text }}>45,000.00</div>
                <div className="p-3 border-r font-mono text-right" style={{ borderColor: COLORS.border, color: COLORS.text }}>45,000.00</div>
                <div className="p-3"></div>
              </div>
            </div>

            {/* Analysis & Suggestions */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

              {/* Rule Suggestions */}
              <div className="xl:col-span-2 space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <ShieldAlert className="w-5 h-5" style={{ color: COLORS.orange }} />
                  <h3 className="text-sm font-bold" style={{ color: COLORS.text }}>问题与修改建议</h3>
                  <div className="flex-1 h-[1px] ml-2" style={{ backgroundColor: COLORS.border }} />
                  <span className="text-[10px] font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full border" style={{ borderColor: COLORS.border }}>
                    已为您智能折叠重复问题
                  </span>
                </div>

                <div className="space-y-4">
                  {uniqueSuggestions.map((sug, idx) => (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      key={sug.rule + sug.desc}
                      className="border rounded-xl p-5 relative bg-white shadow-md hover:shadow-lg transition-all"
                      style={{ borderColor: COLORS.border }}
                    >
                      <div className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-xl" style={{ backgroundColor: COLORS.orange }} />

                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] px-2 py-1 border rounded-md font-bold shadow-sm" style={{ backgroundColor: COLORS.orange + '15', color: COLORS.orange, borderColor: COLORS.orange + '30' }}>
                            {sug.rule}
                          </span>
                          <span className="text-sm font-bold" style={{ color: COLORS.text }}>{sug.title}</span>
                        </div>
                        <span className="text-[10px] text-gray-400 border px-2 py-1 rounded-md flex items-center gap-1 bg-gray-50 font-medium">
                          <Book className="w-3 h-3" />
                          多行分录触发
                        </span>
                      </div>

                      <p className="text-xs mb-4 leading-relaxed" style={{ color: COLORS.textSecondary }}>{sug.desc}</p>

                      <div className="bg-gradient-to-r from-gray-50 to-purple-50/30 border p-4 rounded-lg flex items-start gap-3" style={{ borderColor: COLORS.border }}>
                        <div className="p-1.5 rounded-md mt-0.5 shadow-sm" style={{ backgroundColor: COLORS.purpleLight, color: COLORS.purple }}>
                          <Check className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div className="text-[10px] font-bold mb-1.5" style={{ color: COLORS.purple }}>修改建议</div>
                          <p className="text-xs leading-relaxed" style={{ color: COLORS.text }}>{sug.suggestion}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* AI Analysis */}
              {aiEnabled && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-4">
                    <Cpu className="w-5 h-5" style={{ color: COLORS.blue }} />
                    <h3 className="text-sm font-bold" style={{ color: COLORS.text }}>AI 深度分析</h3>
                    <div className="flex-1 h-[1px] ml-2" style={{ backgroundColor: COLORS.border }} />
                  </div>

                  <div className="border rounded-xl p-6 relative bg-white shadow-md overflow-hidden" style={{ borderColor: COLORS.border }}>
                    <div className="absolute -top-10 -right-10 w-32 h-32 opacity-10 rounded-full blur-3xl" style={{ backgroundColor: COLORS.blue }} />

                    <div className="flex justify-between items-center mb-5">
                      <div className="flex items-center gap-2">
                        <div className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: COLORS.blue }}></span>
                          <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: COLORS.blue }}></span>
                        </div>
                        <span className="text-xs font-bold" style={{ color: COLORS.blue }}>分析完成</span>
                      </div>
                      <div className="text-[10px] font-mono border px-2 py-1 rounded-full font-bold shadow-sm" style={{ backgroundColor: COLORS.blue + '10', color: COLORS.blue, borderColor: COLORS.blue + '30' }}>
                        置信度: {selectedVoucher.aiAnalysis.confidence}
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed relative z-10 mb-6" style={{ color: COLORS.textSecondary }}>
                      {selectedVoucher.aiAnalysis.conclusion}
                    </p>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-gradient-to-br from-gray-50 to-blue-50/20 border rounded-lg p-3 shadow-sm" style={{ borderColor: COLORS.border }}>
                        <div className="text-[10px] text-gray-500 mb-1.5 flex items-center gap-1 font-medium">
                          <FileText className="w-3 h-3" />
                          OA 关联单据
                        </div>
                        <div className="text-xs font-bold" style={{ color: COLORS.text }}>OA-202603-912</div>
                      </div>
                      <div className="bg-gradient-to-br from-gray-50 to-blue-50/20 border rounded-lg p-3 shadow-sm" style={{ borderColor: COLORS.border }}>
                        <div className="text-[10px] text-gray-500 mb-1.5 flex items-center gap-1 font-medium">
                          <Database className="w-3 h-3" />
                          推理模型
                        </div>
                        <div className="text-xs font-bold" style={{ color: COLORS.text }}>qvq-max-2025</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
