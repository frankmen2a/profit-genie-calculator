// Profit Genie Calculator
const isNative = window.Capacitor?.isNativePlatform?.() === true;
const Filesystem = window.Capacitor?.Plugins?.Filesystem || null;


// Initialize the application
document.addEventListener('DOMContentLoaded', function () {
    // Initialize tabs
    initTabs();

    // Initialize theme toggle
    initThemeToggle();

    // Initialize the Buying tab
    initBuyingTab();

    // Initialize the Owner Finance tab
    initSellingWithOwnerFinanceTab();

    // Initialize the Selling Outright tab
    initSellingOutrightTab();

    // Initialize the Lease Option tab
    initLeaseOptionTab();

    // Initialize the Sandwich Lease Option tab
    initSandwichLeaseOptionTab();

    // Initialize the OFEP tab
    initOwnerFinanceExtraPrincipalTab();

    // Initialize the Amortization tab
    initAmortizationTab();

    // Add export buttons to all tabs
    addExportButtonsToAllTabs();

    // Add reset buttons to all tabs
    addResetButtonsToAllTabs();
});

// Initialize tabs
function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabButtons.forEach(button => {
        button.addEventListener('click', function () {
            // Remove active class from all buttons and panes
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabPanes.forEach(pane => pane.classList.remove('active'));

            // Add active class to clicked button and corresponding pane
            this.classList.add('active');
            const tabId = this.getAttribute('data-tab');
            document.getElementById(tabId).classList.add('active');

            // Save the active tab to localStorage
            localStorage.setItem('activeTab', tabId);
        });
    });

    // Check if there's a saved active tab
    const activeTab = localStorage.getItem('activeTab');
    if (activeTab) {
        const activeButton = document.querySelector(`.tab-button[data-tab="${activeTab}"]`);
        if (activeButton) {
            activeButton.click();
        }
    }
}

// Initialize theme toggle
function initThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;

    // Check if there's a saved theme preference
    const darkMode = localStorage.getItem('darkMode') === 'true';

    // Set initial theme
    if (darkMode) {
        body.setAttribute('data-theme', 'dark');
        themeToggle.checked = true;
    }

    // Add event listener to toggle theme
    themeToggle.addEventListener('change', function () {
        if (this.checked) {
            body.setAttribute('data-theme', 'dark');
            localStorage.setItem('darkMode', 'true');
        } else {
            body.removeAttribute('data-theme');
            localStorage.setItem('darkMode', 'false');
        }
    });
}

// Helper function to generate form from JSON specification
function generateForm(container, sections) {
    // Clear the container
    container.innerHTML = '';

    // Create sections
    sections.forEach(section => {
        // Create section container
        const sectionContainer = document.createElement('div');
        sectionContainer.className = 'section';

        // Create section header
        const sectionHeader = document.createElement('h2');
        sectionHeader.className = 'section-header';
        sectionHeader.textContent = section.title;
        sectionContainer.appendChild(sectionHeader);

        // Create section content
        const sectionContent = document.createElement('div');
        sectionContent.className = 'section-content';

        // Create form rows for each field
        section.fields.forEach(field => {
            const formRow = document.createElement('div');
            formRow.className = 'form-row';

            // Create label
            const label = document.createElement('label');
            label.textContent = field.label;
            label.setAttribute('for', field.id);
            formRow.appendChild(label);

            // Create input based on field type
            let input;

            // Helper function to add classes safely
            const addClasses = (element, classString) => {
                if (classString) {
                    const classes = classString.split(' ').filter(cls => cls.trim());
                    classes.forEach(cls => element.classList.add(cls));
                }
            };

            switch (field.type) {
                case 'currency':
                    input = document.createElement('input');
                    input.type = 'text';
                    input.id = field.id;
                    input.placeholder = '$0.00';
                    input.value = field.value ? formatCurrency(field.value) : '';
                    if (field.readonly) {
                        input.setAttribute('readonly', true);
                        input.classList.add('readonly');
                    }
                    addClasses(input, field.class);
                    break;

                case 'percentage':
                    input = document.createElement('input');
                    input.type = 'text';
                    input.id = field.id;
                    input.placeholder = '0.00%';
                    input.value = field.value ? formatPercentage(field.value) : '';
                    if (field.readonly) {
                        input.setAttribute('readonly', true);
                        input.classList.add('readonly');
                    }
                    addClasses(input, field.class);
                    break;

                case 'number':
                    input = document.createElement('input');
                    input.type = 'text';
                    input.id = field.id;
                    input.placeholder = '0';
                    input.value = field.value || '';
                    if (field.readonly) {
                        input.setAttribute('readonly', true);
                        input.classList.add('readonly');
                    }
                    addClasses(input, field.class);
                    break;

                case 'text':
                    input = document.createElement('input');
                    input.type = 'text';
                    input.id = field.id;
                    input.value = field.value || '';
                    if (field.readonly) {
                        input.setAttribute('readonly', true);
                        input.classList.add('readonly');
                    }
                    addClasses(input, field.class);
                    break;

                case 'date':
                    input = document.createElement('input');
                    input.type = 'date';
                    input.id = field.id;
                    input.value = field.value || '';
                    if (field.readonly) {
                        input.setAttribute('readonly', true);
                        input.classList.add('readonly');
                    }
                    addClasses(input, field.class);
                    break;

                case 'toggle':
                    const toggleContainer = document.createElement('div');
                    toggleContainer.className = 'toggle-container';

                    const toggleLabel = document.createElement('span');
                    toggleLabel.className = 'toggle-label';
                    toggleLabel.textContent = field.value ? 'Yes' : 'No';

                    const toggleSwitch = document.createElement('label');
                    toggleSwitch.className = 'toggle-switch';

                    input = document.createElement('input');
                    input.type = 'checkbox';
                    input.id = field.id;
                    input.checked = field.value;

                    input.addEventListener('change', function () {
                        toggleLabel.textContent = this.checked ? 'Yes' : 'No';
                    });

                    const toggleSlider = document.createElement('span');
                    toggleSlider.className = 'toggle-slider';

                    toggleSwitch.appendChild(input);
                    toggleSwitch.appendChild(toggleSlider);

                    toggleContainer.appendChild(toggleLabel);
                    toggleContainer.appendChild(toggleSwitch);

                    formRow.appendChild(toggleContainer);
                    break;

                case 'select':
                    input = document.createElement('select');
                    input.id = field.id;

                    // Add options
                    field.options.forEach(option => {
                        const optionElement = document.createElement('option');
                        optionElement.value = option.value;
                        optionElement.textContent = option.label;
                        if (option.value === field.value) {
                            optionElement.selected = true;
                        }
                        input.appendChild(optionElement);
                    });

                    if (field.readonly) {
                        input.setAttribute('disabled', true);
                        input.classList.add('readonly');
                    }
                    addClasses(input, field.class);
                    break;
            }

            if (input && field.type !== 'toggle') {
                formRow.appendChild(input);
            }

            sectionContent.appendChild(formRow);
        });

        sectionContainer.appendChild(sectionContent);
        container.appendChild(sectionContainer);
    });
}

// Helper function to format currency
function formatCurrency(value) {
    const numValue = parseFloat(value);
    if (isNaN(numValue)) {
        return '$0.00';
    }
    return '$' + numValue.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Helper function to format percentage
function formatPercentage(value) {
    const numValue = parseFloat(value);
    if (isNaN(numValue)) {
        return '0.00%';
    }
    return numValue.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }) + '%';
}

// Helper function to parse numeric input
function parseNumericInput(id) {
    const element = document.getElementById(id);
    if (!element) return 0;

    const value = element.value;
    if (!value) return 0;

    // Remove currency symbols, commas, and percentage signs
    const cleanValue = value.replace(/[$,\s%]/g, '');
    const numValue = parseFloat(cleanValue);

    return isNaN(numValue) ? 0 : numValue;
}

// Helper function to update read-only field
function updateReadOnlyField(id, value, formatFunction) {
    const element = document.getElementById(id);
    if (element) {
        // Check for NaN, Infinity, or very large numbers
        if (isNaN(value) || !isFinite(value) || Math.abs(value) > 1e12) {
            value = 0;
        }

        // Use the provided format function, or default to formatCurrency
        element.value = formatFunction ? formatFunction(value) : formatCurrency(value);

        // Apply profit/loss coloring
        if (element.classList.contains('profit-loss') ||
            id.includes('Profit') ||
            id.includes('Loss') ||
            id.includes('CashFlow') ||
            id.includes('Return')) {
            if (value > 0) {
                element.style.color = 'green';
            } else if (value < 0) {
                element.style.color = 'red';
            } else {
                element.style.color = ''; // Reset to default
            }
        }
    }
}

// Helper function to save input value to localStorage
function saveInputValue(id, value) {
    localStorage.setItem(id, value);
}

// Helper function to load saved inputs from localStorage
function loadSavedInputs(inputIds) {
    inputIds.forEach(id => {
        const savedValue = localStorage.getItem(id);
        const element = document.getElementById(id);

        if (savedValue && element) {
            if (element.type === 'checkbox') {
                element.checked = savedValue === 'true';

                // Update toggle label if applicable
                const toggleLabel = element.closest('.toggle-container')?.querySelector('.toggle-label');
                if (toggleLabel) {
                    toggleLabel.textContent = element.checked ? 'Yes' : 'No';
                }
            } else {
                element.value = savedValue;
            }
        }
    });
}

// Helper function to calculate monthly payment
function calculateMonthlyPayment(loanAmount, annualInterestRate, loanTermYears) {
    if (loanAmount <= 0 || annualInterestRate <= 0 || loanTermYears <= 0) {
        return 0;
    }

    const monthlyInterestRate = annualInterestRate / 100 / 12;
    const numberOfPayments = loanTermYears * 12;

    // Use try-catch to handle potential calculation errors
    try {
        const payment = loanAmount * monthlyInterestRate * Math.pow(1 + monthlyInterestRate, numberOfPayments) / (Math.pow(1 + monthlyInterestRate, numberOfPayments) - 1);

        // Check for NaN or Infinity
        if (isNaN(payment) || !isFinite(payment)) {
            return 0;
        }

        return payment;
    } catch (error) {
        console.error("Error calculating monthly payment:", error);
        return 0;
    }
}

// Helper function to apply profit/loss coloring
function applyProfitLossColoring() {
    const profitLossElements = document.querySelectorAll('.profit-loss');

    profitLossElements.forEach(element => {
        const value = parseNumericInput(element.id);

        if (value > 0) {
            element.classList.add('profit');
            element.classList.remove('loss');
        } else if (value < 0) {
            element.classList.add('loss');
            element.classList.remove('profit');
        } else {
            element.classList.remove('profit', 'loss');
        }
    });
}

// Helper function to get current date in YYYY-MM-DD format
function getCurrentDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

// Add export buttons to all tabs
function addExportButtonsToAllTabs() {
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabPanes.forEach(pane => {
        // Skip if export buttons already exist
        if (pane.querySelector('.export-buttons')) {
            return;
        }

        const exportButtonsContainer = document.createElement('div');
        exportButtonsContainer.className = 'export-buttons';

        const exportButtons = [
            { id: `${pane.id}-download-pdf`, label: 'Download PDF', icon: '📄' },
            { id: `${pane.id}-download-csv`, label: 'Download CSV', icon: '📊' },
            { id: `${pane.id}-print`, label: 'Print Report', icon: '🖨️' },
            { id: `${pane.id}-email`, label: 'Email Report', icon: '📧' }
        ];

        exportButtons.forEach(button => {
            const btn = document.createElement('button');
            btn.id = button.id;
            btn.innerHTML = `${button.icon} ${button.label}`;
            btn.addEventListener('click', () => {
                if (button.id.includes('download-pdf')) {
                    exportToPDF(pane.id);
                } else if (button.id.includes('download-csv')) {
                    exportToCSV(pane.id);
                } else if (button.id.includes('print')) {
                    printReport(pane.id);
                } else if (button.id.includes('email')) {
                    emailReport(pane.id);
                }
            });
            exportButtonsContainer.appendChild(btn);
        });

        pane.appendChild(exportButtonsContainer);
    });
}

// Add reset buttons to all tabs
function addResetButtonsToAllTabs() {
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabPanes.forEach(pane => {
        // Skip if reset button already exists
        if (pane.querySelector('.reset-button')) {
            return;
        }

        const resetButton = document.createElement('button');
        resetButton.className = 'reset-button';
        resetButton.innerHTML = '🔄 Reset All Fields';
        resetButton.addEventListener('click', () => {
            if (confirm('Are you sure you want to reset all fields? This action cannot be undone.')) {
                resetTabFields(pane.id);
            }
        });

        // Insert reset button before export buttons
        const exportButtons = pane.querySelector('.export-buttons');
        if (exportButtons) {
            pane.insertBefore(resetButton, exportButtons);
        } else {
            pane.appendChild(resetButton);
        }
    });
}

// Reset tab fields
function resetTabFields(tabId) {
    const tab = document.getElementById(tabId);
    if (!tab) return;

    // Reset all input fields
    const inputs = tab.querySelectorAll('input, select');
    inputs.forEach(input => {
        if (input.type === 'checkbox') {
            input.checked = false;
            // Update toggle label if applicable
            const toggleLabel = input.closest('.toggle-container')?.querySelector('.toggle-label');
            if (toggleLabel) {
                toggleLabel.textContent = 'No';
            }
        } else {
            input.value = '';
        }

        // Clear localStorage for this input
        localStorage.removeItem(input.id);
    });

    // Trigger calculations for the tab
    if (tabId === 'buying-tab') {
        calculateBuyingTab();
    } else if (tabId === 'selling-of-tab') {
        calculateSellingWithOwnerFinanceTab();
    } else if (tabId === 'selling-outright-tab') {
        calculateSellingOutrightTab();
    } else if (tabId === 'lease-option-tab') {
        calculateLeaseOptionTab();
    } else if (tabId === 'sandwich-lease-option-tab') {
        calculateSandwichLeaseOptionTab();
    } else if (tabId === 'of-extra-principal-tab') {
        calculateOwnerFinanceExtraPrincipalTab();
    }
}

// Export functions
async function exportToPDF(tabId) {
    const tabData = getTabData(tabId);
    if (!tabData || tabData.length === 0) {
        alert('No data available to export for this tab.');
        return;
    }

    const tabName = getTabDisplayName(tabId);
    const currentDate = new Date().toLocaleDateString();
    const fileName = `${tabName}_Report_${new Date().toISOString().split('T')[0]}.pdf`;

    try {
        // Initialize jsPDF
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Set up page dimensions and margins
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 20;
        const contentWidth = pageWidth - (margin * 2);
        let yPosition = margin;

        // Helper function to check if we need a new page
        const checkPageBreak = (requiredSpace) => {
            if (yPosition + requiredSpace > pageHeight - margin) {
                doc.addPage();
                yPosition = margin;
                return true;
            }
            return false;
        };

        // Add header
        doc.setFontSize(18);
        doc.setFont(undefined, 'bold');
        doc.text('Profit Genie Calculator', pageWidth / 2, yPosition, { align: 'center' });
        yPosition += 10;
        
        doc.setFontSize(14);
        doc.text(tabName + ' Report', pageWidth / 2, yPosition, { align: 'center' });
        yPosition += 8;
        
        doc.setFontSize(10);
        doc.setFont(undefined, 'normal');
        doc.text(`Generated on ${currentDate}`, pageWidth / 2, yPosition, { align: 'center' });
        yPosition += 15;

        // Add content sections
        tabData.forEach((section, sectionIndex) => {
            if (section.title) {
                checkPageBreak(15);
                
                // Section title
                doc.setFontSize(12);
                doc.setFont(undefined, 'bold');
                doc.text(section.title, margin, yPosition);
                yPosition += 2;
                
                // Section underline
                doc.setDrawColor(200, 200, 200);
                doc.line(margin, yPosition, pageWidth - margin, yPosition);
                yPosition += 8;
            }

            if (section.fields) {
                doc.setFontSize(10);
                doc.setFont(undefined, 'normal');
                
                section.fields.forEach((field, fieldIndex) => {
                    checkPageBreak(8);
                    
                    const value = getFieldValue(field.id) || '(not entered)';
                    
                    // Field label (left aligned)
                    doc.setFont(undefined, 'bold');
                    doc.text(field.label, margin, yPosition);
                    
                    // Field value (right aligned)
                    doc.setFont(undefined, 'normal');
                    const valueText = String(value);
                    doc.text(valueText, pageWidth - margin, yPosition, { align: 'right' });
                    
                    yPosition += 6;
                    
                    // Add subtle line between fields
                    if (fieldIndex < section.fields.length - 1) {
                        doc.setDrawColor(240, 240, 240);
                        doc.line(margin, yPosition, pageWidth - margin, yPosition);
                        yPosition += 2;
                    }
                });
            }

            // Add space between sections
            if (sectionIndex < tabData.length - 1) {
                yPosition += 10;
            }
        });

        // Save the PDF
        if (isNative && Filesystem) {
            // For native mobile apps (iOS/Android)
            const pdfOutput = doc.output('datauristring');
            const base64Data = pdfOutput.split(',')[1];
            
            try {
                await Filesystem.writeFile({
                    path: fileName,
                    data: base64Data,
                    directory: 'DOCUMENTS',
                });

                // Get file URI and try to open it
                const result = await Filesystem.getUri({
                    path: fileName,
                    directory: 'DOCUMENTS',
                });

                const fileUri = result.uri;
                
                // Try to open the PDF
                const Browser = window.Capacitor?.Plugins?.Browser;
                if (Browser && fileUri) {
                    await Browser.open({ url: fileUri });
                } else {
                    alert(`PDF saved successfully to Documents folder: ${fileName}`);
                }
            } catch (error) {
                console.error('Error saving PDF on device:', error);
                alert('Failed to save PDF on device.');
            }
        } else {
            // For web browsers
            doc.save(fileName);
        }
    } catch (error) {
        console.error('Error generating PDF:', error);
        alert('Failed to generate PDF. Please try again.');
    }
}

