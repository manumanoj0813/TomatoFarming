from datetime import date
from typing import Dict, List

from fastapi import APIRouter

from app.models.schemas import AccountingTransaction, AccountingSummary


router = APIRouter()


# In-memory store for MVP
TRANSACTIONS: List[AccountingTransaction] = []


@router.get("/transactions", response_model=List[AccountingTransaction])
def list_transactions() -> List[AccountingTransaction]:
	return TRANSACTIONS


@router.post("/transactions", response_model=AccountingTransaction)
def add_transaction(txn: AccountingTransaction) -> AccountingTransaction:
	TRANSACTIONS.append(txn)
	return txn


@router.get("/summary", response_model=AccountingSummary)
def get_summary() -> AccountingSummary:
	income = sum(t.amount for t in TRANSACTIONS if t.type == "INCOME")
	expense = sum(t.amount for t in TRANSACTIONS if t.type == "EXPENSE")
	net = income - expense
	return AccountingSummary(total_income=income, total_expense=expense, net_profit=net)


