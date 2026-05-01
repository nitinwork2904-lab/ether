/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  onSnapshot,
  serverTimestamp,
  orderBy,
  Timestamp 
} from 'firebase/firestore';
import { db, auth, OperationType, handleFirestoreError } from './firebase';
import { Expense } from '../types';

const COLLECTION_NAME = 'expenses';

export const ExpenseService = {
  subscribeToExpenses: (userId: string, callback: (expenses: Expense[]) => void) => {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId)
      // orderBy removed to bypass index error; sorting handled locally in map
    );

    return onSnapshot(q, (snapshot) => {
      const expenses = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Expense[];
      
      // Sort locally by date desc
      expenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      callback(expenses);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
    });
  },

  addExpense: async (expense: Omit<Expense, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    if (!auth.currentUser) throw new Error('User not authenticated');
    
    const payload = {
      ...expense,
      userId: auth.currentUser.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await addDoc(collection(db, COLLECTION_NAME), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, COLLECTION_NAME);
    }
  },

  updateExpense: async (id: string, expense: Partial<Omit<Expense, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>) => {
    const expenseRef = doc(db, COLLECTION_NAME, id);
    try {
      await updateDoc(expenseRef, {
        ...expense,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION_NAME}/${id}`);
    }
  },

  deleteExpense: async (id: string) => {
    const expenseRef = doc(db, COLLECTION_NAME, id);
    try {
      await deleteDoc(expenseRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${COLLECTION_NAME}/${id}`);
    }
  }
};