async function exportToCSV(tabId) {
    const tabData = getTabData(tabId);
    if (!tabData || tabData.length === 0) {
        alert('No data available to export for this tab.');
        return;
    }

    const csvContent = convertToCSV(tabData, tabId);
    const fileName = `${getTabDisplayName(tabId)}_Report_${new Date().toISOString()}.csv`;

    if (isNative) {
        // ✅ Native Android/iOS
        console.log("trying");

        try {
            await Filesystem.writeFile({
                path: fileName,
                data: csvContent,
                directory: 'DOCUMENTS',
                encoding: 'utf8',
            });

            // alert('CSV file saved to device Documents folder.');
            // Get file URI
            const result = await Filesystem.getUri({
                path: fileName,
                directory: 'DOCUMENTS',
            });

            const fileUri = result.uri;

            // Try to open file with Browser plugin (for CSV viewing apps)
            const Browser = window.Capacitor?.Plugins?.Browser;
            if (Browser && fileUri) {
                await Browser.open({ url: fileUri });
            } else {
                alert(`File saved at ${fileUri}, but opening it failed.`);
            }
        } catch (error) {
            console.error('Error saving CSV on device:', error);
            alert('Failed to save file on device.');
        }
    } else {
        // ✅ Web
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', fileName);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

function printReport(tabId) {
    const tabData = getTabData(tabId);
    if (!tabData || tabData.length === 0) {
        alert('No data available to print for this tab.');
        return;
    }

    // Create print content with proper tab name
    const tabName = getTabDisplayName(tabId);
    const currentDate = new Date().toLocaleDateString();

    // Create a new window for printing
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>${tabName} Report</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .header { text-align: center; margin-bottom: 30px; }
                .report-title { font-size: 24px; font-weight: bold; color: #333; }
                .date { color: #666; margin-top: 10px; }
                .section { margin-bottom: 25px; }
                .section-title { font-size: 18px; font-weight: bold; color: #444; margin-bottom: 10px; border-bottom: 2px solid #ddd; padding-bottom: 5px; }
                .field-row { display: flex; justify-content: space-between; padding: 5px 0; border-bottom: 1px solid #eee; }
                .field-label { font-weight: bold; }
                .field-value { text-align: right; }
                @media print { body { margin: 0; } }
            </style>
        </head>
        <body>
            <div class="header">
                <div class="report-title">Deal Flow Pro Calculator - ${tabName}</div>
                <div class="date">Generated on ${currentDate}</div>
            </div>
            ${generatePDFContent(tabData, tabId)}
        </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
}

function emailReport(tabId) {
    const tabData = getTabData(tabId);
    if (!tabData || tabData.length === 0) {
        alert('No data available to email for this tab.');
        return;
    }

    const tabName = getTabDisplayName(tabId);
    const currentDate = new Date().toLocaleDateString();

    // Generate email content
    let emailBody = `Deal Flow Pro Calculator - ${tabName} Report\\n`;
    emailBody += `Generated on ${currentDate}\\n\\n`;

    // Add tab data to email body
    tabData.forEach(section => {
        if (section.title) {
            emailBody += `${section.title}\\n`;
            emailBody += '='.repeat(section.title.length) + '\\n';
        }

        if (section.fields) {
            section.fields.forEach(field => {
                const value = getFieldValue(field.id) || '(not entered)';
                emailBody += `${field.label}: ${value}\\n`;
            });
        }
        emailBody += '\\n';
    });

    // Create mailto link
    const subject = encodeURIComponent(`Deal Flow Pro Calculator - ${tabName} Report`);
    const body = encodeURIComponent(emailBody);
    const mailtoLink = `mailto:?subject=${subject}&body=${body}`;

    // Open email client
    window.location.href = mailtoLink;
}

// Helper function to generate PDF content
function generatePDFContent(tabData, tabId) {
    let content = '';

    tabData.forEach(section => {
        if (section.title) {
            content += `<div class="section">`;
            content += `<div class="section-title">${section.title}</div>`;
        }

        if (section.fields) {
            section.fields.forEach(field => {
                const value = getFieldValue(field.id) || '(not entered)';
                content += `<div class="field-row">`;
                content += `<div class="field-label">${field.label}</div>`;
                content += `<div class="field-value">${value}</div>`;
                content += `</div>`;
            });
        }

        if (section.title) {
            content += `</div>`;
        }
    });

    return content;
}

// Helper function to get tab display name
function getTabDisplayName(tabId) {
    const tabNames = {
        'buying': 'Buying',
        'buying-tab': 'Buying',
        'selling-with-owner-finance': 'Owner Finance',
        'selling-with-owner-finance-tab': 'Owner Finance',
        'selling-of-tab': 'Owner Finance',
        'dynamic-selling-of-form': 'Owner Finance',
        'selling-outright': 'Selling Outright',
        'selling-outright-tab': 'Selling Outright',
        'selling-with-lease-option': 'Lease Option',
        'selling-with-lease-option-tab': 'Lease Option',
        'lease-option-tab': 'Lease Option',
        'dynamic-lease-option-form': 'Lease Option',
        'sandwich-lease-option': 'Sandwich LO',
        'sandwich-lease-option-tab': 'Sandwich LO',
        'owner-finance-extra-principal': 'OFEP',
        'of-extra-principal': 'OFEP',
        'of-extra-principal-tab': 'OFEP',
        'dynamic-owner-finance-extra-principal-form': 'Owner Finance Extra Principal',
        'amortization': 'Amortization',
        'amortization-tab': 'Amortization'
    };
    return tabNames[tabId] || 'Unknown Tab';
}

// Helper function to get tab data structure
function getTabData(tabId) {
    // Get the currently active tab if no tabId provided
    if (!tabId) {
        const activeTab = document.querySelector('.tab-button.active');
        if (activeTab) {
            tabId = activeTab.textContent.toLowerCase().replace(/\s+/g, '-');
        } else {
            tabId = 'buying'; // default
        }
    }

    // Map tab IDs to actual container IDs
    const containerIdMap = {
        'buying': 'dynamic-buying-form',
        'selling-with-owner-finance': 'dynamic-selling-of-form',
        'selling-outright': 'dynamic-selling-outright-form',
        'selling-with-lease-option': 'dynamic-lease-option-form',
        'sandwich-lease-option': 'dynamic-sandwich-lease-option-form',
        'of-extra-principal': 'dynamic-owner-finance-extra-principal-form',
        'owner-finance-extra-principal': 'dynamic-owner-finance-extra-principal-form',
        'amortization': 'dynamic-amortization-form'
    };

    const containerId = containerIdMap[tabId] || `dynamic-${tabId}-form`;
    const container = document.getElementById(containerId);

    // If container not found, try to find the currently visible tab content
    if (!container) {
        const visibleContainers = document.querySelectorAll('[id*="dynamic-"][id*="-form"]:not([style*="display: none"])');
        if (visibleContainers.length > 0) {
            return extractDataFromContainer(visibleContainers[0]);
        }
        return null;
    }

    return extractDataFromContainer(container);
}

function extractDataFromContainer(container) {
    const sections = [];
    const sectionElements = container.querySelectorAll('div.section');

    sectionElements.forEach(sectionEl => {
        // Get section title from the heading element
        const headingEl = sectionEl.querySelector('h3, h2, .section-title');
        let sectionTitle = 'Section';

        if (headingEl) {
            sectionTitle = headingEl.textContent.trim();
        } else {
            // Fallback: look for text content that looks like a title
            const textNodes = Array.from(sectionEl.childNodes).filter(node =>
                node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0
            );
            if (textNodes.length > 0) {
                sectionTitle = textNodes[0].textContent.trim();
            }
        }

        const section = {
            title: sectionTitle,
            fields: []
        };

        // Get all input fields in this section
        const fieldElements = sectionEl.querySelectorAll('input, select, textarea');
        fieldElements.forEach(fieldEl => {
            // Find the associated label
            let label = fieldEl.previousElementSibling;
            if (!label || label.tagName !== 'LABEL') {
                // Try to find label by for attribute
                label = sectionEl.querySelector(`label[for="${fieldEl.id}"]`);
            }

            if (label) {
                const value = fieldEl.value || fieldEl.textContent || '';
                // Include all fields, even empty ones for structure
                section.fields.push({
                    id: fieldEl.id,
                    label: label.textContent.trim(),
                    type: fieldEl.type || fieldEl.tagName.toLowerCase(),
                    value: value.trim()
                });
            }
        });

        // Add section if it has any fields
        if (section.fields.length > 0) {
            sections.push(section);
        }
    });

    return sections;
}

// Initialize Buying Tab
function initBuyingTab() {
    const container = document.getElementById('dynamic-buying-form');

    const sections = [
        {
            title: 'PROPERTY INFORMATION',
            fields: [
                { id: 'buyingAddress', label: 'Address', type: 'text', value: '' },
                { id: 'buyingDate', label: 'Date', type: 'date', value: '' }
            ]
        },
        {
            title: 'ACQUISITION COSTS',
            fields: [
                { id: 'buyingDownPayment', label: 'Down Payment', type: 'currency', value: '' },
                { id: 'buyingSellerCarryback', label: 'Seller Carryback', type: 'currency', value: '' },
                { id: 'buyingPurchasePrice', label: 'Purchase Price', type: 'currency', value: '' },
                { id: 'buyingClosingCosts', label: 'Closing Costs', type: 'currency', value: '' },
                { id: 'buyingFixUpCost', label: 'Fix-Up Cost', type: 'currency', value: '' },
                { id: 'buyingAdvertisingBuy', label: 'Advertising (BUY)', type: 'currency', value: '' },
                { id: 'buyingAdvertisingSell', label: 'Advertising (SELL)', type: 'currency', value: '' },
                { id: 'buyingMiscCosts', label: 'Miscellaneous Costs', type: 'currency', value: '' },
                { id: 'buyingHoldingCosts', label: 'Holding Costs', type: 'currency', value: '' },
                { id: 'buyingOtherCosts', label: 'Other Costs', type: 'currency', value: '' },
                { id: 'buyingTotalCost', label: 'Total Cost', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'buyingTotalBuyCost', label: 'Total Buy Cost', type: 'currency', value: '', readonly: true, class: 'readonly' }
            ]
        },
        {
            title: 'FIRST LOAN TERMS',
            fields: [
                { id: 'buyingFirstLoanAmount', label: 'First Loan Amount', type: 'currency', value: '' },
                { id: 'buyingFirstLoanInterestRate', label: 'Annual Interest Rate (%)', type: 'percentage', value: '' },
                { id: 'buyingFirstLoanTerm', label: 'Loan Term (Years)', type: 'number', value: '' },
                { id: 'buyingFirstLoanInterestOnly', label: 'Interest Only', type: 'toggle', value: false },
                { id: 'buyingFirstLoanPayment', label: 'P&I Payment on 1st', type: 'currency', value: '', readonly: true, class: 'readonly' }
            ]
        },
        {
            title: 'SECOND LOAN TERMS',
            fields: [
                { id: 'buyingSecondLoanAmount', label: 'Second Loan Amount', type: 'currency', value: '' },
                { id: 'buyingSecondLoanInterestRate', label: 'Annual Interest Rate (%)', type: 'percentage', value: '' },
                { id: 'buyingSecondLoanTerm', label: 'Loan Term (Years)', type: 'number', value: '' },
                { id: 'buyingSecondLoanInterestOnly', label: 'Interest Only', type: 'toggle', value: false },
                { id: 'buyingSecondLoanPayment', label: 'P&I Payment on 2nd', type: 'currency', value: '', readonly: true, class: 'readonly' }
            ]
        },
        {
            title: 'MONTHLY OUTGOING',
            fields: [
                { id: 'buyingMonthlyTaxInsHOA', label: 'Tax/Insurance/HOA (Monthly)', type: 'currency', value: '' },
                { id: 'buyingTotalUnderlyingPayments', label: 'Total Underlying Payments', type: 'currency', value: '', readonly: true, class: 'readonly' }
            ]
        }
    ];

    generateForm(container, sections);

    // Add event listeners for calculations
    const inputIds = [
        'buyingDownPayment', 'buyingSellerCarryback', 'buyingPurchasePrice', 'buyingFirstLoanAmount', 'buyingSecondLoanAmount',
        'buyingClosingCosts', 'buyingFixUpCost', 'buyingAdvertisingBuy', 'buyingAdvertisingSell',
        'buyingMiscCosts', 'buyingHoldingCosts', 'buyingOtherCosts', 'buyingTotalCost', 'buyingTotalBuyCost',
        'buyingFirstLoanInterestRate', 'buyingFirstLoanTerm', 'buyingFirstLoanInterestOnly', 'buyingFirstLoanPayment',
        'buyingSecondLoanInterestRate', 'buyingSecondLoanTerm', 'buyingSecondLoanInterestOnly', 'buyingSecondLoanPayment',
        'buyingMonthlyTaxInsHOA', 'buyingTotalUnderlyingPayments', 'buyingAddress', 'buyingDate'
    ];

    inputIds.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('input', () => {
                calculateBuyingTab();
                saveInputValue(id, element.value);
                syncGlobalFields();
                calculateSellingOutrightTab(); // Add this to trigger Selling Outright calculations
                calculateLeaseOptionTab(); // Add this to trigger Lease Option calculations
                // Update amortization if tab is initialized
                if (typeof loadLoanDataFromTabs === 'function' && document.getElementById('dynamic-amortization-form')) {
                    loadLoanDataFromTabs();
                    if (typeof calculateAllAmortizationSchedules === 'function') {
                        calculateAllAmortizationSchedules();
                    }
                }
            });
            element.addEventListener('change', () => {
                calculateBuyingTab();
                saveInputValue(id, element.type === 'checkbox' ? element.checked : element.value);
                syncGlobalFields();
                calculateSellingOutrightTab(); // Add this to trigger Selling Outright calculations
                calculateLeaseOptionTab(); // Add this to trigger Lease Option calculations
                // Update amortization if tab is initialized
                if (typeof loadLoanDataFromTabs === 'function' && document.getElementById('dynamic-amortization-form')) {
                    loadLoanDataFromTabs();
                    if (typeof calculateAllAmortizationSchedules === 'function') {
                        calculateAllAmortizationSchedules();
                    }
                }
            });
        }
    });

    // Load saved inputs
    loadSavedInputs(inputIds);

    // Initial calculation
    calculateBuyingTab();
}

// Calculate Buying Tab
function calculateBuyingTab() {
    const downPayment = parseNumericInput('buyingDownPayment');
    const sellerCarryback = parseNumericInput('buyingSellerCarryback');
    const firstLoanAmount = parseNumericInput('buyingFirstLoanAmount');
    const secondLoanAmount = parseNumericInput('buyingSecondLoanAmount');

    // Calculate Purchase Price
    const purchasePrice = downPayment + sellerCarryback + firstLoanAmount + secondLoanAmount;
    updateReadOnlyField('buyingPurchasePrice', purchasePrice);

    // Calculate Total Cost (additional costs only)
    const closingCosts = parseNumericInput('buyingClosingCosts');
    const fixUpCost = parseNumericInput('buyingFixUpCost');
    const advertisingBuy = parseNumericInput('buyingAdvertisingBuy');
    const advertisingSell = parseNumericInput('buyingAdvertisingSell');
    const miscCosts = parseNumericInput('buyingMiscCosts');
    const holdingCosts = parseNumericInput('buyingHoldingCosts');
    const otherCosts = parseNumericInput('buyingOtherCosts');

    const totalCost = closingCosts + fixUpCost + advertisingBuy + advertisingSell + miscCosts + holdingCosts + otherCosts;
    updateReadOnlyField('buyingTotalCost', totalCost);

    // Calculate Total Buy Cost (purchase price + additional costs)
    const totalBuyCost = purchasePrice + totalCost;
    updateReadOnlyField('buyingTotalBuyCost', totalBuyCost);

    // Calculate loan payments
    const firstLoanInterestRate = parseNumericInput('buyingFirstLoanInterestRate');
    const firstLoanTerm = parseNumericInput('buyingFirstLoanTerm');
    const firstLoanInterestOnly = document.getElementById('buyingFirstLoanInterestOnly')?.checked || false;

    let firstLoanPayment = 0;
    if (firstLoanAmount > 0 && firstLoanInterestRate > 0 && firstLoanTerm > 0) {
        if (firstLoanInterestOnly) {
            firstLoanPayment = (firstLoanAmount * firstLoanInterestRate / 100) / 12;
        } else {
            firstLoanPayment = calculateMonthlyPayment(firstLoanAmount, firstLoanInterestRate, firstLoanTerm);
        }
    }
    updateReadOnlyField('buyingFirstLoanPayment', firstLoanPayment);

    const secondLoanInterestRate = parseNumericInput('buyingSecondLoanInterestRate');
    const secondLoanTerm = parseNumericInput('buyingSecondLoanTerm');
    const secondLoanInterestOnly = document.getElementById('buyingSecondLoanInterestOnly')?.checked || false;

    let secondLoanPayment = 0;
    if (secondLoanAmount > 0 && secondLoanInterestRate > 0 && secondLoanTerm > 0) {
        if (secondLoanInterestOnly) {
            secondLoanPayment = (secondLoanAmount * secondLoanInterestRate / 100) / 12;
        } else {
            secondLoanPayment = calculateMonthlyPayment(secondLoanAmount, secondLoanInterestRate, secondLoanTerm);
        }
    }
    updateReadOnlyField('buyingSecondLoanPayment', secondLoanPayment);

    // Calculate total underlying payments
    const monthlyTaxInsHOA = parseNumericInput('buyingMonthlyTaxInsHOA');
    const totalUnderlyingPayments = firstLoanPayment + secondLoanPayment + monthlyTaxInsHOA;
    updateReadOnlyField('buyingTotalUnderlyingPayments', totalUnderlyingPayments);
}

// Sync global fields across tabs
function syncGlobalFields() {
    const address = document.getElementById('buyingAddress')?.value || '';
    const date = document.getElementById('buyingDate')?.value || '';

    // Sync to other tabs
    const addressFields = document.querySelectorAll('[id$="Address"]');
    const dateFields = document.querySelectorAll('[id$="Date"]');

    addressFields.forEach(field => {
        if (field.id !== 'buyingAddress') {
            field.value = address;
        }
    });

    dateFields.forEach(field => {
        if (field.id !== 'buyingDate') {
            field.value = date;
        }
    });
}

// Initialize Owner Finance Tab
function initSellingWithOwnerFinanceTab() {
    const container = document.getElementById('dynamic-selling-of-form');

    const sections = [
        {
            title: 'PROPERTY INFORMATION',
            fields: [
                { id: 'sellingOfAddress', label: 'Address', type: 'text', value: '' },
                { id: 'sellingOfDate', label: 'Date', type: 'date', value: '' }
            ]
        },
        {
            title: 'DEAL INFORMATION',
            fields: [
                { id: 'sellingOfSellingPrice', label: 'Selling Price', type: 'currency', value: '0' },
                { id: 'sellingOfBuyerDownPayment', label: 'Buyer Down Payment', type: 'currency', value: '0' },
                { id: 'sellingOfNewLoanAmount', label: 'New (Wrap) Loan Amount', type: 'currency', value: '0', readonly: true, class: 'readonly' }
            ]
        },
        {
            title: 'LOAN TERMS',
            fields: [
                { id: 'sellingOfInterestRate', label: 'Annual Interest Rate (%)', type: 'percentage', value: '0' },
                { id: 'sellingOfLoanTerm', label: 'Loan Term (Years)', type: 'number', value: '0' },
                { id: 'sellingOfInterestOnly', label: 'Interest Only', type: 'toggle', value: false },
                { id: 'sellingOfBackEndPoints', label: 'Back-End Points (%)', type: 'percentage', value: '0' },
                { id: 'sellingOfPIPaymentReceiving', label: 'P&I Payment (Receiving)', type: 'currency', value: '0', readonly: true, class: 'readonly' }
            ]
        },
        {
            title: 'YIELD CALCULATOR',
            fields: [
                { id: 'sellingOfTotalUpFrontCost', label: 'Total Up Front Cost', type: 'currency', value: '0', readonly: true, class: 'readonly' },
                { id: 'sellingOfDownPaymentFromNewBuyer', label: 'Down Payment from New Buyer', type: 'currency', value: '0', readonly: true, class: 'readonly' },
                { id: 'sellingOfMonthlyPIPaymentUnderlying', label: 'Monthly P/I Payment on Underlying Loan', type: 'currency', value: '0', readonly: true, class: 'readonly' },
                { id: 'sellingOfMonthlyPIPaymentFromNewBuyer', label: 'Monthly P/I Payment from New Buyer', type: 'currency', value: '0', readonly: true, class: 'readonly' },
                { id: 'sellingOfMonthlyPaymentWithTaxInsHOA', label: 'Monthly Payment Including Tax/Ins/HOA', type: 'currency', value: '0', readonly: true, class: 'readonly' },
                { id: 'sellingOfMonthlyCashFlow', label: 'Monthly Cash Flow', type: 'currency', value: '0', readonly: true, class: 'readonly profit-loss' },
                { id: 'sellingOfAnnualCashOnCashReturn', label: 'Annual Cash-on-Cash Return (%)', type: 'percentage', value: '0', readonly: true, class: 'readonly profit-loss' }
            ]
        },
        {
            title: 'BACK-END SALE',
            fields: [
                { id: 'sellingOfBalloonPaymentDue', label: 'Balloon Payment Due (Years)', type: 'number', value: '0' },
                { id: 'sellingOfPrincipalStillOwed', label: 'Principal Still Owed on 1st + 2nd', type: 'currency', value: '0', readonly: true, class: 'readonly' },
                { id: 'sellingOfPayoffOnYourLoan', label: 'Payoff on Your Loan (Owed to You)', type: 'currency', value: '0', readonly: true, class: 'readonly' },
                { id: 'sellingOfSellerCarrybackPayoff', label: 'Seller Carryback Payoff', type: 'currency', value: '0', readonly: true, class: 'readonly' },
                { id: 'sellingOfBackEndSaleProfit', label: 'Back-End Sale Profit', type: 'currency', value: '0', readonly: true, class: 'readonly profit-loss' }
            ]
        },
        {
            title: 'TOTAL PROFIT',
            fields: [
                { id: 'sellingOfUpFrontProfitLoss', label: 'Up-Front Profit/Loss', type: 'currency', value: '0', readonly: true, class: 'readonly profit-loss' },
                { id: 'sellingOfMonthlyPositiveCashFlow', label: 'Monthly Positive Cash Flow', type: 'currency', value: '0', readonly: true, class: 'readonly profit-loss' },
                { id: 'sellingOfBackEndProfitLoss', label: 'Back-End Profit/Loss', type: 'currency', value: '0', readonly: true, class: 'readonly profit-loss' },
                { id: 'sellingOfTotalProfit', label: 'Total Profit', type: 'currency', value: '0', readonly: true, class: 'readonly profit-loss' },
                { id: 'sellingOfProfitPercentage', label: 'Profit % of Resale Value (%)', type: 'percentage', value: '0', readonly: true, class: 'readonly profit-loss' }
            ]
        }
    ];

    generateForm(container, sections);

    // Add event listeners for calculations
    const inputIds = [
        'sellingOfSellingPrice', 'sellingOfBuyerDownPayment', 'sellingOfInterestRate',
        'sellingOfLoanTerm', 'sellingOfInterestOnly', 'sellingOfBackEndPoints',
        'sellingOfBalloonPaymentDue', 'sellingOfAddress', 'sellingOfDate'
    ];

    inputIds.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('input', () => {
                calculateSellingWithOwnerFinanceTab();
                saveInputValue(id, element.value);
                // Update amortization if tab is initialized
                if (typeof loadLoanDataFromTabs === 'function' && document.getElementById('dynamic-amortization-form')) {
                    loadLoanDataFromTabs();
                    if (typeof calculateAllAmortizationSchedules === 'function') {
                        calculateAllAmortizationSchedules();
                    }
                }
            });
            element.addEventListener('change', () => {
                calculateSellingWithOwnerFinanceTab();
                saveInputValue(id, element.type === 'checkbox' ? element.checked : element.value);
                // Update amortization if tab is initialized
                if (typeof loadLoanDataFromTabs === 'function' && document.getElementById('dynamic-amortization-form')) {
                    loadLoanDataFromTabs();
                    if (typeof calculateAllAmortizationSchedules === 'function') {
                        calculateAllAmortizationSchedules();
                    }
                }
            });
        }
    });

    // Load saved inputs
    loadSavedInputs(inputIds);

    // Initial calculation
    calculateSellingWithOwnerFinanceTab();
}

