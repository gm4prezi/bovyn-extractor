// ============================================
// BOVYN Extractor — Scoring Engine & Planner
// Spec: Weighted 0–100 composite, 9 categories (v2 scoring — Apr 2026)
// All data researched from official sources Apr 2026
// ============================================

function makeFirm(base, o) {
  const m = { ...base, ...o };
  m.uid = `${base.id}_${o.planKey}`;
  if (m.daily_loss_limit_usd === undefined) m.daily_loss_limit_usd = null;
  if (m.payout_cap === undefined) m.payout_cap = m.payout_cap_first6;
  if (m.min_days_to_first_payout === undefined) m.min_days_to_first_payout = m.first_payout_trading_days;
  return m;
}

// ==========================================
// FIRM BASE TEMPLATES
// ==========================================

const _APEX = {
  id: 'apex', name: 'Apex Trader Funding',
  has_consistency_rule: true, consistency_pct: 50, has_daily_loss_limit: false,
  has_scaling_plan: false, news_restricted: false, multi_phase_rules: false,
  min_trading_days: 0, no_overnight: true,
  drawdown_type: 'trailing_eod', drawdown_never_locks: false, drawdown_locks_at_target: true,
  daily_loss_limit_usd: null,
  payout_processing_days: 2, payouts_per_month: 2, has_buffer_zone: false,
  activation_fee: 0, has_daily_payouts: false,
  profit_split: 0.90, first_x_at_100pct: 0,
  bots_banned: true, semi_auto_only: false, copy_restricted: false,
  no_api: false, manual_journal: false, news_blackout: false, full_auto_allowed: false,
  no_free_trial: true, complex_multi_phase: false, can_pass_1day: true,
  monthly_fee: 0, monthly_recurring_funded: false, hidden_fees: false, all_fees_included: true,
  max_funded_accounts: 20, no_copy_trade: false, max_account_size: 300000,
  payout_frequency_days: 15, buffer_zone_usd: 0, reset_fee: 0,
  notes: 'Apex 4.0: one-time fee, 50% consistency, 6-payout ladder. Bots allowed in eval only. Up to 20 accounts.',
};

const _TOPSTEP = {
  id: 'topstep', name: 'Topstep',
  has_consistency_rule: true, consistency_pct: 50, has_daily_loss_limit: true,
  has_scaling_plan: true, news_restricted: false, multi_phase_rules: false,
  min_trading_days: 2, no_overnight: true,
  drawdown_type: 'trailing_eod', drawdown_never_locks: false, drawdown_locks_at_target: true,
  payout_processing_days: 2, payouts_per_month: 4, has_buffer_zone: false,
  has_daily_payouts: false,
  profit_split: 0.90, first_x_at_100pct: 0,
  bots_banned: false, semi_auto_only: false, copy_restricted: false,
  no_api: false, manual_journal: false, news_blackout: false, full_auto_allowed: true,
  no_free_trial: true, complex_multi_phase: false, can_pass_1day: false,
  monthly_recurring_funded: false, hidden_fees: false, all_fees_included: false,
  max_funded_accounts: 5, no_copy_trade: false, max_account_size: 150000,
  payout_frequency_days: 7, buffer_zone_usd: 0,
  notes: 'Express Funded → Live Funded pathway. 90/10 split (Jan 2026). TopstepX supports full automation.',
};

const _TPT = {
  id: 'tpt', name: 'Take Profit Trader',
  has_consistency_rule: false, consistency_pct: 0, has_daily_loss_limit: false,
  has_scaling_plan: false, news_restricted: true, multi_phase_rules: false,
  min_trading_days: 5, no_overnight: true,
  drawdown_type: 'trailing_intraday', drawdown_never_locks: false, drawdown_locks_at_target: true,
  daily_loss_limit_usd: null,
  payout_processing_days: 1, payouts_per_month: 4, has_buffer_zone: true,
  activation_fee: 130, has_daily_payouts: true,
  profit_split: 0.80, first_x_at_100pct: 0,
  bots_banned: true, semi_auto_only: false, copy_restricted: false,
  no_api: true, manual_journal: false, news_blackout: true, full_auto_allowed: false,
  no_free_trial: true, complex_multi_phase: false, can_pass_1day: false,
  monthly_recurring_funded: false, hidden_fees: false, all_fees_included: false,
  max_funded_accounts: 5, no_copy_trade: false, max_account_size: 150000,
  payout_frequency_days: 1, reset_fee: 100,
  notes: 'PRO: 80/20 intraday trailing. PRO+ upgrade (90/10 EOD) after $5K profit. Bots banned. News blackout on funded (FOMC/NFP/CPI).',
};

const _TRADEIFY = {
  id: 'tradeify', name: 'Tradeify',
  has_consistency_rule: true, consistency_pct: 35, has_daily_loss_limit: true,
  has_scaling_plan: true, news_restricted: false, multi_phase_rules: false,
  min_trading_days: 1, no_overnight: false,
  drawdown_type: 'trailing_eod', drawdown_never_locks: false, drawdown_locks_at_target: true,
  payout_processing_days: 1, payouts_per_month: 3, has_buffer_zone: false,
  activation_fee: 0, has_daily_payouts: false,
  profit_split: 0.90, first_x_at_100pct: 15000,
  bots_banned: false, semi_auto_only: false, copy_restricted: false,
  no_api: false, manual_journal: false, news_blackout: false, full_auto_allowed: false,
  no_free_trial: true, complex_multi_phase: false, can_pass_1day: true,
  monthly_recurring_funded: false, hidden_fees: false, all_fees_included: true,
  max_funded_accounts: 5, no_copy_trade: false, max_account_size: 150000,
  payout_frequency_days: 10, buffer_zone_usd: 0,
  notes: 'Growth plan: EOD trailing locks, $0 activation, 35% funded consistency, first $15K at 100%. Path to Tradeify Elite after 5 payouts.',
};

const _ALPHA_ZERO = {
  id: 'alpha', name: 'Alpha Futures',
  has_consistency_rule: true, consistency_pct: 40, has_daily_loss_limit: true,
  has_scaling_plan: false, news_restricted: true, multi_phase_rules: false,
  min_trading_days: 1, no_overnight: true,
  drawdown_type: 'trailing_eod', drawdown_never_locks: false, drawdown_locks_at_target: true,
  payout_processing_days: 2, payouts_per_month: 4, has_buffer_zone: false,
  activation_fee: 0, has_daily_payouts: false,
  profit_split: 0.90, first_x_at_100pct: 0,
  bots_banned: true, semi_auto_only: true, copy_restricted: false,
  no_api: true, manual_journal: false, news_blackout: true, full_auto_allowed: false,
  no_free_trial: true, complex_multi_phase: false, can_pass_1day: true,
  monthly_recurring_funded: false, hidden_fees: false, all_fees_included: false,
  max_funded_accounts: 5, no_copy_trade: false, max_account_size: 100000,
  payout_frequency_days: 7, buffer_zone_usd: 0,
  notes: 'Zero plan: $0 activation, 90/10 split, 40% consistency. Bots banned (semi-auto OK). 2-min news buffer on funded.',
};

const _ALPHA_STD = {
  id: 'alpha', name: 'Alpha Futures',
  has_consistency_rule: true, consistency_pct: 40, has_daily_loss_limit: true,
  has_scaling_plan: true, news_restricted: true, multi_phase_rules: false,
  min_trading_days: 1, no_overnight: true,
  drawdown_type: 'trailing_eod', drawdown_never_locks: false, drawdown_locks_at_target: true,
  payout_processing_days: 2, payouts_per_month: 2, has_buffer_zone: false,
  has_daily_payouts: false,
  profit_split: 0.80, first_x_at_100pct: 0,
  bots_banned: true, semi_auto_only: true, copy_restricted: false,
  no_api: true, manual_journal: false, news_blackout: true, full_auto_allowed: false,
  no_free_trial: true, complex_multi_phase: false, can_pass_1day: true,
  monthly_recurring_funded: false, hidden_fees: false, all_fees_included: false,
  max_funded_accounts: 3, no_copy_trade: false, max_account_size: 150000,
  payout_frequency_days: 14, buffer_zone_usd: 0,
  notes: 'Standard plan: tiered split 70→80→90%, scaling plan, bi-weekly payouts. Path to Alpha Prime (live capital).',
};

const _ALPHA_ADV = {
  id: 'alpha', name: 'Alpha Futures',
  has_consistency_rule: false, consistency_pct: 0, has_daily_loss_limit: false,
  has_scaling_plan: false, news_restricted: false, multi_phase_rules: false,
  min_trading_days: 1, no_overnight: true,
  drawdown_type: 'trailing_eod', drawdown_never_locks: false, drawdown_locks_at_target: true,
  daily_loss_limit_usd: null,
  payout_processing_days: 2, payouts_per_month: 4, has_buffer_zone: false,
  has_daily_payouts: false,
  profit_split: 0.90, first_x_at_100pct: 0,
  bots_banned: true, semi_auto_only: true, copy_restricted: false,
  no_api: true, manual_journal: false, news_blackout: false, full_auto_allowed: false,
  no_free_trial: true, complex_multi_phase: false, can_pass_1day: true,
  monthly_recurring_funded: false, hidden_fees: false, all_fees_included: false,
  max_funded_accounts: 3, no_copy_trade: false, max_account_size: 150000,
  payout_frequency_days: 7, buffer_zone_usd: 0,
  notes: 'Advanced plan: 90/10 from day one, NO consistency rule, NO DLL, NO news restriction on funded. Bots still banned.',
};

const _LUCID_FLEX = {
  id: 'lucid', name: 'Lucid Trading',
  has_consistency_rule: false, consistency_pct: 0, has_daily_loss_limit: false,
  has_scaling_plan: true, news_restricted: false, multi_phase_rules: false,
  min_trading_days: 2, no_overnight: true,
  drawdown_type: 'trailing_eod', drawdown_never_locks: false, drawdown_locks_at_target: true,
  daily_loss_limit_usd: null,
  payout_processing_days: 0, payouts_per_month: 4, has_buffer_zone: false,
  activation_fee: 0, has_daily_payouts: false,
  profit_split: 0.90, first_x_at_100pct: 0,
  bots_banned: false, semi_auto_only: false, copy_restricted: false,
  no_api: false, manual_journal: false, news_blackout: false, full_auto_allowed: false,
  no_free_trial: true, complex_multi_phase: false, can_pass_1day: false,
  monthly_fee: 0, monthly_recurring_funded: false, hidden_fees: false, all_fees_included: false,
  max_funded_accounts: 5, no_copy_trade: false, max_account_size: 150000,
  payout_frequency_days: 7, buffer_zone_usd: 0,
  notes: 'LucidFlex: NO consistency rule on funded, NO DLL, EOD trailing. One-time fee. ~15 min payout processing. News unrestricted.',
};

const _LUCID_PRO = {
  id: 'lucid', name: 'Lucid Trading',
  has_consistency_rule: true, consistency_pct: 40, has_daily_loss_limit: true,
  has_scaling_plan: true, news_restricted: false, multi_phase_rules: false,
  min_trading_days: 1, no_overnight: true,
  drawdown_type: 'trailing_eod', drawdown_never_locks: false, drawdown_locks_at_target: true,
  payout_processing_days: 0, payouts_per_month: 8, has_buffer_zone: false,
  activation_fee: 0, has_daily_payouts: false,
  profit_split: 0.90, first_x_at_100pct: 0,
  bots_banned: false, semi_auto_only: false, copy_restricted: false,
  no_api: false, manual_journal: false, news_blackout: false, full_auto_allowed: false,
  no_free_trial: true, complex_multi_phase: false, can_pass_1day: true,
  monthly_fee: 0, monthly_recurring_funded: false, hidden_fees: false, all_fees_included: false,
  max_funded_accounts: 5, no_copy_trade: false, max_account_size: 150000,
  payout_frequency_days: 3, buffer_zone_usd: 0,
  notes: 'LucidPro: 40% consistency, DLL with LucidScale, payouts every 3 days. One-time fee. Can pass in 1 day.',
};

// ── MY FUNDED FUTURES ──
const _MFF_CORE = {
  id: 'mff', name: 'My Funded Futures',
  has_consistency_rule: true, consistency_pct: 40, has_daily_loss_limit: false,
  has_scaling_plan: true, news_restricted: false, multi_phase_rules: false,
  min_trading_days: 2, no_overnight: true,
  drawdown_type: 'trailing_eod', drawdown_never_locks: false, drawdown_locks_at_target: true,
  daily_loss_limit_usd: null,
  payout_processing_days: 1, payouts_per_month: 4, has_buffer_zone: false,
  activation_fee: 0, has_daily_payouts: false,
  profit_split: 0.90, first_x_at_100pct: 10000,
  bots_banned: false, semi_auto_only: false, copy_restricted: false,
  no_api: false, manual_journal: false, news_blackout: false, full_auto_allowed: false,
  no_free_trial: true, complex_multi_phase: false, can_pass_1day: false,
  monthly_fee: 0, monthly_recurring_funded: false, hidden_fees: false, all_fees_included: false,
  max_funded_accounts: 3, no_copy_trade: false, max_account_size: 150000,
  payout_frequency_days: 7, buffer_zone_usd: 0, reset_fee: 0,
  notes: 'MFF Core: 40% consistency funded, $5K payout cap, micro scaling required. First $10K at 100%. No activation fee.',
};

const _MFF_PRO = {
  id: 'mff', name: 'My Funded Futures',
  has_consistency_rule: false, consistency_pct: 0, has_daily_loss_limit: false,
  has_scaling_plan: false, news_restricted: false, multi_phase_rules: false,
  min_trading_days: 2, no_overnight: true,
  drawdown_type: 'trailing_eod', drawdown_never_locks: false, drawdown_locks_at_target: true,
  daily_loss_limit_usd: null,
  payout_processing_days: 1, payouts_per_month: 2, has_buffer_zone: false,
  activation_fee: 0, has_daily_payouts: false,
  profit_split: 0.90, first_x_at_100pct: 10000,
  bots_banned: false, semi_auto_only: false, copy_restricted: false,
  no_api: false, manual_journal: false, news_blackout: false, full_auto_allowed: false,
  no_free_trial: true, complex_multi_phase: false, can_pass_1day: false,
  monthly_fee: 0, monthly_recurring_funded: false, hidden_fees: false, all_fees_included: false,
  max_funded_accounts: 3, no_copy_trade: false, max_account_size: 150000,
  payout_frequency_days: 14, buffer_zone_usd: 0, reset_fee: 0,
  notes: 'MFF Pro: NO consistency rule, NO payout cap, NO scaling. Bi-weekly payouts. First $10K at 100%. No activation fee.',
};

