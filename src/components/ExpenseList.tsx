/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Expense } from '../types';
import { ExpenseService } from '../lib/expenseService';
import { GlassCard } from './GlassCard';
import { Trash2, Calendar, Tag, CreditCard } from 'lucide-react';
import { format } from 'date-fns';

export function ExpenseList({ expenses }: { expenses: Expense[] }) {
  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      await ExpenseService.deleteExpense(id);
    }
  };

  if (expenses.length === 0) {
    return (
      <GlassCard className="text-center py-12">
        <CreditCard className="w-12 h-12 text-zinc-600 mx-auto mb-4 opacity-20" />
        <p className="text-zinc-400">No expenses recorded yet.</p>
        <p className="text-xs text-zinc-600 mt-2">Start by adding your first transaction above.</p>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-4">
      {expenses.map((expense, idx) => (
        <GlassCard key={expense.id} delay={idx * 0.05} className="group hover:border-white/20 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20 group-hover:bg-blue-500/20 transition-all">
                <span className="text-blue-400 text-lg font-bold">
                  {expense.category.charAt(0)}
                </span>
              </div>
              <div>
                <h3 className="text-white font-medium text-lg">{expense.name}</h3>
                <div className="flex items-center gap-3 mt-1">
                  <span className="flex items-center gap-1 text-xs text-zinc-500">
                    <Tag className="w-3 h-3" />
                    {expense.category}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-zinc-500">
                    <Calendar className="w-3 h-3" />
                    {format(new Date(expense.date), 'MMM dd, yyyy')}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              <span className="text-xl font-mono font-bold text-white">
                ${expense.amount.toFixed(2)}
              </span>
              <button
                onClick={() => handleDelete(expense.id)}
                className="opacity-0 group-hover:opacity-100 p-2 text-zinc-500 hover:text-red-400 transition-all bg-white/5 rounded-lg"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </GlassCard>
      ))}
    </div>
  );
}