// Calculate Owner Finance Tab
function calculateSellingWithOwnerFinanceTab() {
    const sellingPrice = parseNumericInput('sellingOfSellingPrice');
    const buyerDownPayment = parseNumericInput('sellingOfBuyerDownPayment');

    // Calculate New Loan Amount
    const newLoanAmount = sellingPrice - buyerDownPayment;
    updateReadOnlyField('sellingOfNewLoanAmount', newLoanAmount);

    // Calculate P&I Payment (Receiving)
    const interestRate = parseNumericInput('sellingOfInterestRate');
    const loanTerm = parseNumericInput('sellingOfLoanTerm');
    const interestOnly = document.getElementById('sellingOfInterestOnly')?.checked || false;

    let piPaymentReceiving = 0;
    if (newLoanAmount > 0 && interestRate > 0 && loanTerm > 0) {
        if (interestOnly) {
            piPaymentReceiving = (newLoanAmount * interestRate / 100) / 12;
        } else {
            piPaymentReceiving = calculateMonthlyPayment(newLoanAmount, interestRate, loanTerm);
        }
    }
    updateReadOnlyField('sellingOfPIPaymentReceiving', piPaymentReceiving);

    // Get data from Buying tab
    const buyingDownPayment = parseNumericInput('buyingDownPayment');
    const buyingTotalCost = parseNumericInput('buyingTotalCost');
    const buyingFirstLoanPayment = parseNumericInput('buyingFirstLoanPayment');
    const buyingSecondLoanPayment = parseNumericInput('buyingSecondLoanPayment');
    const buyingMonthlyTaxInsHOA = parseNumericInput('buyingMonthlyTaxInsHOA');
    const buyingSellerCarryback = parseNumericInput('buyingSellerCarryback');

    // Calculate Total Up Front Cost
    const totalUpFrontCost = buyingDownPayment + buyingTotalCost;
    updateReadOnlyField('sellingOfTotalUpFrontCost', totalUpFrontCost);

    // Auto-populate Down Payment from New Buyer
    updateReadOnlyField('sellingOfDownPaymentFromNewBuyer', buyerDownPayment);

    // Calculate Monthly P/I Payment on Underlying Loan
    const monthlyPIPaymentUnderlying = buyingFirstLoanPayment + buyingSecondLoanPayment;
    updateReadOnlyField('sellingOfMonthlyPIPaymentUnderlying', monthlyPIPaymentUnderlying);

    // Auto-populate Monthly P/I Payment from New Buyer
    updateReadOnlyField('sellingOfMonthlyPIPaymentFromNewBuyer', piPaymentReceiving);

    // Calculate Monthly Payment Including Tax/Ins/HOA
    const monthlyPaymentWithTaxInsHOA = piPaymentReceiving + buyingMonthlyTaxInsHOA;
    updateReadOnlyField('sellingOfMonthlyPaymentWithTaxInsHOA', monthlyPaymentWithTaxInsHOA);

    // Calculate Monthly Cash Flow
    const monthlyCashFlow = piPaymentReceiving - monthlyPIPaymentUnderlying;
    updateReadOnlyField('sellingOfMonthlyCashFlow', monthlyCashFlow);

    // Calculate Up-Front Profit/Loss using spreadsheet formula: =B19-B15-B7
    // B19 = Buyer Down Payment, B15 = Total Cost, B7 = Buying Down Payment
    const upFrontProfitLoss = buyerDownPayment - buyingTotalCost - buyingDownPayment;
    updateReadOnlyField('sellingOfUpFrontProfitLoss', upFrontProfitLoss);

    // Calculate Annual Cash-on-Cash Return
    const annualCashFlow = monthlyCashFlow * 12;
    // Updated formula to match spreadsheet exactly: ((G9*12)+B19)/(G4) = (Annual Cash Flow + Selling Down Payment) / Total Up Front Cost
    // G9 = Monthly Cash Flow, B19 = Selling Down Payment (buyerDownPayment), G4 = Total Up Front Cost
    const annualCashOnCashReturn = totalUpFrontCost > 0 ?
        ((monthlyCashFlow * 12 + buyerDownPayment) / totalUpFrontCost) * 100 : 0;
    updateReadOnlyField('sellingOfAnnualCashOnCashReturn', annualCashOnCashReturn, formatPercentage);

    // Calculate Back-End Sale values
    const balloonPaymentDue = parseNumericInput('sellingOfBalloonPaymentDue');
    const balloonPaymentDueMonths = balloonPaymentDue * 12;

    // Calculate remaining balances using loan amortization
    const buyingFirstLoanAmount = parseNumericInput('buyingFirstLoanAmount');
    const buyingSecondLoanAmount = parseNumericInput('buyingSecondLoanAmount');
    const buyingFirstLoanInterestRate = parseNumericInput('buyingFirstLoanInterestRate');
    const buyingSecondLoanInterestRate = parseNumericInput('buyingSecondLoanInterestRate');
    const buyingFirstLoanTerm = parseNumericInput('buyingFirstLoanTerm');
    const buyingSecondLoanTerm = parseNumericInput('buyingSecondLoanTerm');

    const principalStillOwedFirst = calculateRemainingBalance(
        buyingFirstLoanAmount,
        buyingFirstLoanInterestRate,
        buyingFirstLoanTerm,
        balloonPaymentDueMonths
    );

    const principalStillOwedSecond = calculateRemainingBalance(
        buyingSecondLoanAmount,
        buyingSecondLoanInterestRate,
        buyingSecondLoanTerm,
        balloonPaymentDueMonths
    );

    const principalStillOwed = principalStillOwedFirst + principalStillOwedSecond;
    updateReadOnlyField('sellingOfPrincipalStillOwed', principalStillOwed);

    // Calculate Payoff on Your Loan
    const payoffOnYourLoan = calculateRemainingBalance(
        newLoanAmount,
        interestRate,
        loanTerm,
        balloonPaymentDueMonths
    );
    updateReadOnlyField('sellingOfPayoffOnYourLoan', payoffOnYourLoan);

    // Auto-populate Seller Carryback Payoff
    updateReadOnlyField('sellingOfSellerCarrybackPayoff', buyingSellerCarryback);

    // Calculate Back-End Sale Profit
    // Updated formula to match spreadsheet: Payoff on Your Loan - Principal Still Owed - Seller Carryback
    const backEndSaleProfit = payoffOnYourLoan - principalStillOwed - buyingSellerCarryback;
    updateReadOnlyField('sellingOfBackEndSaleProfit', backEndSaleProfit);

    // Calculate Total Profit components
    updateReadOnlyField('sellingOfMonthlyPositiveCashFlow', monthlyCashFlow);
    updateReadOnlyField('sellingOfBackEndProfitLoss', backEndSaleProfit);

    // Updated formula to match spreadsheet: Up-Front Profit/Loss + (Monthly Cash Flow * 12 * Years) + Back-End Profit
    // For Monthly Positive Cash Flow in the total section, we're showing the value based on spreadsheet formula =G9*(G12*12)
    // This multiplies monthly cash flow by 12 months and by the balloon payment years
    const monthlyPositiveCashFlowTotal = monthlyCashFlow * 12 * balloonPaymentDue;
    updateReadOnlyField('sellingOfMonthlyPositiveCashFlow', monthlyPositiveCashFlowTotal);

    // Calculate Total Profit using original formula: Up-Front Profit/Loss + (Monthly Cash Flow * 12 * Years) + Back-End Profit
    const totalProfit = upFrontProfitLoss + (monthlyCashFlow * 12 * balloonPaymentDue) + backEndSaleProfit;
    updateReadOnlyField('sellingOfTotalProfit', totalProfit);

    // Calculate Profit Percentage
    // Updated formula to match spreadsheet: Total Profit / Selling Price
    const profitPercentage = sellingPrice > 0 ? (totalProfit / sellingPrice) * 100 : 0;
    updateReadOnlyField('sellingOfProfitPercentage', profitPercentage, formatPercentage);
}

// Helper function to calculate remaining balance
function calculateRemainingBalance(loanAmount, annualRate, termYears, paymentsMade) {
    if (loanAmount <= 0 || annualRate <= 0 || termYears <= 0 || paymentsMade <= 0) {
        return loanAmount;
    }

    const monthlyRate = annualRate / 100 / 12;
    const totalPayments = termYears * 12;

    if (paymentsMade >= totalPayments) {
        return 0;
    }

    try {
        const monthlyPayment = calculateMonthlyPayment(loanAmount, annualRate, termYears);
        let balance = loanAmount;

        for (let i = 0; i < paymentsMade; i++) {
            const interestPayment = balance * monthlyRate;
            const principalPayment = monthlyPayment - interestPayment;
            balance -= principalPayment;

            if (balance <= 0) {
                return 0;
            }
        }

        return balance;
    } catch (error) {
        console.error("Error calculating remaining balance:", error);
        return loanAmount;
    }
}

