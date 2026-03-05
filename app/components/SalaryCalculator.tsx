"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calculator,
  Moon,
  Sun,
  Home,
  Calendar,
  UserCheck,
  DollarSign,
  TrendingUp,
  ChevronDown,
  RefreshCw,
  Briefcase,
  Coffee,
  AlertCircle,
  CheckCircle,
  Palmtree,
} from "lucide-react";
import Image from "next/image";

const DAYS_OF_WEEK = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

type EmployeeType = "permanent" | "probation";
type ShiftType = "night" | "day";

interface FormData {
  employeeName: string;
  salary: string;
  month: string;
  year: string;
  shiftType: ShiftType;
  employeeType: EmployeeType;
  offDays: string[];
  workFromHomeDays: string;
  officeDutyDays: string;
  paidLeaveDays: string;
  lwpDays: string;
  holidayOfficeDays: string;
  totalOffDayCount: string;
  totalHolidayDays: string;
}

interface SalaryBreakdown {
  basicSalary: number;
  perDaySalary: number;
  nightAllowance: number;
  holidayNightAllowance: number;
  totalNightAllowance: number;
  mealAllowance: number;
  holidayBonus: number;
  insuranceDeduction: number;
  lwpDeduction: number;
  netSalary: number;
  daysInMonth: number;
  workingDays: number;
  actualWorkDays: number;
  officeDutyDays: number;
  wfhDays: number;
  paidLeaveDays: number;
  lwpDays: number;
  holidayOfficeDays: number;
  totalOffDays: number;
  totalHolidayDays: number;
  perDayNightAllowance: number;
}

function getDaysInMonth(month: number, year: number): number {
  return new Date(year, month, 0).getDate();
}

function calculateSalary(form: FormData): SalaryBreakdown | null {
  const salary = parseFloat(form.salary);
  const month = parseInt(form.month);
  const year = parseInt(form.year);
  const wfhDays = parseInt(form.workFromHomeDays) || 0;
  const officeDutyDays = parseInt(form.officeDutyDays) || 0;
  const paidLeaveDays = parseInt(form.paidLeaveDays) || 0;
  const lwpDays = parseInt(form.lwpDays) || 0;
  const holidayOfficeDays = parseInt(form.holidayOfficeDays) || 0;
  const totalOffDays = parseInt(form.totalOffDayCount) || 0;
  const totalHolidayDays = parseInt(form.totalHolidayDays) || 0;

    if (!salary || !month || !year) return null;

    const daysInMonth = getDaysInMonth(month, year);
    const perDaySalary = salary / daysInMonth;
    const basicSalary = salary / 2;

    // Night allowance = 20% of total basic salary (flat, for night shift only)
    // Per-day night allowance used only for LWP/absent deduction
    const totalNightAllowance = form.shiftType === "night" ? basicSalary * 0.2 : 0;
    const perDayNightAllowance = form.shiftType === "night" ? totalNightAllowance / daysInMonth : 0;

    // Night allowance deducted for LWP + absent days only
    // Holiday: gets night allowance (included in flat total) — no meal
    // WFH, paid leave: NO night allowance deducted (they still count in total)
    // nightAllowance and holidayNightAllowance are just for display breakdown
    const nightAllowanceForOfficeDays = perDayNightAllowance * officeDutyDays;
    const nightAllowanceForHolidays = perDayNightAllowance * totalHolidayDays;

    // LWP deduction: per-day salary + per-day night allowance (night shift)
    const lwpDeduction = lwpDays * (perDaySalary + perDayNightAllowance);

    // Meal allowance: ৳100/day — only office duty days (not WFH, not holiday, not LWP, not off days)
    const mealAllowance = officeDutyDays * 100;

    // Holiday office bonus: +1 extra day salary per holiday worked
    const holidayBonus = holidayOfficeDays * perDaySalary;

    // Insurance: 1% of total salary, only permanent
    const insuranceDeduction = form.employeeType === "permanent" ? salary * 0.01 : 0;

    // Net salary = base salary + flat night allowance + meal + holiday bonus - LWP - insurance
    const netSalary =
      salary -
      lwpDeduction +
      totalNightAllowance +
      mealAllowance +
      holidayBonus -
      insuranceDeduction;

  const workingDays = daysInMonth - totalOffDays;
  const actualWorkDays = workingDays - paidLeaveDays - lwpDays;

  return {
    basicSalary,
    perDaySalary,
    nightAllowance: nightAllowanceForOfficeDays,
    holidayNightAllowance: nightAllowanceForHolidays,
    totalNightAllowance,
    mealAllowance,
    holidayBonus,
    insuranceDeduction,
    lwpDeduction,
    netSalary,
    daysInMonth,
    workingDays,
    actualWorkDays,
    officeDutyDays,
    wfhDays,
    paidLeaveDays,
    lwpDays,
    holidayOfficeDays,
    totalOffDays,
    totalHolidayDays,
    perDayNightAllowance,
  };
}

