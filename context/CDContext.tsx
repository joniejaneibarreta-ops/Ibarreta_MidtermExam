import React, { createContext, useEffect, useState } from "react";
import { loadData, saveData } from "../storage/storage";
import { BorrowedCD, CD } from "../types/types";

interface ContextType {
  cds: CD[];
  borrowed: BorrowedCD[];
  totalIncome: number;
  totalBorrowed: number;
  borrowCD: (cdId: string, borrower: string) => void;
  returnCD: (borrowId: string) => number;
}

export const CDContext = createContext<ContextType>({} as ContextType);

const PENALTY_PER_MINUTE = 2; //2 na penalty
const BORROW_DURATION_SECONDS = 30; // Demo time lang

const generateId = () =>
  Date.now().toString() + Math.random().toString(36).substring(2, 9);

export const CDProvider = ({ children }: any) => {
  const [cds, setCds] = useState<CD[]>([]);
  const [borrowed, setBorrowed] = useState<BorrowedCD[]>([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalBorrowed, setTotalBorrowed] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadInitial = async () => {
      const savedCds = await loadData("cds");
      const savedBorrowed = await loadData("borrowed");
      const income = await loadData("income");
      const borrowCount = await loadData("borrowCount");

      if (savedCds) setCds(savedCds);
      else {
        setCds([
          { id: "1", title: "Thriller", artist: "Michael Jackson", copies: 3 },
          { id: "2", title: "Back in Black", artist: "AC/DC", copies: 2 },
          { id: "3", title: "Abbey Road", artist: "The Beatles", copies: 4 },
        ]);
      }

      if (savedBorrowed) setBorrowed(savedBorrowed);
      if (income) setTotalIncome(income);
      if (borrowCount) setTotalBorrowed(borrowCount);

      setIsLoaded(true);
    };
    loadInitial();
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    saveData("cds", cds);
    saveData("borrowed", borrowed);
    saveData("income", totalIncome);
    saveData("borrowCount", totalBorrowed);
  }, [cds, borrowed, totalIncome, totalBorrowed, isLoaded]);

  const borrowCD = (cdId: string, borrower: string) => {
    const cd = cds.find((c) => c.id === cdId);
    if (!cd || cd.copies === 0) {
      alert("CD not available.");
      return;
    }

    const borrowTime = Date.now();
    const borrowDate = new Date(borrowTime);
    const dueDate = new Date(borrowTime + BORROW_DURATION_SECONDS * 1000); //Demo time sad

    const newBorrow: BorrowedCD = {
      id: generateId(),
      cdId: cd.id,
      title: cd.title,
      borrower,
      borrowDate: borrowDate.toISOString(),
      dueDate: dueDate.toISOString(),
    };

    setBorrowed((prev) => [...prev, newBorrow]);
    setCds((prev) =>
      prev.map((c) => (c.id === cdId ? { ...c, copies: c.copies - 1 } : c)),
    );
    setTotalBorrowed((prev) => prev + 1);
  };

  const returnCD = (borrowId: string) => {
    const item = borrowed.find((b) => b.id === borrowId);
    if (!item) return 0;

    const today = new Date();
    const due = new Date(item.dueDate);
    let penalty = 0;

    if (today > due) {
      const diffMinutes = Math.ceil(
        (today.getTime() - due.getTime()) / (1000 * 60),
      );
      penalty = diffMinutes * PENALTY_PER_MINUTE;
      setTotalIncome((prev) => prev + penalty);
    }

    setBorrowed((prev) => prev.filter((b) => b.id !== borrowId));
    setCds((prev) =>
      prev.map((c) =>
        c.id === item.cdId ? { ...c, copies: c.copies + 1 } : c,
      ),
    );

    return penalty;
  };

  return (
    <CDContext.Provider
      value={{ cds, borrowed, totalIncome, totalBorrowed, borrowCD, returnCD }}
    >
      {children}
    </CDContext.Provider>
  );
};