// Initialize Selling Outright Tab
function initSellingOutrightTab() {
    const container = document.getElementById('dynamic-selling-outright-form');

    const sections = [
        {
            title: 'ACQUISITION INFORMATION',
            fields: [
                { id: 'sellingOutrightAddress', label: 'Address', type: 'text', value: '', readonly: true, class: 'readonly' },
                { id: 'sellingOutrightDate', label: 'Date', type: 'date', value: '', readonly: true, class: 'readonly' },
                { id: 'sellingOutrightPurchasePrice', label: 'Purchase Price', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'sellingOutrightTotalBuyCost', label: 'Total Buy Cost', type: 'currency', value: '', readonly: true, class: 'readonly' }
            ]
        },
        {
            title: 'EXISTING LOANS ON THE PROPERTY',
            fields: [
                { id: 'sellingOutrightFirstLoanAmount', label: 'First Loan Amount', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'sellingOutrightFirstLoanInterestRate', label: 'Annual Interest Rate (%)', type: 'percentage', value: '', readonly: true, class: 'readonly' },
                { id: 'sellingOutrightFirstLoanTerm', label: 'Loan Term (Years)', type: 'number', value: '', readonly: true, class: 'readonly' },
                { id: 'sellingOutrightFirstLoanPayment', label: 'P&I Payment on 1st', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'sellingOutrightSecondLoanAmount', label: 'Second Loan Amount', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'sellingOutrightSecondLoanInterestRate', label: 'Annual Interest Rate (%)', type: 'percentage', value: '', readonly: true, class: 'readonly' },
                { id: 'sellingOutrightSecondLoanTerm', label: 'Loan Term (Years)', type: 'number', value: '', readonly: true, class: 'readonly' },
                { id: 'sellingOutrightSecondLoanPayment', label: 'P&I Payment on 2nd', type: 'currency', value: '', readonly: true, class: 'readonly' }
            ]
        },
        {
            title: 'SALE INFORMATION',
            fields: [
                { id: 'sellingOutrightSellingPrice', label: 'Selling Price', type: 'currency', value: '' },
                { id: 'sellingOutrightBuyersAgentPercent', label: 'Buyers Agent (%)', type: 'percentage', value: '' },
                { id: 'sellingOutrightListingAgentPercent', label: 'Listing Agent (%)', type: 'percentage', value: '' },
                { id: 'sellingOutrightTitleInsurance', label: 'Title Insurance', type: 'currency', value: '' },
                { id: 'sellingOutrightEscrowFee', label: 'Escrow Fee', type: 'currency', value: '' },
                { id: 'sellingOutrightContributionToBuyer', label: 'Contribution to Buyer', type: 'currency', value: '' },
                { id: 'sellingOutrightHOATransferFee', label: 'HOA Transfer Fee', type: 'currency', value: '' },
                { id: 'sellingOutrightMiscOtherCosts', label: 'Misc Other Costs', type: 'currency', value: '' },
                { id: 'sellingOutrightTotalSellingCosts', label: 'Total Selling Costs', type: 'currency', value: '', readonly: true, class: 'readonly' }
            ]
        },
        {
            title: 'YIELD CALCULATOR',
            fields: [
                { id: 'sellingOutrightTotalAcquisitionCost', label: 'Total Acquisition Cost', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'sellingOutrightMoPmtOutgoing', label: 'Mo Pmt OUTGOING (incl. Taxes, Insur, Maint)', type: 'currency', value: '', readonly: true, class: 'readonly' }
            ]
        },
        {
            title: 'BACK-END',
            fields: [
                { id: 'sellingOutrightSellTimeMonths', label: 'Sell Time in Months', type: 'number', value: '' },
                { id: 'sellingOutrightPrincipalStillOwed', label: 'Principal Still Owed on 1st + 2nd', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'sellingOutrightSellerCarrybackPayoff', label: 'Seller Carryback Payoff', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'sellingOutrightTotalSellingCosts', label: 'Selling Costs', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'sellingOutrightBackEndProfit', label: 'Back-End Profit', type: 'currency', value: '', readonly: true, class: 'readonly profit-loss' }
            ]
        },
        {
            title: '$$$ TOTAL PROFIT $$$',
            fields: [
                { id: 'sellingOutrightUpFrontProfitLoss', label: 'Up-Front Profit/Loss', type: 'currency', value: '', readonly: true, class: 'readonly profit-loss' },
                { id: 'sellingOutrightMonthlyHoldingCosts', label: 'Monthly Holding Costs', type: 'currency', value: '', readonly: true, class: 'readonly profit-loss' },
                { id: 'sellingOutrightBackEndProfitLoss', label: 'Back-End Profit/Loss', type: 'currency', value: '', readonly: true, class: 'readonly profit-loss' },
                { id: 'sellingOutrightTotalProfit', label: 'Total Profit', type: 'currency', value: '', readonly: true, class: 'readonly profit-loss total-profit' }
            ]
        }
    ];

    generateForm(container, sections);

    // Add event listeners for calculations
    const inputIds = [
        'sellingOutrightSellingPrice', 'sellingOutrightBuyersAgentPercent', 'sellingOutrightListingAgentPercent',
        'sellingOutrightTitleInsurance', 'sellingOutrightEscrowFee', 'sellingOutrightContributionToBuyer',
        'sellingOutrightHOATransferFee', 'sellingOutrightMiscOtherCosts', 'sellingOutrightSellTimeMonths'
    ];

    inputIds.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('input', () => {
                calculateSellingOutrightTab();
                saveInputValue(id, element.value);
            });
            element.addEventListener('change', () => {
                calculateSellingOutrightTab();
                saveInputValue(id, element.value);
            });
        }
    });

    // Load saved inputs
    loadSavedInputs(inputIds);

    // Auto-populate from Buying tab
    populateSellingOutrightFromBuying();

    // Initial calculation
    calculateSellingOutrightTab();
}

// Populate Selling Outright tab from Buying tab data
function populateSellingOutrightFromBuying() {
    // Auto-populate acquisition information
    const buyingAddress = document.getElementById('buyingAddress')?.value || '';
    const buyingDate = document.getElementById('buyingDate')?.value || '';
    const buyingPurchasePrice = parseNumericInput('buyingPurchasePrice');
    const buyingTotalCost = parseNumericInput('buyingTotalCost');

    updateReadOnlyField('sellingOutrightAddress', buyingAddress, (value) => value);
    updateReadOnlyField('sellingOutrightDate', buyingDate, (value) => value);
    updateReadOnlyField('sellingOutrightPurchasePrice', buyingPurchasePrice);
    updateReadOnlyField('sellingOutrightTotalBuyCost', buyingTotalCost);

    // Auto-populate loan information
    const buyingFirstLoanAmount = parseNumericInput('buyingFirstLoanAmount');
    const buyingFirstLoanInterestRate = parseNumericInput('buyingFirstLoanInterestRate');
    const buyingFirstLoanTerm = parseNumericInput('buyingFirstLoanTerm');
    const buyingFirstLoanPayment = parseNumericInput('buyingFirstLoanPayment');

    updateReadOnlyField('sellingOutrightFirstLoanAmount', buyingFirstLoanAmount);
    updateReadOnlyField('sellingOutrightFirstLoanInterestRate', buyingFirstLoanInterestRate, formatPercentage);
    updateReadOnlyField('sellingOutrightFirstLoanTerm', buyingFirstLoanTerm, (value) => value.toString());
    updateReadOnlyField('sellingOutrightFirstLoanPayment', buyingFirstLoanPayment);

    const buyingSecondLoanAmount = parseNumericInput('buyingSecondLoanAmount');
    const buyingSecondLoanInterestRate = parseNumericInput('buyingSecondLoanInterestRate');
    const buyingSecondLoanTerm = parseNumericInput('buyingSecondLoanTerm');
    const buyingSecondLoanPayment = parseNumericInput('buyingSecondLoanPayment');

    updateReadOnlyField('sellingOutrightSecondLoanAmount', buyingSecondLoanAmount);
    updateReadOnlyField('sellingOutrightSecondLoanInterestRate', buyingSecondLoanInterestRate, formatPercentage);
    updateReadOnlyField('sellingOutrightSecondLoanTerm', buyingSecondLoanTerm, (value) => value.toString());
    updateReadOnlyField('sellingOutrightSecondLoanPayment', buyingSecondLoanPayment);
}

// Calculate Selling Outright Tab
function calculateSellingOutrightTab() {
    // Get buying data for auto-population
    const buyingPurchasePrice = parseNumericInput('buyingPurchasePrice');
    const buyingDownPayment = parseNumericInput('buyingDownPayment');
    const buyingTotalCost = parseNumericInput('buyingTotalCost');
    const buyingTotalBuyCost = parseNumericInput('buyingTotalBuyCost');
    const buyingSellerCarryback = parseNumericInput('buyingSellerCarryback');
    const buyingFirstLoanAmount = parseNumericInput('buyingFirstLoanAmount');
    const buyingFirstLoanRate = parseNumericInput('buyingFirstLoanInterestRate');
    const buyingFirstLoanTerm = parseNumericInput('buyingFirstLoanTerm');
    const buyingSecondLoanAmount = parseNumericInput('buyingSecondLoanAmount');
    const buyingSecondLoanRate = parseNumericInput('buyingSecondLoanInterestRate');
    const buyingSecondLoanTerm = parseNumericInput('buyingSecondLoanTerm');
    const buyingTotalUnderlyingPayments = parseNumericInput('buyingTotalUnderlyingPayments');

    // Auto-populate fields from buying data
    updateReadOnlyField('sellingOutrightPurchasePrice', buyingPurchasePrice);
    updateReadOnlyField('sellingOutrightTotalBuyCost', buyingTotalBuyCost);
    updateReadOnlyField('sellingOutrightFirstLoanAmount', buyingFirstLoanAmount);
    updateReadOnlyField('sellingOutrightFirstLoanInterestRate', buyingFirstLoanRate, formatPercentage);
    updateReadOnlyField('sellingOutrightFirstLoanTerm', buyingFirstLoanTerm, (value) => value.toString());
    updateReadOnlyField('sellingOutrightSecondLoanAmount', buyingSecondLoanAmount);
    updateReadOnlyField('sellingOutrightSecondLoanInterestRate', buyingSecondLoanRate, formatPercentage);
    updateReadOnlyField('sellingOutrightSecondLoanTerm', buyingSecondLoanTerm, (value) => value.toString());

    // Calculate P&I payments
    const firstLoanPayment = calculateMonthlyPayment(buyingFirstLoanAmount, buyingFirstLoanRate, buyingFirstLoanTerm);
    const secondLoanPayment = calculateMonthlyPayment(buyingSecondLoanAmount, buyingSecondLoanRate, buyingSecondLoanTerm);
    updateReadOnlyField('sellingOutrightFirstLoanPayment', firstLoanPayment);
    updateReadOnlyField('sellingOutrightSecondLoanPayment', secondLoanPayment);

    // Get selling data
    const sellingPrice = parseNumericInput('sellingOutrightSellingPrice');
    const buyersAgentPercent = parseNumericInput('sellingOutrightBuyersAgentPercent');
    const listingAgentPercent = parseNumericInput('sellingOutrightListingAgentPercent');
    const titleInsurance = parseNumericInput('sellingOutrightTitleInsurance');
    const escrowFee = parseNumericInput('sellingOutrightEscrowFee');
    const contributionToBuyer = parseNumericInput('sellingOutrightContributionToBuyer');
    const hoaTransferFee = parseNumericInput('sellingOutrightHOATransferFee');
    const miscOtherCosts = parseNumericInput('sellingOutrightMiscOtherCosts');
    const sellTimeMonths = parseNumericInput('sellingOutrightSellTimeMonths');

    // Calculate agent commissions
    const buyersAgentCommission = sellingPrice * (buyersAgentPercent / 100);
    const listingAgentCommission = sellingPrice * (listingAgentPercent / 100);

    // Calculate Total Selling Costs
    const totalSellingCosts = buyersAgentCommission + listingAgentCommission + titleInsurance + escrowFee + contributionToBuyer + hoaTransferFee + miscOtherCosts;
    // Update Total Selling Costs field in BACK-END section
    updateReadOnlyField('sellingOutrightTotalSellingCosts', totalSellingCosts);

    // FORMULA 1: Total Acquisition Cost = Total Buy Cost (which already includes down payment)
    const totalAcquisitionCost = buyingTotalBuyCost;
    updateReadOnlyField('sellingOutrightTotalAcquisitionCost', totalAcquisitionCost);

    // FORMULA 2: Mo Pmt OUTGOING = Total underlying payments from buying tab
    updateReadOnlyField('sellingOutrightMoPmtOutgoing', buyingTotalUnderlyingPayments);

    // FORMULA 3: Principal still owed calculation (simplified for now - will need amortization data)
    // For now, using original loan amounts as placeholder
    const principalStillOwed = buyingFirstLoanAmount + buyingSecondLoanAmount;
    updateReadOnlyField('sellingOutrightPrincipalStillOwed', principalStillOwed);

    // Auto-populate Seller Carryback Payoff from Buying tab
    updateReadOnlyField('sellingOutrightSellerCarrybackPayoff', buyingSellerCarryback);

    // Get Seller Carryback Payoff value (now read-only from Buying tab)
    const sellerCarrybackPayoff = buyingSellerCarryback;

    // FORMULA 6: Back-End Profit/Loss = Selling Price - Principal still owed - Seller Carryback Payoff - Selling Costs
    const backEndProfit = sellingPrice - principalStillOwed - sellerCarrybackPayoff - totalSellingCosts;
    updateReadOnlyField('sellingOutrightBackEndProfit', backEndProfit);

    // FORMULA 4: Up-Front Profit/Loss = -(Total Cost + Down Payment) - show upfront costs as negative expenses
    const upFrontProfitLoss = -(buyingTotalCost + buyingDownPayment);
    updateReadOnlyField('sellingOutrightUpFrontProfitLoss', upFrontProfitLoss);

    // FORMULA 5: Monthly Holding Costs = -D18 * Sell time in months
    const monthlyHoldingCosts = -buyingTotalUnderlyingPayments * sellTimeMonths;
    updateReadOnlyField('sellingOutrightMonthlyHoldingCosts', monthlyHoldingCosts);

    // Back-End Profit/Loss (same as Back End Profit)
    updateReadOnlyField('sellingOutrightBackEndProfitLoss', backEndProfit);

    // FORMULA 7: Total Profit = Up-Front Profit/Loss + Monthly Holding Costs + Back-End Profit/Loss
    const finalTotalProfit = upFrontProfitLoss + monthlyHoldingCosts + backEndProfit;
    updateReadOnlyField('sellingOutrightTotalProfit', finalTotalProfit);
}

// Initialize Lease Option Tab
function initLeaseOptionTab() {
    const container = document.getElementById('dynamic-lease-option-form');

    const sections = [
        {
            title: 'ACQUISITION INFORMATION',
            fields: [
                { id: 'leaseOptionAddress', label: 'Address', type: 'text', value: '', readonly: true, class: 'readonly' },
                { id: 'leaseOptionDate', label: 'Date', type: 'date', value: '', readonly: true, class: 'readonly' },
                { id: 'leaseOptionPurchasePrice', label: 'Purchase Price', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'leaseOptionTotalBuyCost', label: 'Total Buy Cost', type: 'currency', value: '', readonly: true, class: 'readonly' }
            ]
        },
        {
            title: 'EXISTING LOANS ON THE PROPERTY',
            fields: [
                { id: 'leaseOptionFirstLoanAmount', label: 'First Loan Amount', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'leaseOptionFirstLoanRate', label: 'Annual Interest Rate (%)', type: 'percentage', value: '', readonly: true, class: 'readonly' },
                { id: 'leaseOptionFirstLoanTerm', label: 'Loan Term (Years)', type: 'number', value: '', readonly: true, class: 'readonly' },
                { id: 'leaseOptionFirstLoanPayment', label: 'P&I Payment on 1st', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'leaseOptionSecondLoanAmount', label: 'Second Loan Amount', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'leaseOptionSecondLoanRate', label: 'Annual Interest Rate (%)', type: 'percentage', value: '', readonly: true, class: 'readonly' },
                { id: 'leaseOptionSecondLoanTerm', label: 'Loan Term (Years)', type: 'number', value: '', readonly: true, class: 'readonly' },
                { id: 'leaseOptionSecondLoanPayment', label: 'P&I Payment on 2nd', type: 'currency', value: '', readonly: true, class: 'readonly' }
            ]
        },
        {
            title: 'SALE SECTION',
            fields: [
                { id: 'leaseOptionSalesPrice', label: 'Sales Price', type: 'currency', value: '' },
                { id: 'leaseOptionDownPayment', label: 'Down Payment', type: 'currency', value: '' },
                { id: 'leaseOptionMonthlyRent', label: 'Monthly Rent Payment', type: 'currency', value: '' },
                { id: 'leaseOptionRentCredit', label: 'Rent Credit Given', type: 'currency', value: '' }
            ]
        },
        {
            title: 'TOTAL RENT CREDIT',
            fields: [
                { id: 'leaseOptionTransferredRentCredit', label: 'Transferred Rent Credit (from previous years if any)', type: 'currency', value: '' },
                { id: 'leaseOptionTotal1stYearRentCredit', label: 'Total 1st Year Rent Credit', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'leaseOptionTotalRentCredit', label: 'Total', type: 'currency', value: '', readonly: true, class: 'readonly' }
            ]
        },
        {
            title: 'YIELD CALCULATOR',
            fields: [
                { id: 'leaseOptionTotalAcquisitionCost', label: 'Total Acquisition Cost', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'leaseOptionDownPaymentFromBuyer', label: 'Down Payment from New Buyer', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'leaseOptionMoPmtOutgoing', label: 'Mo Pmt OUTGOING (incl. Taxes, Insur, HOA)', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'leaseOptionMoPmtIncoming', label: 'Mo Pmt INCOMING from New Buyer', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'leaseOptionMonthlyCashFlow', label: 'Monthly Cash Flow', type: 'currency', value: '', readonly: true, class: 'readonly profit-loss' },
                { id: 'leaseOptionAnnualCashOnCash', label: 'Annual Cash-on-Cash Return (%)', type: 'percentage', value: '', readonly: true, class: 'readonly profit-loss' }
            ]
        },
        {
            title: 'BACK-END',
            fields: [
                { id: 'leaseOptionBalloonPaymentDue', label: 'Balloon Payment Due Date (in Months)', type: 'number', value: '' },
                { id: 'leaseOptionPrincipalStillOwed', label: 'Principal Still Owed on 1st + 2nd', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'leaseOptionSellerCarrybackPayoff', label: 'Seller Carryback Payoff', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'leaseOptionPurchasePriceOwed', label: 'Purchase Price Owed to You', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'leaseOptionBackEndProfit', label: 'Back-End Profit', type: 'currency', value: '', readonly: true, class: 'readonly profit-loss' }
            ]
        },
        {
            title: '$$$ TOTAL PROFIT $$$',
            fields: [
                { id: 'leaseOptionUpFrontProfitLoss', label: 'Up-Front Profit/Loss', type: 'currency', value: '', readonly: true, class: 'readonly profit-loss' },
                { id: 'leaseOptionMonthlyPositiveCashFlow', label: 'Monthly Positive Cash Flow', type: 'currency', value: '', readonly: true, class: 'readonly profit-loss' },
                { id: 'leaseOptionBackEndProfitLoss', label: 'Back-End Profit/Loss', type: 'currency', value: '', readonly: true, class: 'readonly profit-loss' },
                { id: 'leaseOptionTotalProfit', label: 'Total Profit', type: 'currency', value: '', readonly: true, class: 'readonly profit-loss' }
            ]
        }
    ];

    generateForm(container, sections);

    // Add event listeners for calculations
    const inputIds = [
        'leaseOptionSalesPrice', 'leaseOptionDownPayment', 'leaseOptionMonthlyRent',
        'leaseOptionRentCredit', 'leaseOptionTransferredRentCredit', 'leaseOptionBalloonPaymentDue'
    ];

    inputIds.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('input', () => {
                calculateLeaseOptionTab();
                loadLoanDataFromTabs();
                saveInputValue(id, element.value);
            });
            element.addEventListener('change', () => {
                calculateLeaseOptionTab();
                loadLoanDataFromTabs();
                saveInputValue(id, element.value);
            });
        }
    });

    // Load saved inputs
    loadSavedInputs(inputIds);

    // Initial calculation
    calculateLeaseOptionTab();
}

