
from openpyxl import Workbook

workbook = Workbook()
sheet = workbook.active
sheet.title = "Partners"

# Column headers
sheet.append([
    "name",
    "partner_type",
    "industry",
    "email",
    "phone",
    "city",
    "country"
])

# Test data
sheet.append([
    "Partner360 Demo Company A",
    "company",
    "Technology",
    "contactA@example.com",
    "22111222",
    "Tunis",
    "Tunisia"
])

sheet.append([
    "Partner360 Demo Company B",
    "company",
    "Education",
    "contactB@example.com",
    "71111222",
    "Sousse",
    "Tunisia"
])

# Duplicate test: same name, different capitalization
sheet.append([
    "partner360 demo company a",
    "company",
    "Technology",
    "duplicate@example.com",
    "22111333",
    "Tunis",
    "Tunisia"
])

# Invalid row: missing partner name
sheet.append([
    None,
    "company",
    "Marketing",
    "invalid@example.com",
    "22111444",
    "Monastir",
    "Tunisia"
])

workbook.save("test_partners.xlsx")

print("Test Excel file created successfully!")