// ── BULENOX ──
const _BULENOX = {
  id: 'bulenox', name: 'Bulenox',
  has_consistency_rule: true, consistency_pct: 40, has_daily_loss_limit: true,
  has_scaling_plan: false, news_restricted: false, multi_phase_rules: false,
  min_trading_days: 0, no_overnight: true,
  drawdown_type: 'trailing_eod', drawdown_never_locks: false, drawdown_locks_at_target: true,
  payout_processing_days: 1, payouts_per_month: 4, has_buffer_zone: false,
  has_daily_payouts: false,
  profit_split: 0.90, first_x_at_100pct: 10000,
  bots_banned: true, semi_auto_only: false, copy_restricted: false,
  no_api: false, manual_journal: false, news_blackout: false, full_auto_allowed: false,
  no_free_trial: true, complex_multi_phase: false, can_pass_1day: true,
  monthly_recurring_funded: false, hidden_fees: false, all_fees_included: false,
  max_funded_accounts: 11, no_copy_trade: false, max_account_size: 250000,
  payout_frequency_days: 7, buffer_zone_usd: 0,
  notes: 'Bulenox: 0 min days, 40% consistency on Master, first $10K at 100%. HFT banned. Up to 11 accounts. News OK.',
};

// ── DAYTRADERS ──
const _DAYTRADERS = {
  id: 'daytraders', name: 'DayTraders',
  has_consistency_rule: true, consistency_pct: 50, has_daily_loss_limit: false,
  has_scaling_plan: false, news_restricted: false, multi_phase_rules: false,
  min_trading_days: 4, no_overnight: true,
  drawdown_type: 'trailing_intraday', drawdown_never_locks: false, drawdown_locks_at_target: false,
  daily_loss_limit_usd: null,
  payout_processing_days: 0, payouts_per_month: 4, has_buffer_zone: false,
  has_daily_payouts: true,
  profit_split: 1.00, first_x_at_100pct: 0,
  bots_banned: false, semi_auto_only: false, copy_restricted: false,
  no_api: false, manual_journal: false, news_blackout: false, full_auto_allowed: false,
  no_free_trial: true, complex_multi_phase: false, can_pass_1day: false,
  monthly_fee: 0, monthly_recurring_funded: false, hidden_fees: false, all_fees_included: false,
  max_funded_accounts: 15, no_copy_trade: false, max_account_size: 300000,
  payout_frequency_days: 7, buffer_zone_usd: 0,
  notes: 'DayTraders Trail: 100% profit split, intraday trailing, automated payouts in minutes. Up to 15 accounts. 50% consistency.',
};

// ── FUNDEDNEXT FUTURES ──
const _FN_RAPID = {
  id: 'fundednext', name: 'FundedNext Futures',
  has_consistency_rule: false, consistency_pct: 0, has_daily_loss_limit: false,
  has_scaling_plan: false, news_restricted: false, multi_phase_rules: false,
  min_trading_days: 2, no_overnight: true,
  drawdown_type: 'trailing_eod', drawdown_never_locks: false, drawdown_locks_at_target: true,
  daily_loss_limit_usd: null,
  payout_processing_days: 0, payouts_per_month: 4, has_buffer_zone: false,
  activation_fee: 0, has_daily_payouts: false,
  profit_split: 0.90, first_x_at_100pct: 10000,
  bots_banned: true, semi_auto_only: false, copy_restricted: true,
  no_api: true, manual_journal: false, news_blackout: false, full_auto_allowed: false,
  no_free_trial: true, complex_multi_phase: false, can_pass_1day: false,
  monthly_fee: 0, monthly_recurring_funded: false, hidden_fees: false, all_fees_included: true,
  max_funded_accounts: 5, no_copy_trade: true, max_account_size: 100000,
  payout_frequency_days: 7, buffer_zone_usd: 0, reset_fee: 0,
  notes: 'FN Rapid: NO consistency rule, NO DLL, EOD trailing. First $10K at 100%. One-time fee. Bots/copy banned. Payouts in ~5hrs.',
};

const _FN_LEGACY = {
  id: 'fundednext', name: 'FundedNext Futures',
  has_consistency_rule: true, consistency_pct: 40, has_daily_loss_limit: true,
  has_scaling_plan: false, news_restricted: false, multi_phase_rules: false,
  min_trading_days: 2, no_overnight: true,
  drawdown_type: 'trailing_eod', drawdown_never_locks: false, drawdown_locks_at_target: true,
  payout_processing_days: 0, payouts_per_month: 4, has_buffer_zone: false,
  activation_fee: 0, has_daily_payouts: false,
  profit_split: 0.90, first_x_at_100pct: 10000,
  bots_banned: true, semi_auto_only: false, copy_restricted: true,
  no_api: true, manual_journal: false, news_blackout: false, full_auto_allowed: false,
  no_free_trial: true, complex_multi_phase: false, can_pass_1day: false,
  monthly_fee: 0, monthly_recurring_funded: false, hidden_fees: false, all_fees_included: true,
  max_funded_accounts: 5, no_copy_trade: true, max_account_size: 100000,
  payout_frequency_days: 7, buffer_zone_usd: 0, reset_fee: 0,
  notes: 'FN Legacy: 40% consistency, DLL, EOD trailing. Lower profit targets than Rapid. First $10K at 100%. Bots banned.',
};

// ── EARN2TRADE ──
const _E2T = {
  id: 'e2t', name: 'Earn2Trade',
  has_consistency_rule: true, consistency_pct: 50, has_daily_loss_limit: true,
  has_scaling_plan: true, news_restricted: false, multi_phase_rules: true,
  min_trading_days: 10, no_overnight: true,
  drawdown_type: 'trailing_eod', drawdown_never_locks: false, drawdown_locks_at_target: true,
  payout_processing_days: 2, payouts_per_month: 2, has_buffer_zone: false,
  has_daily_payouts: false,
  profit_split: 0.80, first_x_at_100pct: 0,
  bots_banned: false, semi_auto_only: false, copy_restricted: false,
  no_api: false, manual_journal: false, news_blackout: false, full_auto_allowed: false,
  no_free_trial: true, complex_multi_phase: true, can_pass_1day: false,
  monthly_recurring_funded: true, hidden_fees: false, all_fees_included: false,
  max_funded_accounts: 2, no_copy_trade: false, max_account_size: 200000,
  payout_frequency_days: 14, buffer_zone_usd: 0,
  notes: 'E2T Gauntlet Mini: 10 min days, 80/20 split, EOD trailing. Career path scales account over time. Monthly fee while funded.',
};

// ── ELITE TRADER FUNDING ──
const _ETF_1STEP = {
  id: 'etf', name: 'Elite Trader Funding',
  has_consistency_rule: false, consistency_pct: 0, has_daily_loss_limit: false,
  has_scaling_plan: false, news_restricted: false, multi_phase_rules: false,
  min_trading_days: 5, no_overnight: true,
  drawdown_type: 'trailing_eod', drawdown_never_locks: false, drawdown_locks_at_target: true,
  daily_loss_limit_usd: null,
  payout_processing_days: 2, payouts_per_month: 4, has_buffer_zone: false,
  activation_fee: 0, has_daily_payouts: false,
  profit_split: 0.90, first_x_at_100pct: 12500,
  bots_banned: false, semi_auto_only: false, copy_restricted: false,
  no_api: false, manual_journal: false, news_blackout: false, full_auto_allowed: false,
  no_free_trial: true, complex_multi_phase: false, can_pass_1day: false,
  monthly_recurring_funded: true, hidden_fees: false, all_fees_included: false,
  max_funded_accounts: 20, no_copy_trade: false, max_account_size: 300000,
  payout_frequency_days: 7, buffer_zone_usd: 0,
  notes: 'ETF 1-Step: EOD trailing, 5 min days, first $12.5K at 100%. $80/mo while funded. Up to 20 sim-funded accounts. Drawdown locks after target+$100.',
};

const _ETF_STATIC = {
  id: 'etf', name: 'Elite Trader Funding',
  has_consistency_rule: false, consistency_pct: 0, has_daily_loss_limit: false,
  has_scaling_plan: false, news_restricted: false, multi_phase_rules: false,
  min_trading_days: 5, no_overnight: true,
  drawdown_type: 'static', drawdown_never_locks: true, drawdown_locks_at_target: false,
  daily_loss_limit_usd: null,
  payout_processing_days: 2, payouts_per_month: 4, has_buffer_zone: false,
  activation_fee: 0, has_daily_payouts: false,
  profit_split: 0.90, first_x_at_100pct: 12500,
  bots_banned: false, semi_auto_only: false, copy_restricted: false,
  no_api: false, manual_journal: false, news_blackout: false, full_auto_allowed: false,
  no_free_trial: true, complex_multi_phase: false, can_pass_1day: false,
  monthly_recurring_funded: true, hidden_fees: false, all_fees_included: false,
  max_funded_accounts: 20, no_copy_trade: false, max_account_size: 50000,
  payout_frequency_days: 7, buffer_zone_usd: 0,
  notes: 'ETF Static: STATIC drawdown (never trails). Higher eval fee but safest drawdown type. First $12.5K at 100%. $80/mo funded.',
};

// ==========================================
// FIRM DATABASE — All accounts, all sizes
// ==========================================