// Calculate Lease Option Tab
function calculateLeaseOptionTab() {
    // Get buying data for auto-population
    const buyingAddress = getFieldValue('buyingAddress');
    const buyingDate = getFieldValue('buyingDate');
    const buyingPurchasePrice = parseNumericInput('buyingPurchasePrice');
    const buyingTotalBuyCost = parseNumericInput('buyingTotalBuyCost');
    const buyingTotalCost = parseNumericInput('buyingTotalCost');
    const buyingDownPayment = parseNumericInput('buyingDownPayment');
    const buyingSellerCarryback = parseNumericInput('buyingSellerCarryback');

    // Get loan data from buying tab
    const buyingFirstLoanAmount = parseNumericInput('buyingFirstLoanAmount');
    const buyingFirstLoanRate = parseNumericInput('buyingFirstLoanInterestRate');
    const buyingFirstLoanTerm = parseNumericInput('buyingFirstLoanTerm');
    const buyingFirstLoanPayment = parseNumericInput('buyingFirstLoanPayment');
    const buyingSecondLoanAmount = parseNumericInput('buyingSecondLoanAmount');
    const buyingSecondLoanRate = parseNumericInput('buyingSecondLoanInterestRate');
    const buyingSecondLoanTerm = parseNumericInput('buyingSecondLoanTerm');
    const buyingSecondLoanPayment = parseNumericInput('buyingSecondLoanPayment');
    const buyingTotalUnderlyingPayments = parseNumericInput('buyingTotalUnderlyingPayments');

    // Auto-populate Acquisition Information from buying data
    updateReadOnlyField('leaseOptionAddress', buyingAddress, (val) => val || '');
    updateReadOnlyField('leaseOptionDate', buyingDate);
    updateReadOnlyField('leaseOptionPurchasePrice', buyingPurchasePrice);
    updateReadOnlyField('leaseOptionTotalBuyCost', buyingTotalBuyCost);

    // Auto-populate Existing Loans from buying data
    updateReadOnlyField('leaseOptionFirstLoanAmount', buyingFirstLoanAmount);
    updateReadOnlyField('leaseOptionFirstLoanRate', buyingFirstLoanRate, formatPercentage);
    updateReadOnlyField('leaseOptionFirstLoanTerm', buyingFirstLoanTerm, (value) => value.toString());
    updateReadOnlyField('leaseOptionFirstLoanPayment', buyingFirstLoanPayment);
    updateReadOnlyField('leaseOptionSecondLoanAmount', buyingSecondLoanAmount);
    updateReadOnlyField('leaseOptionSecondLoanRate', buyingSecondLoanRate, formatPercentage);
    updateReadOnlyField('leaseOptionSecondLoanTerm', buyingSecondLoanTerm, (value) => value.toString());
    updateReadOnlyField('leaseOptionSecondLoanPayment', buyingSecondLoanPayment);

    // Auto-populate Seller Carryback Payoff from buying data
    updateReadOnlyField('leaseOptionSellerCarrybackPayoff', buyingSellerCarryback);

    // Get user inputs for calculations
    const salesPrice = parseNumericInput('leaseOptionSalesPrice');
    const downPayment = parseNumericInput('leaseOptionDownPayment');
    const monthlyRent = parseNumericInput('leaseOptionMonthlyRent');
    const rentCredit = parseNumericInput('leaseOptionRentCredit');
    const transferredRentCredit = parseNumericInput('leaseOptionTransferredRentCredit');
    const balloonPaymentDue = parseNumericInput('leaseOptionBalloonPaymentDue');

    // Calculate Total 1st Year Rent Credit (12 months * rent credit)
    const total1stYearRentCredit = rentCredit * 12;
    updateReadOnlyField('leaseOptionTotal1stYearRentCredit', total1stYearRentCredit);

    // Calculate Total Rent Credit (transferred + 1st year)
    const totalRentCredit = transferredRentCredit + total1stYearRentCredit;
    updateReadOnlyField('leaseOptionTotalRentCredit', totalRentCredit);

    // YIELD CALCULATOR CALCULATIONS

    // Total Acquisition Cost = Total Buy Cost from buying tab
    const totalAcquisitionCost = buyingTotalBuyCost;
    updateReadOnlyField('leaseOptionTotalAcquisitionCost', totalAcquisitionCost);

    // Down Payment from New Buyer = down payment input
    updateReadOnlyField('leaseOptionDownPaymentFromBuyer', downPayment);

    // Mo Pmt OUTGOING = Total underlying payments from buying tab
    const moPmtOutgoing = buyingTotalUnderlyingPayments;
    updateReadOnlyField('leaseOptionMoPmtOutgoing', moPmtOutgoing);

    // Mo Pmt INCOMING from New Buyer = monthly rent payment
    updateReadOnlyField('leaseOptionMoPmtIncoming', monthlyRent);

    // Monthly Cash Flow = Mo Pmt INCOMING - Mo Pmt OUTGOING
    const monthlyCashFlow = monthlyRent - moPmtOutgoing;
    updateReadOnlyField('leaseOptionMonthlyCashFlow', monthlyCashFlow);

    // Annual Cash-on-Cash Return = (Monthly Cash Flow * 12) / Down Payment * 100
    const annualCashOnCash = downPayment > 0 ? ((monthlyCashFlow * 12) / downPayment) * 100 : 0;
    updateReadOnlyField('leaseOptionAnnualCashOnCash', annualCashOnCash, formatPercentage);

    // BACK-END CALCULATIONS

    // Principal still owed on 1st + 2nd (complex amortization formula - simplified for now)
    // TODO: Implement complex amortization formula =SUM(IF(D8="No",OFFSET(D24,G11,0),D5),IF(D13="No",OFFSET(H24,G11,0),D10))
    const principalStillOwed = buyingFirstLoanAmount + buyingSecondLoanAmount; // Simplified
    updateReadOnlyField('leaseOptionPrincipalStillOwed', principalStillOwed);

    // Purchase Price owed to you = Sales Price - Down payment - Total Rent Credit
    const purchasePriceOwed = salesPrice - downPayment - totalRentCredit;
    updateReadOnlyField('leaseOptionPurchasePriceOwed', purchasePriceOwed);

    // BACK-END PROFIT = Principal still owed on 1st + 2nd - Seller Carryback - Purchase Price owed to you
    const backEndProfit = principalStillOwed - buyingSellerCarryback - purchasePriceOwed;
    updateReadOnlyField('leaseOptionBackEndProfit', backEndProfit);

    // TOTAL PROFIT CALCULATIONS

    // Up-Front Profit/Loss = Selling Down payment - Total Cost - Buying down payment
    const upFrontProfitLoss = downPayment - buyingTotalCost - buyingDownPayment;
    updateReadOnlyField('leaseOptionUpFrontProfitLoss', upFrontProfitLoss);

    // Monthly Positive Cash Flow = monthly cashflow * Balloon Payment due date (in months)
    const monthlyPositiveCashFlow = monthlyCashFlow * balloonPaymentDue;
    updateReadOnlyField('leaseOptionMonthlyPositiveCashFlow', monthlyPositiveCashFlow);

    // Back-End Profit/Loss = back-end profit
    updateReadOnlyField('leaseOptionBackEndProfitLoss', backEndProfit);

    // Total Profit = sum of Up-Front Profit/Loss, Monthly Positive Cash Flow, and Back-End Profit/Loss
    const totalProfit = upFrontProfitLoss + monthlyPositiveCashFlow + backEndProfit;
    updateReadOnlyField('leaseOptionTotalProfit', totalProfit);
}

function initSandwichLeaseOptionTab() {
    const container = document.getElementById('dynamic-sandwich-lease-option-form');

    const sections = [
        {
            title: 'PROPERTY INFORMATION',
            fields: [
                { id: 'sandwichAddress', label: 'Address', type: 'text', value: '' },
                { id: 'sandwichDate', label: 'Date', type: 'date', value: '' }
            ]
        },
        {
            title: 'WHEN BUYING',
            fields: [
                { id: 'sandwichYourOptionPrice', label: 'Your Option Price', type: 'currency', value: '' },
                { id: 'sandwichOptionConsiderationGiven', label: 'Option Consideration Given', type: 'currency', value: '' },
                { id: 'sandwichMonthlyRentPaying', label: 'Monthly Rent Payment Paying', type: 'currency', value: '' },
                { id: 'sandwichMonthlyRentCreditReceiving', label: 'Monthly Rent Credit Receiving', type: 'currency', value: '' },
                { id: 'sandwichAdvertising1Buy', label: 'Advertising 1 (BUY)', type: 'currency', value: '' },
                { id: 'sandwichAdvertising2Sell', label: 'Advertising 2 (SELL)', type: 'currency', value: '' },
                { id: 'sandwichMiscellaneous', label: 'Miscellaneous', type: 'currency', value: '' },
                { id: 'sandwichHoldingCost', label: 'Holding Cost (Estimate)', type: 'currency', value: '' },
                { id: 'sandwichTotalCost', label: 'Total Cost', type: 'currency', value: '', readonly: true, class: 'readonly' }
            ]
        },
        {
            title: 'WHEN SELLING',
            fields: [
                { id: 'sandwichSellingPrice', label: 'Selling Price', type: 'currency', value: '' },
                { id: 'sandwichDownpayment', label: 'Down Payment', type: 'currency', value: '' },
                { id: 'sandwichMonthlyRentPayment', label: 'Monthly Rent Payment', type: 'currency', value: '' },
                { id: 'sandwichRentCreditGiven', label: 'Rent Credit Given', type: 'currency', value: '' },
                { id: 'sandwichDownpaymentPercent', label: 'Down Payment %', type: 'percentage', value: '', readonly: true, class: 'readonly' }
            ]
        },
        {
            title: 'TOTAL RENT CREDIT SECTION',
            fields: [
                { id: 'sandwichTransferredRentCredit', label: 'Transferred Rent Credit', type: 'currency', value: '' },
                { id: 'sandwichTotal1stYearRentCredit', label: 'Total 1st Year Rent Credit', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'sandwichTotalRentCredit', label: 'Total', type: 'currency', value: '', readonly: true, class: 'readonly' }
            ]
        },
        {
            title: 'YIELD CALCULATOR',
            fields: [
                { id: 'sandwichTotalAcquisitionCost', label: 'Total Acquisition Cost', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'sandwichTotalProfitLossAcquisition', label: 'Total Profit/Loss @ Acquisition', type: 'currency', value: '', readonly: true, class: 'readonly profit-loss' },
                { id: 'sandwichMonthlyRentGoingOut', label: 'Monthly Rent Going Out (from You)', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'sandwichMonthlyRentComingIn', label: 'Monthly Rent Coming In (from Buyer)', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'sandwichMonthlyCashFlow', label: 'Monthly Cash Flow', type: 'currency', value: '', readonly: true, class: 'readonly profit-loss' },
                { id: 'sandwichAnnualCashOnCash', label: 'Annual Cash-on-Cash Return (%)', type: 'percentage', value: '', readonly: true, class: 'readonly profit-loss' }
            ]
        },
        {
            title: 'BACK-END',
            fields: [
                { id: 'sandwichOptionTermMonths', label: 'Option Term in Months', type: 'number', value: '' },
                { id: 'sandwichOptionPriceOwedSeller', label: 'Option Price Owed to Seller', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'sandwichOptionPriceOwedYou', label: 'Option Price Owed to You', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'sandwichBackEndProfit', label: 'Back-End Profit', type: 'currency', value: '', readonly: true, class: 'readonly profit-loss' }
            ]
        },
        {
            title: '$$$ TOTAL PROFIT $$$',
            fields: [
                { id: 'sandwichUpFrontProfitLoss', label: 'Up-Front Profit/Loss', type: 'currency', value: '', readonly: true, class: 'readonly profit-loss' },
                { id: 'sandwichMonthlyPositiveCashFlow', label: 'Monthly Positive Cash Flow', type: 'currency', value: '', readonly: true, class: 'readonly profit-loss' },
                { id: 'sandwichBackEndProfitLoss', label: 'Back-End Profit/Loss', type: 'currency', value: '', readonly: true, class: 'readonly profit-loss' },
                { id: 'sandwichTotalProfit', label: 'Total Profit', type: 'currency', value: '', readonly: true, class: 'readonly profit-loss' }
            ]
        }
    ];

    generateForm(container, sections);

    // Add event listeners for calculations
    const inputIds = [
        'sandwichAddress', 'sandwichDate',
        'sandwichYourOptionPrice', 'sandwichOptionConsiderationGiven', 'sandwichMonthlyRentPaying', 'sandwichMonthlyRentCreditReceiving',
        'sandwichAdvertising1Buy', 'sandwichAdvertising2Sell', 'sandwichMiscellaneous', 'sandwichHoldingCost',
        'sandwichSellingPrice', 'sandwichDownpayment', 'sandwichMonthlyRentPayment', 'sandwichRentCreditGiven',
        'sandwichTransferredRentCredit', 'sandwichOptionTermMonths'
    ];

    inputIds.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('input', () => {
                calculateSandwichLeaseOptionTab();
                saveInputValue(id, element.value);
            });
            element.addEventListener('change', () => {
                calculateSandwichLeaseOptionTab();
                saveInputValue(id, element.value);
            });
        }
    });

    // Load saved inputs
    loadSavedInputs(inputIds);

    // Initial calculation
    calculateSandwichLeaseOptionTab();
}

// Calculate Sandwich Lease Option Tab
function calculateSandwichLeaseOptionTab() {
    // Get WHEN BUYING inputs
    const yourOptionPrice = parseNumericInput('sandwichYourOptionPrice');
    const optionConsiderationGiven = parseNumericInput('sandwichOptionConsiderationGiven');
    const monthlyRentPaying = parseNumericInput('sandwichMonthlyRentPaying');
    const monthlyRentCreditReceiving = parseNumericInput('sandwichMonthlyRentCreditReceiving');
    const advertising1Buy = parseNumericInput('sandwichAdvertising1Buy');
    const advertising2Sell = parseNumericInput('sandwichAdvertising2Sell');
    const miscellaneous = parseNumericInput('sandwichMiscellaneous');
    const holdingCost = parseNumericInput('sandwichHoldingCost');

    // Calculate Total Cost = sum of all costs
    const totalCost = optionConsiderationGiven + advertising1Buy + advertising2Sell + miscellaneous + holdingCost;
    updateReadOnlyField('sandwichTotalCost', totalCost);

    // Get WHEN SELLING inputs
    const sellingPrice = parseNumericInput('sandwichSellingPrice');
    const downpayment = parseNumericInput('sandwichDownpayment');
    const monthlyRentPayment = parseNumericInput('sandwichMonthlyRentPayment');
    const rentCreditGiven = parseNumericInput('sandwichRentCreditGiven');

    // Calculate Downpayment % = Downpayment / Selling Price
    const downpaymentPercent = sellingPrice > 0 ? (downpayment / sellingPrice) * 100 : 0;
    updateReadOnlyField('sandwichDownpaymentPercent', downpaymentPercent, formatPercentage);

    // Get Total Rent Credit inputs
    const transferredRentCredit = parseNumericInput('sandwichTransferredRentCredit');

    // Calculate Total 1st Year Rent Credit = Rent Credit Given * 12
    const total1stYearRentCredit = rentCreditGiven * 12;
    updateReadOnlyField('sandwichTotal1stYearRentCredit', total1stYearRentCredit);

    // Calculate Total = Sum of (Transferred Rent Credit + Total 1st Year Rent Credit)
    const totalRentCredit = transferredRentCredit + total1stYearRentCredit;
    updateReadOnlyField('sandwichTotalRentCredit', totalRentCredit);

    // YIELD CALCULATOR CALCULATIONS

    // Total Acquisition Cost = Total Cost + Option Consideration given
    const totalAcquisitionCost = totalCost + optionConsiderationGiven;
    updateReadOnlyField('sandwichTotalAcquisitionCost', totalAcquisitionCost);

    // Total Profit/Loss @ Acquisition = -(Total Acquisition cost - Downpayment)
    const totalProfitLossAcquisition = -(totalAcquisitionCost - downpayment);
    updateReadOnlyField('sandwichTotalProfitLossAcquisition', totalProfitLossAcquisition);

    // Monthly Rent going out (from You) = Monthly Rent Payment paying
    updateReadOnlyField('sandwichMonthlyRentGoingOut', monthlyRentPaying);

    // Monthly Rent coming in (from Buyer) = Monthly Rent Payment
    updateReadOnlyField('sandwichMonthlyRentComingIn', monthlyRentPayment);

    // Monthly Cash Flow = Monthly Rent coming in (from Buyer) - Monthly Rent going out (from You)
    const monthlyCashFlow = monthlyRentPayment - monthlyRentPaying;
    updateReadOnlyField('sandwichMonthlyCashFlow', monthlyCashFlow);

    // Annual Cash-on-Cash Return = =IF(G5>=0,"($0 invested > Infinite!)",((G8*12)/(-G5)))
    let annualCashOnCash;
    if (totalProfitLossAcquisition >= 0) {
        annualCashOnCash = "($0 invested > Infinite!)";
        updateReadOnlyField('sandwichAnnualCashOnCash', annualCashOnCash, null, true); // Pass true for text value
    } else {
        annualCashOnCash = ((monthlyCashFlow * 12) / (-totalProfitLossAcquisition)) * 100;
        updateReadOnlyField('sandwichAnnualCashOnCash', annualCashOnCash, formatPercentage);
    }

    // BACK-END CALCULATIONS
    const optionTermMonths = parseNumericInput('sandwichOptionTermMonths');

    // Option Price owed to Seller = B5-B6-(B8*G11) = Your Option Price - Option Consideration given - (Monthly Rent Credit receiving * Option Term)
    const optionPriceOwedSeller = yourOptionPrice - optionConsiderationGiven - (monthlyRentCreditReceiving * optionTermMonths);
    updateReadOnlyField('sandwichOptionPriceOwedSeller', optionPriceOwedSeller);

    // Option Price owed to You = D5-D6-D13 = Selling Price - Downpayment - Total Rent Credit
    const optionPriceOwedYou = sellingPrice - downpayment - totalRentCredit;
    updateReadOnlyField('sandwichOptionPriceOwedYou', optionPriceOwedYou);

    // BACK-END PROFIT = G13-G12 = Option Price owed to You - Option Price owed to Seller
    const backEndProfit = optionPriceOwedYou - optionPriceOwedSeller;
    updateReadOnlyField('sandwichBackEndProfit', backEndProfit);

    // $$$ TOTAL PROFIT $$$ CALCULATIONS

    // Up-Front Profit/Loss = D6-B6-B13 = Downpayment - Option Consideration given - Total Cost
    const upFrontProfitLoss = downpayment - optionConsiderationGiven - totalCost;
    updateReadOnlyField('sandwichUpFrontProfitLoss', upFrontProfitLoss);

    // Monthly Positive Cash Flow = G8*G11 = Monthly Cash Flow * Option Term in Months
    const monthlyPositiveCashFlow = monthlyCashFlow * optionTermMonths;
    updateReadOnlyField('sandwichMonthlyPositiveCashFlow', monthlyPositiveCashFlow);

    // Back-End Profit/Loss = G14 = BACK-END PROFIT
    updateReadOnlyField('sandwichBackEndProfitLoss', backEndProfit);

    // Total Profit = SUM(G16:G18) = Up-Front Profit/Loss + Monthly Positive Cash Flow + Back-End Profit/Loss
    const totalProfit = upFrontProfitLoss + monthlyPositiveCashFlow + backEndProfit;
    updateReadOnlyField('sandwichTotalProfit', totalProfit);
}