const MONTHS = [
  { value: "1", label: "January" },
  { value: "2", label: "February" },
  { value: "3", label: "March" },
  { value: "4", label: "April" },
  { value: "5", label: "May" },
  { value: "6", label: "June" },
  { value: "7", label: "July" },
  { value: "8", label: "August" },
  { value: "9", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

function AnimatedNumber({ value, prefix = "৳" }: { value: number; prefix?: string }) {
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="tabular-nums"
    >
      {prefix}{value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
    </motion.span>
  );
}

function ResultRow({
  label,
  value,
  color = "text-gray-700",
  bgColor = "bg-white",
  icon,
  isDeduction = false,
  delay = 0,
}: {
  label: string;
  value: number;
  color?: string;
  bgColor?: string;
  icon?: React.ReactNode;
  isDeduction?: boolean;
  delay?: number;
}) {
  if (value === 0) return null;
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
      className={`flex items-center justify-between p-3 rounded-xl ${bgColor} shadow-sm border border-gray-100`}
    >
      <div className="flex items-center gap-2">
        {icon && <span className="text-gray-500">{icon}</span>}
        <span className={`text-sm font-medium ${color}`}>{label}</span>
      </div>
      <span className={`font-bold text-sm ${isDeduction ? "text-red-600" : "text-gray-800"}`}>
        {isDeduction ? "-" : "+"}
        <AnimatedNumber value={value} />
      </span>
    </motion.div>
  );
}

const EMPTY_FORM: FormData = {
  employeeName: "",
  salary: "",
  month: "",
  year: "",
  shiftType: "day",
  employeeType: "permanent",
  offDays: ["Friday", "Saturday"],
  workFromHomeDays: "0",
  officeDutyDays: "0",
  paidLeaveDays: "0",
  lwpDays: "0",
  holidayOfficeDays: "0",
  totalOffDayCount: "8",
  totalHolidayDays: "0",
};

export default function SalaryCalculator() {
  const currentDate = new Date();
  const [form, setForm] = useState<FormData>({
    ...EMPTY_FORM,
    month: String(currentDate.getMonth() + 1),
    year: String(currentDate.getFullYear()),
  });

  const [result, setResult] = useState<SalaryBreakdown | null>(null);
  const [calculated, setCalculated] = useState(false);

  const handleChange = useCallback(
    (field: keyof FormData, value: string | string[]) => {
      setForm((prev) => ({ ...prev, [field]: value }));
      setCalculated(false);
    },
    []
  );

  const toggleOffDay = (day: string) => {
    setForm((prev) => {
      const offDays = prev.offDays.includes(day)
        ? prev.offDays.filter((d) => d !== day)
        : [...prev.offDays, day];
      return {
        ...prev,
        offDays,
        totalOffDayCount: String(
          offDays.length * Math.floor(getDaysInMonth(parseInt(prev.month), parseInt(prev.year)) / 7)
        ),
      };
    });
    setCalculated(false);
  };

  const handleCalculate = () => {
    const res = calculateSalary(form);
    setResult(res);
    setCalculated(true);
  };

  const handleReset = () => {
    setForm({
      ...EMPTY_FORM,
      month: String(currentDate.getMonth() + 1),
      year: String(currentDate.getFullYear()),
    });
    setResult(null);
    setCalculated(false);
  };

  const selectedMonth = MONTHS.find((m) => m.value === form.month)?.label || "";

  return (
    <div className="min-h-screen bg-linear-to-br from-green-50 via-green-50 to-green-50 p-4 md:p-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="text-center mb-8"
      >
        <div className="flex justify-center mb-0">
          <Image 
            src="/softvence.png" 
            alt="Softvence Logo" 
            width={200}
            height={60}
            priority
            className="h-auto w-auto object-contain" 
          />
        </div>
        <h1 className="text-xl font-bold bg-linear-to-r from-green-600 to-green-600 bg-clip-text text-transparent">
          Salary Calculator
        </h1>
        <p className="text-gray-500 mt-2 text-sm md:text-base">
          Calculate net salary with allowances and deductions
        </p>
      </motion.div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* INPUT FORM */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden"
        >
          {/* Form Header */}
          <div className="bg-linear-to-r from-green-500 to-green-600 p-6">
            <h2 className="text-white font-bold text-xl flex items-center gap-2">
              <Briefcase className="w-5 h-5" />
              Employee Information
            </h2>
            <p className="text-green-100 text-sm mt-1">Fill in the details to calculate salary</p>
          </div>

          <div className="p-6 space-y-5">
            {/* Employee Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Employee Name
              </label>
              <input
                type="text"
                placeholder="Enter employee name"
                value={form.employeeName}
                onChange={(e) => handleChange("employeeName", e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-green-400 focus:outline-none transition-all text-gray-700 font-medium bg-gray-50 focus:bg-white"
              />
            </div>

            {/* Salary */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Total Monthly Salary (৳)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">৳</span>
                <input
                  type="number"
                  placeholder="e.g. 20500"
                  value={form.salary}
                  onChange={(e) => handleChange("salary", e.target.value)}
                  className="w-full pl-9 pr-4 py-3 rounded-xl border-2 border-gray-100 focus:border-green-400 focus:outline-none transition-all text-gray-700 font-medium bg-gray-50 focus:bg-white"
                />
              </div>
              {form.salary && (
                <p className="text-xs text-green-500 mt-1 pl-1">
                  Basic: ৳{(parseFloat(form.salary) / 2).toLocaleString()} | Per Day: ৳
                  {(parseFloat(form.salary) / getDaysInMonth(parseInt(form.month), parseInt(form.year))).toFixed(2)}
                </p>
              )}
            </div>

            {/* Month & Year */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Month
                </label>
                <div className="relative">
                  <select
                    value={form.month}
                    onChange={(e) => handleChange("month", e.target.value)}
                    className="w-full appearance-none px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-green-400 focus:outline-none transition-all text-gray-700 font-medium bg-gray-50 focus:bg-white pr-10"
                  >
                    {MONTHS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Year
                </label>
                <input
                  type="number"
                  value={form.year}
                  onChange={(e) => handleChange("year", e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-green-400 focus:outline-none transition-all text-gray-700 font-medium bg-gray-50 focus:bg-white"
                />
              </div>
            </div>

            {/* Shift Type */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Shift Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleChange("shiftType", "night")}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 font-semibold transition-all ${
                    form.shiftType === "night"
                      ? "border-green-500 bg-green-50 text-green-700"
                      : "border-gray-100 bg-gray-50 text-gray-500 hover:border-gray-200"
                  }`}
                >
                  <Moon className="w-4 h-4" />
                  Night Shift
                </button>
                <button
                  onClick={() => handleChange("shiftType", "day")}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 font-semibold transition-all ${
                    form.shiftType === "day"
                      ? "border-amber-500 bg-amber-50 text-amber-700"
                      : "border-gray-100 bg-gray-50 text-gray-500 hover:border-gray-200"
                  }`}
                >
                  <Sun className="w-4 h-4" />
                  Day Shift
                </button>
              </div>
              {form.shiftType === "night" && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs text-green-500 mt-2 pl-1"
                  >
                    Night shift: +20% of basic/day allowance (office + holidays)
                  </motion.p>
              )}
            </div>

            {/* Employee Type */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Employee Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleChange("employeeType", "permanent")}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 font-semibold transition-all ${
                    form.employeeType === "permanent"
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                      : "border-gray-100 bg-gray-50 text-gray-500 hover:border-gray-200"
                  }`}
                >
                  <UserCheck className="w-4 h-4" />
                  Permanent
                </button>
                <button
                  onClick={() => handleChange("employeeType", "probation")}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 font-semibold transition-all ${
                    form.employeeType === "probation"
                      ? "border-orange-500 bg-orange-50 text-orange-700"
                      : "border-gray-100 bg-gray-50 text-gray-500 hover:border-gray-200"
                  }`}
                >
                  <Briefcase className="w-4 h-4" />
                  Probation
                </button>
              </div>
              {form.employeeType === "permanent" && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs text-emerald-600 mt-2 pl-1"
                >
                  1% insurance deduction applies for permanent employees
                </motion.p>
              )}
            </div>

            {/* Off Days */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Weekly Off Days
              </label>
              <div className="flex flex-wrap gap-2">
                {DAYS_OF_WEEK.map((day) => (
                  <button
                    key={day}
                    onClick={() => toggleOffDay(day)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border-2 transition-all ${
                      form.offDays.includes(day)
                        ? "border-green-500 bg-green-50 text-green-700"
                        : "border-gray-200 bg-gray-50 text-gray-500 hover:border-gray-300"
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Selected: {form.offDays.length > 0 ? form.offDays.join(", ") : "None"}
              </p>
            </div>

            {/* Days Input Grid */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Day Breakdown for {selectedMonth}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <DayInput
                  label="Total Off Days"
                  icon={<Calendar className="w-4 h-4" />}
                  value={form.totalOffDayCount}
                  onChange={(v) => handleChange("totalOffDayCount", v)}
                  color="purple"
                  tooltip="Total off days in this month (Fri + Sat × weeks)"
                />
                <DayInput
                  label="Total Holidays"
                  icon={<Palmtree className="w-4 h-4" />}
                  value={form.totalHolidayDays}
                  onChange={(v) => handleChange("totalHolidayDays", v)}
                  color="rose"
                  tooltip="Public holidays: night allowance applies, no meal allowance"
                />
                  <DayInput
                    label="Office Duty Days"
                    icon={<Briefcase className="w-4 h-4" />}
                    value={form.officeDutyDays}
                    onChange={(v) => handleChange("officeDutyDays", v)}
                    color="indigo"
                    tooltip="Days physically worked at office — meal ৳100/day; night shift also gets night allowance"
                  />
                <DayInput
                  label="Work From Home"
                  icon={<Home className="w-4 h-4" />}
                  value={form.workFromHomeDays}
                  onChange={(v) => handleChange("workFromHomeDays", v)}
                  color="sky"
                  tooltip="WFH: salary but no night/meal allowance"
                />
                <DayInput
                  label="Paid Leave"
                  icon={<CheckCircle className="w-4 h-4" />}
                  value={form.paidLeaveDays}
                  onChange={(v) => handleChange("paidLeaveDays", v)}
                  color="emerald"
                  tooltip="Paid leave: salary only, no allowances"
                />
                <DayInput
                  label="LWP Days"
                  icon={<AlertCircle className="w-4 h-4" />}
                  value={form.lwpDays}
                  onChange={(v) => handleChange("lwpDays", v)}
                  color="red"
                  tooltip="Leave Without Pay: deduct salary + night allowance"
                />
                <DayInput
                  label="Holiday Office"
                  icon={<TrendingUp className="w-4 h-4" />}
                  value={form.holidayOfficeDays}
                  onChange={(v) => handleChange("holidayOfficeDays", v)}
                  color="amber"
                  tooltip="Working on public holiday: +1 day extra salary"
                />
              </div>
              {form.shiftType === "night" && parseInt(form.totalHolidayDays) > 0 && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs text-rose-500 mt-2 pl-1"
                >
                  Holidays: night allowance applies but no meal allowance
                </motion.p>
              )}
            </div>

            {/* Calculate Button */}
            <div className="flex gap-3 pt-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleCalculate}
                className="flex-1 cursor-pointer bg-linear-to-r from-[#00AB0C] to-[#00AB0C] text-white font-bold py-4 rounded-2xl shadow-lg hover:shadow-[#00AB0C]/20 transition-all flex items-center justify-center gap-2"
              >
                <Calculator className="w-5 h-5" />
                Calculate Salary
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleReset}
                className="bg-gray-100 text-gray-600 font-bold py-4 px-5 rounded-2xl hover:bg-gray-200 transition-all"
              >
                <RefreshCw className="w-5 h-5" />
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* RESULT PANEL */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="space-y-4"
        >
          <AnimatePresence mode="wait">
            {!calculated ? (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white rounded-3xl shadow-xl border border-gray-100 p-10 flex flex-col items-center justify-center text-center h-full min-h-100"
              >
                <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
                  <DollarSign className="w-10 h-10 text-indigo-300" />
                </div>
                <h3 className="text-gray-400 font-semibold text-lg">No Calculation Yet</h3>
                <p className="text-gray-300 text-sm mt-2 max-w-xs">
                  Fill in the employee details and click &quot;Calculate Salary&quot; to see the breakdown
                </p>
              </motion.div>
            ) : result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="space-y-4"
              >
                {/* Net Salary Banner */}
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-linear-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-3xl p-6 text-white shadow-xl"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-indigo-100 text-sm font-medium">Net Salary</p>
                      {form.employeeName && (
                        <p className="text-indigo-200 text-xs mt-0.5">{form.employeeName}</p>
                      )}
                      <p className="text-white text-3xl font-bold mt-2">
                        <AnimatedNumber value={result.netSalary} />
                      </p>
                      <p className="text-indigo-200 text-xs mt-1">
                        {selectedMonth} {form.year} • {form.shiftType === "night" ? "Night Shift" : "Day Shift"} •{" "}
                        {form.employeeType === "permanent" ? "Permanent" : "Probation"}
                      </p>
                    </div>
                    <div className="bg-white/20 rounded-2xl p-3">
                      <DollarSign className="w-8 h-8 text-white" />
                    </div>
                  </div>

                  {/* Mini stats */}
                  <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-white/20">
                    <div className="text-center">
                      <p className="text-indigo-200 text-xs">Days in Month</p>
                      <p className="text-white font-bold text-lg">{result.daysInMonth}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-indigo-200 text-xs">Working Days</p>
                      <p className="text-white font-bold text-lg">{result.workingDays}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-indigo-200 text-xs">Off Days</p>
                      <p className="text-white font-bold text-lg">{result.totalOffDays}</p>
                    </div>
                  </div>
                </motion.div>

                {/* Earnings */}
                <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-5">
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-500" />
                    Earnings
                  </h3>
                  <div className="space-y-2">
                    <ResultRow
                      label="Basic Salary (50% of gross)"
                      value={result.basicSalary}
                      bgColor="bg-emerald-50"
                      color="text-emerald-700"
                      icon={<DollarSign className="w-4 h-4" />}
                      delay={0.05}
                    />
                    <ResultRow
                      label="Other Allowances (50%)"
                      value={result.basicSalary}
                      bgColor="bg-teal-50"
                      color="text-teal-700"
                      icon={<DollarSign className="w-4 h-4" />}
                      delay={0.1}
                    />
                      {form.shiftType === "night" && result.totalNightAllowance > 0 && (
                        <ResultRow
                          label={`Night Allowance (20% of Basic = ৳${result.basicSalary.toFixed(2)} × 20%)`}
                          value={result.totalNightAllowance}
                          bgColor="bg-indigo-50"
                          color="text-indigo-700"
                          icon={<Moon className="w-4 h-4" />}
                          delay={0.15}
                        />
                      )}
                      {result.mealAllowance > 0 && (
                        <ResultRow
                          label={`Meal Allowance (${result.officeDutyDays} office days × ৳100)`}
                          value={result.mealAllowance}
                          bgColor="bg-orange-50"
                          color="text-orange-700"
                          icon={<Coffee className="w-4 h-4" />}
                          delay={0.2}
                        />
                      )}
                    {result.holidayBonus > 0 && (
                      <ResultRow
                        label={`Holiday Office Bonus (${result.holidayOfficeDays} day${result.holidayOfficeDays > 1 ? "s" : ""} × ৳${result.perDaySalary.toFixed(2)})`}
                        value={result.holidayBonus}
                        bgColor="bg-amber-50"
                        color="text-amber-700"
                        icon={<TrendingUp className="w-4 h-4" />}
                        delay={0.25}
                      />
                    )}
                  </div>
                </div>

                {/* Deductions */}
                {(result.lwpDeduction > 0 || result.insuranceDeduction > 0) && (
                  <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-5">
                    <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-500" />
                      Deductions
                    </h3>
                    <div className="space-y-2">
                      {result.lwpDeduction > 0 && (
                        <ResultRow
                          label={`LWP Deduction (${result.lwpDays} day${result.lwpDays > 1 ? "s" : ""} × ৳${(result.lwpDeduction / result.lwpDays).toFixed(2)}/day — salary${form.shiftType === "night" ? " + night allowance/day" : ""})`}
                          value={result.lwpDeduction}
                          bgColor="bg-red-50"
                          color="text-red-700"
                          icon={<AlertCircle className="w-4 h-4" />}
                          isDeduction
                          delay={0.1}
                        />
                      )}
                      {result.insuranceDeduction > 0 && (
                        <ResultRow
                          label="Insurance (1% of gross)"
                          value={result.insuranceDeduction}
                          bgColor="bg-rose-50"
                          color="text-rose-700"
                          icon={<UserCheck className="w-4 h-4" />}
                          isDeduction
                          delay={0.15}
                        />
                      )}
                    </div>
                  </div>
                )}

                {/* Summary Table */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white rounded-3xl shadow-xl border border-gray-100 p-5"
                >
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-indigo-500" />
                    Day Summary
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <SummaryBadge label="Total Days" value={result.daysInMonth} color="indigo" />
                    <SummaryBadge label="Off Days" value={result.totalOffDays} color="purple" />
                    <SummaryBadge label="Working Days" value={result.workingDays} color="sky" />
                    {result.totalHolidayDays > 0 && (
                      <SummaryBadge label="Holidays" value={result.totalHolidayDays} color="rose" />
                    )}
                      {result.officeDutyDays > 0 && (
                        <SummaryBadge label="Office Duty" value={result.officeDutyDays} color="indigo" />
                      )}
                    {result.wfhDays > 0 && (
                      <SummaryBadge label="Work From Home" value={result.wfhDays} color="cyan" />
                    )}
                    {result.paidLeaveDays > 0 && (
                      <SummaryBadge label="Paid Leave" value={result.paidLeaveDays} color="emerald" />
                    )}
                    {result.lwpDays > 0 && (
                      <SummaryBadge label="LWP" value={result.lwpDays} color="red" />
                    )}
                    {result.holidayOfficeDays > 0 && (
                      <SummaryBadge label="Holiday Office" value={result.holidayOfficeDays} color="amber" />
                    )}
                  </div>
                </motion.div>

                {/* Final Net */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.35 }}
                  className="bg-linear-to-r from-emerald-400 to-teal-500 rounded-3xl p-5 shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-emerald-100 text-sm font-medium">Total Net Payable</p>
                      <p className="text-white text-2xl font-bold mt-1">
                        <AnimatedNumber value={result.netSalary} />
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-emerald-100 text-xs">Gross: <AnimatedNumber value={parseFloat(form.salary)} /></p>
                        <p className="text-emerald-100 text-xs mt-1">
                          Additions: <AnimatedNumber value={result.totalNightAllowance + result.mealAllowance + result.holidayBonus} />
                      </p>
                      <p className="text-emerald-100 text-xs mt-1">
                        Deductions: <AnimatedNumber value={result.lwpDeduction + result.insuranceDeduction} />
                      </p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white rounded-3xl shadow-xl border border-red-100 p-10 flex flex-col items-center justify-center text-center"
              >
                <AlertCircle className="w-12 h-12 text-red-400 mb-4" />
                <h3 className="text-red-500 font-semibold">Missing Information</h3>
                <p className="text-gray-400 text-sm mt-2">Please fill in salary, month, and year to calculate.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>


    </div>
  );
}

function DayInput({
  label,
  icon,
  value,
  onChange,
  color,
  disabled = false,
  tooltip,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  color: string;
  disabled?: boolean;
  tooltip?: string;
}) {
  const colorMap: Record<string, string> = {
    purple: "border-purple-200 focus:border-purple-400 bg-purple-50",
    indigo: "border-indigo-200 focus:border-indigo-400 bg-indigo-50",
    sky: "border-sky-200 focus:border-sky-400 bg-sky-50",
    emerald: "border-emerald-200 focus:border-emerald-400 bg-emerald-50",
    red: "border-red-200 focus:border-red-400 bg-red-50",
    rose: "border-rose-200 focus:border-rose-400 bg-rose-50",
    amber: "border-amber-200 focus:border-amber-400 bg-amber-50",
  };

  return (
    <div title={tooltip}>
      <label className="block text-xs font-semibold text-gray-500 mb-1 flex items-center gap-1">
        <span className="text-gray-400">{icon}</span>
        {label}
      </label>
      <input
        type="number"
        min="0"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full px-3 py-2.5 rounded-xl border-2 focus:outline-none transition-all text-gray-700 font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed ${colorMap[color] || "border-gray-200 bg-gray-50"}`}
      />
    </div>
  );
}

function SummaryBadge({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  const colorMap: Record<string, string> = {
    indigo: "bg-indigo-50 text-indigo-700 border-indigo-100",
    purple: "bg-purple-50 text-purple-700 border-purple-100",
    sky: "bg-sky-50 text-sky-700 border-sky-100",
    violet: "bg-violet-50 text-violet-700 border-violet-100",
    cyan: "bg-cyan-50 text-cyan-700 border-cyan-100",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-100",
    red: "bg-red-50 text-red-700 border-red-100",
    rose: "bg-rose-50 text-rose-700 border-rose-100",
    amber: "bg-amber-50 text-amber-700 border-amber-100",
  };

  return (
    <div
      className={`flex items-center justify-between px-3 py-2 rounded-xl border text-sm font-medium ${colorMap[color] || "bg-gray-50 text-gray-700 border-gray-100"}`}
    >
      <span>{label}</span>
      <span className="font-bold">{value}</span>
    </div>
  );
}
