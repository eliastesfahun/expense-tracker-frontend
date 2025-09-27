"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LabelList,
  Cell,
} from "recharts";

type Income = {
  source: string;
  amount: number;
};

type IncomesBarChartProps = {
  incomes: Income[];
};

export default function IncomesBarChart({ incomes }: IncomesBarChartProps) {
  // حساب مجموع الدخل لكل مصدر
  const sourceTotals: { [key: string]: number } = {};
  incomes.forEach(inc => {
    if (!sourceTotals[inc.source]) sourceTotals[inc.source] = 0;
    sourceTotals[inc.source] += Number(inc.amount || 0);
  });

  const totalIncome = Object.values(sourceTotals).reduce((sum, val) => sum + val, 0);

  // تحويل إلى بيانات للبار شارت مع النسبة المئوية
  const data = Object.entries(sourceTotals).map(([source, value]) => ({
    source,
    value,
    percentage: ((value / totalIncome) * 100).toFixed(2),
  }));

  // ألوان لكل مصدر
  const COLORS = [
    "#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#8dd1e1", "#a4de6c", "#d0ed57", "#8884d8"
  ];

  return (
    <div style={{ width: "100%", height: 400 }}>
      <ResponsiveContainer>
        <BarChart data={data} layout="horizontal" margin={{ top: 20, right: 30, left: 20, bottom: 50 }}>
          <XAxis dataKey="source" type="category" />
          <YAxis type="number" />
          <Tooltip formatter={(value: number) => `$${value}`} />
          <Bar dataKey="value">
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
            <LabelList
              dataKey="percentage"
              position="right"
              content={(props) => {
                const { x = 0, y = 0, value } = props;
                return (
                  <text x={x} y={Number(y) - 5} fill="#000" textAnchor="start">
                    {value}%
                  </text>
                );
              }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