function initOwnerFinanceExtraPrincipalTab() {
    const container = document.getElementById('dynamic-owner-finance-extra-principal-form');

    const sections = [
        {
            title: 'PROPERTY INFORMATION',
            fields: [
                { id: 'ofepAddress', label: 'Address', type: 'text', value: '' },
                { id: 'ofepDate', label: 'Date', type: 'date', value: '' }
            ]
        },
        {
            title: 'ACQUISITION COSTS',
            fields: [
                { id: 'ofepDownPayment', label: 'Down Payment', type: 'currency', value: '' },
                { id: 'ofepSellerCarryback', label: 'Seller Carryback', type: 'currency', value: '' },
                { id: 'ofepPurchasePrice', label: 'Purchase Price', type: 'currency', value: '' },
                { id: 'ofepClosingCosts', label: 'Closing Costs', type: 'currency', value: '' },
                { id: 'ofepFixUpCost', label: 'Fix-Up Cost', type: 'currency', value: '' },
                { id: 'ofepAdvertisingBuy', label: 'Advertising (BUY)', type: 'currency', value: '' },
                { id: 'ofepAdvertisingSell', label: 'Advertising (SELL)', type: 'currency', value: '' },
                { id: 'ofepMiscCosts', label: 'Miscellaneous Costs', type: 'currency', value: '' },
                { id: 'ofepHoldingCosts', label: 'Holding Costs', type: 'currency', value: '' },
                { id: 'ofepOtherCosts', label: 'Other Costs', type: 'currency', value: '' },
                { id: 'ofepTotalCost', label: 'Total Cost', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'ofepTotalBuyCost', label: 'Total Buy Cost', type: 'currency', value: '', readonly: true, class: 'readonly' }
            ]
        },
        {
            title: 'FIRST LOAN TERMS',
            fields: [
                { id: 'ofepOriginalLoanBalance', label: 'Original Loan Balance', type: 'currency', value: '' },
                { id: 'ofepMonthsSinceOrigination', label: '# of Months Since Origination', type: 'number', value: '' },
                { id: 'ofepExtraPaidPrincipal', label: 'Extra paid to principal', type: 'currency', value: '' },
                { id: 'ofepCurrentBalance', label: 'Current Balance', type: 'currency', value: '', readonly: true, class: 'readonly' },
                { id: 'ofepFirstLoanInterestRate', label: 'Annual Int Rate (in %)', type: 'percentage', value: '' },
                { id: 'ofepFirstLoanTerm', label: 'Loan Term (years)', type: 'number', value: '' },
                { id: 'ofepFirstLoanInterestOnly', label: 'Interest Only', type: 'toggle', value: false },
                { id: 'ofepFirstLoanPayment', label: 'P & I Payment On 1st (Giving)', type: 'currency', value: '', readonly: true, class: 'readonly' }
            ]
        },
        {
            title: 'SECOND LOAN TERMS',
            fields: [
                { id: 'ofepSecondLoanAmount', label: 'Second Loan Amount', type: 'currency', value: '' },
                { id: 'ofepSecondLoanInterestRate', label: 'Annual Interest Rate (%)', type: 'percentage', value: '' },
                { id: 'ofepSecondLoanTerm', label: 'Loan Term (Years)', type: 'number', value: '' },
                { id: 'ofepSecondLoanInterestOnly', label: 'Interest Only', type: 'toggle', value: false },
                { id: 'ofepSecondLoanPayment', label: 'P&I Payment on 2nd', type: 'currency', value: '', readonly: true, class: 'readonly' }
            ]
        },
        {
            title: 'MONTHLY OUTGOING',
            fields: [
                { id: 'ofepMonthlyTaxInsHOA', label: 'Tax/Insurance/HOA (Monthly)', type: 'currency', value: '' },
                { id: 'ofepTotalUnderlyingPayments', label: 'Total Underlying Payments', type: 'currency', value: '', readonly: true, class: 'readonly' }
            ]
        },
        {
            title: 'DEAL INFORMATION',
            fields: [
                { id: 'ofepSellingPrice', label: 'Selling Price', type: 'currency', value: '' },
                { id: 'ofepBuyerDownPayment', label: 'Buyer Down Payment', type: 'currency', value: '' },
                { id: 'ofepNewLoanAmount', label: 'New (Wrap) Loan Amount', type: 'currency', value: '', readonly: true, class: 'readonly' }
            ]
        },
        {
            title: 'LOAN TERMS',
            fields: [
                { id: 'ofepInterestRate', label: 'Annual Interest Rate (%)', type: 'percentage', value: '' },
                { id: 'ofepLoanTerm', label: 'Loan Term (Years)', type: 'number', value: '' },
                { id: 'ofepInterestOnly', label: 'Interest Only', type: 'toggle', value: false },
                { id: 'ofepBackEndPoints', label: 'Back-End Points (%)', type: 'percentage', value: '' },
                { id: 'ofepPIPaymentReceiving', label: 'P&I Payment (Receiving)', type: 'currency', value: '', readonly: true, class: 'readonly' }
            ]
        }
    ];

    generateForm(container, sections);

    // Add event listeners for calculations
    const inputIds = [
        'ofepAddress', 'ofepDate', 'ofepDownPayment', 'ofepSellerCarryback', 'ofepPurchasePrice',
        'ofepClosingCosts', 'ofepFixUpCost', 'ofepAdvertisingBuy', 'ofepAdvertisingSell', 'ofepMiscCosts',
        'ofepHoldingCosts', 'ofepOtherCosts', 'ofepOriginalLoanBalance', 'ofepMonthsSinceOrigination',
        'ofepExtraPaidPrincipal', 'ofepFirstLoanInterestRate', 'ofepFirstLoanTerm', 'ofepFirstLoanInterestOnly',
        'ofepSecondLoanAmount', 'ofepSecondLoanInterestRate', 'ofepSecondLoanTerm', 'ofepSecondLoanInterestOnly',
        'ofepMonthlyTaxInsHOA', 'ofepSellingPrice', 'ofepBuyerDownPayment', 'ofepInterestRate',
        'ofepLoanTerm', 'ofepInterestOnly', 'ofepBackEndPoints'
    ];

    inputIds.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('input', () => {
                calculateOwnerFinanceExtraPrincipalTab();
                saveInputValue(id, element.value);
                // Update amortization if tab is initialized
                if (typeof loadLoanDataFromTabs === 'function' && document.getElementById('dynamic-amortization-form')) {
                    loadLoanDataFromTabs();
                    if (typeof calculateAllAmortizationSchedules === 'function') {
                        calculateAllAmortizationSchedules();
                    }
                }
            });
            element.addEventListener('change', () => {
                calculateOwnerFinanceExtraPrincipalTab();
                saveInputValue(id, element.type === 'checkbox' ? element.checked : element.value);
                // Update amortization if tab is initialized
                if (typeof loadLoanDataFromTabs === 'function' && document.getElementById('dynamic-amortization-form')) {
                    loadLoanDataFromTabs();
                    if (typeof calculateAllAmortizationSchedules === 'function') {
                        calculateAllAmortizationSchedules();
                    }
                }
            });
        }
    });

    // Load saved inputs
    loadSavedInputs(inputIds);

    // Initial calculation
    calculateOwnerFinanceExtraPrincipalTab();
}

// Calculate OFEP Tab
function calculateOwnerFinanceExtraPrincipalTab() {
    // ACQUISITION COSTS CALCULATIONS
    const downPayment = parseNumericInput('ofepDownPayment');
    const sellerCarryback = parseNumericInput('ofepSellerCarryback');
    const originalLoanBalance = parseNumericInput('ofepOriginalLoanBalance');
    const secondLoanAmount = parseNumericInput('ofepSecondLoanAmount');

    // Calculate Purchase Price (same as Buying tab)
    const purchasePrice = downPayment + sellerCarryback + originalLoanBalance + secondLoanAmount;
    updateReadOnlyField('ofepPurchasePrice', purchasePrice);

    // Calculate Total Cost (additional costs only)
    const closingCosts = parseNumericInput('ofepClosingCosts');
    const fixUpCost = parseNumericInput('ofepFixUpCost');
    const advertisingBuy = parseNumericInput('ofepAdvertisingBuy');
    const advertisingSell = parseNumericInput('ofepAdvertisingSell');
    const miscCosts = parseNumericInput('ofepMiscCosts');
    const holdingCosts = parseNumericInput('ofepHoldingCosts');
    const otherCosts = parseNumericInput('ofepOtherCosts');

    const totalCost = closingCosts + fixUpCost + advertisingBuy + advertisingSell + miscCosts + holdingCosts + otherCosts;
    updateReadOnlyField('ofepTotalCost', totalCost);

    // Calculate Total Buy Cost
    const totalBuyCost = purchasePrice + totalCost;
    updateReadOnlyField('ofepTotalBuyCost', totalBuyCost);

    // FIRST LOAN CALCULATIONS WITH EXTRA PRINCIPAL
    const monthsSinceOrigination = parseNumericInput('ofepMonthsSinceOrigination');
    const extraPaidPrincipal = parseNumericInput('ofepExtraPaidPrincipal');
    const firstLoanInterestRate = parseNumericInput('ofepFirstLoanInterestRate') / 100;
    const firstLoanTerm = parseNumericInput('ofepFirstLoanTerm');
    const firstLoanInterestOnly = document.getElementById('ofepFirstLoanInterestOnly')?.checked || false;

    // Calculate current balance after regular payments and extra principal
    let currentBalance = originalLoanBalance;
    if (monthsSinceOrigination > 0 && originalLoanBalance > 0 && firstLoanInterestRate > 0 && firstLoanTerm > 0) {
        const monthlyRate = firstLoanInterestRate / 12;
        const totalPayments = firstLoanTerm * 12;

        if (!firstLoanInterestOnly) {
            // Calculate regular payment
            const regularPayment = originalLoanBalance * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments)) / (Math.pow(1 + monthlyRate, totalPayments) - 1);

            // Calculate remaining balance after regular payments
            for (let i = 0; i < monthsSinceOrigination; i++) {
                const interestPayment = currentBalance * monthlyRate;
                const principalPayment = regularPayment - interestPayment;
                currentBalance -= principalPayment;
                if (currentBalance < 0) currentBalance = 0;
            }
        }

        // Subtract extra principal payments
        currentBalance -= extraPaidPrincipal;
        if (currentBalance < 0) currentBalance = 0;
    }

    updateReadOnlyField('ofepCurrentBalance', currentBalance);

    // Calculate P&I Payment on current balance
    let firstLoanPayment = 0;
    if (currentBalance > 0 && firstLoanInterestRate > 0 && firstLoanTerm > 0) {
        const monthlyRate = firstLoanInterestRate / 12;
        const remainingPayments = (firstLoanTerm * 12) - monthsSinceOrigination;

        if (firstLoanInterestOnly) {
            firstLoanPayment = currentBalance * monthlyRate;
        } else if (remainingPayments > 0) {
            firstLoanPayment = currentBalance * (monthlyRate * Math.pow(1 + monthlyRate, remainingPayments)) / (Math.pow(1 + monthlyRate, remainingPayments) - 1);
        }
    }
    updateReadOnlyField('ofepFirstLoanPayment', firstLoanPayment);

    // SECOND LOAN CALCULATIONS
    const secondLoanInterestRate = parseNumericInput('ofepSecondLoanInterestRate') / 100;
    const secondLoanTerm = parseNumericInput('ofepSecondLoanTerm');
    const secondLoanInterestOnly = document.getElementById('ofepSecondLoanInterestOnly')?.checked || false;

    let secondLoanPayment = 0;
    if (secondLoanAmount > 0 && secondLoanInterestRate > 0 && secondLoanTerm > 0) {
        const monthlyRate = secondLoanInterestRate / 12;
        const totalPayments = secondLoanTerm * 12;

        if (secondLoanInterestOnly) {
            secondLoanPayment = secondLoanAmount * monthlyRate;
        } else {
            secondLoanPayment = secondLoanAmount * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments)) / (Math.pow(1 + monthlyRate, totalPayments) - 1);
        }
    }
    updateReadOnlyField('ofepSecondLoanPayment', secondLoanPayment);

    // MONTHLY OUTGOING CALCULATIONS
    const monthlyTaxInsHOA = parseNumericInput('ofepMonthlyTaxInsHOA');
    const totalUnderlyingPayments = firstLoanPayment + secondLoanPayment + monthlyTaxInsHOA;
    updateReadOnlyField('ofepTotalUnderlyingPayments', totalUnderlyingPayments);

    // SELLING CALCULATIONS (same as Owner Finance tab)
    const sellingPrice = parseNumericInput('ofepSellingPrice');
    const buyerDownPayment = parseNumericInput('ofepBuyerDownPayment');
    const newLoanAmount = sellingPrice - buyerDownPayment;
    updateReadOnlyField('ofepNewLoanAmount', newLoanAmount);

    // LOAN TERMS CALCULATIONS
    const interestRate = parseNumericInput('ofepInterestRate') / 100;
    const loanTerm = parseNumericInput('ofepLoanTerm');
    const interestOnly = document.getElementById('ofepInterestOnly')?.checked || false;

    let piPaymentReceiving = 0;
    if (newLoanAmount > 0 && interestRate > 0 && loanTerm > 0) {
        const monthlyRate = interestRate / 12;
        const totalPayments = loanTerm * 12;

        if (interestOnly) {
            piPaymentReceiving = newLoanAmount * monthlyRate;
        } else {
            piPaymentReceiving = newLoanAmount * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments)) / (Math.pow(1 + monthlyRate, totalPayments) - 1);
        }
    }
    updateReadOnlyField('ofepPIPaymentReceiving', piPaymentReceiving);
}

// Function to display loan data based on selected loan type in OFEP tab
function displayOFEPLoanData(loanType) {
    const displayContainer = document.querySelector('.display-options-section');

    // Clear existing display content
    displayContainer.innerHTML = '<h3>Display Options</h3>';

    let loanData = {};

    switch (loanType) {
        case 'underlying-1st':
            loanData = {
                title: 'Underlying 1st Loan Data',
                loanAmount: getFieldValue('ofepOriginalLoanBalance'),
                interestRate: getFieldValue('ofepAnnualIntRate'),
                loanTerm: getFieldValue('ofepLoanTermYears'),
                interestOnly: getFieldValue('ofepInterestOnly'),
                monthlyPayment: getFieldValue('ofepPIPayment1st'),
                currentBalance: getFieldValue('ofepCurrentBalance')
            };
            break;

        case 'underlying-2nd':
            loanData = {
                title: 'Underlying 2nd Loan Data',
                loanAmount: getFieldValue('ofepUnderlyingSecondLoan'),
                interestRate: getFieldValue('ofepAnnualIntRate2nd'),
                loanTerm: getFieldValue('ofepLoanTerm2nd'),
                interestOnly: getFieldValue('ofepInterestOnly2nd'),
                monthlyPayment: getFieldValue('ofepPIPayment2nd')
            };
            break;

        case 'wrap':
            loanData = {
                title: 'Wrap Loan Data (New Buyer)',
                loanAmount: getFieldValue('ofepNewBuyerLoanAmount'),
                interestRate: getFieldValue('ofepNewBuyerAnnualIntRate'),
                loanTerm: getFieldValue('ofepNewBuyerLoanTermYears'),
                monthlyPayment: getFieldValue('ofepMonthlyPIFromNewBuyer'),
                balloonDue: getFieldValue('ofepBalloonPaymentDueDate')
            };
            break;

        case 'combined':
            displayCombinedLoanData();
            return;
    }

    // Create and display the loan data
    const loanDataHTML = `
        <div class="loan-data-display">
            <h4>${loanData.title}</h4>
            <div class="loan-details">
                ${loanData.loanAmount ? `<p><strong>Loan Amount:</strong> ${formatCurrency(loanData.loanAmount)}</p>` : ''}
                ${loanData.interestRate ? `<p><strong>Interest Rate:</strong> ${loanData.interestRate}%</p>` : ''}
                ${loanData.loanTerm ? `<p><strong>Loan Term:</strong> ${loanData.loanTerm} years</p>` : ''}
                ${loanData.monthlyPayment ? `<p><strong>Monthly Payment:</strong> ${formatCurrency(loanData.monthlyPayment)}</p>` : ''}
                ${loanData.currentBalance ? `<p><strong>Current Balance:</strong> ${formatCurrency(loanData.currentBalance)}</p>` : ''}
                ${loanData.balloonDue ? `<p><strong>Balloon Due:</strong> ${loanData.balloonDue} years</p>` : ''}
                ${loanData.interestOnly ? `<p><strong>Interest Only:</strong> ${loanData.interestOnly ? 'Yes' : 'No'}</p>` : ''}
            </div>
        </div>
    `;

    displayContainer.innerHTML += loanDataHTML;
}

