/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Expense, CATEGORIES } from '../types';
import { GlassCard } from './GlassCard';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { TrendingUp, PieChart as PieIcon, LayoutGrid } from 'lucide-react';

const COLORS = ['#3b82f6', '#ec4899', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#6366f1'];

export function StatsOverview({ expenses }: { expenses: Expense[] }) {
  const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  
  const categoryData = CATEGORIES.map(cat => ({
    name: cat,
    value: expenses.filter(exp => exp.category === cat).reduce((sum, exp) => sum + exp.amount, 0)
  })).filter(d => d.value > 0);

  // Simple monthly aggregation
  const monthlyData = expenses.reduce((acc: any, exp) => {
    const month = new Date(exp.date).toLocaleString('default', { month: 'short' });
    acc[month] = (acc[month] || 0) + exp.amount;
    return acc;
  }, {});

  const barData = Object.entries(monthlyData).map(([name, total]) => ({ name, total }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard delay={0.1} className="flex flex-col justify-center items-center py-10 border-blue-500/20 bg-blue-500/5">
          <TrendingUp className="w-8 h-8 text-blue-400 mb-2" />
          <span className="text-zinc-400 text-xs uppercase tracking-widest font-bold">Total Expenses</span>
          <span className="text-4xl font-mono font-black text-white mt-2">${total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
        </GlassCard>

        <GlassCard delay={0.2} className="md:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <PieIcon className="w-4 h-4 text-purple-400" />
            <h3 className="text-sm font-medium text-white uppercase tracking-wider">Spending breakdown</h3>
          </div>
          <div className="h-[200px] w-full">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', background: '#18181b', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-zinc-600 text-sm italic">No data yet</div>
            )}
          </div>
        </GlassCard>
      </div>

      <GlassCard delay={0.3}>
        <div className="flex items-center gap-2 mb-6">
          <LayoutGrid className="w-4 h-4 text-green-400" />
          <h3 className="text-sm font-medium text-white uppercase tracking-wider">Trend Analysis</h3>
        </div>
        <div className="h-[250px] w-full">
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <XAxis dataKey="name" stroke="#52525b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#52525b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ borderRadius: '12px', background: '#18181b', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
                />
                <Bar dataKey="total" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-zinc-600 text-sm italic">Add more data to see trends</div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