const FIRMS = [
  // ── APEX TRADER FUNDING 4.0 ──
  makeFirm(_APEX, { planKey: '25k', plan: '25K', accountSize: 25000,
    eval_fee: 118, drawdown_usd: 1500, profit_target_usd: 1500,
    first_payout_trading_days: 8, payout_cap_first6: 1500, payout_cap: 1500 }),
  makeFirm(_APEX, { planKey: '50k', plan: '50K EOD', accountSize: 50000,
    eval_fee: 207, drawdown_usd: 2500, profit_target_usd: 3000,
    first_payout_trading_days: 8, payout_cap_first6: 2000, payout_cap: 2000 }),
  makeFirm(_APEX, { planKey: '100k', plan: '100K', accountSize: 100000,
    eval_fee: 357, drawdown_usd: 3000, profit_target_usd: 6000,
    first_payout_trading_days: 8, payout_cap_first6: 3000, payout_cap: 3000 }),
  makeFirm(_APEX, { planKey: '150k', plan: '150K', accountSize: 150000,
    eval_fee: 799, drawdown_usd: 5000, profit_target_usd: 9000,
    first_payout_trading_days: 8, payout_cap_first6: 5000, payout_cap: 5000 }),

  // ── TOPSTEP ──
  makeFirm(_TOPSTEP, { planKey: '50k', plan: '50K Standard', accountSize: 50000,
    eval_fee: 49, monthly_fee: 49, activation_fee: 149, reset_fee: 49,
    drawdown_usd: 2000, daily_loss_limit_usd: 1000, profit_target_usd: 3000,
    first_payout_trading_days: 8, payout_cap_first6: 2000, payout_cap: 2000 }),
  makeFirm(_TOPSTEP, { planKey: '100k', plan: '100K Standard', accountSize: 100000,
    eval_fee: 99, monthly_fee: 99, activation_fee: 149, reset_fee: 99,
    drawdown_usd: 3000, daily_loss_limit_usd: 2000, profit_target_usd: 6000,
    first_payout_trading_days: 8, payout_cap_first6: 3000, payout_cap: 3000 }),
  makeFirm(_TOPSTEP, { planKey: '150k', plan: '150K Standard', accountSize: 150000,
    eval_fee: 149, monthly_fee: 149, activation_fee: 149, reset_fee: 149,
    drawdown_usd: 4500, daily_loss_limit_usd: 3000, profit_target_usd: 9000,
    first_payout_trading_days: 8, payout_cap_first6: 4500, payout_cap: 4500 }),

  // ── TAKE PROFIT TRADER ──
  makeFirm(_TPT, { planKey: '25k', plan: '25K PRO', accountSize: 25000,
    eval_fee: 150, monthly_fee: 150,
    drawdown_usd: 1500, profit_target_usd: 1500, buffer_zone_usd: 1500,
    first_payout_trading_days: 10, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_TPT, { planKey: '50k', plan: '50K PRO', accountSize: 50000,
    eval_fee: 170, monthly_fee: 170,
    drawdown_usd: 2000, profit_target_usd: 3000, buffer_zone_usd: 2000,
    first_payout_trading_days: 10, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_TPT, { planKey: '75k', plan: '75K PRO', accountSize: 75000,
    eval_fee: 245, monthly_fee: 245,
    drawdown_usd: 3000, profit_target_usd: 4500, buffer_zone_usd: 3000,
    first_payout_trading_days: 10, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_TPT, { planKey: '100k', plan: '100K PRO', accountSize: 100000,
    eval_fee: 330, monthly_fee: 330,
    drawdown_usd: 4000, profit_target_usd: 6000, buffer_zone_usd: 4000,
    first_payout_trading_days: 10, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_TPT, { planKey: '150k', plan: '150K PRO', accountSize: 150000,
    eval_fee: 360, monthly_fee: 360,
    drawdown_usd: 4500, profit_target_usd: 9000, buffer_zone_usd: 4500,
    first_payout_trading_days: 10, payout_cap_first6: null, payout_cap: null }),

  // ── TRADEIFY (Growth) ──
  makeFirm(_TRADEIFY, { planKey: '25k', plan: '25K Growth', accountSize: 25000,
    eval_fee: 99, monthly_fee: 99, reset_fee: 60,
    drawdown_usd: 1000, daily_loss_limit_usd: 600, profit_target_usd: 1500,
    first_payout_trading_days: 12, payout_cap_first6: 1000, payout_cap: 1000 }),
  makeFirm(_TRADEIFY, { planKey: '50k', plan: '50K Growth', accountSize: 50000,
    eval_fee: 139, monthly_fee: 139, reset_fee: 85,
    drawdown_usd: 2000, daily_loss_limit_usd: 1250, profit_target_usd: 3000,
    first_payout_trading_days: 12, payout_cap_first6: 1500, payout_cap: 1500 }),
  makeFirm(_TRADEIFY, { planKey: '100k', plan: '100K Growth', accountSize: 100000,
    eval_fee: 249, monthly_fee: 249, reset_fee: 169,
    drawdown_usd: 3500, daily_loss_limit_usd: 2500, profit_target_usd: 6000,
    first_payout_trading_days: 12, payout_cap_first6: 2500, payout_cap: 2500 }),
  makeFirm(_TRADEIFY, { planKey: '150k', plan: '150K Growth', accountSize: 150000,
    eval_fee: 359, monthly_fee: 359, reset_fee: 189,
    drawdown_usd: 5000, daily_loss_limit_usd: 3750, profit_target_usd: 9000,
    first_payout_trading_days: 12, payout_cap_first6: 3500, payout_cap: 3500 }),

  // ── ALPHA FUTURES (Zero) ──
  makeFirm(_ALPHA_ZERO, { planKey: '25k_zero', plan: '25K Zero', accountSize: 25000,
    eval_fee: 79, monthly_fee: 79, reset_fee: 69,
    drawdown_usd: 1000, daily_loss_limit_usd: 500, profit_target_usd: 1500,
    first_payout_trading_days: 7, payout_cap_first6: 1000, payout_cap: 1000 }),
  makeFirm(_ALPHA_ZERO, { planKey: '50k_zero', plan: '50K Zero', accountSize: 50000,
    eval_fee: 119, monthly_fee: 119, reset_fee: 109,
    drawdown_usd: 2000, daily_loss_limit_usd: 1000, profit_target_usd: 3000,
    first_payout_trading_days: 7, payout_cap_first6: 1500, payout_cap: 1500 }),

  // ── ALPHA FUTURES (Standard) ──
  makeFirm(_ALPHA_STD, { planKey: '50k_std', plan: '50K Standard', accountSize: 50000,
    eval_fee: 79, monthly_fee: 79, activation_fee: 149, reset_fee: 59,
    drawdown_usd: 2000, daily_loss_limit_usd: 1000, profit_target_usd: 3000,
    first_payout_trading_days: 14, payout_cap_first6: 15000, payout_cap: 15000 }),
  makeFirm(_ALPHA_STD, { planKey: '100k_std', plan: '100K Standard', accountSize: 100000,
    eval_fee: 159, monthly_fee: 159, activation_fee: 149, reset_fee: 129,
    drawdown_usd: 4000, daily_loss_limit_usd: 2000, profit_target_usd: 6000,
    first_payout_trading_days: 14, payout_cap_first6: 15000, payout_cap: 15000 }),

  // ── ALPHA FUTURES (Advanced) ──
  makeFirm(_ALPHA_ADV, { planKey: '50k_adv', plan: '50K Advanced', accountSize: 50000,
    eval_fee: 139, monthly_fee: 139, activation_fee: 149, reset_fee: 139,
    drawdown_usd: 1750, profit_target_usd: 4000,
    first_payout_trading_days: 7, payout_cap_first6: 15000, payout_cap: 15000 }),
  makeFirm(_ALPHA_ADV, { planKey: '150k_adv', plan: '150K Advanced', accountSize: 150000,
    eval_fee: 419, monthly_fee: 419, activation_fee: 149, reset_fee: 419,
    drawdown_usd: 5250, profit_target_usd: 12000,
    first_payout_trading_days: 7, payout_cap_first6: 15000, payout_cap: 15000 }),

  // ── LUCID TRADING (Flex) ──
  makeFirm(_LUCID_FLEX, { planKey: '25k_flex', plan: '25K Flex', accountSize: 25000,
    eval_fee: 100, reset_fee: 33,
    drawdown_usd: 1000, profit_target_usd: 1250,
    first_payout_trading_days: 7, payout_cap_first6: 1000, payout_cap: 1000 }),
  makeFirm(_LUCID_FLEX, { planKey: '50k_flex', plan: '50K Flex', accountSize: 50000,
    eval_fee: 135, reset_fee: 45,
    drawdown_usd: 2000, profit_target_usd: 3000,
    first_payout_trading_days: 7, payout_cap_first6: 2000, payout_cap: 2000 }),
  makeFirm(_LUCID_FLEX, { planKey: '100k_flex', plan: '100K Flex', accountSize: 100000,
    eval_fee: 225, reset_fee: 70,
    drawdown_usd: 3000, profit_target_usd: 6000,
    first_payout_trading_days: 7, payout_cap_first6: 2500, payout_cap: 2500 }),
  makeFirm(_LUCID_FLEX, { planKey: '150k_flex', plan: '150K Flex', accountSize: 150000,
    eval_fee: 368, reset_fee: 91,
    drawdown_usd: 4500, profit_target_usd: 9000,
    first_payout_trading_days: 7, payout_cap_first6: 3000, payout_cap: 3000 }),

  // ── LUCID TRADING (Pro) ──
  makeFirm(_LUCID_PRO, { planKey: '50k_pro', plan: '50K Pro', accountSize: 50000,
    eval_fee: 160, reset_fee: 45,
    drawdown_usd: 2000, daily_loss_limit_usd: 1200, profit_target_usd: 3000,
    first_payout_trading_days: 5, payout_cap_first6: 1500, payout_cap: 1500 }),

  // ── MY FUNDED FUTURES (Core) ──
  makeFirm(_MFF_CORE, { planKey: '50k_core', plan: '50K Core', accountSize: 50000,
    eval_fee: 77, reset_fee: 0,
    drawdown_usd: 2000, profit_target_usd: 3000,
    first_payout_trading_days: 7, payout_cap_first6: 5000, payout_cap: 5000 }),
  makeFirm(_MFF_CORE, { planKey: '100k_core', plan: '100K Core', accountSize: 100000,
    eval_fee: 137, reset_fee: 0,
    drawdown_usd: 3000, profit_target_usd: 6000,
    first_payout_trading_days: 7, payout_cap_first6: 5000, payout_cap: 5000 }),
  makeFirm(_MFF_CORE, { planKey: '150k_core', plan: '150K Core', accountSize: 150000,
    eval_fee: 197, reset_fee: 0,
    drawdown_usd: 4500, profit_target_usd: 9000,
    first_payout_trading_days: 7, payout_cap_first6: 5000, payout_cap: 5000 }),

  // ── MY FUNDED FUTURES (Pro) ──
  makeFirm(_MFF_PRO, { planKey: '50k_pro', plan: '50K Pro', accountSize: 50000,
    eval_fee: 229, reset_fee: 0,
    drawdown_usd: 2000, profit_target_usd: 3000,
    first_payout_trading_days: 14, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_MFF_PRO, { planKey: '100k_pro', plan: '100K Pro', accountSize: 100000,
    eval_fee: 229, reset_fee: 0,
    drawdown_usd: 3000, profit_target_usd: 6000,
    first_payout_trading_days: 14, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_MFF_PRO, { planKey: '150k_pro', plan: '150K Pro', accountSize: 150000,
    eval_fee: 350, reset_fee: 0,
    drawdown_usd: 4500, profit_target_usd: 9000,
    first_payout_trading_days: 14, payout_cap_first6: null, payout_cap: null }),

  // ── BULENOX ──
  makeFirm(_BULENOX, { planKey: '25k', plan: '25K Master', accountSize: 25000,
    eval_fee: 145, activation_fee: 0, reset_fee: 87,
    drawdown_usd: 1000, daily_loss_limit_usd: 500, profit_target_usd: 1500,
    first_payout_trading_days: 7, payout_cap_first6: 2500, payout_cap: 2500 }),
  makeFirm(_BULENOX, { planKey: '50k', plan: '50K Master', accountSize: 50000,
    eval_fee: 175, activation_fee: 0, reset_fee: 105,
    drawdown_usd: 2000, daily_loss_limit_usd: 1000, profit_target_usd: 3000,
    first_payout_trading_days: 7, payout_cap_first6: 5000, payout_cap: 5000 }),
  makeFirm(_BULENOX, { planKey: '100k', plan: '100K Master', accountSize: 100000,
    eval_fee: 255, activation_fee: 0, reset_fee: 153,
    drawdown_usd: 3000, daily_loss_limit_usd: 2000, profit_target_usd: 6000,
    first_payout_trading_days: 7, payout_cap_first6: 5000, payout_cap: 5000 }),
  makeFirm(_BULENOX, { planKey: '150k', plan: '150K Master', accountSize: 150000,
    eval_fee: 355, activation_fee: 0, reset_fee: 213,
    drawdown_usd: 4500, daily_loss_limit_usd: 2500, profit_target_usd: 9000,
    first_payout_trading_days: 7, payout_cap_first6: 5000, payout_cap: 5000 }),

  // ── DAYTRADERS (Trail) ──
  makeFirm(_DAYTRADERS, { planKey: '25k', plan: '25K Trail', accountSize: 25000,
    eval_fee: 22, monthly_fee: 22, activation_fee: 130, reset_fee: 22,
    drawdown_usd: 1000, profit_target_usd: 1500,
    first_payout_trading_days: 7, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_DAYTRADERS, { planKey: '50k', plan: '50K Trail', accountSize: 50000,
    eval_fee: 38, monthly_fee: 38, activation_fee: 130, reset_fee: 38,
    drawdown_usd: 2000, profit_target_usd: 3000,
    first_payout_trading_days: 7, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_DAYTRADERS, { planKey: '100k', plan: '100K Trail', accountSize: 100000,
    eval_fee: 55, monthly_fee: 55, activation_fee: 130, reset_fee: 55,
    drawdown_usd: 3000, profit_target_usd: 6000,
    first_payout_trading_days: 7, payout_cap_first6: null, payout_cap: null }),

  // ── FUNDEDNEXT FUTURES (Rapid) ──
  makeFirm(_FN_RAPID, { planKey: '25k_rapid', plan: '25K Rapid', accountSize: 25000,
    eval_fee: 79, reset_fee: 0,
    drawdown_usd: 1000, profit_target_usd: 1500,
    first_payout_trading_days: 7, payout_cap_first6: 2500, payout_cap: 2500 }),
  makeFirm(_FN_RAPID, { planKey: '50k_rapid', plan: '50K Rapid', accountSize: 50000,
    eval_fee: 129, reset_fee: 0,
    drawdown_usd: 2000, profit_target_usd: 3000,
    first_payout_trading_days: 7, payout_cap_first6: 5000, payout_cap: 5000 }),
  makeFirm(_FN_RAPID, { planKey: '100k_rapid', plan: '100K Rapid', accountSize: 100000,
    eval_fee: 279, reset_fee: 0,
    drawdown_usd: 2500, profit_target_usd: 5000,
    first_payout_trading_days: 7, payout_cap_first6: 5000, payout_cap: 5000 }),

  // ── FUNDEDNEXT FUTURES (Legacy) ──
  makeFirm(_FN_LEGACY, { planKey: '50k_legacy', plan: '50K Legacy', accountSize: 50000,
    eval_fee: 129, reset_fee: 0,
    drawdown_usd: 2000, daily_loss_limit_usd: 1000, profit_target_usd: 2500,
    first_payout_trading_days: 7, payout_cap_first6: 5000, payout_cap: 5000 }),

  // ── EARN2TRADE (Gauntlet Mini) ──
  makeFirm(_E2T, { planKey: '50k_gau', plan: '50K Gauntlet', accountSize: 50000,
    eval_fee: 170, monthly_fee: 170, activation_fee: 149, reset_fee: 100,
    drawdown_usd: 2000, daily_loss_limit_usd: 1000, profit_target_usd: 3000,
    first_payout_trading_days: 14, payout_cap_first6: 2000, payout_cap: 2000 }),
  makeFirm(_E2T, { planKey: '100k_gau', plan: '100K Gauntlet', accountSize: 100000,
    eval_fee: 325, monthly_fee: 325, activation_fee: 149, reset_fee: 150,
    drawdown_usd: 3000, daily_loss_limit_usd: 2000, profit_target_usd: 6000,
    first_payout_trading_days: 14, payout_cap_first6: 3000, payout_cap: 3000 }),
  makeFirm(_E2T, { planKey: '150k_gau', plan: '150K Gauntlet', accountSize: 150000,
    eval_fee: 350, monthly_fee: 350, activation_fee: 149, reset_fee: 175,
    drawdown_usd: 4500, daily_loss_limit_usd: 3000, profit_target_usd: 9000,
    first_payout_trading_days: 14, payout_cap_first6: 4500, payout_cap: 4500 }),

  // ── ELITE TRADER FUNDING (1-Step) ──
  makeFirm(_ETF_1STEP, { planKey: '50k_1step', plan: '50K 1-Step', accountSize: 50000,
    eval_fee: 197, monthly_fee: 197, reset_fee: 100,
    drawdown_usd: 2000, profit_target_usd: 3000,
    first_payout_trading_days: 8, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_ETF_1STEP, { planKey: '100k_1step', plan: '100K 1-Step', accountSize: 100000,
    eval_fee: 247, monthly_fee: 247, reset_fee: 125,
    drawdown_usd: 3000, profit_target_usd: 6000,
    first_payout_trading_days: 8, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_ETF_1STEP, { planKey: '150k_1step', plan: '150K 1-Step', accountSize: 150000,
    eval_fee: 347, monthly_fee: 347, reset_fee: 175,
    drawdown_usd: 5000, profit_target_usd: 9000,
    first_payout_trading_days: 8, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_ETF_1STEP, { planKey: '250k_1step', plan: '250K 1-Step', accountSize: 250000,
    eval_fee: 597, monthly_fee: 597, reset_fee: 300,
    drawdown_usd: 6500, profit_target_usd: 15000,
    first_payout_trading_days: 8, payout_cap_first6: null, payout_cap: null }),

  // ── ELITE TRADER FUNDING (Static) ──
  makeFirm(_ETF_STATIC, { planKey: '25k_static', plan: '25K Static', accountSize: 25000,
    eval_fee: 277, monthly_fee: 277, reset_fee: 140,
    drawdown_usd: 750, profit_target_usd: 1750,
    first_payout_trading_days: 8, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_ETF_STATIC, { planKey: '50k_static', plan: '50K Static', accountSize: 50000,
    eval_fee: 497, monthly_fee: 497, reset_fee: 250,
    drawdown_usd: 1500, profit_target_usd: 3500,
    first_payout_trading_days: 8, payout_cap_first6: null, payout_cap: null }),
];


// ==========================================
// SCORING ENGINE — Weighted 0–100
// ==========================================

const CATEGORIES = [
  { key: 'tr', name: 'Trust & Reputation', max: 15, weight: '15%', desc: 'Community trust, payout reliability, track record' },
  { key: 'rs', name: 'Rule Simplicity',    max: 10, weight: '10%', desc: 'How few rules a trader must memorize' },
  { key: 'sv', name: 'Survivability',      max: 18, weight: '18%', desc: 'How forgiving the drawdown/loss rules are' },
  { key: 'ps', name: 'Payout Speed',       max: 12, weight: '12%', desc: 'How fast money hits the trader\'s bank' },
  { key: 'pc', name: 'Payout Ceiling',     max:  9, weight:  '9%', desc: 'Max extractable profit per month' },
  { key: 'af', name: 'Algo Friendly',      max: 10, weight: '10%', desc: 'Compatibility with automated/bot trading' },
  { key: 'bf', name: 'Beginner Friendly',  max:  9, weight:  '9%', desc: 'Ease of entry for new traders' },
  { key: 'ce', name: 'Capital Efficiency', max: 12, weight: '12%', desc: 'Cost-to-funding ratio + ongoing burn' },
  { key: 'sc', name: 'Scalability',        max:  5, weight:  '5%', desc: 'Ability to run multiple accounts / grow' },
];

// ==========================================
// FIRM REPUTATION — community data Apr 2026
// ==========================================

const REPUTATION = {
  apex:       { trustpilot: 4.5, founded: 2021, payout_issues: 'frequent', rule_changes: true, known_issues: ['Frequent payout denials reported by traders', 'Apex 4.0 made rules much stricter', 'Payout ladder caps limit withdrawals', 'Heavy influencer marketing overpromises', 'Accounts failed for minor rule violations'], community: 'large' },
  topstep:    { trustpilot: 4.2, founded: 2012, payout_issues: 'rare',   rule_changes: true,  known_issues: ['Strict scaling rules on funded', 'TopstepX transition had bumps'], community: 'large' },
  tpt:        { trustpilot: 4.5, founded: 2020, payout_issues: 'rare',   rule_changes: false, known_issues: ['Intraday trailing is harsh — many fail on it', 'Activation fee added after launch', 'News blackout on funded restricts trading'], community: 'medium' },
  tradeify:   { trustpilot: 4.3, founded: 2023, payout_issues: 'rare',   rule_changes: false, known_issues: ['Still building track record — only 3 years old', 'Smaller user base means less community validation'], community: 'growing' },
  alpha:      { trustpilot: 4.0, founded: 2023, payout_issues: 'some',   rule_changes: false, known_issues: ['Slow support response times', 'Semi-auto only policy confuses traders', 'Small community — limited payout data'], community: 'small' },
  lucid:      { trustpilot: 4.3, founded: 2024, payout_issues: 'rare',   rule_changes: false, known_issues: ['Very new — only 2 years old', 'Small user base — not enough payout data to fully trust', 'Long-term reliability unproven'], community: 'small' },
  mff:        { trustpilot: 4.6, founded: 2023, payout_issues: 'rare',   rule_changes: false, known_issues: ['Still relatively new — 3 years old', '$5K payout cap on Core plan frustrates some'], community: 'medium' },
  bulenox:    { trustpilot: 4.2, founded: 2022, payout_issues: 'some',   rule_changes: false, known_issues: ['Some payout delay reports', 'HFT ban enforcement strict', 'Support can be slow'], community: 'medium' },
  daytraders: { trustpilot: 4.4, founded: 2024, payout_issues: 'rare',   rule_changes: false, known_issues: ['Very new — only 2 years old', 'Small user base — limited real-world payout history', 'Intraday trailing drawdown never locks'], community: 'growing' },
  fundednext: { trustpilot: 4.5, founded: 2022, payout_issues: 'some',   rule_changes: false, known_issues: ['Futures division is new — known mostly for forex', 'Bot/copy trading banned strictly', 'Some payout delays reported on futures side'], community: 'large' },
  e2t:        { trustpilot: 4.0, founded: 2016, payout_issues: 'rare',   rule_changes: false, known_issues: ['Monthly fee while funded ($149/mo)', 'Max 2 funded accounts is very low'], community: 'medium' },
  etf:        { trustpilot: 4.3, founded: 2022, payout_issues: 'some',   rule_changes: true,  known_issues: ['$80/mo funded fee', 'Payout denial reports in community', 'Frequent rule/plan changes', 'Complex ATD requirements for payouts'], community: 'large' },
};

const BRAND_COLORS = {
  topstep: '#1A56DB', apex: '#C49A30', tpt: '#2B8A3E',
  tradeify: '#7048E8', alpha: '#0891B2', lucid: '#E8590C',
  mff: '#00A67E', bulenox: '#E63946', daytraders: '#FF6B2B',
  fundednext: '#6C5CE7', e2t: '#2196F3', etf: '#1B8A3E',
};

const FIRM_LOGOS = {
  topstep: 'logos/topstep.png',
  apex: 'logos/apex.png',
  tpt: 'logos/tpt.svg',
  tradeify: 'logos/tradeify.png',
  alpha: 'logos/alpha.png',
  lucid: 'logos/lucid.png',
  mff: 'logos/mff.png',
  bulenox: 'logos/bulenox.png',
  daytraders: 'logos/daytraders.png',
  fundednext: 'logos/fundednext.png',
  e2t: 'logos/e2t.png',
  etf: 'logos/etf.png',
};

// ==========================================
// ACTIVE PROMOTIONS — verified Apr 2026
// ==========================================

const PROMOS = {
  apex: [
    { code: 'EJUGUHWG', discount: '90% off eval + 50% off resets', badge: '90% OFF', hot: true },
    { code: 'FFCLVVEL', discount: '90% off all accounts + 1-Day Pass', badge: '90% OFF', hot: true },
  ],
  topstep: [
    { code: null, discount: '50K for $49/mo (70% off), 100K for $99/mo (69% off), 150K for $149/mo (60% off)', badge: 'UP TO 70% OFF', hot: true },
    { code: 'DASH25', discount: '25% off any account', badge: '25% OFF', hot: false },
  ],
  tpt: [
    { code: 'GOOD', discount: '40% off eval fee — for life', badge: '40% OFF', hot: true },
    { code: 'NOFEE40', discount: '40% off + no activation fee', badge: '40% OFF', hot: false },
  ],
  tradeify: [
    { code: 'LUMI', discount: '30% off all futures accounts', badge: '30% OFF', hot: true },
    { code: 'PIP', discount: '30% off + 40% off 150K challenge', badge: '30% OFF', hot: false },
  ],
  alpha: [
    { code: 'IRD50', discount: '50% off any evaluation', badge: '50% OFF', hot: true },
    { code: 'INVEST', discount: '15% off any Alpha Futures challenge', badge: '15% OFF', hot: false },
  ],
  lucid: [
    { code: 'LUMI', discount: '50% off first 2 challenges', badge: '50% OFF', hot: true },
    { code: 'VIBES', discount: 'Up to 35% off year-round', badge: '35% OFF', hot: false },
  ],
  mff: [
    { code: 'MFFU', discount: '25% off any evaluation', badge: '25% OFF', hot: true },
    { code: 'BEST30', discount: '30% off all plans', badge: '30% OFF', hot: false },
  ],
  bulenox: [
    { code: null, discount: 'Up to 45% off — flash sale rotates weekly', badge: 'UP TO 45% OFF', hot: true },
  ],
  daytraders: [
    { code: null, discount: '30% off first month eval fee', badge: '30% OFF', hot: true },
  ],
  fundednext: [
    { code: 'LUMI', discount: '30% off futures challenges', badge: '30% OFF', hot: true },
  ],
  e2t: [
    { code: null, discount: 'Up to 60% off Gauntlet Mini — seasonal sales', badge: 'UP TO 60% OFF', hot: true },
  ],
  etf: [
    { code: null, discount: 'Up to 80% off evaluations — rotating flash sales', badge: 'UP TO 80% OFF', hot: true },
  ],
};

// ==========================================
// FUTURES CONTRACT SPECS
// ==========================================

const CONTRACTS = {
  NQ:  { name: 'NQ (Nasdaq)',     tick: 0.25,  tickVal: 5.00,   pointVal: 20,   avgRange: 250, margin: 17600 },
  ES:  { name: 'ES (S&P 500)',    tick: 0.25,  tickVal: 12.50,  pointVal: 50,   avgRange: 60,  margin: 14100 },
  YM:  { name: 'YM (Dow)',        tick: 1,     tickVal: 5.00,   pointVal: 5,    avgRange: 400, margin: 10200 },
  RTY: { name: 'RTY (Russell)',   tick: 0.10,  tickVal: 5.00,   pointVal: 50,   avgRange: 25,  margin: 7700  },
  MNQ: { name: 'MNQ (Micro NQ)',  tick: 0.25,  tickVal: 0.50,   pointVal: 2,    avgRange: 250, margin: 1760  },
  MES: { name: 'MES (Micro ES)',  tick: 0.25,  tickVal: 1.25,   pointVal: 5,    avgRange: 60,  margin: 1410  },
};

const FIRM_PLATFORMS = {
  apex: ['rithmic', 'tradovate'],
  topstep: ['topstepx'],
  tpt: ['rithmic', 'tradovate'],
  tradeify: ['tradovate'],
  alpha: ['rithmic'],
  lucid: ['rithmic'],
  mff: ['rithmic', 'tradovate'],
  bulenox: ['rithmic'],
  daytraders: ['rithmic'],
  fundednext: ['tradovate'],
  e2t: ['rithmic'],
  etf: ['rithmic', 'tradovate'],
};

function firmLogo(firm, size = 44) {
  const logo = FIRM_LOGOS[firm.id];
  if (logo) {
    return `<div class="firm-logo" style="width:${size}px;height:${size}px"><img src="${logo}" alt="${firm.name}" width="${size}" height="${size}" style="object-fit:contain;border-radius:${Math.round(size*0.24)}px;background:#1E1E28;"/></div>`;
  }
  const color = BRAND_COLORS[firm.id] || '#3A3832';
  const initials = firm.name.split(' ').map(w => w[0]).join('').slice(0, 2);
  const r = Math.round(size * 0.24);
  const fs = Math.round(size * 0.36);
  return `<div class="firm-logo" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="${r}" fill="${color}"/><text x="${size/2}" y="${size*0.62}" text-anchor="middle" font-family="'Barlow Condensed','DM Sans',sans-serif" font-weight="700" font-size="${fs}" fill="#fff" letter-spacing="1">${initials}</text></svg></div>`;
}

function clamp(val, min, max) { return Math.min(max, Math.max(min, val)); }

// Cat 0: Trust & Reputation v2 (max 15)
function calcTrustReputation(f) {
  const rep = REPUTATION[f.id];
  if (!rep) return 7; // unknown firm gets neutral score
  let s = 15;

  // Trustpilot rating (0–4 pts penalty)
  if (rep.trustpilot < 3.5) s -= 4;
  else if (rep.trustpilot < 4.0) s -= 3;
  else if (rep.trustpilot < 4.3) s -= 1;

  // Payout denial history (0–6 pts penalty — biggest factor)
  if (rep.payout_issues === 'frequent') s -= 6;
  else if (rep.payout_issues === 'some') s -= 3;
  else if (rep.payout_issues === 'rare') s -= 1;

  // Track record / years in business
  const age = 2026 - rep.founded;
  if (age <= 2) s -= 5;       // brand new — unproven
  else if (age <= 3) s -= 3;  // still young
  else if (age <= 4) s -= 1;  // building track record
  else if (age >= 10) s += 3; // decade+ survivor — proven through market cycles
  else if (age >= 6) s += 1;  // established track record

  // Community size — small sample = less trust
  if (rep.community === 'small') s -= 3;
  else if (rep.community === 'growing') s -= 2;
  // 'medium' = 0, 'large' = 0

  // Known issues penalty
  if (rep.known_issues.length >= 4) s -= 3;
  else if (rep.known_issues.length >= 2) s -= 1;

  // Rule changes that tighten withdrawals/passing erode trust
  if (rep.rule_changes) s -= 2;

  return clamp(s, 0, 15);
}

// Cat 1: Rule Simplicity v2 (max 10) — combo penalties for stacked burdens
function calcRuleSimplicity(f) {
  let s = 10;
  if (f.has_consistency_rule) {
    if (f.consistency_pct && f.consistency_pct >= 50) s -= 1;
    else if (f.consistency_pct && f.consistency_pct >= 35) s -= 1;
    else s -= 2;
  }
  if (f.has_daily_loss_limit) s -= 1;
  if (f.has_scaling_plan) s -= 1;
  if (f.news_restricted) s -= 1;
  if (f.multi_phase_rules) s -= 1;
  if (f.min_trading_days > 5) s -= 1;
  if (f.no_overnight) s -= 1;

  // Combo penalty: stacked burdens hurt more than sum of parts
  const burdens = [f.has_consistency_rule, f.has_daily_loss_limit, f.has_scaling_plan, f.multi_phase_rules].filter(Boolean).length;
  if (burdens >= 3) s -= 1;

  return clamp(s, 0, 10);
}

// Cat 2: Survivability v2 (max 18) — adds target/DD ratio + DLL compression
function calcSurvivability(f) {
  let s = 18;
  if (f.drawdown_type === 'trailing_intraday') s -= 4;
  else if (f.drawdown_type === 'trailing_eod') s -= 2;

  const ddPct = (f.drawdown_usd / f.accountSize) * 100;
  if (ddPct <= 3) s -= 2;
  else if (ddPct <= 4) s -= 1;

  if (f.daily_loss_limit_usd !== null) {
    const dll50k = f.daily_loss_limit_usd * (50000 / f.accountSize);
    if (dll50k < 1500) s -= 2;
    else if (dll50k <= 2000) s -= 1;
  }

  if (f.drawdown_never_locks) s -= 2;
  if (f.drawdown_locks_at_target) s += 2;

  // v2: Target-to-DD ratio stress — high target on tight DD is punishing
  const targetDDRatio = f.profit_target_usd / f.drawdown_usd;
  if (targetDDRatio > 1.8) s -= 2;
  else if (targetDDRatio > 1.5) s -= 1;

  // v2: DLL compression — DLL <= 50% of total DD squeezes recovery room
  if (f.daily_loss_limit_usd !== null && f.daily_loss_limit_usd <= f.drawdown_usd * 0.5) {
    s -= 1;
  }

  return clamp(s, 0, 18);
}

// Cat 3: Payout Speed v2 (max 12) — daily payout bonus reduced
function calcPayoutSpeed(f) {
  let s = 12;
  if (f.first_payout_trading_days > 10) s -= 3;
  else if (f.first_payout_trading_days >= 6) s -= 2;

  if (f.payout_processing_days > 3) s -= 1;

  if (f.payouts_per_month === 1) s -= 2;
  else if (f.payouts_per_month === 2) s -= 1;

  if (f.has_buffer_zone) s -= 2;
  if (f.activation_fee > 100) s -= 1;
  if (f.has_daily_payouts) s += 1; // v2: reduced from +2
  return clamp(s, 0, 12);
}

// Cat 4: Payout Ceiling v2 (max 9) — buffer zone penalty added
function calcPayoutCeiling(f) {
  let s = 9;
  if (f.payout_cap_first6 !== null) {
    if (f.payout_cap_first6 < 2000) s -= 3;
    else if (f.payout_cap_first6 <= 4000) s -= 2;
    else if (f.payout_cap_first6 <= 10000) s -= 1;
  }

  if (f.profit_split < 0.80) s -= 2;
  else if (f.profit_split < 0.90) s -= 1;

  if (f.first_x_at_100pct >= 10000) s += 2;

  // v2: buffer zone limits real extraction despite nominal ceiling
  if (f.has_buffer_zone) s -= 1;

  return clamp(s, 0, 9);
}

// Cat 5: Algo Friendly v2 (max 10) — scaled down, full-auto bonus reduced
function calcAlgoFriendly(f) {
  let s = 10;
  if (f.bots_banned) s -= 4;
  if (f.semi_auto_only) s -= 2;
  if (f.copy_restricted) s -= 2;
  if (f.no_api) s -= 2;
  if (f.manual_journal) s -= 1;
  if (f.news_blackout) s -= 1;
  if (f.full_auto_allowed) s += 2;
  return clamp(s, 0, 10);
}

// Cat 6: Beginner Friendly v2 (max 9) — rewritten to stop cheap/fast inflating scores
function calcBeginnerFriendly(f) {
  let s = 9;
  const targetPct = f.profit_target_usd / f.accountSize;
  if (targetPct > 0.06) s -= 2;
  else if (targetPct >= 0.05) s -= 1;

  if (f.no_free_trial) s -= 1; // v2: reduced from -2
  if (f.complex_multi_phase) s -= 1;

  if (f.monthly_fee > 150) s -= 2;
  else if (f.monthly_fee >= 100) s -= 1;

  // v2: target-to-DD stress makes account harder for beginners
  const targetDDRatio = f.profit_target_usd / f.drawdown_usd;
  if (targetDDRatio > 1.8) s -= 1;

  // v2: long first-payout wait frustrates new traders
  if (f.first_payout_trading_days > 12) s -= 1;

  // v2: high activation fee is a barrier
  if (f.activation_fee > 100) s -= 1;

  // Bonus: can pass quickly (v2: reduced from +2 to +1)
  if (f.can_pass_1day) s += 1;

  // Bonus: cheap resets encourage learning
  if (f.reset_fee > 0 && f.reset_fee < 60) s += 1;

  return clamp(s, 0, 9);
}

// Cat 7: Capital Efficiency v2 (max 12) — adds ongoing cost burn
function calcCapitalEfficiency(f) {
  let s = 12;
  const totalCost = f.eval_fee + (f.activation_fee || 0);
  if (totalCost > 400) s -= 4;
  else if (totalCost > 300) s -= 3;
  else if (totalCost >= 200) s -= 2;
  else if (totalCost >= 100) s -= 1;

  if (f.monthly_recurring_funded) s -= 2;
  if (f.hidden_fees) s -= 1;
  if (f.all_fees_included) s += 2;

  // v2: ongoing monthly cost burn while evaluating
  if (f.monthly_fee > 200) s -= 2;
  else if (f.monthly_fee > 100) s -= 1;

  // v2: high reset fee eats into efficiency over multiple attempts
  if (f.reset_fee > 150) s -= 1;

  return clamp(s, 0, 12);
}

// Cat 8: Scalability (max 5)
function calcScalability(f) {
  let s = 5;
  if (f.max_funded_accounts <= 3) s -= 2;
  else if (f.max_funded_accounts <= 5) s -= 1;

  if (f.no_copy_trade) s -= 1;
  if (f.max_account_size < 150000) s -= 1;
  if (f.max_funded_accounts >= 10) s += 1;
  return clamp(s, 0, 5);
}

function calcAllScores(firm) {
  const scores = {
    tr: calcTrustReputation(firm),
    rs: calcRuleSimplicity(firm),
    sv: calcSurvivability(firm),
    ps: calcPayoutSpeed(firm),
    pc: calcPayoutCeiling(firm),
    af: calcAlgoFriendly(firm),
    bf: calcBeginnerFriendly(firm),
    ce: calcCapitalEfficiency(firm),
    sc: calcScalability(firm),
  };
  scores.composite = scores.tr + scores.rs + scores.sv + scores.ps + scores.pc + scores.af + scores.bf + scores.ce + scores.sc;
  return scores;
}


// ==========================================
// ROI CALCULATOR
// ==========================================

function calcROI(f) {
  const totalCost = f.eval_fee + (f.activation_fee || 0);
  const capPerPayout = f.payout_cap !== null ? f.payout_cap : f.accountSize * 0.10;
  const monthlyExtract = Math.min(
    f.accountSize * 0.05 * f.profit_split,
    capPerPayout * f.payouts_per_month
  );
  const ratio = totalCost > 0 ? Math.round((monthlyExtract / totalCost) * 10) / 10 : 99;
  const monthsToBreakeven = totalCost > 0 ? Math.round((totalCost / monthlyExtract) * 10) / 10 : 0;
  return { totalCost, monthlyExtract: Math.round(monthlyExtract), ratio, monthsToBreakeven };
}


// ==========================================
// GOAL PLANNER — 7-Step Pipeline
// ==========================================

function runPlanner(target, deadline, opts) {
  const { firmFilter, platform, experience, copyTrade } = opts;
  const tradingDays = Math.max(1, deadline - Math.floor(deadline / 7) * 2);

  // Step 1: Filter firms by user preferences
  let firmPool = firmFilter ? FIRMS.filter(f => f.id === firmFilter) : FIRMS;

  if (platform) {
    firmPool = firmPool.filter(f => {
      const plats = FIRM_PLATFORMS[f.id] || [];
      return plats.includes(platform);
    });
  }
  if (copyTrade) {
    firmPool = firmPool.filter(f => !f.no_copy_trade);
  }
  if (experience === 'beginner') {
    firmPool = firmPool.filter(f => !f.complex_multi_phase);
  }

  // Step 2: Build plans for each account
  const plans = firmPool.map(firm => {
    const scores = calcAllScores(firm);
    const eligible = firm.min_days_to_first_payout <= deadline;
    const elimination_reason = eligible ? null
      : `First payout takes ${firm.min_days_to_first_payout} days minimum`;

    // Calculate extractable per account over deadline
    const remaining = deadline - firm.min_days_to_first_payout;
    const cycles = eligible ? Math.max(1, 1 + Math.floor(remaining / firm.payout_frequency_days)) : 0;
    const capPerCycle = firm.payout_cap !== null ? firm.payout_cap : Infinity;
    const perCycleSafe = Math.min(capPerCycle, firm.accountSize * 0.03 * firm.profit_split);
    const perCycleBase = Math.min(capPerCycle, firm.accountSize * 0.05 * firm.profit_split);
    const perCycleAggr = Math.min(capPerCycle, firm.accountSize * 0.08 * firm.profit_split);

    function calcExtractable(perCycle) {
      if (firm.buffer_zone_usd > 0 && cycles > 0) {
        const first = Math.max(0, perCycle - firm.buffer_zone_usd * firm.profit_split);
        return first + Math.max(0, cycles - 1) * perCycle;
      }
      return cycles * perCycle;
    }

    const extractSafe = Math.round(calcExtractable(perCycleSafe));
    const extractBase = Math.round(calcExtractable(perCycleBase));
    const extractAggr = Math.round(calcExtractable(perCycleAggr));

    const accountsNeeded = extractBase > 0 ? Math.ceil(target / extractBase) : 999;
    const totalCost = accountsNeeded * (firm.eval_fee + (firm.activation_fee || 0));
    const exceedsMax = accountsNeeded > firm.max_funded_accounts;

    // Daily target per account (base mode)
    const dailyTargetPerAcct = extractBase > 0 ? Math.round(extractBase / tradingDays) : 0;

    // Points needed on MNQ — use 30% of account for margin (matches real firm limits)
    const mnq = CONTRACTS.MNQ;
    const maxMicros = Math.max(1, Math.floor(firm.accountSize * 0.3 / mnq.margin));
    const dollarPerPt = maxMicros * mnq.pointVal; // e.g. 4 micros × $2/pt = $8/pt
    const ptsNeeded = dollarPerPt > 0 ? Math.round((dailyTargetPerAcct / dollarPerPt) * 100) / 100 : 0;

    // Net monthly profit
    const monthlyGross = extractBase * accountsNeeded;
    const monthlyNet = monthlyGross - totalCost;

    // Feasibility score
    let feasibilityPenalty = 0;
    if (exceedsMax) feasibilityPenalty -= 20;
    if (firm.no_copy_trade && copyTrade) feasibilityPenalty -= 15;
    const requiredDays = firm.no_copy_trade ? accountsNeeded * firm.min_days_to_first_payout : firm.min_days_to_first_payout;
    if (requiredDays > deadline) feasibilityPenalty -= 15;
    if (experience === 'beginner' && firm.has_consistency_rule) feasibilityPenalty -= 5;
    const feasibilityScore = Math.round((scores.composite + feasibilityPenalty - (totalCost / 200)) * 10) / 10;

    // Flags
    const flags = [];
    if (!eligible) {
      flags.push({ type: 'danger', text: elimination_reason });
    } else {
      flags.push({ type: 'success', text: `Payout in ${firm.min_days_to_first_payout}d fits ${deadline}d deadline` });
    }
    if (exceedsMax) flags.push({ type: 'danger', text: `Needs ${accountsNeeded} accounts but max is ${firm.max_funded_accounts}` });
    if (!firm.no_copy_trade) flags.push({ type: 'success', text: 'Copy trade supported' });
    if (firm.has_consistency_rule) flags.push({ type: 'warning', text: `Consistency rule: ${firm.consistency_pct || '?'}%` });
    if (firm.first_x_at_100pct > 0) flags.push({ type: 'success', text: `First $${(firm.first_x_at_100pct/1000).toFixed(0)}K at 100% split` });
    if (firm.bots_banned) flags.push({ type: 'danger', text: 'Bots/algos banned' });
    if (firm.has_buffer_zone) flags.push({ type: 'warning', text: `$${firm.buffer_zone_usd.toLocaleString()} buffer zone` });

    const platforms = FIRM_PLATFORMS[firm.id] || [];

    return {
      firm, scores, eligible, elimination_reason, flags, feasibilityScore, platforms,
      accountsNeeded, totalCost, exceedsMax,
      dailyTargetPerAcct, ptsNeeded, maxMicros, tradingDays,
      extractSafe, extractBase, extractAggr,
      monthlyGross, monthlyNet,
    };
  });

  plans.sort((a, b) => {
    if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
    return b.feasibilityScore - a.feasibilityScore;
  });

  return { target, deadline, tradingDays, plans, opts };
}


// ==========================================
// UI RENDERING
// ==========================================

function scorePct(val, max) { return (val / max) * 100; }

function scoreColorClass(val, max) {
  const pct = (val / max) * 100;
  if (pct >= 70) return 'high';
  if (pct >= 40) return 'mid';
  return 'low';
}

function ringColor(val, max) {
  const pct = (val / max) * 100;
  if (pct >= 70) return 'var(--bull)';
  if (pct >= 40) return 'var(--amber)';
  return 'var(--bear)';
}

function makeScoreGauge(score, maxScore, size = 72) {
  const r = (size / 2) - 6;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / maxScore) * circ;
  const col = scoreColorClass(score, maxScore);
  const color = ringColor(score, maxScore);
  const fontSize = size >= 72 ? 26 : size >= 56 ? 20 : 16;
  return `
    <div class="score-gauge" style="width:${size}px;height:${size}px">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        <circle class="gauge-bg" cx="${size/2}" cy="${size/2}" r="${r}"/>
        <circle class="gauge-ring" cx="${size/2}" cy="${size/2}" r="${r}"
          stroke-dasharray="${circ}" stroke-dashoffset="${offset}"
          style="stroke:${color}"/>
      </svg>
      <span class="gauge-value score-${col}" style="font-size:${fontSize}px">${score}</span>
    </div>`;
}

function makeScoreRing(score, maxScore, size = 56) {
  return makeScoreGauge(score, maxScore, size);
}

function makeBarRow(label, val, max) {
  const col = scoreColorClass(val, max);
  const pct = scorePct(val, max);
  return `
    <div class="score-row">
      <span class="label">${label}</span>
      <div class="bar-track"><div class="bar-fill bar-${col}" style="width:${pct}%"></div></div>
      <span class="val score-${col}">${val}/${max}</span>
    </div>`;
}

function firmPills(f) {
  const p = [];
  if (f.full_auto_allowed) p.push({ text: 'Full Auto', cls: 'green' });
  else if (f.bots_banned) p.push({ text: 'No Bots', cls: 'red' });
  if (!f.no_copy_trade) p.push({ text: 'Copy Trade', cls: 'green' });
  if (f.first_x_at_100pct > 0) p.push({ text: `$${(f.first_x_at_100pct/1000).toFixed(0)}K @ 100%`, cls: '' });
  if (f.can_pass_1day) p.push({ text: '1-Day Pass', cls: '' });
  if (f.has_daily_payouts) p.push({ text: 'On-Demand', cls: '' });
  if (f.all_fees_included) p.push({ text: 'All Fees Incl.', cls: '' });
  if (f.max_funded_accounts >= 10) p.push({ text: `${f.max_funded_accounts} Accts`, cls: '' });
  if (!f.has_consistency_rule && !f.has_daily_loss_limit) p.push({ text: 'No Rules', cls: 'green' });
  if (f.monthly_fee === 0 && (f.activation_fee || 0) === 0) p.push({ text: 'One-Time Fee', cls: '' });
  return p;
}


// ==========================================
// FILTER BAR
// ==========================================

// ==========================================
// CARD RENDERER (shared by both tabs)
// ==========================================

function renderCardHTML(firm, scores, roi, rankCls, rankName) {
  const pills = firmPills(firm);
  const accentColor = BRAND_COLORS[firm.id] || 'var(--amber)';
  const roiColor = roi.ratio >= 10 ? 'var(--bull)' : roi.ratio >= 5 ? 'var(--amber)' : 'var(--bear)';
  const promos = PROMOS[firm.id] || [];
  const hotPromo = promos.find(p => p.hot);

  return `
    <div class="firm-card" data-firm="${firm.uid}" style="--card-accent:${accentColor}">
      <span class="card-rank ${rankCls}">${rankName}</span>
      ${hotPromo ? `<div class="promo-badge">${hotPromo.badge}${hotPromo.code ? ` <span class="promo-code">${hotPromo.code}</span>` : ''}</div>` : ''}
      <div class="card-header">
        ${firmLogo(firm, 48)}
        <div class="card-info">
          <h3>${firm.name}</h3>
          <span class="card-plan">${firm.plan}</span>
        </div>
        ${makeScoreGauge(scores.composite, 100, 72)}
      </div>
      <div class="card-roi-bar">
        <div class="roi-item">
          <span class="roi-label">Cost</span>
          <span class="roi-value">$${roi.totalCost.toLocaleString()}</span>
        </div>
        <div class="roi-item">
          <span class="roi-label">Mo. Potential</span>
          <span class="roi-value">$${roi.monthlyExtract.toLocaleString()}</span>
        </div>
        <div class="roi-item">
          <span class="roi-label">ROI</span>
          <span class="roi-value" style="color:${roiColor};font-weight:700">${roi.ratio}x</span>
        </div>
      </div>
      <div class="score-bars">
        ${CATEGORIES.map(c => makeBarRow(c.name, scores[c.key], c.max)).join('')}
      </div>
      ${pills.length ? `<div class="card-pills">${pills.map(p => `<span class="pill ${p.cls}">${p.text}</span>`).join('')}</div>` : ''}
    </div>`;
}

function bindCardClicks(container) {
  container.querySelectorAll('[data-firm]').forEach(el => {
    el.addEventListener('click', () => openFirmDetail(el.dataset.firm));
  });
}


// ==========================================
// FIRM SCORER TAB — One best card per firm
// ==========================================

function renderScorerSizeBar() {
  const bar = document.getElementById('scorer-size-bar');
  if (bar.children.length) return;

  const sizes = [...new Set(FIRMS.map(f => f.accountSize))].sort((a, b) => a - b);
  bar.innerHTML = `
    <div class="filter-bar">
      <div class="filter-group">
        <label>Compare at Size</label>
        <select id="scorer-size">
          ${sizes.map(s => `<option value="${s}" ${s === 50000 ? 'selected' : ''}>$${(s/1000).toFixed(0)}K</option>`).join('')}
        </select>
      </div>
      <div class="filter-count" id="scorer-count"></div>
    </div>`;
  bar.querySelector('#scorer-size').addEventListener('change', renderFirmCards);
}

function renderFirmCards() {
  renderScorerSizeBar();
  const grid = document.getElementById('firms-grid');
  const targetSize = Number(document.getElementById('scorer-size')?.value ?? 50000);

  // Pick ONE best account per firm at the selected size (or closest)
  const firmIds = [];
  const seen = {};
  FIRMS.forEach(f => { if (!seen[f.id]) { firmIds.push(f.id); seen[f.id] = true; } });

  const bestPerFirm = firmIds.map(id => {
    const atSize = FIRMS.filter(f => f.id === id && f.accountSize === targetSize);
    const pool = atSize.length > 0 ? atSize : FIRMS.filter(f => f.id === id);
    // Pick highest composite from the pool
    let best = null, bestScore = -1;
    pool.forEach(f => {
      const s = calcAllScores(f).composite;
      if (s > bestScore) { bestScore = s; best = f; }
    });
    return best;
  }).filter(Boolean);

  const scored = bestPerFirm.map(f => ({ firm: f, scores: calcAllScores(f), roi: calcROI(f) }));
  scored.sort((a, b) => b.scores.composite - a.scores.composite);

  const countEl = document.getElementById('scorer-count');
  if (countEl) countEl.textContent = `${scored.length} firms`;

  const rankLabels = ['gold', 'silver', 'bronze'];
  const rankNames = ['#1 Best Overall', '#2 Runner-Up', '#3 Contender'];

  grid.innerHTML = scored.map((entry, i) => {
    const rankCls = i < 3 ? rankLabels[i] : 'standard';
    const rankName = i < 3 ? rankNames[i] : `#${i + 1}`;
    return renderCardHTML(entry.firm, entry.scores, entry.roi, rankCls, rankName);
  }).join('');

  bindCardClicks(grid);
}


// ==========================================
// BEST ACCOUNTS TAB — Full filterable grid
// ==========================================

function renderAccountsFilterBar() {
  if (document.getElementById('acct-filter-bar')) return;

  const firmIds = [];
  const firmNames = {};
  FIRMS.forEach(f => {
    if (!firmNames[f.id]) { firmIds.push(f.id); firmNames[f.id] = f.name; }
  });
  const sizes = [...new Set(FIRMS.map(f => f.accountSize))].sort((a, b) => a - b);

  const bar = document.createElement('div');
  bar.className = 'filter-bar';
  bar.id = 'acct-filter-bar';
  bar.innerHTML = `
    <div class="filter-group">
      <label>Firm</label>
      <select id="acct-filter-firm">
        <option value="all">All Firms</option>
        ${firmIds.map(id => `<option value="${id}">${firmNames[id]}</option>`).join('')}
      </select>
    </div>
    <div class="filter-group">
      <label>Account Size</label>
      <select id="acct-filter-size">
        <option value="all">All Sizes</option>
        ${sizes.map(s => `<option value="${s}">$${(s/1000).toFixed(0)}K</option>`).join('')}
      </select>
    </div>
    <div class="filter-group">
      <label>Sort By</label>
      <select id="acct-filter-sort">
        <option value="composite">Composite Score</option>
        <option value="roi">Best ROI</option>
        <option value="cost">Lowest Cost</option>
        <option value="payout">Fastest Payout</option>
      </select>
    </div>
    <div class="filter-count" id="acct-filter-count"></div>
  `;

  const grid = document.getElementById('accounts-grid');
  grid.parentNode.insertBefore(bar, grid);

  bar.querySelectorAll('select').forEach(sel => {
    sel.addEventListener('change', renderAccountsGrid);
  });
}

function renderAccountsGrid() {
  renderAccountsFilterBar();
  const grid = document.getElementById('accounts-grid');

  const firmFilter = document.getElementById('acct-filter-firm')?.value ?? 'all';
  const sizeFilter = document.getElementById('acct-filter-size')?.value ?? 'all';
  const sortBy = document.getElementById('acct-filter-sort')?.value ?? 'composite';

  let filtered = FIRMS.filter(f => {
    if (firmFilter !== 'all' && f.id !== firmFilter) return false;
    if (sizeFilter !== 'all' && f.accountSize !== Number(sizeFilter)) return false;
    return true;
  });

  const scored = filtered.map(f => ({ firm: f, scores: calcAllScores(f), roi: calcROI(f) }));

  if (sortBy === 'composite') scored.sort((a, b) => b.scores.composite - a.scores.composite);
  else if (sortBy === 'roi') scored.sort((a, b) => b.roi.ratio - a.roi.ratio);
  else if (sortBy === 'cost') scored.sort((a, b) => a.roi.totalCost - b.roi.totalCost);
  else if (sortBy === 'payout') scored.sort((a, b) => a.firm.min_days_to_first_payout - b.firm.min_days_to_first_payout);

  const countEl = document.getElementById('acct-filter-count');
  if (countEl) countEl.textContent = `${scored.length} account${scored.length !== 1 ? 's' : ''}`;

  const rankLabels = ['gold', 'silver', 'bronze'];
  const rankNames = ['#1 Best Overall', '#2 Runner-Up', '#3 Contender'];

  grid.innerHTML = scored.map((entry, i) => {
    const rankCls = i < 3 ? rankLabels[i] : 'standard';
    const rankName = i < 3 ? rankNames[i] : `#${i + 1}`;
    return renderCardHTML(entry.firm, entry.scores, entry.roi, rankCls, rankName);
  }).join('');

  bindCardClicks(grid);
}

function openFirmDetail(uid) {
  const firm = FIRMS.find(f => f.uid === uid);
  if (!firm) return;
  const s = calcAllScores(firm);
  const roi = calcROI(firm);
  const detail = document.getElementById('firm-detail');
  const totalCost = firm.eval_fee + (firm.activation_fee || 0);

  // Find sibling accounts (same firm, different sizes/plans)
  const siblings = FIRMS.filter(f => f.id === firm.id && f.uid !== firm.uid);

  detail.innerHTML = `
    <div class="detail-header">
      ${firmLogo(firm, 52)}
      <div style="flex:1">
        <h2>${firm.name}</h2>
        <span class="subtitle">${firm.plan} &middot; Composite ${s.composite}/100</span>
      </div>
      ${makeScoreGauge(s.composite, 100, 80)}
    </div>

    <div class="detail-roi">
      <h4 class="detail-section-title">ROI Analysis</h4>
      <div class="roi-grid">
        <div class="roi-card">
          <span class="roi-card-label">Total Upfront</span>
          <span class="roi-card-value">$${totalCost.toLocaleString()}</span>
        </div>
        <div class="roi-card">
          <span class="roi-card-label">Monthly Potential (5%)</span>
          <span class="roi-card-value">$${roi.monthlyExtract.toLocaleString()}</span>
        </div>
        <div class="roi-card">
          <span class="roi-card-label">ROI Ratio</span>
          <span class="roi-card-value" style="color:${roi.ratio >= 10 ? 'var(--bull)' : roi.ratio >= 5 ? 'var(--amber)' : 'var(--bear)'}">${roi.ratio}x</span>
        </div>
        <div class="roi-card">
          <span class="roi-card-label">Break-Even</span>
          <span class="roi-card-value">${roi.monthsToBreakeven < 1 ? '< 1 month' : roi.monthsToBreakeven + ' months'}</span>
        </div>
      </div>
    </div>

    ${(PROMOS[firm.id] || []).length > 0 ? `
    <div class="promo-section">
      <h4 class="detail-section-title" style="display:flex;align-items:center;gap:8px;">
        <span style="color:var(--amber);">&#9889;</span> Active Promotions
      </h4>
      <div class="promo-list">
        ${(PROMOS[firm.id] || []).map(p => `
          <div class="promo-row${p.hot ? ' promo-hot' : ''}">
            <div class="promo-info">
              <span class="promo-discount">${p.discount}</span>
              ${p.code ? `<span class="promo-code-tag">Code: <strong>${p.code}</strong></span>` : '<span class="promo-code-tag">Auto-applied at checkout</span>'}
            </div>
            <span class="promo-badge-tag">${p.badge}</span>
          </div>
        `).join('')}
      </div>
    </div>` : ''}

    ${(() => {
      const rep = REPUTATION[firm.id];
      if (!rep) return '';
      const age = 2026 - rep.founded;
      const payoutCls = rep.payout_issues === 'none' ? 'trust-good' : rep.payout_issues === 'rare' ? 'trust-ok' : 'trust-warn';
      const payoutLabel = rep.payout_issues === 'none' ? 'No issues reported' : rep.payout_issues === 'rare' ? 'Rare complaints' : rep.payout_issues === 'frequent' ? 'Frequent denials' : 'Some reports';
      const stars = '&#9733;'.repeat(Math.round(rep.trustpilot)) + '&#9734;'.repeat(5 - Math.round(rep.trustpilot));
      return `
    <div class="trust-section">
      <h4 class="detail-section-title" style="display:flex;align-items:center;gap:8px;">
        <span style="color:var(--amber);">&#128737;</span> Trust & Reputation
      </h4>
      <div class="trust-grid">
        <div class="trust-item">
          <span class="trust-label">Trustpilot</span>
          <span class="trust-value"><span class="trust-stars">${stars}</span> ${rep.trustpilot}/5</span>
        </div>
        <div class="trust-item">
          <span class="trust-label">Track Record</span>
          <span class="trust-value">${age} years (est. ${rep.founded})</span>
        </div>
        <div class="trust-item">
          <span class="trust-label">Payout Reliability</span>
          <span class="trust-value ${payoutCls}">${payoutLabel}</span>
        </div>
        <div class="trust-item">
          <span class="trust-label">Community Size</span>
          <span class="trust-value">${rep.community.charAt(0).toUpperCase() + rep.community.slice(1)}</span>
        </div>
      </div>
      ${rep.known_issues.length > 0 ? `
      <div class="trust-issues">
        <span class="trust-issues-label">Known Concerns:</span>
        <ul>${rep.known_issues.map(i => `<li>${i}</li>`).join('')}</ul>
      </div>` : '<div class="trust-issues" style="color:var(--bull);">No known issues reported by community.</div>'}
    </div>`;
    })()}

    <div class="detail-scores">
      ${CATEGORIES.map(c => {
        const val = s[c.key];
        const col = scoreColorClass(val, c.max);
        const pct = scorePct(val, c.max);
        return `
          <div class="detail-score-card">
            <div class="cat-header">
              <span class="cat-name">${c.name} <span style="opacity:0.5">${c.weight}</span></span>
              <span class="cat-score score-${col}">${val}<small style="font-size:11px;opacity:0.5">/${c.max}</small></span>
            </div>
            <div class="cat-bar"><div class="cat-bar-fill bar-${col}" style="width:${pct}%"></div></div>
            <div class="cat-desc">${c.desc}</div>
          </div>`;
      }).join('')}
    </div>

    <div style="background:var(--bg-primary);border:1px solid var(--border);border-radius:var(--radius-md);padding:16px;">
      <h4 class="detail-section-title">Key Parameters</h4>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 24px;font-size:13px;">
        <div><span style="color:var(--text-muted)">Drawdown:</span> <strong>${firm.drawdown_type.replace(/_/g,' ')} &middot; $${firm.drawdown_usd.toLocaleString()}</strong></div>
        <div><span style="color:var(--text-muted)">Profit Target:</span> <strong class="mono">$${firm.profit_target_usd.toLocaleString()}</strong></div>
        <div><span style="color:var(--text-muted)">Payout Split:</span> <strong class="mono">${(firm.profit_split * 100).toFixed(0)}%</strong></div>
        <div><span style="color:var(--text-muted)">Payouts/Month:</span> <strong class="mono">${firm.payouts_per_month}x</strong></div>
        <div><span style="color:var(--text-muted)">Total Cost:</span> <strong class="mono">$${totalCost}</strong></div>
        <div><span style="color:var(--text-muted)">Max Accounts:</span> <strong class="mono">${firm.max_funded_accounts}</strong></div>
        <div><span style="color:var(--text-muted)">First Payout:</span> <strong class="mono">~${firm.min_days_to_first_payout} days</strong></div>
        <div><span style="color:var(--text-muted)">Algo Policy:</span> <strong>${firm.bots_banned ? 'Banned' : firm.semi_auto_only ? 'Semi-auto only' : firm.full_auto_allowed ? 'Full auto' : 'Allowed'}</strong></div>
        <div><span style="color:var(--text-muted)">Consistency:</span> <strong>${firm.has_consistency_rule ? firm.consistency_pct + '% rule' : 'None'}</strong></div>
        <div><span style="color:var(--text-muted)">Overnight:</span> <strong>${firm.no_overnight ? 'Not allowed' : 'Allowed'}</strong></div>
      </div>
      ${firm.notes ? `<p style="margin-top:12px;font-size:12px;color:var(--text-muted);font-style:italic;">${firm.notes}</p>` : ''}
    </div>

    ${siblings.length > 0 ? `
    <div style="background:var(--bg-primary);border:1px solid var(--border);border-radius:var(--radius-md);padding:16px;margin-top:12px;">
      <h4 class="detail-section-title">Other ${firm.name} Plans</h4>
      <div class="sibling-grid">
        ${siblings.map(sib => {
          const ss = calcAllScores(sib);
          const sr = calcROI(sib);
          return `
            <div class="sibling-card" onclick="openFirmDetail('${sib.uid}')">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <div>
                  <strong>${sib.plan}</strong>
                  <div style="font-size:11px;color:var(--text-muted);font-family:var(--font-mono)">
                    $${(sib.eval_fee + (sib.activation_fee||0)).toLocaleString()} &middot; ${sr.ratio}x ROI
                  </div>
                </div>
                ${makeScoreGauge(ss.composite, 100, 44)}
              </div>
            </div>`;
        }).join('')}
      </div>
    </div>` : ''}
  `;

  document.getElementById('firm-modal').classList.add('open');
}


// ==========================================
// COMPARE + RADAR CHART
// ==========================================

function renderCompareSelects() {
  const firmIds = [];
  const seen = {};
  FIRMS.forEach(f => { if (!seen[f.id]) { firmIds.push(f.id); seen[f.id] = true; } });

  function makeOptGroups(selId) {
    let html = '';
    firmIds.forEach(id => {
      const entries = FIRMS.filter(f => f.id === id);
      html += `<optgroup label="${entries[0].name}">`;
      entries.forEach(f => {
        html += `<option value="${f.uid}">${f.plan}</option>`;
      });
      html += `</optgroup>`;
    });
    return html;
  }

  document.getElementById('compare-a').innerHTML = makeOptGroups();
  document.getElementById('compare-b').innerHTML = makeOptGroups();

  // Default: first 50K of first and second firm
  const firms50k = FIRMS.filter(f => f.accountSize === 50000);
  if (firms50k.length >= 2) {
    const seen2 = {};
    const unique50k = firms50k.filter(f => { if (seen2[f.id]) return false; seen2[f.id] = true; return true; });
    if (unique50k.length >= 2) {
      document.getElementById('compare-a').value = unique50k[0].uid;
      document.getElementById('compare-b').value = unique50k[1].uid;
    }
  }
}

function renderRadarChart(sA, sB, nameA, nameB) {
  const size = 300;
  const cx = size / 2, cy = size / 2;
  const maxR = 115;
  const n = CATEGORIES.length;

  function pt(i, normalized) {
    const angle = (Math.PI * 2 * i / n) - Math.PI / 2;
    const r = normalized * maxR;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  }

  let grid = '';
  for (let lv = 0.2; lv <= 1.0; lv += 0.2) {
    const pts = Array.from({length: n}, (_, i) => pt(i, lv));
    grid += `<polygon points="${pts.map(p => `${p.x},${p.y}`).join(' ')}" fill="none" stroke="rgba(255,255,255,0.07)" stroke-width="1"/>`;
  }

  let axes = '';
  for (let i = 0; i < n; i++) {
    const p = pt(i, 1);
    axes += `<line x1="${cx}" y1="${cy}" x2="${p.x}" y2="${p.y}" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>`;
  }

  let labels = '';
  for (let i = 0; i < n; i++) {
    const p = pt(i, 1.25);
    const anchor = p.x < cx - 10 ? 'end' : p.x > cx + 10 ? 'start' : 'middle';
    const dy = p.y < cy - 10 ? '0' : p.y > cy + 10 ? '0.8em' : '0.35em';
    labels += `<text x="${p.x}" y="${p.y}" text-anchor="${anchor}" dominant-baseline="middle" dy="${dy}" font-size="9" fill="#8E8A82" font-family="'DM Sans',sans-serif" font-weight="500">${CATEGORIES[i].name}</text>`;
  }

  function poly(scores, color, opacity) {
    const pts = CATEGORIES.map((c, i) => pt(i, scores[c.key] / c.max));
    return `<polygon points="${pts.map(p => `${p.x},${p.y}`).join(' ')}" fill="${color}" fill-opacity="${opacity}" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`;
  }

  function dots(scores, color) {
    return CATEGORIES.map((c, i) => {
      const p = pt(i, scores[c.key] / c.max);
      return `<circle cx="${p.x}" cy="${p.y}" r="3.5" fill="${color}" stroke="#16161E" stroke-width="1.5"/>`;
    }).join('');
  }

  return `
    <div class="radar-wrap">
      <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
        ${grid}${axes}
        ${poly(sA, '#F0A820', 0.18)}
        ${poly(sB, '#2ECC61', 0.18)}
        ${dots(sA, '#F0A820')}
        ${dots(sB, '#2ECC61')}
        ${labels}
      </svg>
      <div class="radar-legend">
        <span class="radar-legend-item"><span class="dot" style="background:#F0A820"></span>${nameA}</span>
        <span class="radar-legend-item"><span class="dot" style="background:#2ECC61"></span>${nameB}</span>
      </div>
    </div>`;
}

function renderCompare() {
  const uidA = document.getElementById('compare-a').value;
  const uidB = document.getElementById('compare-b').value;
  const firmA = FIRMS.find(f => f.uid === uidA);
  const firmB = FIRMS.find(f => f.uid === uidB);
  if (!firmA || !firmB) return;

  const sA = calcAllScores(firmA);
  const sB = calcAllScores(firmB);
  const roiA = calcROI(firmA);
  const roiB = calcROI(firmB);

  const rows = CATEGORIES.map(c => {
    const a = sA[c.key], b = sB[c.key];
    const colA = scoreColorClass(a, c.max), colB = scoreColorClass(b, c.max);
    const pctA = scorePct(a, c.max), pctB = scorePct(b, c.max);
    const winner = a > b ? 'A' : b > a ? 'B' : '';
    return `<tr>
      <td class="cat-cell">${c.name} <span style="opacity:0.4;font-size:11px">${c.weight}</span></td>
      <td class="score-cell">
        <div class="compare-bar-wrapper">
          <span class="score-${colA}">${a}/${c.max}</span>
          <div class="compare-bar"><div class="compare-bar-fill bar-${colA}" style="width:${pctA}%"></div></div>
          ${winner === 'A' ? '<span class="winner-badge">WIN</span>' : ''}
        </div>
      </td>
      <td class="score-cell">
        <div class="compare-bar-wrapper">
          <span class="score-${colB}">${b}/${c.max}</span>
          <div class="compare-bar"><div class="compare-bar-fill bar-${colB}" style="width:${pctB}%"></div></div>
          ${winner === 'B' ? '<span class="winner-badge">WIN</span>' : ''}
        </div>
      </td>
    </tr>`;
  });

  const overallWinner = sA.composite > sB.composite ? 'A' : sB.composite > sA.composite ? 'B' : '';
  const oColA = scoreColorClass(sA.composite, 100), oColB = scoreColorClass(sB.composite, 100);

  document.getElementById('compare-result').innerHTML = `
    <div class="compare-layout">
      ${renderRadarChart(sA, sB, firmA.name + ' ' + firmA.plan, firmB.name + ' ' + firmB.plan)}
      <table class="compare-table">
        <thead><tr>
          <th>Category</th>
          <th>${firmA.name}<br><small style="opacity:0.5">${firmA.plan}</small></th>
          <th>${firmB.name}<br><small style="opacity:0.5">${firmB.plan}</small></th>
        </tr></thead>
        <tbody>
          ${rows.join('')}
          <tr class="total-row">
            <td>Composite</td>
            <td class="score-${oColA}">${sA.composite}/100 ${overallWinner === 'A' ? '<span class="winner-badge">WINNER</span>' : ''}</td>
            <td class="score-${oColB}">${sB.composite}/100 ${overallWinner === 'B' ? '<span class="winner-badge">WINNER</span>' : ''}</td>
          </tr>
          <tr style="border-top:1px solid var(--border)">
            <td style="font-size:12px;color:var(--text-muted)">ROI (5% monthly)</td>
            <td style="font-family:var(--font-mono);font-weight:700;color:${roiA.ratio >= roiB.ratio ? 'var(--bull)' : 'var(--text-secondary)'}">${roiA.ratio}x</td>
            <td style="font-family:var(--font-mono);font-weight:700;color:${roiB.ratio >= roiA.ratio ? 'var(--bull)' : 'var(--text-secondary)'}">${roiB.ratio}x</td>
          </tr>
          <tr>
            <td style="font-size:12px;color:var(--text-muted)">Total Cost</td>
            <td style="font-family:var(--font-mono)">$${roiA.totalCost.toLocaleString()}</td>
            <td style="font-family:var(--font-mono)">$${roiB.totalCost.toLocaleString()}</td>
          </tr>
        </tbody>
      </table>
    </div>`;
}


// ==========================================
// PLANNER UI
// ==========================================

function calcTradingPlan(firm, mode, deadline, instrument, riskPct) {
  const spec = CONTRACTS[instrument];
  const accountSize = firm.accountSize;
  const drawdown = firm.drawdown_usd;
  const dll = firm.daily_loss_limit_usd;

  // Step 1: Trading days (buffer for weekends)
  const tradingDays = Math.max(1, deadline - Math.floor(deadline / 7) * 2);

  // Step 2: Daily profit target to hit mode's monthly %
  const grossTarget = accountSize * mode.pct;
  const dailyProfitTarget = grossTarget / tradingDays;

  // Step 3: Daily risk budget (DLL if exists, else drawdown / days with safety)
  const dailyRiskBudget = dll ? dll : Math.round(drawdown / Math.max(tradingDays * 0.6, 3));

  // Step 4: Max loss per trade = riskPct% of drawdown, capped at daily budget
  const maxLossPerTrade = Math.min(drawdown * riskPct / 100, dailyRiskBudget);

  // Step 5: Realistic stop loss = 12% of instrument's avg daily range
  const stopPoints = Math.round(spec.avgRange * 0.12 * 100) / 100;
  const riskPerContract = stopPoints * spec.pointVal;

  // Step 6: Max contracts (by risk, by margin)
  const maxContractsByRisk = Math.max(1, Math.floor(maxLossPerTrade / riskPerContract));
  const maxContractsByMargin = Math.max(1, Math.floor(accountSize * 0.4 / spec.margin));
  const maxContracts = Math.min(maxContractsByRisk, maxContractsByMargin);

  // Step 7: Actual risk per trade at this position size
  const actualRisk = riskPerContract * maxContracts;

  // Step 8: Points needed per day
  const pointsPerDay = dailyProfitTarget / (maxContracts * spec.pointVal);

  // Step 9: Trades per day needed (assuming 2:1 R:R wins)
  const profitPerWin = actualRisk * 2;
  const tradesPerDay = Math.max(1, Math.ceil(dailyProfitTarget / profitPerWin));

  // Step 10: Effective R:R needed
  const rrNeeded = tradesPerDay > 0 ? (dailyProfitTarget / tradesPerDay) / actualRisk : 0;

  return {
    instrument: spec.name,
    dailyRiskBudget: Math.round(dailyRiskBudget),
    dailyProfitTarget: Math.round(dailyProfitTarget),
    maxContracts,
    stopPoints,
    riskPerContract: Math.round(riskPerContract),
    maxLossPerTrade: Math.round(actualRisk),
    pointsPerDay: Math.round(pointsPerDay * 100) / 100,
    tradesPerDay: Math.min(tradesPerDay, 10),
    rrNeeded: Math.round(rrNeeded * 10) / 10,
    tradingDays,
    tickVal: spec.tickVal,
    pointVal: spec.pointVal,
    dll: dll,
    drawdown,
  };
}

function handlePlannerSubmit(e) {
  e.preventDefault();
  const target = Number(document.getElementById('p-target').value);
  const deadline = Number(document.getElementById('p-deadline').value);
  const firmFilter = document.getElementById('p-firm').value;
  const platform = document.getElementById('p-platform').value;
  const experience = document.getElementById('p-experience').value;
  const copyTrade = document.getElementById('p-copytrade').value === 'yes';

  const result = runPlanner(target, deadline, { firmFilter, platform, experience, copyTrade });
  renderPlannerOutput(result);
  initCustomizer(result);
}

function renderPlannerOutput(result) {
  const container = document.getElementById('planner-results');
  const eligible = result.plans.filter(p => p.eligible);
  const top5 = eligible.slice(0, 5);
  const copyTrade = result.opts.copyTrade;
  const platform = result.opts.platform;

  const filterTags = [];
  if (platform) filterTags.push(platform.charAt(0).toUpperCase() + platform.slice(1));
  if (copyTrade) filterTags.push('Copy Trade');
  filterTags.push(result.opts.experience.charAt(0).toUpperCase() + result.opts.experience.slice(1));

  container.innerHTML = `
    <div class="plan-summary">
      <div class="plan-summary-header">
        <div class="plan-target">
          <h4>Goal</h4>
          <div class="amount">$${result.target.toLocaleString()}</div>
        </div>
        <div class="plan-meta">
          <div class="plan-meta-item">
            <span>Deadline</span>
            <strong>${result.deadline} days (${result.tradingDays} trading)</strong>
          </div>
          <div class="plan-meta-item">
            <span>Eligible</span>
            <strong>${eligible.length}/${result.plans.length} accounts</strong>
          </div>
        </div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;">
        ${filterTags.map(t => `<span style="font-size:10px;font-family:var(--font-mono);padding:3px 10px;border-radius:var(--radius-full);background:var(--amber-glow);color:var(--amber);border:1px solid rgba(240,168,32,0.2);">${t}</span>`).join('')}
      </div>
    </div>

    ${top5.length === 0 ? '<div style="text-align:center;color:var(--bear);font-weight:600;padding:24px;">No eligible plans match your filters.</div>' : ''}

    ${top5.map((p, i) => renderRecommendationCard(p, i, result)).join('')}

    ${eligible.length > 0 ? renderCustomizer(result) : ''}

    <div class="eligible-plans">
      <h4>All Accounts — Ranked</h4>
      ${result.plans.map((p, i) => {
        const col = p.eligible ? scoreColorClass(p.feasibilityScore, 100) : 'low';
        const colorVar = col === 'high' ? 'bull' : col === 'mid' ? 'amber' : 'bear';
        return `
          <div class="eligible-plan ${i === 0 && p.eligible ? 'best' : ''}" style="${!p.eligible ? 'opacity:0.45' : ''}">
            <div class="ep-info">
              <h5>${p.firm.name} ${i === 0 && p.eligible ? '<span style="color:var(--amber);font-size:11px;font-weight:500;"> BEST FIT</span>' : ''}</h5>
              <span class="ep-detail">${p.firm.plan} &middot; ${p.eligible ? '$' + p.dailyTargetPerAcct + '/day &middot; ' + p.ptsNeeded + ' pts MNQ' : p.elimination_reason}</span>
            </div>
            <div class="ep-accounts">
              <div class="num">${p.eligible ? p.accountsNeeded : '—'}</div>
              <div class="lbl">accounts</div>
            </div>
            <div class="ep-score" style="color:var(--${colorVar})">
              ${p.eligible ? p.feasibilityScore.toFixed(1) : '—'}
            </div>
          </div>`;
      }).join('')}
    </div>`;
}

function renderCustomizer(result) {
  // Build unique firms and their available account sizes
  const firmMap = {};
  result.plans.filter(p => p.eligible).forEach(p => {
    if (!firmMap[p.firm.id]) firmMap[p.firm.id] = { name: p.firm.name, sizes: [] };
    firmMap[p.firm.id].sizes.push({ size: p.firm.accountSize, plan: p.firm.plan, uid: p.firm.uid });
  });
  const firmIds = Object.keys(firmMap);
  if (firmIds.length === 0) return '';

  const firstFirm = firmIds[0];
  const firmOptions = firmIds.map(id => `<option value="${id}">${firmMap[id].name}</option>`).join('');

  return `
    <div class="plan-summary" style="border:2px solid var(--amber);margin-bottom:16px;">
      <h4 style="font-family:var(--font-mono);font-size:9px;letter-spacing:3px;text-transform:uppercase;color:var(--amber);margin-bottom:16px;">BUILD YOUR OWN STACK</h4>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px;">
        <div class="form-group" style="margin:0;">
          <label style="font-size:11px;color:var(--text-muted);margin-bottom:4px;display:block;">Firm</label>
          <select id="cust-firm" style="width:100%;padding:8px 10px;background:var(--bg-input);border:1px solid var(--border-card);border-radius:var(--radius-sm);color:var(--text-primary);font-size:13px;">${firmOptions}</select>
        </div>
        <div class="form-group" style="margin:0;">
          <label style="font-size:11px;color:var(--text-muted);margin-bottom:4px;display:block;">Account Size</label>
          <select id="cust-size" style="width:100%;padding:8px 10px;background:var(--bg-input);border:1px solid var(--border-card);border-radius:var(--radius-sm);color:var(--text-primary);font-size:13px;"></select>
        </div>
      </div>
      <div style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <label style="font-size:11px;color:var(--text-muted);">Number of Accounts</label>
          <span id="cust-acct-val" style="font-family:var(--font-mono);font-size:18px;font-weight:700;color:var(--amber);">1</span>
        </div>
        <input type="range" id="cust-accts" min="1" max="20" value="1" style="width:100%;accent-color:var(--amber);">
      </div>
      <div id="cust-math" class="tp-grid" style="margin-bottom:12px;"></div>
      <div id="cust-summary" style="background:rgba(0,200,83,0.04);border:1px solid rgba(0,200,83,0.12);border-radius:var(--radius-md);padding:12px 16px;font-size:12px;color:var(--text-secondary);"></div>
    </div>`;
}

function initCustomizer(result) {
  const firmSelect = document.getElementById('cust-firm');
  const sizeSelect = document.getElementById('cust-size');
  const acctSlider = document.getElementById('cust-accts');
  const acctVal = document.getElementById('cust-acct-val');
  if (!firmSelect) return;

  const plans = result.plans.filter(p => p.eligible);
  const firmMap = {};
  plans.forEach(p => {
    if (!firmMap[p.firm.id]) firmMap[p.firm.id] = [];
    firmMap[p.firm.id].push(p);
  });

  function populateSizes() {
    const firmId = firmSelect.value;
    const firmPlans = firmMap[firmId] || [];
    sizeSelect.innerHTML = firmPlans.map(p =>
      `<option value="${p.firm.uid}">$${(p.firm.accountSize/1000)}K — ${p.firm.plan}</option>`
    ).join('');
    updateMath();
  }

  function updateMath() {
    const uid = sizeSelect.value;
    const plan = plans.find(p => p.firm.uid === uid);
    if (!plan) return;
    const numAccts = Number(acctSlider.value);
    acctVal.textContent = numAccts;

    const f = plan.firm;
    const tradingDays = result.tradingDays;
    const mnq = CONTRACTS.MNQ;
    const maxMicros = Math.max(1, Math.floor(f.accountSize * 0.3 / mnq.margin));
    const dollarPerPt = maxMicros * mnq.pointVal;

    // Recalculate based on custom account count
    const totalExtract = plan.extractBase * numAccts;
    const dailyPerAcct = Math.round(plan.extractBase / tradingDays);
    const dailyCombined = dailyPerAcct * numAccts;
    const cost = numAccts * (f.eval_fee + (f.activation_fee || 0));
    const net = totalExtract - cost;
    const pts = dollarPerPt > 0 ? Math.round((dailyPerAcct / dollarPerPt) * 100) / 100 : 0;
    const pctRange = Math.round(pts / 250 * 10000) / 100;
    const exceedsMax = numAccts > f.max_funded_accounts;

    document.getElementById('cust-math').innerHTML = `
      <div class="tp-card"><span class="tp-label">Daily / Acct</span><span class="tp-value" style="color:var(--bull)">$${dailyPerAcct.toLocaleString()}</span></div>
      <div class="tp-card"><span class="tp-label">Points (MNQ)</span><span class="tp-value">${pts} <small>pts</small></span></div>
      <div class="tp-card"><span class="tp-label">Micros</span><span class="tp-value">${maxMicros}</span></div>
      <div class="tp-card"><span class="tp-label">Combined Daily</span><span class="tp-value" style="color:var(--bull)">$${dailyCombined.toLocaleString()}</span></div>
      <div class="tp-card"><span class="tp-label">Total Cost</span><span class="tp-value">$${cost.toLocaleString()}</span></div>
      <div class="tp-card"><span class="tp-label">Net Profit</span><span class="tp-value" style="color:${net > 0 ? 'var(--bull)' : 'var(--bear)'}">$${net.toLocaleString()}</span></div>
    `;

    let summary = `<strong style="color:var(--bull);">${numAccts}x ${f.plan}</strong> — `;
    summary += `${pts} pts is ${pctRange}% of NQ daily range. `;
    if (result.opts.copyTrade) summary += `One signal across all ${numAccts} accounts. `;
    summary += `Drawdown: $${f.drawdown_usd.toLocaleString()}/acct. Split: ${Math.round(f.profit_split*100)}%.`;
    if (exceedsMax) summary += ` <span style="color:var(--bear);font-weight:700;">Exceeds max ${f.max_funded_accounts} accounts!</span>`;
    if (totalExtract >= result.target) summary += ` <span style="color:var(--bull);font-weight:700;">Hits $${result.target.toLocaleString()} goal!</span>`;
    else summary += ` <span style="color:var(--amber);">Extracts $${totalExtract.toLocaleString()} — need $${(result.target - totalExtract).toLocaleString()} more.</span>`;

    document.getElementById('cust-summary').innerHTML = summary;
  }

  firmSelect.addEventListener('change', populateSizes);
  sizeSelect.addEventListener('change', updateMath);
  acctSlider.addEventListener('input', updateMath);

  // Set best fit defaults
  if (plans.length > 0) {
    firmSelect.value = plans[0].firm.id;
    populateSizes();
    acctSlider.value = plans[0].accountsNeeded;
    updateMath();
  }
}

function renderRecommendationCard(plan, rank, result) {
  const labels = ['BEST FIT', '#2 RUNNER-UP', '#3 ALTERNATIVE', '#4', '#5'];
  const p = plan;
  const f = plan.firm;
  const bdr = 'border-bottom:1px solid var(--border);';
  const td = 'text-align:center;padding:8px 10px;font-family:var(--font-mono);font-weight:600;';
  const tdL = 'padding:8px 10px;color:var(--text-secondary);font-size:12px;white-space:nowrap;';

  const dailyCombined = p.dailyTargetPerAcct * p.accountsNeeded;
  const blowCushion = Math.max(0, f.max_funded_accounts - p.accountsNeeded);

  return `
    <div class="plan-summary" style="margin-bottom:16px;${rank === 0 ? 'border-left:3px solid var(--amber);' : ''}">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
        <div>
          <span style="font-family:var(--font-mono);font-size:9px;letter-spacing:3px;text-transform:uppercase;color:${rank === 0 ? 'var(--amber)' : 'var(--text-muted)'};">${labels[rank]}</span>
          <h3 style="font-family:var(--font-serif);font-size:22px;font-weight:700;margin-top:4px;">${f.name}</h3>
          <span style="font-size:12px;color:var(--text-muted);font-family:var(--font-mono);">${f.plan} &middot; Score ${p.scores.composite}/100 &middot; ${p.platforms.join(', ')}</span>
        </div>
        ${makeScoreRing(p.scores.composite, 100, 52)}
      </div>

      <!-- Account Stack Breakdown -->
      <div style="background:rgba(240,168,32,0.04);border:1px solid rgba(240,168,32,0.12);border-radius:var(--radius-md);padding:16px;margin-bottom:16px;">
        <h4 style="font-family:var(--font-mono);font-size:9px;letter-spacing:3px;text-transform:uppercase;color:var(--amber);margin-bottom:14px;">THE MATH</h4>
        <div class="tp-grid">
          <div class="tp-card">
            <span class="tp-label">Accounts Needed</span>
            <span class="tp-value" style="color:var(--amber)">${p.accountsNeeded}${p.exceedsMax ? ' <small style="color:var(--bear)">EXCEEDS MAX ' + f.max_funded_accounts + '</small>' : ''}</span>
          </div>
          <div class="tp-card">
            <span class="tp-label">Daily Target / Acct</span>
            <span class="tp-value" style="color:var(--bull)">$${p.dailyTargetPerAcct.toLocaleString()}</span>
          </div>
          <div class="tp-card">
            <span class="tp-label">Points Needed (MNQ)</span>
            <span class="tp-value">${p.ptsNeeded} <small>pts</small></span>
          </div>
          <div class="tp-card">
            <span class="tp-label">Position Size</span>
            <span class="tp-value">${p.maxMicros} <small>micro${p.maxMicros > 1 ? 's' : ''}</small></span>
          </div>
          <div class="tp-card">
            <span class="tp-label">Combined Daily</span>
            <span class="tp-value" style="color:var(--bull)">$${dailyCombined.toLocaleString()}</span>
          </div>
          <div class="tp-card">
            <span class="tp-label">Drawdown / Acct</span>
            <span class="tp-value" style="color:var(--bear)">$${f.drawdown_usd.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <!-- Financial Breakdown -->
      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:16px;">
        <thead>
          <tr style="${bdr}">
            <th style="text-align:left;padding:8px 10px;font-family:var(--font-mono);font-size:9px;letter-spacing:2px;color:var(--text-muted);font-weight:400;"></th>
            <th style="${td}font-size:10px;letter-spacing:1px;color:var(--bull);">SAFE (3%)</th>
            <th style="${td}font-size:10px;letter-spacing:1px;color:var(--amber);">BASE (5%)</th>
            <th style="${td}font-size:10px;letter-spacing:1px;color:var(--bear);">AGGR (8%)</th>
          </tr>
        </thead>
        <tbody>
          <tr style="${bdr}"><td style="${tdL}">Per Account</td><td style="${td}">$${p.extractSafe.toLocaleString()}</td><td style="${td}">$${p.extractBase.toLocaleString()}</td><td style="${td}">$${p.extractAggr.toLocaleString()}</td></tr>
          <tr style="${bdr}"><td style="${tdL}">x ${p.accountsNeeded} Accounts</td><td style="${td}">$${(p.extractSafe * p.accountsNeeded).toLocaleString()}</td><td style="${td}">$${p.monthlyGross.toLocaleString()}</td><td style="${td}">$${(p.extractAggr * p.accountsNeeded).toLocaleString()}</td></tr>
          <tr style="${bdr}"><td style="${tdL}">Account Cost</td><td style="${td}" colspan="3">$${p.totalCost.toLocaleString()} (${p.accountsNeeded} x $${(f.eval_fee + (f.activation_fee || 0)).toLocaleString()})</td></tr>
          <tr><td style="${tdL}font-weight:700;">Net Profit</td><td style="${td}color:var(--bull);">$${((p.extractSafe * p.accountsNeeded) - p.totalCost).toLocaleString()}</td><td style="${td}color:var(--bull);">$${p.monthlyNet.toLocaleString()}</td><td style="${td}color:var(--bull);">$${((p.extractAggr * p.accountsNeeded) - p.totalCost).toLocaleString()}</td></tr>
        </tbody>
      </table>

      <!-- Why This Works -->
      <div style="background:rgba(0,200,83,0.04);border:1px solid rgba(0,200,83,0.12);border-radius:var(--radius-md);padding:12px 16px;margin-bottom:16px;font-size:12px;color:var(--text-secondary);">
        <strong style="color:var(--bull);">Why this works:</strong>
        ${p.ptsNeeded} pts on MNQ is ${Math.round(p.ptsNeeded / 250 * 10000) / 100}% of daily range (NQ moves 200-400 pts/day).
        ${result.opts.copyTrade ? 'One signal fires &rarr; executes on all ' + p.accountsNeeded + ' accounts simultaneously.' : ''}
        ${blowCushion > 0 ? 'Blow ' + blowCushion + ' account' + (blowCushion > 1 ? 's' : '') + '? The rest still print.' : ''}
        Profit split: ${Math.round(f.profit_split * 100)}%.${f.first_x_at_100pct > 0 ? ' First $' + (f.first_x_at_100pct/1000).toFixed(0) + 'K at 100%.' : ''}
      </div>

      <div class="risk-flags">
        ${plan.flags.map(fl => `<div class="risk-flag ${fl.type}">${fl.type === 'warning' ? '&#9888;' : fl.type === 'danger' ? '&#10007;' : '&#10003;'} ${fl.text}</div>`).join('')}
      </div>
    </div>`;
}


// ==========================================
// ADD FIRM
// ==========================================

function initAddFirm() {
  const modal = document.getElementById('add-firm-modal');
  const btn = document.getElementById('add-firm-btn');
  const closeBtn = document.getElementById('add-firm-close');
  const cancelBtn = document.getElementById('add-firm-cancel');
  const form = document.getElementById('add-firm-form');

  btn.addEventListener('click', () => modal.classList.add('open'));
  closeBtn.addEventListener('click', () => modal.classList.remove('open'));
  cancelBtn.addEventListener('click', () => modal.classList.remove('open'));
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('af-name').value.trim();
    if (!name) return;

    const g = (id) => document.getElementById(id);
    const n = (id) => Number(g(id).value) || 0;
    const c = (id) => g(id).checked;
    const capVal = g('af-payout-cap').value;
    const dllVal = g('af-dll-amount').value;
    const size = n('af-size');
    const ts = Date.now();
    const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '_');

    const firm = {
      uid: slug + '_' + ts,
      id: slug, name, plan: 'Custom', accountSize: size,
      has_consistency_rule: c('af-consistency'), consistency_pct: 50,
      has_daily_loss_limit: c('af-dll'),
      has_scaling_plan: c('af-scaling'), news_restricted: c('af-news'),
      multi_phase_rules: c('af-multi-phase'), min_trading_days: n('af-min-days'),
      no_overnight: c('af-no-overnight'),
      drawdown_type: g('af-dd-type').value, drawdown_usd: n('af-dd-amount'),
      daily_loss_limit_usd: dllVal ? Number(dllVal) : null,
      drawdown_never_locks: !c('af-dd-locks'), drawdown_locks_at_target: c('af-dd-locks'),
      first_payout_trading_days: n('af-first-payout'), payout_processing_days: n('af-processing'),
      payouts_per_month: n('af-payouts-month'), has_buffer_zone: c('af-buffer'),
      activation_fee: n('af-activation'), has_daily_payouts: c('af-daily-payouts'),
      payout_cap_first6: capVal ? Number(capVal) : null, profit_split: n('af-split') / 100,
      first_x_at_100pct: n('af-first-x'),
      bots_banned: c('af-bots-banned'), semi_auto_only: c('af-semi-auto'),
      copy_restricted: c('af-copy-restricted'), no_api: c('af-no-api'),
      manual_journal: false, news_blackout: c('af-news'), full_auto_allowed: c('af-full-auto'),
      profit_target_usd: n('af-target'), no_free_trial: true, complex_multi_phase: false,
      monthly_fee: n('af-monthly-fee'), can_pass_1day: n('af-min-days') <= 1,
      reset_fee: n('af-reset-fee'),
      eval_fee: n('af-eval-fee'), monthly_recurring_funded: c('af-monthly-recurring'),
      hidden_fees: false, all_fees_included: c('af-all-fees-included'),
      max_funded_accounts: n('af-max-accounts'), no_copy_trade: c('af-no-copy-trade'),
      max_account_size: n('af-max-size'),
      payout_frequency_days: n('af-payout-freq-days'), payout_cap: capVal ? Number(capVal) : null,
      min_days_to_first_payout: n('af-first-payout'), buffer_zone_usd: n('af-buffer-amount'),
      notes: '',
    };

    FIRMS.push(firm);
    renderFirmCards();
    renderAccountsGrid();
    renderCompareSelects();
    renderCompare();
    modal.classList.remove('open');
    form.reset();
  });
}


// ==========================================
// EVENT HANDLERS & INIT
// ==========================================

function initTabs() {
  const tabs = document.querySelectorAll('.nav-tab');
  const panels = document.querySelectorAll('.tab-panel');
  function activateTab(id) {
    tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === id));
    panels.forEach(p => p.classList.toggle('active', p.id === id));
  }
  tabs.forEach(tab => tab.addEventListener('click', () => activateTab(tab.dataset.tab)));
  // Handle hash from homepage links (e.g. app.html#scorer)
  const hash = window.location.hash.replace('#', '');
  if (hash && document.getElementById(hash)) activateTab(hash);
}

function closeAllModals() {
  document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open'));
}

function initModal() {
  document.getElementById('modal-close').addEventListener('click', closeAllModals);
  document.getElementById('firm-modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeAllModals();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllModals();
  });
}

function initCompare() {
  renderCompareSelects();
  renderCompare();
  document.getElementById('compare-a').addEventListener('change', renderCompare);
  document.getElementById('compare-b').addEventListener('change', renderCompare);
}

function initPlanner() {
  const firmSelect = document.getElementById('p-firm');
  const seen = new Set();
  FIRMS.forEach(f => {
    if (!seen.has(f.id)) {
      seen.add(f.id);
      const opt = document.createElement('option');
      opt.value = f.id;
      opt.textContent = f.name;
      firmSelect.appendChild(opt);
    }
  });
  document.getElementById('planner-form').addEventListener('submit', handlePlannerSubmit);
}

function init() {
  initTabs();
  initModal();
  initAddFirm();
  renderScorerSizeBar();
  renderFirmCards();
  renderAccountsGrid();
  initCompare();
  initPlanner();
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', init);
}

// Expose pure logic for Node-based tests without affecting the browser.
// In the browser `module` is undefined, so this block is skipped and the
// <script src="app.js"> tag keeps working exactly as before.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    // data
    FIRMS,
    CATEGORIES,
    REPUTATION,
    CONTRACTS,
    FIRM_PLATFORMS,
    makeFirm,
    // scoring
    clamp,
    calcTrustReputation,
    calcRuleSimplicity,
    calcSurvivability,
    calcPayoutSpeed,
    calcPayoutCeiling,
    calcAlgoFriendly,
    calcBeginnerFriendly,
    calcCapitalEfficiency,
    calcScalability,
    calcAllScores,
    // roi + goal planner
    calcROI,
    runPlanner,
  };
}