// Function to display combined loan data
function displayCombinedLoanData() {
    const displayContainer = document.querySelector('.display-options-section');

    displayContainer.innerHTML = `
        <h3>Display Options</h3>
        <div class="combined-loan-display">
            <h4>Combined View - All Loan Data</h4>
            <div class="loan-grid">
                <div class="loan-column">
                    <h5>Underlying 1st Loan</h5>
                    <p><strong>Amount:</strong> ${formatCurrency(getFieldValue('ofepOriginalLoanBalance'))}</p>
                    <p><strong>Rate:</strong> ${getFieldValue('ofepAnnualIntRate')}%</p>
                    <p><strong>Term:</strong> ${getFieldValue('ofepLoanTermYears')} years</p>
                    <p><strong>Payment:</strong> ${formatCurrency(getFieldValue('ofepPIPayment1st'))}</p>
                </div>
                <div class="loan-column">
                    <h5>Underlying 2nd Loan</h5>
                    <p><strong>Amount:</strong> ${formatCurrency(getFieldValue('ofepUnderlyingSecondLoan'))}</p>
                    <p><strong>Rate:</strong> ${getFieldValue('ofepAnnualIntRate2nd')}%</p>
                    <p><strong>Term:</strong> ${getFieldValue('ofepLoanTerm2nd')} years</p>
                    <p><strong>Payment:</strong> ${formatCurrency(getFieldValue('ofepPIPayment2nd'))}</p>
                </div>
                <div class="loan-column">
                    <h5>Wrap Loan (New Buyer)</h5>
                    <p><strong>Amount:</strong> ${formatCurrency(getFieldValue('ofepNewBuyerLoanAmount'))}</p>
                    <p><strong>Rate:</strong> ${getFieldValue('ofepNewBuyerAnnualIntRate')}%</p>
                    <p><strong>Term:</strong> ${getFieldValue('ofepNewBuyerLoanTermYears')} years</p>
                    <p><strong>Payment:</strong> ${formatCurrency(getFieldValue('ofepMonthlyPIFromNewBuyer'))}</p>
                    <p><strong>Balloon:</strong> ${getFieldValue('ofepBalloonPaymentDueDate')} years</p>
                </div>
            </div>
        </div>
    `;
}

// Helper function to get field value safely
function getFieldValue(fieldId) {
    const field = document.getElementById(fieldId);
    if (!field) return '';

    if (field.type === 'checkbox') {
        return field.checked;
    }

    const value = field.value || '';
    return value;
}

function initAmortizationTab() {
    const container = document.getElementById('dynamic-amortization-form');

    // Clear existing content
    container.innerHTML = '';

    // Create streamlined amortization sections
    container.innerHTML = `
        <div class="streamlined-amortization-container">
            <!-- Section 1: Owner Finance Loan Selection -->
            <div class="loan-selection-section" id="regular-loan-selection">
                <h2>Owner Finance Amortization</h2>
                <div class="loan-toggles">
                    <button id="regular-toggle-underlying-1st" class="loan-toggle active" data-loan="underlying_1st" data-section="regular">
                        Underlying 1st Loan
                    </button>
                    <button id="regular-toggle-underlying-2nd" class="loan-toggle" data-loan="underlying_2nd" data-section="regular">
                        Underlying 2nd Loan
                    </button>
                    <button id="regular-toggle-wrap-loan" class="loan-toggle" data-loan="wrap_loan" data-section="regular">
                        Wrap Loan
                    </button>
                    <button id="regular-toggle-combined-view" class="loan-toggle combined-toggle" data-loan="combined" data-section="regular">
                        Combined View
                    </button>
                </div>
            </div>
            
            <!-- Section 2: OFEP Loan Selection -->
            <div class="loan-selection-section" id="ofep-loan-selection">
                <h2>OFEP Amortization</h2>
                <div class="loan-toggles">
                    <button id="ofep-toggle-underlying-1st" class="loan-toggle" data-loan="underlying_1st" data-section="ofep">
                        Underlying 1st Loan
                    </button>
                    <button id="ofep-toggle-underlying-2nd" class="loan-toggle" data-loan="underlying_2nd" data-section="ofep">
                        Underlying 2nd Loan
                    </button>
                    <button id="ofep-toggle-wrap-loan" class="loan-toggle" data-loan="wrap_loan" data-section="ofep">
                        Wrap Loan
                    </button>
                    <button id="ofep-toggle-combined-view" class="loan-toggle combined-toggle" data-loan="combined" data-section="ofep">
                        Combined View
                    </button>
                </div>
            </div>
            
            <!-- Shared Controls Section -->
            <div class="shared-controls-section">
                <div class="control-section">
                    <h3>Display Options</h3>
                    <div class="display-controls">
                        <label for="schedule-years">Show Schedule for Years:</label>
                        <input type="number" id="schedule-years" value="5" min="1" max="50">
                        
                        <label for="schedule-months">Or Months:</label>
                        <input type="number" id="schedule-months" value="" min="1" max="600" placeholder="Optional">
                    </div>
                </div>
                
                <div class="control-section">
                    <h3>Loan Data Status</h3>
                    <div class="loan-status">
                        <div id="status-underlying-1st" class="status-item">
                            <span class="status-indicator"></span>
                            <span class="status-text">Underlying 1st Loan: Not Available</span>
                        </div>
                        <div id="status-underlying-2nd" class="status-item">
                            <span class="status-indicator"></span>
                            <span class="status-text">Underlying 2nd Loan: Not Available</span>
                        </div>
                        <div id="status-wrap-loan" class="status-item">
                            <span class="status-indicator"></span>
                            <span class="status-text">Wrap Loan: Not Available</span>
                        </div>
                        <div id="status-combined-regular" class="status-item">
                            <span class="status-indicator"></span>
                            <span class="status-text">Combined View (Regular): Uses Owner Finance Data</span>
                        </div>
                        <div id="status-combined-ofep" class="status-item">
                            <span class="status-indicator"></span>
                            <span class="status-text">Combined View (OFEP): Uses OFEP Data</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Shared Amortization Display Area -->
            <div class="amortization-schedules" id="amortization-schedules">
                <div id="schedule-underlying-1st" class="schedule-container active">
                    <!-- Underlying 1st loan schedule will be populated here -->
                </div>
                <div id="schedule-underlying-2nd" class="schedule-container hidden">
                    <!-- Underlying 2nd loan schedule will be populated here -->
                </div>
                <div id="schedule-wrap-loan" class="schedule-container hidden">
                    <!-- Wrap loan schedule will be populated here -->
                </div>
                <div id="schedule-combined-regular" class="schedule-container combined-view hidden">
                    <!-- Regular combined view will be populated here -->
                </div>
                <div id="schedule-combined-ofep" class="schedule-container combined-view hidden">
                    <!-- OFEP combined view will be populated here -->
                </div>
            </div>
        </div>
    `;

    // Add streamlined styling
    const style = document.createElement('style');
    style.textContent = `
        .streamlined-amortization-container {
            display: flex;
            flex-direction: column;
            gap: 15px;
        }
        
        .loan-selection-section {
            border: 1px solid #ddd;
            border-radius: 8px;
            padding: 15px;
            margin-bottom: 10px;
        }
        
        .loan-selection-section h2 {
            margin-top: 0;
            margin-bottom: 15px;
            padding-bottom: 8px;
            border-bottom: 2px solid #eee;
        }
        
        .shared-controls-section {
            border: 1px solid #ddd;
            border-radius: 8px;
            padding: 15px;
            background-color: #f9f9f9;
        }
        
        .control-section {
            margin-bottom: 20px;
        }
        
        .control-section:last-child {
            margin-bottom: 0;
        }
        
        .control-section h3 {
            margin-top: 0;
            margin-bottom: 10px;
            color: #333;
        }
        
        .amortization-schedules {
            margin-top: 15px;
        }
    `;
    document.head.appendChild(style);

    // Set up event listeners after DOM is created
    setupAmortizationEventListeners();

    // Initialize the enhanced amortization system
    loadLoanDataFromTabs();
    calculateAllAmortizationSchedules();
}

function setupAmortizationEventListeners() {
    // Toggle button listeners
    document.querySelectorAll('.loan-toggle').forEach(button => {
        button.addEventListener('click', (e) => {
            const loanType = e.target.dataset.loan;
            const section = e.target.dataset.section;
            const isOFEP = section === 'ofep';
            console.log('Button clicked:', e.target.id, 'loanType:', loanType, 'section:', section, 'isOFEP:', isOFEP);
            switchAmortizationView(loanType, isOFEP);
        });
    });

    // Schedule period listeners
    const scheduleYearsInput = document.getElementById('schedule-years');
    const scheduleMonthsInput = document.getElementById('schedule-months');

    if (scheduleYearsInput) {
        scheduleYearsInput.addEventListener('input', () => {
            calculateAllAmortizationSchedules();
        });
    }

    if (scheduleMonthsInput) {
        scheduleMonthsInput.addEventListener('input', () => {
            calculateAllAmortizationSchedules();
        });
    }
}

function createEnhancedAmortizationInterface(container) {
    // Create main container with responsive layout
    const mainContainer = document.createElement('div');
    mainContainer.className = 'enhanced-amortization-container';

    // Create control panel
    const controlPanel = document.createElement('div');
    controlPanel.className = 'amortization-controls';
    controlPanel.innerHTML = `
        <div class="control-section">
            <h3>Loan Selection</h3>
            <div class="loan-toggles">
                <button id="toggle-underlying-1st" class="loan-toggle active" data-loan="underlying_1st">
                    Underlying 1st Loan
                </button>
                <button id="toggle-underlying-2nd" class="loan-toggle" data-loan="underlying_2nd">
                    Underlying 2nd Loan
                </button>
                <button id="toggle-wrap-loan" class="loan-toggle" data-loan="wrap_loan">
                    Wrap Loan
                </button>
                <button id="toggle-combined-view" class="loan-toggle combined-toggle" data-loan="combined">
                    Combined View
                </button>
            </div>
        </div>
        
        <div class="control-section">
            <h3>Display Options</h3>
            <div class="display-controls">
                <label for="schedule-years">Show Schedule for Years:</label>
                <input type="number" id="schedule-years" value="5" min="1" max="50">
                
                <label for="schedule-months">Or Months:</label>
                <input type="number" id="schedule-months" value="" min="1" max="600" placeholder="Optional">
            </div>
        </div>
        
        <div class="control-section">
            <h3>Loan Data Status</h3>
            <div class="loan-status">
                <div id="status-underlying-1st" class="status-item">
                    <span class="status-indicator"></span>
                    <span class="status-text">Underlying 1st Loan: Not Available</span>
                </div>
                <div id="status-underlying-2nd" class="status-item">
                    <span class="status-indicator"></span>
                    <span class="status-text">Underlying 2nd Loan: Not Available</span>
                </div>
                <div id="status-wrap-loan" class="status-item">
                    <span class="status-indicator"></span>
                    <span class="status-text">Wrap Loan: Not Available</span>
                </div>
            </div>
        </div>
    `;

    // Create schedule display area
    const scheduleArea = document.createElement('div');
    scheduleArea.className = 'amortization-schedules';
    scheduleArea.id = 'amortization-schedules';

    // Create individual schedule containers
    const scheduleContainers = ['underlying_1st', 'underlying_2nd', 'wrap_loan'].map(loanType => {
        const container = document.createElement('div');
        container.id = `schedule-${loanType.replace('_', '-')}`;
        container.className = `schedule-container ${loanType === 'underlying_1st' ? 'active' : 'hidden'}`;
        return container;
    });

    scheduleContainers.forEach(container => scheduleArea.appendChild(container));

    // Create combined view container
    const combinedContainer = document.createElement('div');
    combinedContainer.id = 'schedule-combined';
    combinedContainer.className = 'schedule-container combined-view hidden';
    scheduleArea.appendChild(combinedContainer);

    mainContainer.appendChild(controlPanel);
    mainContainer.appendChild(scheduleArea);
    container.appendChild(mainContainer);
}

// Listen for changes in other tabs that affect loan data
document.addEventListener('tabDataChanged', () => {
    loadLoanDataFromTabs();
    calculateAllAmortizationSchedules();
});

function loadLoanDataFromTabs() {
    // Check if we're in OFEP mode by looking at active OFEP section buttons
    const ofepSection = document.getElementById('ofep-loan-selection');
    const activeOFEPButton = ofepSection ? ofepSection.querySelector('.loan-toggle.active') : null;
    const isOFEPMode = !!activeOFEPButton;

    console.log('OFEP mode check:', {
        ofepSection: !!ofepSection,
        activeOFEPButton: !!activeOFEPButton,
        isOFEPMode: isOFEPMode
    });

    let loanData;

    if (isOFEPMode) {
        // Use OFEP tab data exclusively
        console.log('Using OFEP data source');
        loanData = {
            underlying_1st: extractOFEPLoanData('first'),
            underlying_2nd: extractOFEPLoanData('second'),
            wrap_loan: extractOFEPLoanData('wrap')
        };
    } else {
        // Use regular tab data (buying/selling)
        console.log('Using regular data source');
        loanData = {
            underlying_1st: extractLoanData('buying', 'first'),
            underlying_2nd: extractLoanData('buying', 'second'),
            wrap_loan: extractLoanData('selling', 'wrap')
        };
    }

    // Store loan data globally for calculations
    window.amortizationLoanData = loanData;

    // Update status indicators
    updateLoanStatusIndicators(loanData);

    return loanData;
}

function extractOFEPLoanData(loanType) {
    let loanData = {
        amount: 0,
        rate: 0,
        term: 0,
        interestOnly: false,
        available: false,
        currentBalance: 0,
        originalBalance: 0,
        monthsSinceOrigination: 0,
        extraPaidPrincipal: 0
    };

    try {
        if (loanType === 'first') {
            // Extract OFEP first loan data using the correct field IDs
            loanData.originalBalance = parseNumericInput('ofepOriginalLoanBalance') || 0;
            loanData.currentBalance = parseNumericInput('ofepCurrentBalance') || 0;
            loanData.amount = loanData.currentBalance; // Use current balance for amortization
            loanData.rate = parseNumericInput('ofepFirstLoanInterestRate') || 0;
            loanData.term = parseNumericInput('ofepFirstLoanTerm') || 0;
            loanData.interestOnly = document.getElementById('ofepFirstLoanInterestOnly')?.checked || false;
            loanData.monthsSinceOrigination = parseNumericInput('ofepMonthsSinceOrigination') || 0;
            loanData.extraPaidPrincipal = parseNumericInput('ofepExtraPaidPrincipal') || 0;

            // Available if we have basic loan data
            loanData.available = loanData.originalBalance > 0 && loanData.rate > 0 && loanData.term > 0;

        } else if (loanType === 'second') {
            // Extract OFEP second loan data using the correct field IDs
            loanData.amount = parseNumericInput('ofepSecondLoanAmount') || 0;
            loanData.rate = parseNumericInput('ofepSecondLoanInterestRate') || 0;
            loanData.term = parseNumericInput('ofepSecondLoanTerm') || 0;
            loanData.interestOnly = document.getElementById('ofepSecondLoanInterestOnly')?.checked || false;

            loanData.available = loanData.amount > 0 && loanData.rate > 0 && loanData.term > 0;

        } else if (loanType === 'wrap') {
            // Extract OFEP wrap loan data (new buyer loan) using the correct field IDs
            loanData.amount = parseNumericInput('ofepNewLoanAmount') || 0;
            loanData.rate = parseNumericInput('ofepInterestRate') || 0;
            loanData.term = parseNumericInput('ofepLoanTerm') || 0;
            loanData.interestOnly = document.getElementById('ofepInterestOnly')?.checked || false;

            loanData.available = loanData.amount > 0 && loanData.rate > 0 && loanData.term > 0;
        }

        console.log(`OFEP ${loanType} loan data:`, loanData);

    } catch (error) {
        console.error('Error extracting OFEP loan data:', error);
        loanData.available = false;
    }

    return loanData;
}

