/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Expense } from '../types';
import { ExpenseService } from '../lib/expenseService';
import { GlassCard } from './GlassCard';
import { Trash2, Calendar, Tag, CreditCard, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

export function ExpenseList({ expenses }: { expenses: Expense[] }) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await ExpenseService.deleteExpense(id);
    } catch (err) {
      console.error("Delete failed:", err);
      // Fallback if the user needs to know why it failed
      alert("Failed to delete expense. Please try again.");
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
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
                <div className="flex items-center gap-3">
                  <h3 className="text-white font-medium text-lg">{expense.name}</h3>
                  <div className="relative flex items-center">
                    {confirmDeleteId === expense.id ? (
                      <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2 duration-200">
                        <button
                          disabled={deletingId === expense.id}
                          onClick={() => handleDelete(expense.id)}
                          className="px-2 py-0.5 bg-red-500 text-white text-[10px] font-bold rounded-md hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20"
                        >
                          {deletingId === expense.id ? '...' : 'Confirm'}
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-[10px] font-medium text-zinc-500 hover:text-white transition-colors uppercase tracking-wider"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        disabled={deletingId === expense.id}
                        onClick={() => setConfirmDeleteId(expense.id)}
                        className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-400/10 transition-all rounded-md opacity-0 group-hover:opacity-100 disabled:opacity-50"
                        title="Delete Expense"
                      >
                        {deletingId === expense.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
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
                ₹{expense.amount.toFixed(2)}
              </span>
            </div>
          </div>
        </GlassCard>
      ))}
    </div>
  );
}
