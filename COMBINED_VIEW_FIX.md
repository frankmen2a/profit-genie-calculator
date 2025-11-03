# Combined View Button Fix

## Issue
The Combined View buttons on the Amortization tab were not working for both Owner Finance and OFEP amortization sections. Clicking the buttons had no effect.

## Root Cause
Multiple issues were identified:

1. **Missing Parameter**: The `generateCombinedAmortizationView()` function did not accept the `isOFEP` parameter, even though it was being called with this parameter in `switchAmortizationView()`.

2. **Wrong Container ID**: The function was looking for a container with ID `schedule-combined`, but the HTML created two separate containers: `schedule-combined-regular` and `schedule-combined-ofep`.

3. **Data Loading**: The function was not reloading the appropriate loan data based on which section (Regular or OFEP) was being viewed.

## Solution

### 1. Updated Function Signature
Modified `generateCombinedAmortizationView()` to accept the `isOFEP` parameter:

```javascript
function generateCombinedAmortizationView(isOFEP = false) {
    const containerId = isOFEP ? 'schedule-combined-ofep' : 'schedule-combined-regular';
    const container = document.getElementById(containerId);
    // ... rest of function
}
```

### 2. Fixed Container ID Logic
The function now correctly determines which container to use based on the `isOFEP` parameter:
- Regular section: `schedule-combined-regular`
- OFEP section: `schedule-combined-ofep`

### 3. Enhanced Event Listener
Updated the event listener to use the `data-section` attribute for better section detection:

```javascript
document.querySelectorAll('.loan-toggle').forEach(button => {
    button.addEventListener('click', (e) => {
        const loanType = e.target.dataset.loan;
        const section = e.target.dataset.section;
        const isOFEP = section === 'ofep';
        switchAmortizationView(loanType, isOFEP);
    });
});
```

### 4. Data Reloading in switchAmortizationView
Enhanced the `switchAmortizationView()` function to reload the appropriate loan data based on the section:

```javascript
function switchAmortizationView(loanType, isOFEP = false) {
    // Reload loan data based on the section being viewed
    let loanData;
    if (isOFEP) {
        // Use OFEP tab data
        loanData = {
            underlying_1st: extractOFEPLoanData('first'),
            underlying_2nd: extractOFEPLoanData('second'),
            wrap_loan: extractOFEPLoanData('wrap')
        };
    } else {
        // Use regular tab data (buying/selling)
        loanData = {
            underlying_1st: extractLoanData('buying', 'first'),
            underlying_2nd: extractLoanData('buying', 'second'),
            wrap_loan: extractLoanData('selling', 'wrap')
        };
    }
    
    // Store loan data globally for calculations
    window.amortizationLoanData = loanData;
    
    // ... rest of function
}
```

### 5. Customized User Messages
Updated the "no data" message to indicate the correct data source:

```javascript
const dataSource = isOFEP ? 'OFEP tab' : 'Buying and Selling tabs';
container.innerHTML = `
    <div class="no-data-message">
        <h3>Combined View</h3>
        <p>No loan data available. Please enter loan information in the ${dataSource}.</p>
    </div>
`;
```

## Testing Results

✅ **Owner Finance Combined View Button**
- Button activates when clicked
- Displays "Combined View" heading
- Shows message: "No loan data available. Please enter loan information in the Buying and Selling tabs."
- Uses Owner Finance data source

✅ **OFEP Combined View Button**
- Button activates when clicked
- Displays "Combined View" heading
- Shows message: "No loan data available. Please enter loan information in the OFEP tab."
- Uses OFEP data source

## Key Improvements

1. **Proper Section Handling**: Both Regular and OFEP sections now have independent Combined View functionality
2. **Correct Data Sources**: Each section pulls data from the appropriate tabs
3. **User-Friendly Messages**: Clear indication of which tabs to use for data entry
4. **Robust Event Handling**: Uses data attributes for reliable section detection

## Files Modified

- `/home/ubuntu/profit-genie-web/js/script.js` - Fixed function signature, container IDs, event listeners, and data loading logic
- `/home/ubuntu/profit-genie-web/index.html` - Updated script version to v=5 for cache busting

## Date
November 2, 2025