function extractLoanData(tab, loanType) {
    let loanData = {
        amount: 0,
        rate: 0,
        term: 0,
        interestOnly: false,
        available: false,
        originalBalance: 0,
        currentBalance: 0,
        extraPaidToPrincipal: 0
    };

    try {
        if (tab === 'buying' && loanType === 'first') {
            loanData.amount = parseNumericInput('buyingFirstLoanAmount') || 0;
            loanData.rate = parseNumericInput('buyingFirstLoanInterestRate') || 0;
            loanData.term = parseNumericInput('buyingFirstLoanTerm') || 0;
            loanData.interestOnly = document.getElementById('buyingFirstLoanInterestOnly')?.checked || false;
            loanData.originalBalance = loanData.amount;
            loanData.currentBalance = loanData.amount;
        } else if (tab === 'buying' && loanType === 'second') {
            loanData.amount = parseNumericInput('buyingSecondLoanAmount') || 0;
            loanData.rate = parseNumericInput('buyingSecondLoanInterestRate') || 0;
            loanData.term = parseNumericInput('buyingSecondLoanTerm') || 0;
            loanData.interestOnly = document.getElementById('buyingSecondLoanInterestOnly')?.checked || false;
            loanData.originalBalance = loanData.amount;
            loanData.currentBalance = loanData.amount;
        } else if (tab === 'selling' && loanType === 'wrap') {
            loanData.amount = parseNumericInput('sellingOfNewLoanAmount') || 0;
            loanData.rate = parseNumericInput('sellingOfInterestRate') || 0;
            loanData.term = parseNumericInput('sellingOfLoanTerm') || 0;
            loanData.interestOnly = document.getElementById('sellingOfInterestOnly')?.checked || false;
            loanData.originalBalance = loanData.amount;
            loanData.currentBalance = loanData.amount;
        } else if (tab === 'owner_finance_extra_principal' && loanType === 'ofep') {
            loanData.originalBalance = parseNumericInput('ofepOriginalLoanBalance') || 0;
            loanData.currentBalance = parseNumericInput('ofepCurrentBalance') || 0;
            loanData.extraPaidToPrincipal = parseNumericInput('ofepExtraPaidToPrincipal') || 0;
            loanData.rate = parseNumericInput('ofepAnnualInterestRate') || 0;
            loanData.term = parseNumericInput('ofepLoanTerm') || 0;
            loanData.interestOnly = document.getElementById('ofepInterestOnly')?.checked || false;
            loanData.amount = loanData.originalBalance;
        }

        // Check if loan data is available (has meaningful values)
        loanData.available = loanData.amount > 0 && loanData.rate > 0 && loanData.term > 0;

    } catch (error) {
        console.log(`Error extracting ${tab} ${loanType} loan data:`, error);
    }

    return loanData;
}

function updateLoanStatusIndicators(loanData) {
    const statusMap = {
        'underlying_1st': 'Underlying 1st Loan',
        'underlying_2nd': 'Underlying 2nd Loan',
        'wrap_loan': 'Wrap Loan'
    };

    Object.keys(statusMap).forEach(loanType => {
        const statusElement = document.getElementById(`status-${loanType.replace('_', '-')}`);
        if (!statusElement) return;

        const indicator = statusElement.querySelector('.status-indicator');
        const text = statusElement.querySelector('.status-text');

        if (loanData[loanType].available) {
            indicator.className = 'status-indicator available';
            text.textContent = `${statusMap[loanType]}: Available ($${formatCurrency(loanData[loanType].amount)})`;
        } else {
            indicator.className = 'status-indicator unavailable';
            text.textContent = `${statusMap[loanType]}: Not Available`;
        }
    });
}

// Global function to calculate all amortization schedules
function calculateOwnerFinanceExtraPrincipalAmortization(loan) {
    const schedule = [];
    let balance = loan.currentBalance;
    const monthlyRate = loan.rate / 100 / 12;
    const totalPayments = loan.term * 12;
    const monthlyPayment = calculateMonthlyPayment(loan.originalBalance, loan.rate, loan.term);

    for (let i = 1; i <= totalPayments; i++) {
        if (balance <= 0) {
            schedule.push({
                month: i,
                payment: 0,
                interest: 0,
                principal: 0,
                balance: 0
            });
            continue;
        }

        const interestPayment = balance * monthlyRate;
        let principalPayment = monthlyPayment - interestPayment;

        // Adjust for last payment if balance is less than monthly payment
        if (balance < monthlyPayment) {
            principalPayment = balance;
        }

        balance -= principalPayment;

        schedule.push({
            month: i,
            payment: monthlyPayment,
            interest: interestPayment,
            principal: principalPayment,
            balance: balance
        });
    }
    return schedule;
}

function calculateAllAmortizationSchedules() {
    const loanData = window.amortizationLoanData || loadLoanDataFromTabs();
    const scheduleYears = parseNumericInput('schedule-years') || 5;
    const scheduleMonths = parseNumericInput('schedule-months') || (scheduleYears * 12);

    // Calculate individual schedules
    Object.keys(loanData).forEach(loanType => {
        if (loanData[loanType].available) {
            generateIndividualAmortizationSchedule(loanType, loanData[loanType], scheduleMonths);
        } else {
            showNoDataMessage(loanType);
        }
    });

    // Update combined view if it's active
    if (document.getElementById('schedule-combined')?.classList.contains('active')) {
        generateCombinedAmortizationView();
    }
}

function generateIndividualAmortizationSchedule(loanType, isOFEP = false) {
    console.log('generateIndividualAmortizationSchedule called with:', loanType, 'isOFEP:', isOFEP);

    // Load fresh loan data based on current mode
    const loanData = loadLoanDataFromTabs();
    const loan = loanData[loanType];

    console.log('Loan data for', loanType, ':', loan);

    const containerId = `schedule-${loanType.replace('_', '-')}`;
    const container = document.getElementById(containerId);

    if (!container) {
        console.error('Container not found:', containerId);
        return;
    }

    if (!loan || !loan.available) {
        console.log('Loan not available for', loanType, ':', loan);
        container.innerHTML = `
            <div class="loan-summary">
                <h3>${getLoanDisplayName(loanType)} Summary</h3>
                <p>No data available for this loan type.</p>
                <p>Please enter loan information in the appropriate tab.</p>
            </div>
        `;
        return;
    }

    // Get display months
    const scheduleYearsInput = document.getElementById('schedule-years');
    const displayMonths = scheduleYearsInput ? parseInt(scheduleYearsInput.value) * 12 : 60;

    // Clear previous content
    container.innerHTML = '';

    // Create loan summary
    const summary = document.createElement('div');
    summary.className = 'loan-summary';
    summary.innerHTML = `
        <h3>${getLoanDisplayName(loanType)} Summary</h3>
        <div class="summary-grid">
            <div class="summary-item">
                <label>Loan Amount:</label>
                <span>${formatCurrency(loan.amount)}</span>
            </div>
            <div class="summary-item">
                <label>Interest Rate:</label>
                <span>${loan.rate.toFixed(2)}%</span>
            </div>
            <div class="summary-item">
                <label>Term:</label>
                <span>${loan.term} years</span>
            </div>
            <div class="summary-item">
                <label>Loan Type:</label>
                <span>${loan.interestOnly ? 'Interest Only' : 'Amortizing'}</span>
            </div>
        </div>
    `;

    container.appendChild(summary);

    // Generate amortization table
    const schedule = calculateLoanAmortization(loan, displayMonths);
    const table = createAmortizationTable(schedule, loanType);
    container.appendChild(table);
}

function calculateLoanAmortization(loan, displayMonths) {
    const monthlyInterestRate = loan.rate / 100 / 12;
    const totalMonths = loan.term * 12;
    const actualDisplayMonths = Math.min(displayMonths, totalMonths);

    let monthlyPayment;
    if (loan.interestOnly) {
        monthlyPayment = loan.amount * monthlyInterestRate;
    } else {
        // Standard amortizing loan payment calculation
        monthlyPayment = loan.amount * (monthlyInterestRate * Math.pow(1 + monthlyInterestRate, totalMonths)) /
            (Math.pow(1 + monthlyInterestRate, totalMonths) - 1);
    }

    const schedule = [];
    let balance = loan.amount;
    let currentDate = new Date();

    // Initial balance
    schedule.push({
        payment: 0,
        date: new Date(currentDate),
        paymentAmount: 0,
        principal: 0,
        interest: 0,
        balance: balance
    });

    // Calculate each payment
    for (let i = 1; i <= actualDisplayMonths; i++) {
        currentDate.setMonth(currentDate.getMonth() + 1);

        const interestPayment = balance * monthlyInterestRate;
        let principalPayment;

        if (loan.interestOnly) {
            principalPayment = 0;
        } else {
            principalPayment = monthlyPayment - interestPayment;
            balance -= principalPayment;

            // Handle final payment rounding
            if (i === totalMonths) {
                principalPayment += balance;
                balance = 0;
            }
        }

        schedule.push({
            payment: i,
            date: new Date(currentDate),
            paymentAmount: monthlyPayment,
            principal: principalPayment,
            interest: interestPayment,
            balance: Math.max(0, balance)
        });
    }

    return schedule;
}

function createAmortizationTable(schedule, loanType) {
    const tableContainer = document.createElement('div');
    tableContainer.className = 'table-container';

    const table = document.createElement('table');
    table.className = 'amortization-table';
    table.id = `table-${loanType}`;

    // Create header
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    const headers = ['Payment #', 'Date', 'Payment', 'Principal', 'Interest', 'Remaining Balance'];

    headers.forEach(headerText => {
        const th = document.createElement('th');
        th.textContent = headerText;
        headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);
    table.appendChild(thead);

    // Create body
    const tbody = document.createElement('tbody');

    schedule.forEach(payment => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${payment.payment}</td>
            <td>${formatDate(payment.date)}</td>
            <td>${payment.payment === 0 ? '-' : formatCurrency(payment.paymentAmount)}</td>
            <td>${payment.payment === 0 ? '-' : formatCurrency(payment.principal)}</td>
            <td>${payment.payment === 0 ? '-' : formatCurrency(payment.interest)}</td>
            <td>${formatCurrency(payment.balance)}</td>
        `;
        tbody.appendChild(row);
    });

    table.appendChild(tbody);
    tableContainer.appendChild(table);

    return tableContainer;
}

function generateCombinedAmortizationView(isOFEP = false) {
    const containerId = isOFEP ? 'schedule-combined-ofep' : 'schedule-combined-regular';
    const container = document.getElementById(containerId);
    const loanData = window.amortizationLoanData || {};

    if (!container) return;

    container.innerHTML = '';

    // Check screen size for responsive behavior
    const isLargeScreen = window.innerWidth >= 768;

    if (!isLargeScreen) {
        container.innerHTML = `
            <div class="combined-view-message">
                <h3>Combined View</h3>
                <p>Combined view is only available on larger screens (768px+).</p>
                <p>Current screen width: ${window.innerWidth}px</p>
                <p>Please use the individual loan toggles above or view on a larger screen.</p>
            </div>
        `;
        return;
    }

    // Create combined view for large screens
    const availableLoans = Object.keys(loanData).filter(loanType => loanData[loanType].available);

    if (availableLoans.length === 0) {
        const dataSource = isOFEP ? 'OFEP tab' : 'Buying and Selling tabs';
        container.innerHTML = `
            <div class="no-data-message">
                <h3>Combined View</h3>
                <p>No loan data available. Please enter loan information in the ${dataSource}.</p>
            </div>
        `;
        return;
    }

    // Create side-by-side layout
    const combinedGrid = document.createElement('div');
    combinedGrid.className = `combined-grid grid-${availableLoans.length}`;

    availableLoans.forEach(loanType => {
        const loanContainer = document.createElement('div');
        loanContainer.className = 'combined-loan-container';

        // Generate individual schedule for this loan
        const scheduleMonths = parseNumericInput('schedule-months') || (parseNumericInput('schedule-years') * 12) || 60;
        const schedule = calculateLoanAmortization(loanData[loanType], scheduleMonths);

        // Create compact summary
        const summary = document.createElement('div');
        summary.className = 'compact-summary';
        summary.innerHTML = `
            <h4>${getLoanDisplayName(loanType)}</h4>
            <div class="compact-details">
                ${formatCurrency(loanData[loanType].amount)} @ ${loanData[loanType].rate.toFixed(2)}% 
                (${loanData[loanType].term}yr ${loanData[loanType].interestOnly ? 'I/O' : 'Amort'})
            </div>
        `;

        // Create compact table
        const table = createCompactAmortizationTable(schedule, loanType);

        loanContainer.appendChild(summary);
        loanContainer.appendChild(table);
        combinedGrid.appendChild(loanContainer);
    });

    container.appendChild(combinedGrid);
}

function createCompactAmortizationTable(schedule, loanType) {
    const tableContainer = document.createElement('div');
    tableContainer.className = 'compact-table-container';

    const table = document.createElement('table');
    table.className = 'compact-amortization-table';

    // Compact header
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    const headers = ['#', 'Date', 'Payment', 'Principal', 'Interest', 'Balance'];

    headers.forEach(headerText => {
        const th = document.createElement('th');
        th.textContent = headerText;
        headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);
    table.appendChild(thead);

    // Compact body - show fewer rows for space
    const tbody = document.createElement('tbody');
    const maxRows = 12; // Show first year by default in combined view
    const displaySchedule = schedule.slice(0, Math.min(maxRows + 1, schedule.length));

    displaySchedule.forEach(payment => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${payment.payment}</td>
            <td>${payment.payment === 0 ? '-' : formatCompactDate(payment.date)}</td>
            <td>${payment.payment === 0 ? '-' : formatCompactCurrency(payment.paymentAmount)}</td>
            <td>${payment.payment === 0 ? '-' : formatCompactCurrency(payment.principal)}</td>
            <td>${payment.payment === 0 ? '-' : formatCompactCurrency(payment.interest)}</td>
            <td>${formatCompactCurrency(payment.balance)}</td>
        `;
        tbody.appendChild(row);
    });

    table.appendChild(tbody);
    tableContainer.appendChild(table);

    if (schedule.length > maxRows + 1) {
        const note = document.createElement('div');
        note.className = 'compact-note';
        note.textContent = `Showing first ${maxRows} payments of ${schedule.length - 1} total`;
        tableContainer.appendChild(note);
    }

    return tableContainer;
}

// Helper functions
function getLoanDisplayName(loanType) {
    const displayNames = {
        'underlying_1st': 'Underlying 1st Loan',
        'underlying_2nd': 'Underlying 2nd Loan',
        'wrap_loan': 'Wrap Loan',
        'combined': 'Combined View'
    };
    return displayNames[loanType] || loanType;
}

function showNoDataMessage(loanType) {
    const containerId = `schedule-${loanType.replace('_', '-')}`;
    const container = document.getElementById(containerId);

    if (!container) return;

    container.innerHTML = `
        <div class="no-data-message">
            <h3>${getLoanDisplayName(loanType)} Summary</h3>
            <p>No data available for this loan type.</p>
            <p>Please enter loan information in the appropriate tab.</p>
        </div>
    `;
}

function formatCompactDate(date) {
    return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}

function formatCompactCurrency(amount) {
    if (amount >= 1000000) {
        return `$${(amount / 1000000).toFixed(1)}M`;
    } else if (amount >= 1000) {
        return `$${(amount / 1000).toFixed(0)}K`;
    } else {
        return `$${amount.toFixed(0)}`;
    }
}

// Add responsive listener for combined view
window.addEventListener('resize', () => {
    if (document.getElementById('schedule-combined')?.classList.contains('active')) {
        generateCombinedAmortizationView();
    }
});

// Enhanced Amortization Tab - Old functions removed and replaced with enhanced versions

// Helper function to format date
function formatDate(date) {
    if (!(date instanceof Date) || isNaN(date)) {
        return '-';
    }
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// Global function to switch between amortization views
function switchAmortizationView(loanType, isOFEP = false) {
    console.log('switchAmortizationView called with:', loanType, 'isOFEP:', isOFEP);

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
    console.log('Loaded loan data for section:', isOFEP ? 'OFEP' : 'Regular', loanData);

    // Update toggle button states
    document.querySelectorAll('.loan-toggle').forEach(btn => {
        btn.classList.remove('active');
    });

    // Find the correct button based on the section (regular or OFEP)
    const buttonPrefix = isOFEP ? 'ofep-toggle' : 'regular-toggle';
    const buttonId = `${buttonPrefix}-${loanType.replace('_', '-')}`;
    const button = document.getElementById(buttonId);

    if (button) {
        button.classList.add('active');
        console.log('Activated button:', buttonId);
    } else {
        console.error('Button not found:', buttonId);
    }

    // Show/hide appropriate schedule containers
    document.querySelectorAll('.schedule-container').forEach(container => {
        container.style.display = 'none';
    });

    // Determine which container to show
    let containerId;
    if (loanType === 'combined') {
        containerId = isOFEP ? 'schedule-combined-ofep' : 'schedule-combined-regular';
    } else {
        containerId = `schedule-${loanType.replace('_', '-')}`;
    }

    const container = document.getElementById(containerId);
    if (container) {
        container.style.display = 'block';
        console.log('Showing container:', containerId);

        // Generate the amortization schedule for this loan type
        if (loanType === 'combined') {
            generateCombinedAmortizationView(isOFEP);
        } else {
            generateIndividualAmortizationSchedule(loanType, isOFEP);
        }
    } else {
        console.error('Container not found:', containerId);
    }
}


// Global function to calculate all amortization schedules


// Convert tab data to CSV format
function convertToCSV(tabData, tabId) {
    const tabName = getTabDisplayName(tabId);
    const currentDate = new Date().toLocaleDateString();

    let csvContent = `${tabName} Report\n`;
    csvContent += `Generated on: ${currentDate}\n\n`;

    tabData.forEach(section => {
        csvContent += `${section.title}\n`;
        csvContent += `Field,Value\n`;

        section.fields.forEach(field => {
            // Escape commas and quotes in CSV
            const label = field.label.replace(/"/g, '""');
            const value = field.value.replace(/"/g, '""');
            csvContent += `"${label}","${value}"\n`;
        });

        csvContent += `\n`;
    });

    return csvContent;
}

