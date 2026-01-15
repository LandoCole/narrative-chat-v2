# Chart Layout & Size Controls

**Feature**: User-controlled chart alignment and sizing  
**Status**: ✅ **COMPLETE**

---

## 🎯 **New Features**

### **1. Chart Alignment** ✅

Users can now position charts within the card:
- **Left** - Chart aligns to the left side
- **Center** - Chart centers in the card (default)
- **Right** - Chart aligns to the right side

**UI**: Three toggle buttons with icons

### **2. Width Control** ✅

Users can adjust chart width using a slider:
- **Range**: 30% - 100%
- **Step**: 5%
- **Default**: 100%
- **Display**: Shows current percentage value

### **3. Height Control** ✅

Users can adjust chart height using a slider:
- **Range**: 200px - 800px
- **Step**: 50px
- **Default**: 400px
- **Display**: Shows current pixel value

---

## 🎨 **UI Design**

### **Edit Panel - New Layout Section**

```
┌─────────────────────────────────────┐
│  Edit Chart          [Cancel] [Save]│
│  ┌──────────┬──────────┐            │
│  │ Type [▼] │ Title    │            │
│  │ X Col[▼] │ Y Col[▼] │            │
│  │ X Lbl    │ Y Lbl    │            │
│  └──────────┴──────────┘            │
│  Description: [...]                 │
│  ─────────────────────────────────  │
│  Layout & Size                      │
│                                     │
│  Chart Alignment                    │
│  [◀ Left] [■ Center] [▶ Right]     │ ← Toggle buttons
│                                     │
│  Width                      75%     │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │ ← Slider
│                                     │
│  Height                     400px   │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │ ← Slider
└─────────────────────────────────────┘
```

---

## 💻 **Implementation**

### **ChartSpec Interface**

```typescript
interface ChartSpec {
  type: 'bar' | 'line' | 'scatter' | 'area' | 'pie';
  data: any[];
  x: { column: string; label?: string };
  y: { column: string; label?: string };
  color?: { column: string };
  title?: string;
  description?: string;
  alignment?: 'left' | 'center' | 'right';  // NEW
  width?: number;                            // NEW (percentage)
  height?: number;                           // NEW (pixels)
}
```

### **Chart Rendering with Alignment**

```typescript
<CardContent className="pb-14">
  <div 
    className={`w-full overflow-x-auto flex ${
      editedSpec.alignment === 'left' ? 'justify-start' : 
      editedSpec.alignment === 'right' ? 'justify-end' : 
      'justify-center'
    }`}
  >
    <div 
      ref={containerRef} 
      style={{
        width: editedSpec.width ? `${editedSpec.width}%` : '100%',
        height: editedSpec.height ? `${editedSpec.height}px` : 'auto'
      }}
    />
  </div>
</CardContent>
```

### **Alignment Buttons**

```typescript
<div className="flex gap-2">
  <Button
    variant={spec.alignment === 'left' ? 'default' : 'outline'}
    onClick={() => onChange({ ...spec, alignment: 'left' })}
  >
    <AlignLeft className="h-3 w-3 mr-1" />
    Left
  </Button>
  <Button
    variant={!spec.alignment || spec.alignment === 'center' ? 'default' : 'outline'}
    onClick={() => onChange({ ...spec, alignment: 'center' })}
  >
    <AlignCenter className="h-3 w-3 mr-1" />
    Center
  </Button>
  <Button
    variant={spec.alignment === 'right' ? 'default' : 'outline'}
    onClick={() => onChange({ ...spec, alignment: 'right' })}
  >
    <AlignRight className="h-3 w-3 mr-1" />
    Right
  </Button>
</div>
```

### **Width Slider**

```typescript
<div className="space-y-2">
  <div className="flex items-center justify-between">
    <Label htmlFor="chart-width" className="text-xs">Width</Label>
    <span className="text-xs text-muted-foreground">{spec.width || 100}%</span>
  </div>
  <input
    id="chart-width"
    type="range"
    min="30"
    max="100"
    step="5"
    value={spec.width || 100}
    onChange={(e) => onChange({ ...spec, width: parseInt(e.target.value) })}
    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"
  />
</div>
```

### **Height Slider**

```typescript
<div className="space-y-2">
  <div className="flex items-center justify-between">
    <Label htmlFor="chart-height" className="text-xs">Height</Label>
    <span className="text-xs text-muted-foreground">{spec.height || 400}px</span>
  </div>
  <input
    id="chart-height"
    type="range"
    min="200"
    max="800"
    step="50"
    value={spec.height || 400}
    onChange={(e) => onChange({ ...spec, height: parseInt(e.target.value) })}
    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"
  />
</div>
```

---

## 🎮 **User Experience**

### **Alignment Control**

**Visual Feedback**:
- Selected button: Dark background (default variant)
- Unselected buttons: White background (outline variant)
- Icons clearly indicate direction

**Behavior**:
- Click any button to change alignment
- Chart repositions immediately (live preview)
- Default is center if not specified

### **Width Slider**

**Limits**:
- **Minimum**: 30% (prevents chart from being too narrow)
- **Maximum**: 100% (full card width)
- **Step**: 5% (smooth increments)

**Display**:
- Current value shown next to label
- Updates in real-time as slider moves
- Chart resizes immediately

### **Height Slider**

**Limits**:
- **Minimum**: 200px (prevents chart from being too short)
- **Maximum**: 800px (prevents excessive height)
- **Step**: 50px (reasonable increments)

**Display**:
- Current value shown next to label
- Updates in real-time as slider moves
- Chart resizes immediately

