import { Transaction, TransactionCategory } from '../types';
import { AIService } from './AIService';

export const CSVParserService = {
  parseBankStatement(csvText: string): Transaction[] {
    const lines = csvText.split('\n');
    const transactions: Transaction[] = [];
    
    // Skip header (first line)
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const columns = line.split(',').map(col => col.trim());
      
      if (columns.length < 7) continue;

      const rawDate = columns[0];
      let date = rawDate;
      
      // Handle DD/MM/YY or DD/MM/YYYY
      if (rawDate.includes('/')) {
        const parts = rawDate.split('/');
        if (parts.length === 3) {
          const day = parts[0].padStart(2, '0');
          const month = parts[1].padStart(2, '0');
          let year = parts[2];
          if (year.length === 2) year = '20' + year;
          date = `${year}-${month}-${day}`;
        }
      }

      const narration = columns[1];
      const debitAmount = parseFloat(columns[3]) || 0;
      const creditAmount = parseFloat(columns[4]) || 0;
      
      const amount = creditAmount > 0 ? creditAmount : -debitAmount;
      const closingBalance = parseFloat(columns[6]) || undefined;
      
      if (amount === 0 && !closingBalance) continue;

      const categoryId = AIService.categorize(narration);

      transactions.push({
        id: `uploaded-${i}-${Date.now()}`,
        description: narration,
        amount: amount,
        date: date,
        categoryId: categoryId,
        isAIProcessed: true,
        balance: closingBalance
      });
    }

    return transactions;
  }
};
