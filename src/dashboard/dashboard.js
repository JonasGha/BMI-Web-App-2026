// github issues aktualisieren
//
// modul durch ki ersetzen (neuer branch)
// -> direkt testen mit playwright

/**
 * Data class representing a single BMI tracking record.
 */
class BmiTracking {
    /**
     * @param {string|Date} date - The date when BMI was tracked
     * @param {number} bmi - The Body Mass Index value
     * @param {number} [weightKg] - Weight in kg (optional)
     * @param {number} [heightCm] - Height in cm (optional)
     */
    constructor(date, bmi, weightKg = null, heightCm = null) {
        this.date = typeof date === 'string' ? new Date(date) : date;
        this.bmi = Number(bmi);
        this.weightKg = weightKg !== null ? Number(weightKg) : null;
        this.heightCm = heightCm !== null ? Number(heightCm) : null;
    }

    get formattedDate() {
        if (isNaN(this.date.getTime())) {
            return 'Invalid Date';
        }
        return this.date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    get formattedBmi() {
        return this.bmi.toFixed(1);
    }

    get category() {
        if (this.bmi < 18.5) return 'Underweight';
        if (this.bmi < 25.0) return 'Normal';
        if (this.bmi < 30.0) return 'Overweight';
        return 'Obese';
    }

    get categoryCssClass() {
        if (this.bmi < 18.5) return 'badge-underweight';
        if (this.bmi < 25.0) return 'badge-normal';
        if (this.bmi < 30.0) return 'badge-overweight';
        return 'badge-obese';
    }
}

/**
 * Stub service providing mock tracking data for the dashboard.
 */
class BmiTrackingStubService {
    /**
     * Returns recent BMI tracking records.
     * @returns {BmiTracking[]}
     */
    static getRecentTrackings() {
        return [
            new BmiTracking('2026-10-10', 25.4, 81.5, 179),
            new BmiTracking('2026-10-14', 25.1, 80.4, 179),
            new BmiTracking('2026-10-18', 24.7, 79.2, 179),
            new BmiTracking('2026-10-22', 24.3, 77.9, 179),
            new BmiTracking('2026-10-26', 23.8, 76.3, 179)
        ];
    }
}

/**
 * Initializes and renders the dashboard with tracking data.
 */
function initDashboard() {
    const trackings = BmiTrackingStubService.getRecentTrackings();

    renderOverviewStats(trackings);
    renderTrackingsTable(trackings);
    renderChart(trackings);
}

/**
 * Renders high-level summary statistics.
 * @param {BmiTracking[]} trackings
 */
function renderOverviewStats(trackings) {
    if (!trackings || trackings.length === 0) return;

    const latest = trackings[trackings.length - 1];
    const previous = trackings.length > 1 ? trackings[trackings.length - 2] : null;

    const latestBmiEl = document.getElementById('latest-bmi');
    const latestCategoryEl = document.getElementById('latest-category');
    const latestDateEl = document.getElementById('latest-date');
    const trackingCountEl = document.getElementById('tracking-count');
    const bmiTrendEl = document.getElementById('bmi-trend');
    const bmiChangeEl = document.getElementById('bmi-change');

    if (latestBmiEl) latestBmiEl.textContent = latest.formattedBmi;
    if (latestCategoryEl) {
        latestCategoryEl.textContent = latest.category;
        latestCategoryEl.className = `badge ${latest.categoryCssClass}`;
    }
    if (latestDateEl) latestDateEl.textContent = latest.formattedDate;
    if (trackingCountEl) trackingCountEl.textContent = `${trackings.length} trackings recorded`;

    if (previous && bmiTrendEl && bmiChangeEl) {
        const diff = latest.bmi - previous.bmi;
        const sign = diff > 0 ? '+' : '';
        const arrow = diff < 0 ? '↘ ' : diff > 0 ? '↗ ' : '→ ';
        bmiTrendEl.textContent = diff < 0 ? 'Decreasing' : diff > 0 ? 'Increasing' : 'Stable';
        bmiChangeEl.textContent = `${arrow}${sign}${diff.toFixed(1)} since last entry`;
        bmiChangeEl.classList.toggle('trend-down', diff < 0);
        bmiChangeEl.classList.toggle('trend-up', diff > 0);
    }

    // Position auf der BMI-Skala (15–40)
    const marker = document.getElementById('bmi-marker');
    if (marker) {
        const percent = Math.min(100, Math.max(0, ((latest.bmi - 15) / (40 - 15)) * 100));
        requestAnimationFrame(() => {
            marker.style.left = `${percent}%`;
        });
    }
}

/**
 * Reads a color from the shared theme (CSS variable) with a fallback.
 * @param {string} name
 * @param {string} fallback
 */
function themeColor(name, fallback) {
    const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return value || fallback;
}

/**
 * Populates the table of recent trackings.
 * @param {BmiTracking[]} trackings
 */
function renderTrackingsTable(trackings) {
    const tbody = document.getElementById('recent-trackings-body');
    if (!tbody) return;

    tbody.innerHTML = '';

    // Show newest first in table
    const sortedTrackings = [...trackings].reverse();

    sortedTrackings.forEach((entry) => {
        const row = document.createElement('tr');

        const dateCell = document.createElement('td');
        dateCell.textContent = entry.formattedDate;
        row.appendChild(dateCell);

        const bmiCell = document.createElement('td');
        const bmiStrong = document.createElement('strong');
        bmiStrong.textContent = entry.formattedBmi;
        bmiCell.appendChild(bmiStrong);
        row.appendChild(bmiCell);

        const categoryCell = document.createElement('td');
        const categoryBadge = document.createElement('span');
        categoryBadge.className = `badge ${entry.categoryCssClass}`;
        categoryBadge.textContent = entry.category;
        categoryCell.appendChild(categoryBadge);
        row.appendChild(categoryCell);

        const weightCell = document.createElement('td');
        weightCell.textContent = entry.weightKg !== null ? `${entry.weightKg} kg` : '–';
        row.appendChild(weightCell);

        tbody.appendChild(row);
    });
}

/**
 * Renders the BMI progression chart.
 * @param {BmiTracking[]} trackings
 */
function renderChart(trackings) {
    const canvas = document.getElementById('myChart');
    if (!canvas || typeof Chart === 'undefined') return;

    const labels = trackings.map((t) => t.formattedDate);
    const bmiValues = trackings.map((t) => t.bmi);

    // Ein vorheriges Diagramm entfernen, wenn die Seite erneut geladen wird
    const existingChart = Chart.getChart(canvas);
    if (existingChart) existingChart.destroy();

    const primary = themeColor('--color-primary', '#4f46e5');
    const surface = themeColor('--color-surface', '#ffffff');
    const muted = themeColor('--color-muted', '#64748b');
    const border = themeColor('--color-border', '#e4e7ef');
    const text = themeColor('--color-text', '#0f172a');
    const normalBand = themeColor('--cat-normal-bg', '#dcfce7');
    const fontFamily = getComputedStyle(document.body).fontFamily;

    const yMin = Math.floor(Math.min(...bmiValues) - 2);
    const yMax = Math.ceil(Math.max(...bmiValues) + 2);

    // Hinterlegt den Normalbereich (18,5–25) als Band
    const normalRangePlugin = {
        id: 'normalRange',
        beforeDatasetsDraw(chart) {
            const { ctx, chartArea, scales } = chart;
            const top = scales.y.getPixelForValue(Math.min(25, scales.y.max));
            const bottom = scales.y.getPixelForValue(Math.max(18.5, scales.y.min));
            if (bottom <= top) return;
            ctx.save();
            ctx.fillStyle = normalBand;
            ctx.globalAlpha = 0.55;
            ctx.fillRect(chartArea.left, top, chartArea.right - chartArea.left, bottom - top);
            ctx.restore();
        }
    };

    new Chart(canvas, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'BMI History',
                    data: bmiValues,
                    borderColor: primary,
                    backgroundColor: (context) => {
                        const { ctx, chartArea } = context.chart;
                        if (!chartArea) return 'transparent';
                        const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
                        gradient.addColorStop(0, 'rgba(99, 102, 241, 0.28)');
                        gradient.addColorStop(1, 'rgba(99, 102, 241, 0)');
                        return gradient;
                    },
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: surface,
                    pointBorderColor: primary,
                    pointBorderWidth: 3,
                    pointRadius: 5,
                    pointHoverRadius: 8,
                    pointHoverBackgroundColor: primary,
                    pointHoverBorderColor: surface
                }
            ]
        },
        plugins: [normalRangePlugin],
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            scales: {
                y: {
                    min: yMin,
                    max: yMax,
                    ticks: {
                        stepSize: 1,
                        color: muted,
                        font: { family: fontFamily, size: 12 },
                        padding: 8
                    },
                    grid: {
                        color: border,
                        drawTicks: false
                    },
                    border: { display: false }
                },
                x: {
                    ticks: {
                        color: muted,
                        font: { family: fontFamily, size: 12 },
                        padding: 8
                    },
                    grid: { display: false },
                    border: { display: false }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: text,
                    titleColor: surface,
                    bodyColor: surface,
                    titleFont: { family: fontFamily, weight: '600' },
                    bodyFont: { family: fontFamily },
                    padding: 12,
                    cornerRadius: 10,
                    displayColors: false,
                    callbacks: {
                        label: function (context) {
                            return `BMI: ${context.parsed.y.toFixed(1)}`;
                        }
                    }
                }
            }
        }
    });
}

// Initialize on DOM load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDashboard);
} else {
    initDashboard();
}

// Export for module/test environments if supported
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { BmiTracking, BmiTrackingStubService, initDashboard };
}