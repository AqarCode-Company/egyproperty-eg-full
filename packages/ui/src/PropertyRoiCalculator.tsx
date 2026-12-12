'use client';

import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Calculator, RotateCcw, TrendingUp } from 'lucide-react';
import { formatCurrency } from '@egy-property/config';
import type { CurrencyCode, Locale, Property } from '@egy-property/types';
import { EGY_SPRING } from './MotionPrimitives';
import { cn } from './cn';

export interface PropertyRoiCalculatorProps {
  property: Property;
  locale: Locale;
  currency?: CurrencyCode;
  egpPerUsd?: number;
  className?: string;
}

type FinancingMode = 'developer' | 'mortgage';

export function PropertyRoiCalculator({
  property,
  locale,
  currency = 'EGP',
  egpPerUsd,
  className,
}: PropertyRoiCalculatorProps) {
  const isAr = locale === 'ar';
  const reduced = useReducedMotion();

  const defaultDownPct = property.paymentPlan.downPaymentPercent || 10;
  const defaultDevYears = property.paymentPlan.installmentYears || 8;
  const defaultYieldPct = property.type === 'chalet' ? 8.5 : property.type === 'penthouse' ? 7.8 : 7.2;

  const [mode, setMode] = useState<FinancingMode>('developer');
  const [downPct, setDownPct] = useState<number>(defaultDownPct);
  const [devYears, setDevYears] = useState<number>(defaultDevYears);
  const [mortgageYears, setMortgageYears] = useState<number>(15);
  const [interestRatePct, setInterestRatePct] = useState<number>(14.5);
  const [grossYieldPct, setGrossYieldPct] = useState<number>(defaultYieldPct);
  const [appreciationPct, setAppreciationPct] = useState<number>(12);
  const [holdingYears, setHoldingYears] = useState<number>(5);

  const isModified =
    mode !== 'developer' ||
    downPct !== defaultDownPct ||
    devYears !== defaultDevYears ||
    mortgageYears !== 15 ||
    interestRatePct !== 14.5 ||
    grossYieldPct !== defaultYieldPct ||
    appreciationPct !== 12 ||
    holdingYears !== 5;

  const resetDefaults = () => {
    setMode('developer');
    setDownPct(defaultDownPct);
    setDevYears(defaultDevYears);
    setMortgageYears(15);
    setInterestRatePct(14.5);
    setGrossYieldPct(defaultYieldPct);
    setAppreciationPct(12);
    setHoldingYears(5);
  };

  const metrics = useMemo(() => {
    const price = property.priceEgp;
    const downPaymentEgp = Math.round((price * downPct) / 100);
    const financedPrincipalEgp = Math.max(0, price - downPaymentEgp);

    let monthlyPaymentEgp = 0;
    let quarterlyPaymentEgp = 0;
    let totalInterestEgp = 0;

    if (mode === 'developer') {
      const months = Math.max(1, devYears * 12);
      const quarters = Math.max(1, devYears * 4);
      monthlyPaymentEgp = Math.round(financedPrincipalEgp / months);
      quarterlyPaymentEgp = Math.round(financedPrincipalEgp / quarters);
      totalInterestEgp = 0;
    } else {
      const n = Math.max(1, mortgageYears * 12);
      const r = interestRatePct / 100 / 12;
      if (r === 0) {
        monthlyPaymentEgp = Math.round(financedPrincipalEgp / n);
      } else {
        const factor = Math.pow(1 + r, n);
        monthlyPaymentEgp = Math.round((financedPrincipalEgp * (r * factor)) / (factor - 1));
      }
      quarterlyPaymentEgp = monthlyPaymentEgp * 3;
      totalInterestEgp = Math.max(0, monthlyPaymentEgp * n - financedPrincipalEgp);
    }

    // Net rental yield deducts 8% maintenance / facility management allowance
    const annualGrossRentEgp = price * (grossYieldPct / 100);
    const annualNetRentEgp = Math.round(annualGrossRentEgp * 0.92);
    const monthlyNetRentEgp = Math.round(annualNetRentEgp / 12);
    const netYieldPct = Number(((annualNetRentEgp / price) * 100).toFixed(1));

    // Projected value with compounding appreciation & cumulative net rent (growing at half appreciation)
    const projectedExitValueEgp = Math.round(
      price * Math.pow(1 + appreciationPct / 100, holdingYears)
    );
    const capitalGainEgp = projectedExitValueEgp - price;
    let cumulativeNetRentEgp = 0;
    for (let yr = 0; yr < holdingYears; yr += 1) {
      cumulativeNetRentEgp += annualNetRentEgp * Math.pow(1 + appreciationPct / 200, yr);
    }
    cumulativeNetRentEgp = Math.round(cumulativeNetRentEgp);

    const totalNetReturnEgp = capitalGainEgp + cumulativeNetRentEgp - totalInterestEgp * (holdingYears / (mode === 'mortgage' ? mortgageYears : devYears));
    const totalRoiOnPricePct = Number(((totalNetReturnEgp / price) * 100).toFixed(1));
    const annualCashOnCashPct = Number(
      ((annualNetRentEgp / Math.max(1, downPaymentEgp)) * 100).toFixed(1)
    );

    const barTotal = Math.max(1, downPaymentEgp + financedPrincipalEgp + Math.max(0, capitalGainEgp));
    const downBarPct = Math.round((downPaymentEgp / barTotal) * 100);
    const principalBarPct = Math.round((financedPrincipalEgp / barTotal) * 100);
    const gainBarPct = Math.max(0, 100 - downBarPct - principalBarPct);

    return {
      downPaymentEgp,
      financedPrincipalEgp,
      monthlyPaymentEgp,
      quarterlyPaymentEgp,
      totalInterestEgp,
      annualNetRentEgp,
      monthlyNetRentEgp,
      netYieldPct,
      projectedExitValueEgp,
      capitalGainEgp,
      cumulativeNetRentEgp,
      totalRoiOnPricePct,
      annualCashOnCashPct,
      downBarPct,
      principalBarPct,
      gainBarPct,
    };
  }, [
    appreciationPct,
    devYears,
    downPct,
    grossYieldPct,
    holdingYears,
    interestRatePct,
    mode,
    mortgageYears,
    property.priceEgp,
  ]);

  const effectiveTermYears = mode === 'developer' ? devYears : mortgageYears;

  return (
    <div
      className={cn(
        'rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 space-y-6',
        className
      )}
    >
      {/* Header + Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 dark:border-zinc-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-700/20 bg-amber-700/10 text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-400">
            <Calculator className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold tracking-tight text-stone-900 dark:text-stone-100">
              {isAr ? 'حاسبة التمويل العقاري والعائد الاستثماري' : 'Mortgage & Investment ROI Calculator'}
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              {isAr
                ? 'قارن خطة المطور بدون فوائد أو التمويل البنكي وتوقعات العائد السنوي'
                : 'Simulate developer installments or bank mortgage terms alongside rental yield & capital appreciation'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <div className="inline-flex rounded-lg border border-stone-200 dark:border-zinc-800 bg-stone-100/80 dark:bg-zinc-950 p-1">
            {(
              [
                { id: 'developer', label: isAr ? 'خطة المطور (٠٪)' : 'Developer Plan' },
                { id: 'mortgage', label: isAr ? 'تمويل عقاري' : 'Bank Mortgage' },
              ] as const
            ).map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={cn(
                    'relative rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                    active
                      ? 'text-white dark:text-zinc-950'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`calc-mode-pill-${property.id}`}
                      transition={reduced ? { duration: 0 } : EGY_SPRING}
                      className="absolute inset-0 rounded-md bg-stone-900 dark:bg-amber-600"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {isModified && (
            <button
              type="button"
              onClick={resetDefaults}
              title={isAr ? 'إعادة ضبط القيم الرسمية' : 'Reset to official plan'}
              aria-label={isAr ? 'إعادة ضبط القيم الرسمية' : 'Reset to official plan'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 dark:border-zinc-800 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Controls Grid: Financing (Left) + Investment Assumptions (Right) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Financing Controls */}
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
            {isAr ? 'هيكل التمويل والسداد' : 'Financing Structure'}
          </p>

          <div>
            <div className="flex justify-between text-xs text-stone-600 dark:text-stone-400 mb-1.5">
              <span>{isAr ? 'نسبة المقدم' : 'Down Payment'}</span>
              <span className="font-mono font-semibold tabular-nums text-stone-900 dark:text-stone-100">
                {downPct}% · {formatCurrency(metrics.downPaymentEgp, currency, locale, egpPerUsd)}
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={50}
              step={5}
              value={downPct}
              onChange={(e) => setDownPct(Number(e.target.value))}
              className="w-full accent-amber-700 dark:accent-amber-500 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-stone-600 dark:text-stone-400 mb-1.5">
              <span>{isAr ? 'مدة السداد' : 'Repayment Term'}</span>
              <span className="font-mono font-semibold tabular-nums text-stone-900 dark:text-stone-100">
                {effectiveTermYears} {isAr ? 'سنوات' : 'Years'}
              </span>
            </div>
            {mode === 'developer' ? (
              <input
                type="range"
                min={3}
                max={10}
                step={1}
                value={devYears}
                onChange={(e) => setDevYears(Number(e.target.value))}
                className="w-full accent-amber-700 dark:accent-amber-500 cursor-pointer"
              />
            ) : (
              <input
                type="range"
                min={5}
                max={25}
                step={1}
                value={mortgageYears}
                onChange={(e) => setMortgageYears(Number(e.target.value))}
                className="w-full accent-amber-700 dark:accent-amber-500 cursor-pointer"
              />
            )}
          </div>

          {mode === 'mortgage' && (
            <div>
              <div className="flex justify-between text-xs text-stone-600 dark:text-stone-400 mb-1.5">
                <span>{isAr ? 'معدل الفائدة السنوي' : 'Annual Interest Rate'}</span>
                <span className="font-mono font-semibold tabular-nums text-stone-900 dark:text-stone-100">
                  {interestRatePct.toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min={8}
                max={24}
                step={0.5}
                value={interestRatePct}
                onChange={(e) => setInterestRatePct(Number(e.target.value))}
                className="w-full accent-amber-700 dark:accent-amber-500 cursor-pointer"
              />
            </div>
          )}
        </div>

        {/* ROI Controls */}
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5 text-amber-700 dark:text-amber-400" />
            {isAr ? 'توقعات العائد الاستثماري' : 'Investment Return Drivers'}
          </p>

          <div>
            <div className="flex justify-between text-xs text-stone-600 dark:text-stone-400 mb-1.5">
              <span>{isAr ? 'العائد الإيجاري السنوي الإجمالي' : 'Gross Annual Rental Yield'}</span>
              <span className="font-mono font-semibold tabular-nums text-stone-900 dark:text-stone-100">
                {grossYieldPct.toFixed(1)}%
              </span>
            </div>
            <input
              type="range"
              min={4}
              max={12}
              step={0.5}
              value={grossYieldPct}
              onChange={(e) => setGrossYieldPct(Number(e.target.value))}
              className="w-full accent-amber-700 dark:accent-amber-500 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-stone-600 dark:text-stone-400 mb-1.5">
              <span>{isAr ? 'نمو قيمة العقار سنوياً' : 'Annual Capital Appreciation'}</span>
              <span className="font-mono font-semibold tabular-nums text-stone-900 dark:text-stone-100">
                {appreciationPct}%
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={22}
              step={1}
              value={appreciationPct}
              onChange={(e) => setAppreciationPct(Number(e.target.value))}
              className="w-full accent-amber-700 dark:accent-amber-500 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-stone-600 dark:text-stone-400 mb-1.5">
              <span>{isAr ? 'فترة الاستثمار المستهدفة' : 'Holding Horizon'}</span>
              <span className="font-mono font-semibold tabular-nums text-stone-900 dark:text-stone-100">
                {holdingYears} {isAr ? 'سنوات' : 'Years'}
              </span>
            </div>
            <input
              type="range"
              min={3}
              max={10}
              step={1}
              value={holdingYears}
              onChange={(e) => setHoldingYears(Number(e.target.value))}
              className="w-full accent-amber-700 dark:accent-amber-500 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Live Calculated KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1 tabular-nums">
        <div className="rounded-xl bg-stone-50 dark:bg-zinc-950 p-4 border border-stone-200/80 dark:border-zinc-800">
          <span className="text-[11px] text-stone-500 dark:text-stone-400">
            {mode === 'developer'
              ? isAr
                ? 'القسط الربع سنوي'
                : 'Quarterly Installment'
              : isAr
                ? 'القسط الشهري للتمويل'
                : 'Monthly Mortgage'}
          </span>
          <p className="mt-1 font-mono text-base sm:text-lg font-semibold text-stone-900 dark:text-stone-100">
            {formatCurrency(
              mode === 'developer' ? metrics.quarterlyPaymentEgp : metrics.monthlyPaymentEgp,
              currency,
              locale,
              egpPerUsd
            )}
          </p>
          <span className="mt-0.5 block text-[11px] font-mono text-stone-500">
            {mode === 'developer'
              ? `${formatCurrency(metrics.monthlyPaymentEgp, currency, locale, egpPerUsd)} / ${isAr ? 'شهر' : 'mo'}`
              : `${isAr ? 'فائدة كلية:' : 'Interest:'} ${formatCurrency(metrics.totalInterestEgp, currency, locale, egpPerUsd)}`}
          </span>
        </div>

        <div className="rounded-xl bg-stone-50 dark:bg-zinc-950 p-4 border border-stone-200/80 dark:border-zinc-800">
          <span className="text-[11px] text-stone-500 dark:text-stone-400">
            {isAr ? 'صافي الإيجار الشهري' : 'Est. Net Monthly Rent'}
          </span>
          <p className="mt-1 font-mono text-base sm:text-lg font-semibold text-stone-900 dark:text-stone-100">
            {formatCurrency(metrics.monthlyNetRentEgp, currency, locale, egpPerUsd)}
          </p>
          <span className="mt-0.5 block text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
            {metrics.netYieldPct}% {isAr ? 'عائد صافي' : 'Net Yield'}
          </span>
        </div>

        <div className="rounded-xl bg-stone-50 dark:bg-zinc-950 p-4 border border-stone-200/80 dark:border-zinc-800">
          <span className="text-[11px] text-stone-500 dark:text-stone-400">
            {isAr ? `القيمة المتوقعة (${holdingYears} سنوات)` : `Projected Value (${holdingYears}Y)`}
          </span>
          <p className="mt-1 font-mono text-base sm:text-lg font-semibold text-stone-900 dark:text-stone-100">
            {formatCurrency(metrics.projectedExitValueEgp, currency, locale, egpPerUsd)}
          </p>
          <span className="mt-0.5 block text-[11px] font-mono text-amber-800 dark:text-amber-400">
            +{formatCurrency(metrics.capitalGainEgp, currency, locale, egpPerUsd)}
          </span>
        </div>

        <div className="rounded-xl bg-stone-50 dark:bg-zinc-950 p-4 border border-stone-200/80 dark:border-zinc-800">
          <span className="text-[11px] text-stone-500 dark:text-stone-400">
            {isAr ? `إجمالي العائد (${holdingYears} سنوات)` : `${holdingYears}-Year Net ROI`}
          </span>
          <p className="mt-1 font-mono text-base sm:text-lg font-semibold text-emerald-700 dark:text-emerald-400">
            {metrics.totalRoiOnPricePct > 0 ? `+${metrics.totalRoiOnPricePct}%` : `${metrics.totalRoiOnPricePct}%`}
          </p>
          <span className="mt-0.5 block text-[11px] font-mono text-stone-500">
            {metrics.annualCashOnCashPct}% {isAr ? 'عائد نقدي سنوي' : 'Yr-1 Cash-on-Cash'}
          </span>
        </div>
      </div>

      {/* Capital Allocation & Equity Growth Bar */}
      <div className="space-y-2.5 border-t border-stone-100 dark:border-zinc-800 pt-4">
        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-zinc-800">
          <div
            style={{ width: `${metrics.downBarPct}%` }}
            className="h-full bg-[#041E3B] dark:bg-stone-200 transition-all duration-300"
          />
          <div
            style={{ width: `${metrics.principalBarPct}%` }}
            className="h-full bg-amber-700 dark:bg-amber-500 transition-all duration-300"
          />
          <div
            style={{ width: `${metrics.gainBarPct}%` }}
            className="h-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-300"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-stone-600 dark:text-stone-400 tabular-nums">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-[#041E3B] dark:bg-stone-200" />
              {isAr ? 'المقدم:' : 'Down Payment:'}{' '}
              <strong className="font-mono text-stone-900 dark:text-stone-100">
                {formatCurrency(metrics.downPaymentEgp, currency, locale, egpPerUsd)}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-amber-700 dark:bg-amber-500" />
              {isAr ? 'الممول:' : 'Financed:'}{' '}
              <strong className="font-mono text-stone-900 dark:text-stone-100">
                {formatCurrency(metrics.financedPrincipalEgp, currency, locale, egpPerUsd)}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-emerald-600 dark:bg-emerald-500" />
              {isAr ? 'نمو رأس المال:' : 'Capital Gain:'}{' '}
              <strong className="font-mono text-stone-900 dark:text-stone-100">
                {formatCurrency(metrics.capitalGainEgp, currency, locale, egpPerUsd)}
              </strong>
            </span>
          </div>
          <span className="text-[11px] text-stone-400 dark:text-stone-500">
            {isAr
              ? '* تقديرات استرشادية بعد خصم ٨٪ للصيانة والتشغيل'
              : '* Indicative advisory model net of 8% facility allowance'}
          </span>
        </div>
      </div>
    </div>
  );
}
