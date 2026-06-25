// Generate review document from BOVYN Extractor scoring data
// Run: node generate-review.js > BOVYN_Review_Data.txt

// ── Copy all data & scoring from app.js ──

function makeFirm(base, o) {
  const m = { ...base, ...o };
  m.uid = `${base.id}_${o.planKey}`;
  if (m.daily_loss_limit_usd === undefined) m.daily_loss_limit_usd = null;
  if (m.payout_cap === undefined) m.payout_cap = m.payout_cap_first6;
  if (m.min_days_to_first_payout === undefined) m.min_days_to_first_payout = m.first_payout_trading_days;
  return m;
}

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
};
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
};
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
};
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
};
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
};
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
};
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
};

const FIRMS = [
  makeFirm(_APEX, { planKey: '25k', plan: '25K', accountSize: 25000, eval_fee: 118, drawdown_usd: 1500, profit_target_usd: 1500, first_payout_trading_days: 8, payout_cap_first6: 1500, payout_cap: 1500 }),
  makeFirm(_APEX, { planKey: '50k', plan: '50K EOD', accountSize: 50000, eval_fee: 207, drawdown_usd: 2500, profit_target_usd: 3000, first_payout_trading_days: 8, payout_cap_first6: 2000, payout_cap: 2000 }),
  makeFirm(_APEX, { planKey: '100k', plan: '100K', accountSize: 100000, eval_fee: 357, drawdown_usd: 3000, profit_target_usd: 6000, first_payout_trading_days: 8, payout_cap_first6: 3000, payout_cap: 3000 }),
  makeFirm(_APEX, { planKey: '150k', plan: '150K', accountSize: 150000, eval_fee: 799, drawdown_usd: 5000, profit_target_usd: 9000, first_payout_trading_days: 8, payout_cap_first6: 5000, payout_cap: 5000 }),

  makeFirm(_TOPSTEP, { planKey: '50k', plan: '50K Standard', accountSize: 50000, eval_fee: 49, monthly_fee: 49, activation_fee: 149, reset_fee: 49, drawdown_usd: 2000, daily_loss_limit_usd: 1000, profit_target_usd: 3000, first_payout_trading_days: 8, payout_cap_first6: 2000, payout_cap: 2000 }),
  makeFirm(_TOPSTEP, { planKey: '100k', plan: '100K Standard', accountSize: 100000, eval_fee: 99, monthly_fee: 99, activation_fee: 149, reset_fee: 99, drawdown_usd: 3000, daily_loss_limit_usd: 2000, profit_target_usd: 6000, first_payout_trading_days: 8, payout_cap_first6: 3000, payout_cap: 3000 }),
  makeFirm(_TOPSTEP, { planKey: '150k', plan: '150K Standard', accountSize: 150000, eval_fee: 149, monthly_fee: 149, activation_fee: 149, reset_fee: 149, drawdown_usd: 4500, daily_loss_limit_usd: 3000, profit_target_usd: 9000, first_payout_trading_days: 8, payout_cap_first6: 4500, payout_cap: 4500 }),

  makeFirm(_TPT, { planKey: '25k', plan: '25K PRO', accountSize: 25000, eval_fee: 150, monthly_fee: 150, drawdown_usd: 1500, profit_target_usd: 1500, buffer_zone_usd: 1500, first_payout_trading_days: 10, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_TPT, { planKey: '50k', plan: '50K PRO', accountSize: 50000, eval_fee: 170, monthly_fee: 170, drawdown_usd: 2000, profit_target_usd: 3000, buffer_zone_usd: 2000, first_payout_trading_days: 10, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_TPT, { planKey: '75k', plan: '75K PRO', accountSize: 75000, eval_fee: 245, monthly_fee: 245, drawdown_usd: 3000, profit_target_usd: 4500, buffer_zone_usd: 3000, first_payout_trading_days: 10, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_TPT, { planKey: '100k', plan: '100K PRO', accountSize: 100000, eval_fee: 330, monthly_fee: 330, drawdown_usd: 4000, profit_target_usd: 6000, buffer_zone_usd: 4000, first_payout_trading_days: 10, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_TPT, { planKey: '150k', plan: '150K PRO', accountSize: 150000, eval_fee: 360, monthly_fee: 360, drawdown_usd: 4500, profit_target_usd: 9000, buffer_zone_usd: 4500, first_payout_trading_days: 10, payout_cap_first6: null, payout_cap: null }),

  makeFirm(_TRADEIFY, { planKey: '25k', plan: '25K Growth', accountSize: 25000, eval_fee: 99, monthly_fee: 99, reset_fee: 60, drawdown_usd: 1000, daily_loss_limit_usd: 600, profit_target_usd: 1500, first_payout_trading_days: 12, payout_cap_first6: 1000, payout_cap: 1000 }),
  makeFirm(_TRADEIFY, { planKey: '50k', plan: '50K Growth', accountSize: 50000, eval_fee: 139, monthly_fee: 139, reset_fee: 85, drawdown_usd: 2000, daily_loss_limit_usd: 1250, profit_target_usd: 3000, first_payout_trading_days: 12, payout_cap_first6: 1500, payout_cap: 1500 }),
  makeFirm(_TRADEIFY, { planKey: '100k', plan: '100K Growth', accountSize: 100000, eval_fee: 249, monthly_fee: 249, reset_fee: 169, drawdown_usd: 3500, daily_loss_limit_usd: 2500, profit_target_usd: 6000, first_payout_trading_days: 12, payout_cap_first6: 2500, payout_cap: 2500 }),
  makeFirm(_TRADEIFY, { planKey: '150k', plan: '150K Growth', accountSize: 150000, eval_fee: 359, monthly_fee: 359, reset_fee: 189, drawdown_usd: 5000, daily_loss_limit_usd: 3750, profit_target_usd: 9000, first_payout_trading_days: 12, payout_cap_first6: 3500, payout_cap: 3500 }),

  makeFirm(_ALPHA_ZERO, { planKey: '25k_zero', plan: '25K Zero', accountSize: 25000, eval_fee: 79, monthly_fee: 79, reset_fee: 69, drawdown_usd: 1000, daily_loss_limit_usd: 500, profit_target_usd: 1500, first_payout_trading_days: 7, payout_cap_first6: 1000, payout_cap: 1000 }),
  makeFirm(_ALPHA_ZERO, { planKey: '50k_zero', plan: '50K Zero', accountSize: 50000, eval_fee: 119, monthly_fee: 119, reset_fee: 109, drawdown_usd: 2000, daily_loss_limit_usd: 1000, profit_target_usd: 3000, first_payout_trading_days: 7, payout_cap_first6: 1500, payout_cap: 1500 }),

  makeFirm(_ALPHA_STD, { planKey: '50k_std', plan: '50K Standard', accountSize: 50000, eval_fee: 79, monthly_fee: 79, activation_fee: 149, reset_fee: 59, drawdown_usd: 2000, daily_loss_limit_usd: 1000, profit_target_usd: 3000, first_payout_trading_days: 14, payout_cap_first6: 15000, payout_cap: 15000 }),
  makeFirm(_ALPHA_STD, { planKey: '100k_std', plan: '100K Standard', accountSize: 100000, eval_fee: 159, monthly_fee: 159, activation_fee: 149, reset_fee: 129, drawdown_usd: 4000, daily_loss_limit_usd: 2000, profit_target_usd: 6000, first_payout_trading_days: 14, payout_cap_first6: 15000, payout_cap: 15000 }),

  makeFirm(_ALPHA_ADV, { planKey: '50k_adv', plan: '50K Advanced', accountSize: 50000, eval_fee: 139, monthly_fee: 139, activation_fee: 149, reset_fee: 139, drawdown_usd: 1750, profit_target_usd: 4000, first_payout_trading_days: 7, payout_cap_first6: 15000, payout_cap: 15000 }),
  makeFirm(_ALPHA_ADV, { planKey: '150k_adv', plan: '150K Advanced', accountSize: 150000, eval_fee: 419, monthly_fee: 419, activation_fee: 149, reset_fee: 419, drawdown_usd: 5250, profit_target_usd: 12000, first_payout_trading_days: 7, payout_cap_first6: 15000, payout_cap: 15000 }),

  makeFirm(_LUCID_FLEX, { planKey: '25k_flex', plan: '25K Flex', accountSize: 25000, eval_fee: 100, reset_fee: 33, drawdown_usd: 1000, profit_target_usd: 1250, first_payout_trading_days: 7, payout_cap_first6: 1000, payout_cap: 1000 }),
  makeFirm(_LUCID_FLEX, { planKey: '50k_flex', plan: '50K Flex', accountSize: 50000, eval_fee: 135, reset_fee: 45, drawdown_usd: 2000, profit_target_usd: 3000, first_payout_trading_days: 7, payout_cap_first6: 2000, payout_cap: 2000 }),
  makeFirm(_LUCID_FLEX, { planKey: '100k_flex', plan: '100K Flex', accountSize: 100000, eval_fee: 225, reset_fee: 70, drawdown_usd: 3000, profit_target_usd: 6000, first_payout_trading_days: 7, payout_cap_first6: 2500, payout_cap: 2500 }),
  makeFirm(_LUCID_FLEX, { planKey: '150k_flex', plan: '150K Flex', accountSize: 150000, eval_fee: 368, reset_fee: 91, drawdown_usd: 4500, profit_target_usd: 9000, first_payout_trading_days: 7, payout_cap_first6: 3000, payout_cap: 3000 }),

  makeFirm(_LUCID_PRO, { planKey: '50k_pro', plan: '50K Pro', accountSize: 50000, eval_fee: 160, reset_fee: 45, drawdown_usd: 2000, daily_loss_limit_usd: 1200, profit_target_usd: 3000, first_payout_trading_days: 5, payout_cap_first6: 1500, payout_cap: 1500 }),

  makeFirm(_MFF_CORE, { planKey: '50k_core', plan: '50K Core', accountSize: 50000, eval_fee: 77, reset_fee: 0, drawdown_usd: 2000, profit_target_usd: 3000, first_payout_trading_days: 7, payout_cap_first6: 5000, payout_cap: 5000 }),
  makeFirm(_MFF_CORE, { planKey: '100k_core', plan: '100K Core', accountSize: 100000, eval_fee: 137, reset_fee: 0, drawdown_usd: 3000, profit_target_usd: 6000, first_payout_trading_days: 7, payout_cap_first6: 5000, payout_cap: 5000 }),
  makeFirm(_MFF_CORE, { planKey: '150k_core', plan: '150K Core', accountSize: 150000, eval_fee: 197, reset_fee: 0, drawdown_usd: 4500, profit_target_usd: 9000, first_payout_trading_days: 7, payout_cap_first6: 5000, payout_cap: 5000 }),

  makeFirm(_MFF_PRO, { planKey: '50k_pro', plan: '50K Pro', accountSize: 50000, eval_fee: 229, reset_fee: 0, drawdown_usd: 2000, profit_target_usd: 3000, first_payout_trading_days: 14, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_MFF_PRO, { planKey: '100k_pro', plan: '100K Pro', accountSize: 100000, eval_fee: 229, reset_fee: 0, drawdown_usd: 3000, profit_target_usd: 6000, first_payout_trading_days: 14, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_MFF_PRO, { planKey: '150k_pro', plan: '150K Pro', accountSize: 150000, eval_fee: 350, reset_fee: 0, drawdown_usd: 4500, profit_target_usd: 9000, first_payout_trading_days: 14, payout_cap_first6: null, payout_cap: null }),

  makeFirm(_BULENOX, { planKey: '25k', plan: '25K Master', accountSize: 25000, eval_fee: 145, activation_fee: 0, reset_fee: 87, drawdown_usd: 1000, daily_loss_limit_usd: 500, profit_target_usd: 1500, first_payout_trading_days: 7, payout_cap_first6: 2500, payout_cap: 2500 }),
  makeFirm(_BULENOX, { planKey: '50k', plan: '50K Master', accountSize: 50000, eval_fee: 175, activation_fee: 0, reset_fee: 105, drawdown_usd: 2000, daily_loss_limit_usd: 1000, profit_target_usd: 3000, first_payout_trading_days: 7, payout_cap_first6: 5000, payout_cap: 5000 }),
  makeFirm(_BULENOX, { planKey: '100k', plan: '100K Master', accountSize: 100000, eval_fee: 255, activation_fee: 0, reset_fee: 153, drawdown_usd: 3000, daily_loss_limit_usd: 2000, profit_target_usd: 6000, first_payout_trading_days: 7, payout_cap_first6: 5000, payout_cap: 5000 }),
  makeFirm(_BULENOX, { planKey: '150k', plan: '150K Master', accountSize: 150000, eval_fee: 355, activation_fee: 0, reset_fee: 213, drawdown_usd: 4500, daily_loss_limit_usd: 2500, profit_target_usd: 9000, first_payout_trading_days: 7, payout_cap_first6: 5000, payout_cap: 5000 }),

  makeFirm(_DAYTRADERS, { planKey: '25k', plan: '25K Trail', accountSize: 25000, eval_fee: 22, monthly_fee: 22, activation_fee: 130, reset_fee: 22, drawdown_usd: 1000, profit_target_usd: 1500, first_payout_trading_days: 7, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_DAYTRADERS, { planKey: '50k', plan: '50K Trail', accountSize: 50000, eval_fee: 38, monthly_fee: 38, activation_fee: 130, reset_fee: 38, drawdown_usd: 2000, profit_target_usd: 3000, first_payout_trading_days: 7, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_DAYTRADERS, { planKey: '100k', plan: '100K Trail', accountSize: 100000, eval_fee: 55, monthly_fee: 55, activation_fee: 130, reset_fee: 55, drawdown_usd: 3000, profit_target_usd: 6000, first_payout_trading_days: 7, payout_cap_first6: null, payout_cap: null }),

  makeFirm(_FN_RAPID, { planKey: '25k_rapid', plan: '25K Rapid', accountSize: 25000, eval_fee: 79, reset_fee: 0, drawdown_usd: 1000, profit_target_usd: 1500, first_payout_trading_days: 7, payout_cap_first6: 2500, payout_cap: 2500 }),
  makeFirm(_FN_RAPID, { planKey: '50k_rapid', plan: '50K Rapid', accountSize: 50000, eval_fee: 129, reset_fee: 0, drawdown_usd: 2000, profit_target_usd: 3000, first_payout_trading_days: 7, payout_cap_first6: 5000, payout_cap: 5000 }),
  makeFirm(_FN_RAPID, { planKey: '100k_rapid', plan: '100K Rapid', accountSize: 100000, eval_fee: 279, reset_fee: 0, drawdown_usd: 2500, profit_target_usd: 5000, first_payout_trading_days: 7, payout_cap_first6: 5000, payout_cap: 5000 }),

  makeFirm(_FN_LEGACY, { planKey: '50k_legacy', plan: '50K Legacy', accountSize: 50000, eval_fee: 129, reset_fee: 0, drawdown_usd: 2000, daily_loss_limit_usd: 1000, profit_target_usd: 2500, first_payout_trading_days: 7, payout_cap_first6: 5000, payout_cap: 5000 }),

  makeFirm(_E2T, { planKey: '50k_gau', plan: '50K Gauntlet', accountSize: 50000, eval_fee: 170, monthly_fee: 170, activation_fee: 149, reset_fee: 100, drawdown_usd: 2000, daily_loss_limit_usd: 1000, profit_target_usd: 3000, first_payout_trading_days: 14, payout_cap_first6: 2000, payout_cap: 2000 }),
  makeFirm(_E2T, { planKey: '100k_gau', plan: '100K Gauntlet', accountSize: 100000, eval_fee: 325, monthly_fee: 325, activation_fee: 149, reset_fee: 150, drawdown_usd: 3000, daily_loss_limit_usd: 2000, profit_target_usd: 6000, first_payout_trading_days: 14, payout_cap_first6: 3000, payout_cap: 3000 }),
  makeFirm(_E2T, { planKey: '150k_gau', plan: '150K Gauntlet', accountSize: 150000, eval_fee: 350, monthly_fee: 350, activation_fee: 149, reset_fee: 175, drawdown_usd: 4500, daily_loss_limit_usd: 3000, profit_target_usd: 9000, first_payout_trading_days: 14, payout_cap_first6: 4500, payout_cap: 4500 }),

  makeFirm(_ETF_1STEP, { planKey: '50k_1step', plan: '50K 1-Step', accountSize: 50000, eval_fee: 197, monthly_fee: 197, reset_fee: 100, drawdown_usd: 2000, profit_target_usd: 3000, first_payout_trading_days: 8, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_ETF_1STEP, { planKey: '100k_1step', plan: '100K 1-Step', accountSize: 100000, eval_fee: 247, monthly_fee: 247, reset_fee: 125, drawdown_usd: 3000, profit_target_usd: 6000, first_payout_trading_days: 8, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_ETF_1STEP, { planKey: '150k_1step', plan: '150K 1-Step', accountSize: 150000, eval_fee: 347, monthly_fee: 347, reset_fee: 175, drawdown_usd: 5000, profit_target_usd: 9000, first_payout_trading_days: 8, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_ETF_1STEP, { planKey: '250k_1step', plan: '250K 1-Step', accountSize: 250000, eval_fee: 597, monthly_fee: 597, reset_fee: 300, drawdown_usd: 6500, profit_target_usd: 15000, first_payout_trading_days: 8, payout_cap_first6: null, payout_cap: null }),

  makeFirm(_ETF_STATIC, { planKey: '25k_static', plan: '25K Static', accountSize: 25000, eval_fee: 277, monthly_fee: 277, reset_fee: 140, drawdown_usd: 750, profit_target_usd: 1750, first_payout_trading_days: 8, payout_cap_first6: null, payout_cap: null }),
  makeFirm(_ETF_STATIC, { planKey: '50k_static', plan: '50K Static', accountSize: 50000, eval_fee: 497, monthly_fee: 497, reset_fee: 250, drawdown_usd: 1500, profit_target_usd: 3500, first_payout_trading_days: 8, payout_cap_first6: null, payout_cap: null }),
];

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

const PROMOS = {
  apex: [{ code: 'EJUGUHWG', discount: '90% off eval + 50% off resets' }, { code: 'FFCLVVEL', discount: '90% off all accounts + 1-Day Pass' }],
  topstep: [{ code: null, discount: '50K for $49/mo (70% off), 100K for $99/mo (69% off), 150K for $149/mo (60% off)' }, { code: 'DASH25', discount: '25% off any account' }],
  tpt: [{ code: 'GOOD', discount: '40% off eval fee — for life' }, { code: 'NOFEE40', discount: '40% off + no activation fee' }],
  tradeify: [{ code: 'LUMI', discount: '30% off all futures accounts' }, { code: 'PIP', discount: '30% off + 40% off 150K challenge' }],
  alpha: [{ code: 'IRD50', discount: '50% off any evaluation' }, { code: 'INVEST', discount: '15% off any Alpha Futures challenge' }],
  lucid: [{ code: 'LUMI', discount: '50% off first 2 challenges' }, { code: 'VIBES', discount: 'Up to 35% off year-round' }],
  mff: [{ code: 'MFFU', discount: '25% off any evaluation' }, { code: 'BEST30', discount: '30% off all plans' }],
  bulenox: [{ code: null, discount: 'Up to 45% off — flash sale rotates weekly' }],
  daytraders: [{ code: null, discount: '30% off first month eval fee' }],
  fundednext: [{ code: 'LUMI', discount: '30% off futures challenges' }],
  e2t: [{ code: null, discount: 'Up to 60% off Gauntlet Mini — seasonal sales' }],
  etf: [{ code: null, discount: 'Up to 80% off evaluations — rotating flash sales' }],
};

// ── v2 Scoring Functions ──

function clamp(val, min, max) { return Math.min(max, Math.max(min, val)); }

function calcTrustReputation(f) {
  const rep = REPUTATION[f.id];
  if (!rep) return 7;
  let s = 15;
  if (rep.trustpilot < 3.5) s -= 4;
  else if (rep.trustpilot < 4.0) s -= 3;
  else if (rep.trustpilot < 4.3) s -= 1;
  if (rep.payout_issues === 'frequent') s -= 6;
  else if (rep.payout_issues === 'some') s -= 3;
  else if (rep.payout_issues === 'rare') s -= 1;
  const age = 2026 - rep.founded;
  if (age <= 2) s -= 5;
  else if (age <= 3) s -= 3;
  else if (age <= 4) s -= 1;
  else if (age >= 10) s += 3;
  else if (age >= 6) s += 1;
  if (rep.community === 'small') s -= 3;
  else if (rep.community === 'growing') s -= 2;
  if (rep.known_issues.length >= 4) s -= 3;
  else if (rep.known_issues.length >= 2) s -= 1;
  if (rep.rule_changes) s -= 2;
  return clamp(s, 0, 15);
}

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
  const burdens = [f.has_consistency_rule, f.has_daily_loss_limit, f.has_scaling_plan, f.multi_phase_rules].filter(Boolean).length;
  if (burdens >= 3) s -= 1;
  return clamp(s, 0, 10);
}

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
  const targetDDRatio = f.profit_target_usd / f.drawdown_usd;
  if (targetDDRatio > 1.8) s -= 2;
  else if (targetDDRatio > 1.5) s -= 1;
  if (f.daily_loss_limit_usd !== null && f.daily_loss_limit_usd <= f.drawdown_usd * 0.5) s -= 1;
  return clamp(s, 0, 18);
}

function calcPayoutSpeed(f) {
  let s = 12;
  if (f.first_payout_trading_days > 10) s -= 3;
  else if (f.first_payout_trading_days >= 6) s -= 2;
  if (f.payout_processing_days > 3) s -= 1;
  if (f.payouts_per_month === 1) s -= 2;
  else if (f.payouts_per_month === 2) s -= 1;
  if (f.has_buffer_zone) s -= 2;
  if (f.activation_fee > 100) s -= 1;
  if (f.has_daily_payouts) s += 1;
  return clamp(s, 0, 12);
}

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
  if (f.has_buffer_zone) s -= 1;
  return clamp(s, 0, 9);
}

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

function calcBeginnerFriendly(f) {
  let s = 9;
  const targetPct = f.profit_target_usd / f.accountSize;
  if (targetPct > 0.06) s -= 2;
  else if (targetPct >= 0.05) s -= 1;
  if (f.no_free_trial) s -= 1;
  if (f.complex_multi_phase) s -= 1;
  if (f.monthly_fee > 150) s -= 2;
  else if (f.monthly_fee >= 100) s -= 1;
  const targetDDRatio = f.profit_target_usd / f.drawdown_usd;
  if (targetDDRatio > 1.8) s -= 1;
  if (f.first_payout_trading_days > 12) s -= 1;
  if (f.activation_fee > 100) s -= 1;
  if (f.can_pass_1day) s += 1;
  if (f.reset_fee > 0 && f.reset_fee < 60) s += 1;
  return clamp(s, 0, 9);
}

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
  if (f.monthly_fee > 200) s -= 2;
  else if (f.monthly_fee > 100) s -= 1;
  if (f.reset_fee > 150) s -= 1;
  return clamp(s, 0, 12);
}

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
    tr: calcTrustReputation(firm), rs: calcRuleSimplicity(firm),
    sv: calcSurvivability(firm), ps: calcPayoutSpeed(firm),
    pc: calcPayoutCeiling(firm), af: calcAlgoFriendly(firm),
    bf: calcBeginnerFriendly(firm), ce: calcCapitalEfficiency(firm),
    sc: calcScalability(firm),
  };
  scores.composite = scores.tr + scores.rs + scores.sv + scores.ps + scores.pc + scores.af + scores.bf + scores.ce + scores.sc;
  return scores;
}

// ── Generate output ──

const lines = [];
const p = (...args) => lines.push(args.join(''));

p('='.repeat(100));
p('BOVYN EXTRACTOR — COMPLETE SCORING DATA FOR REVIEW');
p('Generated: April 3, 2026');
p('Scoring Engine v2 — 9 categories, 0-100 composite');
p('='.repeat(100));

// ── Section 1: Scoring Methodology ──
p('\n');
p('='.repeat(80));
p('SECTION 1: SCORING METHODOLOGY');
p('='.repeat(80));
p('');
p('COMPOSITE = TR(15) + RS(10) + SV(18) + PS(12) + PC(9) + AF(10) + BF(9) + CE(12) + SC(5) = 0-100');
p('');
p('Category          | Max | Weight | Description');
p('-'.repeat(80));
p('Trust & Reputation |  15 |  15%   | Community trust, payout reliability, track record');
p('Rule Simplicity    |  10 |  10%   | How few rules a trader must memorize');
p('Survivability      |  18 |  18%   | How forgiving the drawdown/loss rules are');
p('Payout Speed       |  12 |  12%   | How fast money hits the trader\'s bank');
p('Payout Ceiling     |   9 |   9%   | Max extractable profit per month');
p('Algo Friendly      |  10 |  10%   | Compatibility with automated/bot trading');
p('Beginner Friendly  |   9 |   9%   | Ease of entry for new traders');
p('Capital Efficiency |  12 |  12%   | Cost-to-funding ratio + ongoing burn');
p('Scalability        |   5 |   5%   | Ability to run multiple accounts / grow');

p('\n\nTRUST & REPUTATION v2 FORMULA (max 15):');
p('  Start at 15');
p('  Trustpilot < 3.5: -4 | < 4.0: -3 | < 4.3: -1');
p('  Payout issues frequent: -6 | some: -3 | rare: -1');
p('  Age <=2yr: -5 | <=3yr: -3 | <=4yr: -1 | >=8yr: +1');
p('  Community small: -3 | growing: -2');
p('  Known issues >=4: -3 | >=2: -1');
p('  Rule changes: -2');

p('\n\nRULE SIMPLICITY v2 FORMULA (max 10):');
p('  Start at 10');
p('  Consistency rule (>=50%): -1 | (>=35%): -1 | (other): -2');
p('  Daily loss limit: -1 | Scaling plan: -1 | News restricted: -1');
p('  Multi-phase rules: -1 | Min days > 5: -1 | No overnight: -1');
p('  Combo penalty: 3+ of {consistency, DLL, scaling, multi-phase}: -1');

p('\n\nSURVIVABILITY v2 FORMULA (max 18):');
p('  Start at 18');
p('  Trailing intraday: -4 | Trailing EOD: -2 | Static: 0');
p('  DD% <=3%: -2 | <=4%: -1');
p('  DLL (normalized to 50K) < $1500: -2 | <= $2000: -1');
p('  Drawdown never locks: -2 | Locks at target: +2');
p('  Target/DD ratio > 1.8: -2 | > 1.5: -1');
p('  DLL <= 50% of total DD: -1 (compression penalty)');

p('\n\nPAYOUT SPEED v2 FORMULA (max 12):');
p('  Start at 12');
p('  First payout > 10 days: -3 | >= 6 days: -2');
p('  Processing > 3 days: -1');
p('  Payouts/month = 1: -2 | = 2: -1');
p('  Buffer zone: -2 | Activation > $100: -1 | Daily payouts: +1');

p('\n\nPAYOUT CEILING v2 FORMULA (max 9):');
p('  Start at 9');
p('  Cap < $2K: -3 | <= $4K: -2 | <= $10K: -1 | null(uncapped): 0');
p('  Split < 80%: -2 | < 90%: -1');
p('  First $X at 100% >= $10K: +2');
p('  Buffer zone: -1');

p('\n\nALGO FRIENDLY v2 FORMULA (max 10):');
p('  Start at 10');
p('  Bots banned: -4 | Semi-auto only: -2 | Copy restricted: -2');
p('  No API: -2 | Manual journal: -1 | News blackout: -1');
p('  Full auto allowed: +2');

p('\n\nBEGINNER FRIENDLY v2 FORMULA (max 9):');
p('  Start at 9');
p('  Target > 6%: -2 | >= 5%: -1');
p('  No free trial: -1 | Complex multi-phase: -1');
p('  Monthly fee > $150: -2 | >= $100: -1');
p('  Target/DD > 1.8: -1 | First payout > 12 days: -1 | Activation > $100: -1');
p('  Can pass in 1 day: +1 | Reset fee $1-59: +1');

p('\n\nCAPITAL EFFICIENCY v2 FORMULA (max 12):');
p('  Start at 12');
p('  Total cost (eval+activation) > $400: -4 | > $300: -3 | >= $200: -2 | >= $100: -1');
p('  Monthly recurring funded: -2 | Hidden fees: -1 | All fees included: +2');
p('  Monthly fee > $200: -2 | > $100: -1');
p('  Reset fee > $150: -1');

p('\n\nSCALABILITY FORMULA (max 5, unchanged):');
p('  Start at 5');
p('  Max accounts <= 3: -2 | <= 5: -1');
p('  No copy trade: -1 | Max size < $150K: -1');
p('  Max accounts >= 10: +1');


// ── Section 2: Reputation Data ──
p('\n\n');
p('='.repeat(80));
p('SECTION 2: REPUTATION DATA (All 12 Firms)');
p('='.repeat(80));

for (const [id, rep] of Object.entries(REPUTATION)) {
  const age = 2026 - rep.founded;
  p('\n--- ', id.toUpperCase(), ' ---');
  p('  Trustpilot: ', rep.trustpilot, '/5.0');
  p('  Founded: ', rep.founded, ' (', age, ' years old)');
  p('  Payout Issues: ', rep.payout_issues);
  p('  Rule Changes: ', rep.rule_changes ? 'YES' : 'No');
  p('  Community Size: ', rep.community);
  p('  Known Issues:');
  rep.known_issues.forEach((issue, i) => p('    ', i + 1, '. ', issue));
  p('  >> TRUST SCORE: ', calcTrustReputation({ id }), '/15');
}


// ── Section 3: All Accounts — Complete Data + Scores ──
p('\n\n');
p('='.repeat(80));
p('SECTION 3: ALL ACCOUNTS — DATA + SCORES (', FIRMS.length, ' accounts)');
p('='.repeat(80));

// Group by firm
const grouped = {};
FIRMS.forEach(f => {
  if (!grouped[f.id]) grouped[f.id] = [];
  grouped[f.id].push(f);
});

for (const [firmId, accounts] of Object.entries(grouped)) {
  const rep = REPUTATION[firmId];
  p('\n');
  p('━'.repeat(80));
  p('  ', accounts[0].name.toUpperCase(), ' (', firmId, ')');
  p('━'.repeat(80));

  // Firm-level rules
  const sample = accounts[0];
  p('\n  FIRM-LEVEL RULES:');
  p('    Consistency Rule: ', sample.has_consistency_rule ? `YES (${sample.consistency_pct}%)` : 'No');
  p('    Daily Loss Limit: ', sample.has_daily_loss_limit ? 'YES' : 'No');
  p('    Scaling Plan: ', sample.has_scaling_plan ? 'YES' : 'No');
  p('    News Restricted: ', sample.news_restricted ? 'YES' : 'No');
  p('    Multi-Phase Rules: ', sample.multi_phase_rules ? 'YES' : 'No');
  p('    Min Trading Days: ', sample.min_trading_days);
  p('    No Overnight: ', sample.no_overnight ? 'YES' : 'No');
  p('    Drawdown Type: ', sample.drawdown_type);
  p('    DD Locks at Target: ', sample.drawdown_locks_at_target ? 'YES' : 'No');
  p('    DD Never Locks: ', sample.drawdown_never_locks ? 'YES' : 'No');
  p('    Profit Split: ', (sample.profit_split * 100), '%');
  p('    First $X at 100%: $', sample.first_x_at_100pct);
  p('    Payouts/Month: ', sample.payouts_per_month);
  p('    Processing Days: ', sample.payout_processing_days);
  p('    Daily Payouts: ', sample.has_daily_payouts ? 'YES' : 'No');
  p('    Buffer Zone: ', sample.has_buffer_zone ? 'YES' : 'No');
  p('    Monthly Recurring: ', sample.monthly_recurring_funded ? 'YES' : 'No');
  p('    All Fees Included: ', sample.all_fees_included ? 'YES' : 'No');
  p('    Max Funded Accounts: ', sample.max_funded_accounts);
  p('    Max Account Size: $', sample.max_account_size.toLocaleString());
  p('');
  p('  AUTOMATION:');
  p('    Bots Banned: ', sample.bots_banned ? 'YES' : 'No');
  p('    Semi-Auto Only: ', sample.semi_auto_only ? 'YES' : 'No');
  p('    Copy Restricted: ', sample.copy_restricted ? 'YES' : 'No');
  p('    No API/Webhook: ', sample.no_api ? 'YES' : 'No');
  p('    News Blackout: ', sample.news_blackout ? 'YES' : 'No');
  p('    Full Auto Allowed: ', sample.full_auto_allowed ? 'YES' : 'No');

  // Promos
  if (PROMOS[firmId]) {
    p('');
    p('  PROMOS (Apr 2026):');
    PROMOS[firmId].forEach(pr => {
      p('    ', pr.code ? `Code: ${pr.code}` : '(no code)', ' — ', pr.discount);
    });
  }

  // Each account
  p('\n  ACCOUNTS:');
  p('  ', '-'.repeat(76));

  accounts.forEach(f => {
    const scores = calcAllScores(f);
    const ddPct = ((f.drawdown_usd / f.accountSize) * 100).toFixed(1);
    const targetPct = ((f.profit_target_usd / f.accountSize) * 100).toFixed(1);

    p('\n  [', f.plan, '] — $', f.accountSize.toLocaleString());
    p('    Eval Fee: $', f.eval_fee);
    if (f.monthly_fee) p('    Monthly Fee: $', f.monthly_fee);
    if (f.activation_fee) p('    Activation Fee: $', f.activation_fee);
    if (f.reset_fee) p('    Reset Fee: $', f.reset_fee);
    p('    Total Entry Cost: $', f.eval_fee + (f.activation_fee || 0));
    p('    Drawdown: $', f.drawdown_usd, ' (', ddPct, '%) — ', f.drawdown_type);
    if (f.daily_loss_limit_usd !== null) p('    Daily Loss Limit: $', f.daily_loss_limit_usd);
    p('    Profit Target: $', f.profit_target_usd, ' (', targetPct, '%)');
    if (f.buffer_zone_usd) p('    Buffer Zone: $', f.buffer_zone_usd);
    p('    First Payout: ', f.first_payout_trading_days, ' trading days');
    p('    Payout Cap: ', f.payout_cap !== null ? `$${f.payout_cap}` : 'UNCAPPED');

    p('');
    p('    SCORES:');
    p('      TR(Trust):     ', scores.tr, '/15');
    p('      RS(Rules):     ', scores.rs, '/10');
    p('      SV(Survive):   ', scores.sv, '/18');
    p('      PS(PaySpeed):  ', scores.ps, '/12');
    p('      PC(PayCeil):   ', scores.pc, '/9');
    p('      AF(Algo):      ', scores.af, '/10');
    p('      BF(Beginner):  ', scores.bf, '/9');
    p('      CE(CostEff):   ', scores.ce, '/12');
    p('      SC(Scale):     ', scores.sc, '/5');
    p('      COMPOSITE:     ', scores.composite, '/100');
  });
}


// ── Section 4: Rankings ──
p('\n\n');
p('='.repeat(80));
p('SECTION 4: RANKINGS BY COMPOSITE SCORE');
p('='.repeat(80));

// Rank all accounts
const allScored = FIRMS.map(f => ({ ...f, scores: calcAllScores(f) }));
allScored.sort((a, b) => b.scores.composite - a.scores.composite);

p('\nALL ACCOUNTS RANKED (', allScored.length, ' total):');
p('');
p('Rank | Firm                  | Plan              | Size     | Composite | TR RS SV PS PC AF BF CE SC');
p('-'.repeat(110));

allScored.forEach((f, i) => {
  const s = f.scores;
  const rank = String(i + 1).padStart(3);
  const firm = f.name.padEnd(22).slice(0, 22);
  const plan = f.plan.padEnd(18).slice(0, 18);
  const size = ('$' + f.accountSize.toLocaleString()).padStart(9);
  const comp = String(s.composite).padStart(4);
  p(`${rank}  | ${firm}| ${plan}| ${size} |  ${comp}     | ${s.tr}  ${s.rs}  ${s.sv}  ${s.ps}  ${s.pc}  ${s.af}  ${s.bf}  ${s.ce}  ${s.sc}`);
});


// ── Section 5: Best per firm at 50K ──
p('\n\n');
p('='.repeat(80));
p('SECTION 5: BEST 50K ACCOUNT PER FIRM (Reference Comparison)');
p('='.repeat(80));

const best50k = {};
FIRMS.filter(f => f.accountSize === 50000).forEach(f => {
  const scores = calcAllScores(f);
  if (!best50k[f.id] || scores.composite > best50k[f.id].scores.composite) {
    best50k[f.id] = { ...f, scores };
  }
});

const sorted50k = Object.values(best50k).sort((a, b) => b.scores.composite - a.scores.composite);

p('\nFirm                  | Plan              | Eval$  | DD$    | Target$ | Split | Composite | TR RS SV PS PC AF BF CE SC');
p('-'.repeat(130));

sorted50k.forEach(f => {
  const s = f.scores;
  const firm = f.name.padEnd(22).slice(0, 22);
  const plan = f.plan.padEnd(18).slice(0, 18);
  const eval$ = ('$' + f.eval_fee).padStart(6);
  const dd = ('$' + f.drawdown_usd).padStart(6);
  const tgt = ('$' + f.profit_target_usd).padStart(7);
  const split = ((f.profit_split * 100) + '%').padStart(5);
  const comp = String(s.composite).padStart(4);
  p(`${firm}| ${plan}| ${eval$} | ${dd} | ${tgt} | ${split} |  ${comp}     | ${s.tr}  ${s.rs}  ${s.sv}  ${s.ps}  ${s.pc}  ${s.af}  ${s.bf}  ${s.ce}  ${s.sc}`);
});


// ── Section 6: CSV Export ──
p('\n\n');
p('='.repeat(80));
p('SECTION 6: CSV DATA (paste into spreadsheet)');
p('='.repeat(80));
p('');
p('Firm,Plan,Account Size,Eval Fee,Monthly Fee,Activation Fee,Reset Fee,Drawdown $,Drawdown %,Drawdown Type,Daily Loss Limit,Profit Target $,Profit Target %,Profit Split,First $ at 100%,Payouts/Month,Processing Days,First Payout Days,Payout Cap,Buffer Zone,Consistency Rule,Consistency %,Daily Loss Limit Rule,Scaling Plan,News Restricted,Multi-Phase,Min Days,No Overnight,Bots Banned,Semi-Auto Only,Copy Restricted,No API,News Blackout,Full Auto,Monthly Recurring,All Fees Incl,Max Accounts,Max Size,TR,RS,SV,PS,PC,AF,BF,CE,SC,COMPOSITE');

FIRMS.forEach(f => {
  const s = calcAllScores(f);
  const ddPct = ((f.drawdown_usd / f.accountSize) * 100).toFixed(1);
  const tgtPct = ((f.profit_target_usd / f.accountSize) * 100).toFixed(1);
  const row = [
    f.name, f.plan, f.accountSize, f.eval_fee, f.monthly_fee || 0, f.activation_fee || 0, f.reset_fee || 0,
    f.drawdown_usd, ddPct, f.drawdown_type, f.daily_loss_limit_usd !== null ? f.daily_loss_limit_usd : '',
    f.profit_target_usd, tgtPct, (f.profit_split * 100) + '%', f.first_x_at_100pct,
    f.payouts_per_month, f.payout_processing_days, f.first_payout_trading_days,
    f.payout_cap !== null ? f.payout_cap : 'UNCAPPED', f.buffer_zone_usd || 0,
    f.has_consistency_rule ? 'Y' : 'N', f.consistency_pct || 0,
    f.has_daily_loss_limit ? 'Y' : 'N', f.has_scaling_plan ? 'Y' : 'N',
    f.news_restricted ? 'Y' : 'N', f.multi_phase_rules ? 'Y' : 'N',
    f.min_trading_days, f.no_overnight ? 'Y' : 'N',
    f.bots_banned ? 'Y' : 'N', f.semi_auto_only ? 'Y' : 'N',
    f.copy_restricted ? 'Y' : 'N', f.no_api ? 'Y' : 'N',
    f.news_blackout ? 'Y' : 'N', f.full_auto_allowed ? 'Y' : 'N',
    f.monthly_recurring_funded ? 'Y' : 'N', f.all_fees_included ? 'Y' : 'N',
    f.max_funded_accounts, f.max_account_size,
    s.tr, s.rs, s.sv, s.ps, s.pc, s.af, s.bf, s.ce, s.sc, s.composite,
  ];
  p(row.join(','));
});

p('\n\n');
p('='.repeat(80));
p('END OF REVIEW DOCUMENT');
p('='.repeat(80));

// Write output
const fs = require('fs');
const output = lines.join('\n');
fs.writeFileSync('C:\\Users\\gm4pr\\bovyn-extractor\\BOVYN_Review_Data.txt', output, 'utf-8');
console.log('Written to BOVYN_Review_Data.txt (' + lines.length + ' lines)');