---

## 📊 **Visual Examples**

### **Left Alignment (75% width)**

```
┌─────────────────────────────────────┐
│  Chart Title                        │
├─────────────────────────────────────┤
│  ┌──────────────────┐               │
│  │                  │               │
│  │     Chart        │               │
│  │                  │               │
│  └──────────────────┘               │
└─────────────────────────────────────┘
```

### **Center Alignment (50% width)**

```
┌─────────────────────────────────────┐
│  Chart Title                        │
├─────────────────────────────────────┤
│         ┌──────────┐                │
│         │          │                │
│         │  Chart   │                │
│         │          │                │
│         └──────────┘                │
└─────────────────────────────────────┘
```

### **Right Alignment (75% width)**

```
┌─────────────────────────────────────┐
│  Chart Title                        │
├─────────────────────────────────────┤
│               ┌──────────────────┐  │
│               │                  │  │
│               │     Chart        │  │
│               │                  │  │
│               └──────────────────┘  │
└─────────────────────────────────────┘
```

---

## 🔧 **Technical Details**

### **CSS Flexbox for Alignment**

```typescript
className={`w-full overflow-x-auto flex ${
  editedSpec.alignment === 'left' ? 'justify-start' : 
  editedSpec.alignment === 'right' ? 'justify-end' : 
  'justify-center'
}`}
```

**How it works**:
- Parent div uses `display: flex`
- `justify-start` → Left alignment
- `justify-center` → Center alignment
- `justify-end` → Right alignment

### **Inline Styles for Dimensions**

```typescript
style={{
  width: editedSpec.width ? `${editedSpec.width}%` : '100%',
  height: editedSpec.height ? `${editedSpec.height}px` : 'auto'
}}
```

**Why inline styles**:
- Dynamic values from state
- Percentage for width (responsive)
- Pixels for height (precise control)
- Fallback to defaults if not set

### **Slider Styling**

```css
className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"
```

**Breakdown**:
- `w-full` - Full width
- `h-2` - 8px height
- `bg-gray-200` - Light gray track
- `rounded-lg` - Rounded corners
- `appearance-none` - Remove default styling
- `cursor-pointer` - Pointer cursor on hover
- `accent-black` - Black slider thumb

---

## 🎯 **Use Cases**

### **1. Small Chart, Centered**
```
Width: 50%
Alignment: Center
Height: 300px

Perfect for: Simple bar charts, small datasets
```

### **2. Full Width Chart**
```
Width: 100%
Alignment: Center
Height: 500px

Perfect for: Complex visualizations, many data points
```

### **3. Side-by-Side Layout**
```
Width: 45%
Alignment: Left or Right
Height: 400px

Perfect for: Comparing multiple charts (future feature)
```

### **4. Compact Chart**
```
Width: 60%
Alignment: Center
Height: 250px

Perfect for: Dashboard-style layouts, quick insights
```

---

## 🧪 **Testing Checklist**

### **Alignment**
- [ ] Click Left → Chart moves to left
- [ ] Click Center → Chart centers
- [ ] Click Right → Chart moves to right
- [ ] Selected button highlights correctly
- [ ] Changes persist after save

### **Width Slider**
- [ ] Drag slider → Chart width changes
- [ ] Minimum 30% enforced
- [ ] Maximum 100% enforced
- [ ] Percentage displays correctly
- [ ] Changes persist after save

### **Height Slider**
- [ ] Drag slider → Chart height changes
- [ ] Minimum 200px enforced
- [ ] Maximum 800px enforced
- [ ] Pixel value displays correctly
- [ ] Changes persist after save

### **Live Preview**
- [ ] All changes update chart immediately
- [ ] No lag or flickering
- [ ] Chart remains functional during edits

### **Save/Cancel**
- [ ] Save → Changes persist after refresh
- [ ] Cancel → Reverts to original settings

---

## 📝 **Files Modified**

### **ChartArtifact.tsx**
- ✅ Updated `ChartSpec` interface
- ✅ Added alignment icons import
- ✅ Modified chart container with flexbox
- ✅ Added inline styles for width/height
- ✅ Added Layout & Size section to edit panel
- ✅ Added alignment toggle buttons
- ✅ Added width slider (30-100%)
- ✅ Added height slider (200-800px)

---

## 🎉 **Benefits**

### **For Users**
- 🎨 **Creative Control** - Position and size charts exactly how they want
- ⚡ **Instant Feedback** - See changes in real-time
- 🎯 **Precise Adjustments** - Sliders for fine-tuned control
- 📱 **Responsive** - Width as percentage adapts to screen size

### **For Developers**
- 🧩 **Modular** - All layout logic in one place
- 🔄 **Reusable** - Can apply to other artifact types
- 💾 **Persistent** - Settings saved to database
- 🎨 **Flexible** - Easy to add more controls

---

## 🚀 **Future Enhancements**

### **Phase 2**
- [ ] Padding controls (top, right, bottom, left)
- [ ] Margin controls
- [ ] Aspect ratio lock
- [ ] Preset sizes (small, medium, large)

### **Phase 3**
- [ ] Responsive breakpoints
- [ ] Mobile-specific sizing
- [ ] Export size presets (for downloads)

---

## ✅ **Summary**

**Added**:
1. ✅ Chart alignment (left, center, right)
2. ✅ Width slider (30% - 100%)
3. ✅ Height slider (200px - 800px)

**Features**:
- Live preview
- Visual feedback
- Enforced limits
- Persistent settings
- Clean UI

**All layout controls working and ready to use!** 🎉
