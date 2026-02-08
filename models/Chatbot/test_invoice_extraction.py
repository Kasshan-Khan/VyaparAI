"""
Test script for invoice extraction patterns
Tests invoice number and amount extraction with various formats
"""
import re
import sys
sys.path.append('.')
from nlp.invoice_parser import parse_invoice_text

# Test cases
test_invoices = [
    {
        "name": "Sleek Bill Invoice (Year format)",
        "text": """
        INVOICE
        Original for recipient 2023-24/9
        Amount Due: $1,75,000.00
        Sleek Bill
        Bill To: USA Client
        """,
        "expected_invoice": "2023-24/9",
        "expected_amount": 175000.00
    },
    {
        "name": "Wear Your Opinion Invoice (Standard format)",
        "text": """
        Invoice
        Invoice NO. INV-0467
        Invoice Date 09/22/2017
        Total Amount: Rs.7,400.00
        Bill To: Rajveen
        """,
        "expected_invoice": "INV-0467",
        "expected_amount": 7400.00
    },
    {
        "name": "Generic Invoice (Alphanumeric)",
        "text": """
        INVOICE #ABC123
        Date: 01/15/2024
        Grand Total: $5,250.75
        """,
        "expected_invoice": "ABC123",
        "expected_amount": 5250.75
    },
    {
        "name": "Indian Format Invoice",
        "text": """
        TAX INVOICE
        Bill No: BILL-2024-001
        Net Amount: ₹12,50,000.00
        """,
        "expected_invoice": "BILL-2024-001",
        "expected_amount": 1250000.00
    }
]

print("=" * 80)
print("INVOICE EXTRACTION TEST SUITE")
print("=" * 80)

passed = 0
failed = 0

for test in test_invoices:
    print(f"\n📋 Test: {test['name']}")
    print("-" * 80)
    
    result = parse_invoice_text(test["text"])
    
    # Test invoice number
    invoice_match = result.get("invoice_number") == test["expected_invoice"]
    if invoice_match:
        print(f"✅ Invoice Number: {result.get('invoice_number')} (PASS)")
        passed += 1
    else:
        print(f"❌ Invoice Number: {result.get('invoice_number')} - Expected: {test['expected_invoice']} (FAIL)")
        failed += 1
    
    # Test amount
    amount_match = result.get("total_amount") == test["expected_amount"]
    if amount_match:
        print(f"✅ Total Amount: {result.get('total_amount')} (PASS)")
        passed += 1
    else:
        print(f"❌ Total Amount: {result.get('total_amount')} - Expected: {test['expected_amount']} (FAIL)")
        failed += 1
    
    print(f"   Vendor: {result.get('vendor_name')}")
    print(f"   Customer: {result.get('customer_name')}")

print("\n" + "=" * 80)
print(f"RESULTS: {passed} passed, {failed} failed out of {passed + failed} tests")
print("=" * 80)
