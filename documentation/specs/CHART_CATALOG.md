# Chart Catalog Specification

## Overview

This document provides complete specifications for all 10 core Observable Plot chart types supported in the MVP. Each chart includes data contracts, use cases, demo code, and examples.

---

## Chart Type Index

1. [lineY - Time Series Line Chart](#1-liney---time-series-line-chart)
2. [barY - Vertical Bar Chart](#2-bary---vertical-bar-chart)
3. [barX - Horizontal Bar Chart](#3-barx---horizontal-bar-chart)
4. [dot - Scatter Plot](#4-dot---scatter-plot)
5. [areaY - Area Chart](#5-areay---area-chart)
6. [cell - Heatmap](#6-cell---heatmap)
7. [boxY - Box Plot](#7-boxy---box-plot)
8. [ruleY - Reference Line](#8-ruley---reference-line)
9. [text - Annotations](#9-text---annotations)
10. [frame - Borders](#10-frame---borders)

---

## 1. lineY - Time Series Line Chart

### Description
Displays trends over time with continuous lines connecting data points. Ideal for temporal analysis and showing how values change over a period.

### Use Cases
- Sales trends over months/years
- Stock prices over time
- Website traffic over days
- Temperature changes over time
- Any metric tracked over time

### Keywords
`trend`, `time`, `temporal`, `over time`, `timeline`, `series`, `progression`, `history`

### Data Contract

```typescript
{
  required_columns: {
    x: "temporal",      // Date/time values
    y: "quantitative"   // Numeric values
  },
  optional_columns: {
    stroke: "categorical",      // Line color grouping
    strokeWidth: "quantitative", // Variable line thickness
    strokeDasharray: "categorical" // Line style (solid, dashed)
  }
}
```

### Column Descriptions

- **x** (temporal): Date or time values in ISO format (YYYY-MM-DD or YYYY-MM-DD HH:MM:SS)
- **y** (quantitative): Numeric values to plot on y-axis
- **stroke** (categorical, optional): Category for line color grouping (e.g., region, product, department)
- **strokeWidth** (quantitative, optional): Numeric value for variable line thickness
- **strokeDasharray** (categorical, optional): Category for line style variations

### Example Data

**Single Line**:
```json
[
  {"x": "2024-01-01", "y": 1000},
  {"x": "2024-02-01", "y": 1200},
  {"x": "2024-03-01", "y": 1150},
  {"x": "2024-04-01", "y": 1300},
  {"x": "2024-05-01", "y": 1400}
]
```

**Multiple Lines (with grouping)**:
```json
[
  {"x": "2024-01-01", "y": 1000, "stroke": "West"},
  {"x": "2024-02-01", "y": 1200, "stroke": "West"},
  {"x": "2024-03-01", "y": 1150, "stroke": "West"},
  {"x": "2024-01-01", "y": 800, "stroke": "East"},
  {"x": "2024-02-01", "y": 900, "stroke": "East"},
  {"x": "2024-03-01", "y": 950, "stroke": "East"}
]
```

### Demo Code

```javascript
Plot.lineY(data, {
  x: "x",
  y: "y",
  stroke: "stroke",
  curve: "catmull-rom",
  strokeWidth: 2,
  tip: true
})
```

### Observable Plot Options

- **curve**: `linear`, `step`, `step-before`, `step-after`, `basis`, `cardinal`, `catmull-rom`, `monotone-x`, `natural`
- **strokeWidth**: Number (default: 1.5)
- **strokeOpacity**: 0-1 (default: 1)
- **tip**: Boolean (enable tooltips)

### Best Practices

- Sort data by x-axis (time) before plotting
- Use `catmull-rom` curve for smooth lines
- Limit to 5-7 lines for readability
- Include legend when using stroke grouping
- Use consistent time intervals (daily, monthly, yearly)

---

## 2. barY - Vertical Bar Chart

### Description
Displays categorical data with vertical bars. Height of each bar represents the value. Ideal for comparing discrete categories.

### Use Cases
- Revenue by product category
- Sales by department
- Survey responses by option
- Count of items by type
- Rankings and comparisons

### Keywords
`compare`, `comparison`, `category`, `categorical`, `ranking`, `distribution`, `count`, `by`

### Data Contract

```typescript
{
  required_columns: {
    x: "categorical",   // Category names
    y: "quantitative"   // Numeric values
  },
  optional_columns: {
    fill: "categorical",  // Bar color grouping
    sort: "quantitative"  // Sort order value
  }
}
```

### Column Descriptions

- **x** (categorical): Category names (e.g., product, region, department)
- **y** (quantitative): Numeric values for bar heights
- **fill** (categorical, optional): Sub-category for color grouping or stacking
- **sort** (quantitative, optional): Numeric value to determine bar order

### Example Data

**Simple Bars**:
```json
[
  {"x": "Product A", "y": 1500},
  {"x": "Product B", "y": 2300},
  {"x": "Product C", "y": 1800},
  {"x": "Product D", "y": 2100}
]
```

**Grouped/Stacked Bars**:
```json
[
  {"x": "Product A", "y": 1500, "fill": "Q1"},
  {"x": "Product B", "y": 2300, "fill": "Q1"},
  {"x": "Product A", "y": 1800, "fill": "Q2"},
  {"x": "Product B", "y": 2100, "fill": "Q2"}
]
```

### Demo Code

```javascript
Plot.barY(data, {
  x: "x",
  y: "y",
  fill: "fill",
  tip: true
})
```

### Observable Plot Options

- **fill**: Color or column name for grouping
- **sort**: `{x: "y"}` to sort by value, `{x: "x"}` to sort alphabetically
- **inset**: Number (spacing between bars)
- **rx**: Border radius

### Best Practices

- Sort bars by value for rankings
- Use consistent bar widths
- Include zero baseline
- Limit to 10-15 categories for readability
- Use fill for sub-categories or time periods

---

## 3. barX - Horizontal Bar Chart

### Description
Displays categorical data with horizontal bars. Length of each bar represents the value. Better for long category names.

### Use Cases
- Rankings with long names
- Survey results with text responses
- Department comparisons
- Country/region comparisons
- Any categorical data with long labels

### Keywords
`compare`, `horizontal`, `ranking`, `long names`, `list`

### Data Contract

```typescript
{
  required_columns: {
    y: "categorical",   // Category names
    x: "quantitative"   // Numeric values
  },
  optional_columns: {
    fill: "categorical",  // Bar color grouping
    sort: "quantitative"  // Sort order value
  }
}
```

### Column Descriptions

- **y** (categorical): Category names (displayed vertically)
- **x** (quantitative): Numeric values for bar lengths
- **fill** (categorical, optional): Sub-category for color grouping
- **sort** (quantitative, optional): Numeric value to determine bar order

### Example Data

```json
[
  {"y": "Customer Service", "x": 85},
  {"y": "Product Quality", "x": 92},
  {"y": "Delivery Speed", "x": 78},
  {"y": "Price Competitiveness", "x": 88},
  {"y": "User Experience", "x": 90}
]
```

### Demo Code

```javascript
Plot.barX(data, {
  y: "y",
  x: "x",
  fill: "fill",
  sort: {y: "x", reverse: true},
  tip: true
})
```

### Observable Plot Options

- **sort**: `{y: "x", reverse: true}` for descending order
- **fill**: Color or column name
- **inset**: Spacing between bars

### Best Practices

- Sort by value (descending) for rankings
- Use when category names are long (>15 characters)
- Include value labels at end of bars
- Limit to 10-15 categories

---

## 4. dot - Scatter Plot

### Description
Displays relationship between two quantitative variables using dots. Each dot represents a data point.

### Use Cases
- Correlation analysis (price vs. sales)
- Distribution visualization
- Outlier detection
- Relationship exploration
- Clustering visualization

### Keywords
`correlation`, `scatter`, `relationship`, `distribution`, `vs`, `versus`, `against`

### Data Contract

```typescript
{
  required_columns: {
    x: "quantitative",  // Numeric values
    y: "quantitative"   // Numeric values
  },
  optional_columns: {
    fill: "categorical",     // Dot color grouping
    r: "quantitative",       // Dot size
    opacity: "quantitative"  // Dot transparency
  }
}
```

### Column Descriptions

- **x** (quantitative): Numeric values for x-axis position
- **y** (quantitative): Numeric values for y-axis position
- **fill** (categorical, optional): Category for dot color
- **r** (quantitative, optional): Numeric value for dot size (radius)
- **opacity** (quantitative, optional): Numeric value for dot transparency (0-1)

### Example Data

```json
[
  {"x": 25, "y": 50000, "fill": "Engineering", "r": 5},
  {"x": 30, "y": 65000, "fill": "Engineering", "r": 7},
  {"x": 22, "y": 45000, "fill": "Sales", "r": 4},
  {"x": 28, "y": 58000, "fill": "Sales", "r": 6},
  {"x": 35, "y": 75000, "fill": "Management", "r": 8}
]
```

### Demo Code

```javascript
Plot.dot(data, {
  x: "x",
  y: "y",
  fill: "fill",
  r: "r",
  tip: true
})
```

### Observable Plot Options

- **r**: Radius (number or column name)
- **fill**: Color or column name
- **opacity**: 0-1
- **stroke**: Outline color

### Best Practices

- Use fill for categorical grouping
- Use r (size) for third dimension
- Include trend line for correlation
- Limit to 500-1000 points for performance
- Use opacity for overlapping points

---

## 5. areaY - Area Chart

### Description
Displays quantitative values over time with filled area under the line. Good for showing cumulative trends or part-to-whole relationships.

### Use Cases
- Cumulative sales over time
- Stacked revenue by category
- Part-to-whole over time
- Volume/quantity trends
- Market share over time

### Keywords
`cumulative`, `stacked`, `area`, `filled`, `volume`, `total`, `over time`

### Data Contract

```typescript
{
  required_columns: {
    x: "temporal",      // Date/time values
    y: "quantitative"   // Numeric values
  },
  optional_columns: {
    fill: "categorical",  // Area color grouping
    z: "categorical"      // Stacking category
  }
}
```

### Column Descriptions

- **x** (temporal): Date/time values for x-axis
- **y** (quantitative): Numeric values for area height
- **fill** (categorical, optional): Category for area color
- **z** (categorical, optional): Category for stacking (typically same as fill)

### Example Data

**Single Area**:
```json
[
  {"x": "2024-01-01", "y": 1000},
  {"x": "2024-02-01", "y": 1200},
  {"x": "2024-03-01", "y": 1150}
]
```

**Stacked Areas**:
```json
[
  {"x": "2024-01-01", "y": 1000, "fill": "Product A", "z": "Product A"},
  {"x": "2024-02-01", "y": 1200, "fill": "Product A", "z": "Product A"},
  {"x": "2024-01-01", "y": 800, "fill": "Product B", "z": "Product B"},
  {"x": "2024-02-01", "y": 900, "fill": "Product B", "z": "Product B"}
]
```

### Demo Code

```javascript
Plot.areaY(data, {
  x: "x",
  y: "y",
  fill: "fill",
  curve: "catmull-rom",
  tip: true
})
```

### Observable Plot Options

- **curve**: Same as lineY
- **fill**: Color or column name
- **fillOpacity**: 0-1 (default: 0.8)

### Best Practices

- Use for cumulative or stacked data
- Sort data by x-axis
- Limit to 3-5 stacked areas
- Use semi-transparent fills for overlapping areas
- Include legend for stacked areas

---

## 6. cell - Heatmap

### Description
Displays 2D categorical data with colored cells. Color intensity represents the value.

### Use Cases
- Correlation matrices
- Time-based patterns (day of week vs. hour)
- Category vs. category comparisons
- Density visualization
- Confusion matrices

### Keywords
`heatmap`, `matrix`, `correlation`, `density`, `grid`, `2d`, `cross-tabulation`

### Data Contract

```typescript
{
  required_columns: {
    x: "categorical",     // Category for columns
    y: "categorical",     // Category for rows
    fill: "quantitative"  // Numeric value for color
  },
  optional_columns: {
    stroke: "categorical"  // Cell border color
  }
}
```

### Column Descriptions

- **x** (categorical): Category for x-axis (columns)
- **y** (categorical): Category for y-axis (rows)
- **fill** (quantitative): Numeric value for cell color intensity
- **stroke** (categorical, optional): Category for cell border color

### Example Data

```json
[
  {"x": "Monday", "y": "Morning", "fill": 85},
  {"x": "Monday", "y": "Afternoon", "fill": 92},
  {"x": "Monday", "y": "Evening", "fill": 78},
  {"x": "Tuesday", "y": "Morning", "fill": 88},
  {"x": "Tuesday", "y": "Afternoon", "fill": 95},
  {"x": "Tuesday", "y": "Evening", "fill": 82}
]
```

### Demo Code

```javascript
Plot.cell(data, {
  x: "x",
  y: "y",
  fill: "fill",
  tip: true
})
```

### Observable Plot Options

- **fill**: Color scale based on value
- **inset**: Cell spacing
- **rx**: Cell border radius

### Best Practices

- Use diverging color scale for correlation
- Use sequential scale for density
- Include color legend
- Limit to 20x20 grid for readability
- Sort axes meaningfully

---

## 7. boxY - Box Plot

### Description
Displays distribution of quantitative data showing median, quartiles, and outliers.

### Use Cases
- Distribution analysis
- Outlier detection
- Comparing distributions across categories
- Statistical summaries
- Data quality checks

### Keywords
`distribution`, `outlier`, `quartile`, `box plot`, `median`, `range`, `spread`

### Data Contract

```typescript
{
  required_columns: {
    x: "categorical",   // Category names
    y: "quantitative"   // Numeric values
  },
  optional_columns: {}
}
```

### Column Descriptions

- **x** (categorical): Category names for grouping
- **y** (quantitative): Numeric values for distribution

### Example Data

```json
[
  {"x": "Product A", "y": 100},
  {"x": "Product A", "y": 120},
  {"x": "Product A", "y": 110},
  {"x": "Product A", "y": 130},
  {"x": "Product A", "y": 105},
  {"x": "Product B", "y": 90},
  {"x": "Product B", "y": 95},
  {"x": "Product B", "y": 88},
  {"x": "Product B", "y": 92}
]
```

### Demo Code

```javascript
Plot.boxY(data, {
  x: "x",
  y: "y",
  tip: true
})
```

### Observable Plot Options

- **fill**: Box fill color
- **stroke**: Box outline color

### Best Practices

- Requires multiple data points per category
- Good for comparing distributions
- Shows outliers automatically
- Use when data has sufficient samples (>10 per category)

---

## 8. ruleY - Reference Line

### Description
Displays horizontal reference lines at specific y-values. Used for thresholds, targets, or baselines.

### Use Cases
- Target lines
- Threshold indicators
- Average/median lines
- Baseline comparisons
- Goal markers

### Keywords
`threshold`, `target`, `baseline`, `reference`, `goal`, `average`, `line`

### Data Contract

```typescript
{
  required_columns: {
    y: "quantitative"  // Y-value for line
  },
  optional_columns: {
    stroke: "categorical"  // Line color/style
  }
}
```

### Column Descriptions

- **y** (quantitative): Y-axis value where line should be drawn
- **stroke** (categorical, optional): Category for line color/style

### Example Data

```json
[
  {"y": 1000, "stroke": "Target"},
  {"y": 800, "stroke": "Minimum"}
]
```

### Demo Code

```javascript
Plot.ruleY([1000], {
  stroke: "red",
  strokeDasharray: "4,4",
  strokeWidth: 2
})
```

### Observable Plot Options

- **stroke**: Line color
- **strokeDasharray**: Dash pattern (e.g., "4,4" for dashed)
- **strokeWidth**: Line thickness

### Best Practices

- Use dashed lines to distinguish from data
- Use contrasting colors
- Add text annotation for context
- Combine with other chart types

---

## 9. text - Annotations

### Description
Displays text labels at specific coordinates. Used for annotations, callouts, or data labels.

### Use Cases
- Data point labels
- Callouts for important values
- Annotations
- Chart notes
- Custom legends

### Keywords
`label`, `annotate`, `text`, `callout`, `note`, `mark`

### Data Contract

```typescript
{
  required_columns: {
    x: "any",      // X-position (temporal, quantitative, or categorical)
    y: "any",      // Y-position (temporal, quantitative, or categorical)
    text: "string" // Text to display
  },
  optional_columns: {}
}
```

### Column Descriptions

- **x**: X-axis position (any type)
- **y**: Y-axis position (any type)
- **text** (string): Text content to display

### Example Data

```json
[
  {"x": "2024-03-01", "y": 1500, "text": "Peak"},
  {"x": "2024-06-01", "y": 800, "text": "Low"}
]
```

### Demo Code

```javascript
Plot.text(data, {
  x: "x",
  y: "y",
  text: "text",
  dy: -10
})
```

### Observable Plot Options

- **dx**: Horizontal offset
- **dy**: Vertical offset
- **fontSize**: Text size
- **fontWeight**: Text weight
- **textAnchor**: Alignment (start, middle, end)

### Best Practices

- Use sparingly (3-5 labels max)
- Offset from data points (dy: -10)
- Use contrasting colors
- Keep text short
- Combine with other marks

---

## 10. frame - Borders

### Description
Displays a border/frame around the chart area. Used for visual boundaries or backgrounds.

### Use Cases
- Chart boundaries
- Background rectangles
- Visual separation
- Print-ready charts

### Keywords
`border`, `frame`, `boundary`, `background`, `outline`

### Data Contract

```typescript
{
  required_columns: {},
  optional_columns: {}
}
```

### Column Descriptions

No data required. Frame is styling only.

### Example Data

```json
[]
```

### Demo Code

```javascript
Plot.frame({
  stroke: "black",
  strokeWidth: 1
})
```

### Observable Plot Options

- **stroke**: Border color
- **strokeWidth**: Border thickness
- **fill**: Background color

### Best Practices

- Use for print/export versions
- Subtle colors (gray)
- Combine with other marks
- Optional for most charts

---

## Chart Selection Guide

### Decision Tree

```
Is data temporal (dates/times)?
├─ Yes → lineY or areaY
│  └─ Cumulative/stacked? → areaY
│  └─ Trends/comparisons? → lineY
│
└─ No → Is data categorical?
   ├─ Yes → barY or barX
   │  └─ Long category names? → barX
   │  └─ Short category names? → barY
   │
   └─ No → Two quantitative variables?
      ├─ Yes → dot (scatter)
      │
      └─ No → Special cases
         ├─ 2D categorical → cell (heatmap)
         ├─ Distribution → boxY
         ├─ Reference line → ruleY
         ├─ Annotations → text
         └─ Border → frame
```

---

## Changelog

### Version 1.0.0 (2025-11-23)
- Initial chart catalog
- All 10 chart types fully specified
- Data contracts defined
- Examples and demo code provided
- Best practices included
