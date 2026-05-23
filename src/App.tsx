import { useState, useEffect, useRef, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { History, Delete as DelIcon, ChevronLeft, Moon, Sun, MoreVertical } from 'lucide-react';

// Types
type Operator = '+' | '-' | '×' | '÷' | null;

interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
}

export default function App() {
  const [currentValue, setCurrentValue] = useState('0');
  const [previousValue, setPreviousValue] = useState<string | null>(null);
  const [operator, setOperator] = useState<Operator>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isFinished, setIsFinished] = useState(false);

  // Load history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('calc_history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem('calc_history', JSON.stringify(history));
  }, [history]);

  const handleNumber = (num: string) => {
    if (isFinished) {
      setCurrentValue(num);
      setIsFinished(false);
      return;
    }
    if (currentValue === '0') {
      setCurrentValue(num);
    } else {
      setCurrentValue((prev) => prev + num);
    }
  };

  const handleOperator = (op: Operator) => {
    if (operator && !isFinished) {
      calculate();
    }
    setPreviousValue(currentValue);
    setOperator(op);
    setCurrentValue('0');
    setIsFinished(false);
  };

  const calculate = () => {
    if (!operator || !previousValue) return;

    const prev = parseFloat(previousValue);
    const current = parseFloat(currentValue);
    let result = 0;

    switch (operator) {
      case '+': result = prev + current; break;
      case '-': result = prev - current; break;
      case '×': result = prev * current; break;
      case '÷': result = prev / current; break;
    }

    const resultStr = result.toString();
    const expression = `${previousValue} ${operator} ${currentValue}`;
    
    const newItem: HistoryItem = {
      id: Math.random().toString(36).substr(2, 9),
      expression,
      result: resultStr,
      timestamp: Date.now()
    };

    setHistory((prev) => [newItem, ...prev].slice(0, 50));
    setCurrentValue(resultStr);
    setPreviousValue(null);
    setOperator(null);
    setIsFinished(true);
  };

  const clear = () => {
    setCurrentValue('0');
    setPreviousValue(null);
    setOperator(null);
    setIsFinished(false);
  };

  const deleteLast = () => {
    if (isFinished) {
      clear();
      return;
    }
    if (currentValue.length === 1) {
      setCurrentValue('0');
    } else {
      setCurrentValue((prev) => prev.slice(0, -1));
    }
  };

  const toggleHistory = () => setShowHistory(!showHistory);
  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const formatNumber = (num: string) => {
    if (num.length > 10) return parseFloat(num).toExponential(5);
    return num.toLocaleString();
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'bg-[#0f1115] text-white' : 'bg-[#f8fafc] text-slate-900'}`}>
      <div className="max-w-md mx-auto min-h-screen flex flex-col relative overflow-hidden">
        
        {/* Header */}
        <header className="p-6 flex justify-between items-center z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center rotate-12">
              <span className="text-white font-bold text-xs">SC</span>
            </div>
            <h1 className="font-sans font-bold tracking-tight text-xl">SwiftCalc</h1>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={toggleTheme}
              className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-200 text-slate-500'}`}
              id="theme-toggle"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button 
              onClick={toggleHistory}
              className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-200 text-slate-500'}`}
              id="history-toggle"
            >
              <History size={20} />
            </button>
          </div>
        </header>

        {/* Display Area */}
        <div className="flex-1 flex flex-col justify-end p-6 gap-2">
          <AnimatePresence mode="wait">
            {previousValue && operator && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`text-right text-lg font-medium opacity-50 font-mono`}
                key="prev-val"
              >
                {previousValue} {operator}
              </motion.div>
            )}
          </AnimatePresence>
          <motion.div 
            layout
            className={`text-right text-6xl font-bold font-mono tracking-tighter truncate`}
          >
            {currentValue}
          </motion.div>
        </div>

        {/* Keypad */}
        <div className={`p-6 pb-12 grid grid-cols-4 gap-3 transition-colors ${isDarkMode ? 'bg-[#1a1d23]' : 'bg-white shadow-2xl'} rounded-t-[40px]`}>
          <CalcButton label="C" onClick={clear} type="utility" isDarkMode={isDarkMode} />
          <CalcButton label="÷" onClick={() => handleOperator('÷')} type="operator" isDarkMode={isDarkMode} />
          <CalcButton label="×" onClick={() => handleOperator('×')} type="operator" isDarkMode={isDarkMode} />
          <CalcButton label={<DelIcon size={24} />} onClick={deleteLast} type="utility" isDarkMode={isDarkMode} />
          
          <CalcButton label="7" onClick={() => handleNumber('7')} isDarkMode={isDarkMode} />
          <CalcButton label="8" onClick={() => handleNumber('8')} isDarkMode={isDarkMode} />
          <CalcButton label="9" onClick={() => handleNumber('9')} isDarkMode={isDarkMode} />
          <CalcButton label="-" onClick={() => handleOperator('-')} type="operator" isDarkMode={isDarkMode} />
          
          <CalcButton label="4" onClick={() => handleNumber('4')} isDarkMode={isDarkMode} />
          <CalcButton label="5" onClick={() => handleNumber('5')} isDarkMode={isDarkMode} />
          <CalcButton label="6" onClick={() => handleNumber('6')} isDarkMode={isDarkMode} />
          <CalcButton label="+" onClick={() => handleOperator('+')} type="operator" isDarkMode={isDarkMode} />
          
          <CalcButton label="1" onClick={() => handleNumber('1')} isDarkMode={isDarkMode} />
          <CalcButton label="2" onClick={() => handleNumber('2')} isDarkMode={isDarkMode} />
          <CalcButton label="3" onClick={() => handleNumber('3')} isDarkMode={isDarkMode} />
          <CalcButton 
            label="=" 
            onClick={calculate} 
            type="equals" 
            isDarkMode={isDarkMode}
            className="row-span-2 h-full"
          />
          
          <CalcButton label="0" onClick={() => handleNumber('0')} className="col-span-2" isDarkMode={isDarkMode} />
          <CalcButton label="." onClick={() => handleNumber('.')} isDarkMode={isDarkMode} />
        </div>

        {/* History Overlay */}
        <AnimatePresence>
          {showHistory && (
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className={`absolute inset-0 z-50 flex flex-col ${isDarkMode ? 'bg-[#0f1115]' : 'bg-[#f8fafc]'}`}
            >
              <div className="p-6 flex items-center justify-between border-b border-white/5">
                <button onClick={toggleHistory} className="flex items-center gap-2 font-medium opacity-70 hover:opacity-100 transition-opacity">
                  <ChevronLeft size={20} />
                  Voltar
                </button>
                <h2 className="font-bold">Histórico</h2>
                <button 
                  onClick={() => setHistory([])}
                  className="text-sm font-medium text-rose-500 hover:text-rose-400 transition-colors"
                >
                  Limpar
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
                {history.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center opacity-30 gap-4">
                    <History size={48} />
                    <p>Nenhum cálculo recente</p>
                  </div>
                ) : (
                  history.map((item) => (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={item.id} 
                      className="text-right group"
                    >
                      <div className="text-sm opacity-50 font-mono mb-1">{item.expression}</div>
                      <div className="text-2xl font-bold font-mono text-indigo-500">= {item.result}</div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

interface CalcButtonProps {
  label: string | ReactNode;
  onClick: () => void;
  type?: 'number' | 'operator' | 'utility' | 'equals';
  className?: string;
  isDarkMode: boolean;
}

function CalcButton({ label, onClick, type = 'number', className = '', isDarkMode }: CalcButtonProps) {
  const getColors = () => {
    switch (type) {
      case 'operator':
        return isDarkMode 
          ? 'bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 active:scale-95' 
          : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 active:scale-95';
      case 'utility':
        return isDarkMode
          ? 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 active:scale-95'
          : 'bg-rose-50 text-rose-600 hover:bg-rose-100 active:scale-95';
      case 'equals':
        return 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/40 active:scale-95';
      default:
        return isDarkMode
          ? 'bg-white/5 text-white hover:bg-white/10 active:scale-95 border border-white/5'
          : 'bg-slate-100 text-slate-800 hover:bg-slate-200 active:scale-95 border border-slate-200';
    }
  };

  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`
        h-16 rounded-2xl flex items-center justify-center font-bold text-xl
        transition-all duration-200 select-none
        ${getColors()}
        ${className}
      `}
      id={`btn-${typeof label === 'string' ? label : 'action'}`}
    >
      {label}
    </motion.button>
  );
}
