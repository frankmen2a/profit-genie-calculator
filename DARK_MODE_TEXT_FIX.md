# Dark Mode Text Visibility Fix

## Issue
The "Loan Data Status" section in the Amortization tab had invisible text in dark mode due to missing CSS styling for the `control-section` class.

## Root Cause
The `control-section` class had no CSS definition, causing it to inherit default styles. This resulted in light-colored text (#ecf0f1) appearing on a white/light background in dark mode, making it nearly invisible.

## Solution
Added comprehensive CSS styling for `.control-section` class with proper dark mode support:

```css
/* Control Section (Loan Data Status, etc.) */
.control-section {
  padding: 16px;
  margin: 16px 0;
  background-color: var(--card-background);
  border-radius: 8px;
  border: 1px solid var(--border-color);
}

.control-section h3,
.control-section h4 {
  color: var(--text-color);
  margin-bottom: 12px;
  font-size: 1rem;
  font-weight: 600;
}

.control-section p {
  color: var(--text-color);
  margin: 6px 0;
  font-size: 0.9rem;
  line-height: 1.5;
}
```

## Key Features
1. **Uses CSS Variables**: Leverages existing theme variables (`--card-background`, `--text-color`, `--border-color`)
2. **Automatic Theme Support**: Works seamlessly with both light and dark modes
3. **Proper Contrast**: Ensures text is always readable against the background
4. **Consistent Styling**: Matches the design system of other sections

## Testing Results
✅ **Light Mode**: Dark text on light background - clearly visible
✅ **Dark Mode**: Light text on dark background - clearly visible
✅ **All Sections**: No similar visibility issues found in other tabs

## Files Modified
- `/home/ubuntu/profit-genie-web/css/styles.css` - Added control-section styling
- `/home/ubuntu/profit-genie-web/index.html` - Updated script version to v=4 for cache busting

## Date
November 1, 2025

