'use client';

import { useState } from 'react';
import { 
  Palette, 
  Type, 
  Layout, 
  Layers, 
  MousePointer, 
  Grid3X3,
  PanelLeft,
  PanelLeftClose,
  PanelLeftOpen,
  MessageSquare,
  BarChart3,
  Settings,
  ChevronRight,
  ChevronDown,
  Eye,
  Zap,
  Heart,
  Target,
  ArrowLeft,
  Plus,
  Trash2,
  MoreHorizontal,
  Loader2,
  FileText,
  X,
  Save,
  Check,
} from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Link from 'next/link';
import { PRESET_COLOR_PALETTES, AVAILABLE_FONTS } from '@/lib/slideTypes';

export default function DesignLanguagePage() {
  const [activeSection, setActiveSection] = useState('overview');

  const sections = [
    { id: 'overview', label: 'Overview', icon: Eye },
    { id: 'philosophy', label: 'Philosophy', icon: Heart },
    { id: 'colors', label: 'Colors', icon: Palette },
    { id: 'typography', label: 'Typography', icon: Type },
    { id: 'layout', label: 'Layout', icon: Layout },
    { id: 'components', label: 'Components', icon: Layers },
    { id: 'patterns', label: 'Patterns', icon: Grid3X3 },
    { id: 'interactions', label: 'Interactions', icon: MousePointer },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="sm" className="gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Back to App
                </Button>
              </Link>
              <div className="h-6 w-px bg-gray-200" />
              <div className="flex items-center gap-3">
                <Image src="/logo-icon.svg" alt="Narrative" width={40} height={40} />
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Narrative AI</h1>
                  <p className="text-xs text-gray-500">Design Language System</p>
                </div>
              </div>
            </div>
            <Badge variant="secondary" className="bg-blue-50 text-blue-700">
              v1.0
            </Badge>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar Navigation */}
        <nav className="w-64 bg-white border-r min-h-[calc(100vh-73px)] sticky top-[73px]">
          <div className="p-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Sections
            </p>
            <div className="space-y-1">
              {sections.map((section) => {
                const Icon = section.icon;
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      activeSection === section.id
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {section.label}
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-8 max-w-5xl">
          {activeSection === 'overview' && <OverviewSection />}
          {activeSection === 'philosophy' && <PhilosophySection />}
          {activeSection === 'colors' && <ColorsSection />}
          {activeSection === 'typography' && <TypographySection />}
          {activeSection === 'layout' && <LayoutSection />}
          {activeSection === 'components' && <ComponentsSection />}
          {activeSection === 'patterns' && <PatternsSection />}
          {activeSection === 'interactions' && <InteractionsSection />}
        </main>
      </div>
    </div>
  );
}

// ============================================================================
// OVERVIEW SECTION
// ============================================================================
function OverviewSection() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Design Language Overview</h2>
        <p className="text-lg text-gray-600">
          A guide to the visual language and interaction patterns that define Narrative AI.
        </p>
      </div>

      {/* Introduction */}
      <Card className="border border-gray-900">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Clarity Through Simplicity</h3>
          <p className="text-sm text-gray-600 leading-relaxed">
            Narrative AI's design language is built on the principle that powerful tools should feel effortless. 
            We combine a clean, minimal aesthetic with thoughtful interactions to create an experience 
            that helps users focus on what matters: their data and stories.
          </p>
        </CardContent>
      </Card>

      {/* Key Principles */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Core Principles</h3>
        <div className="space-y-3">
          {[
            {
              title: 'Visual Clarity',
              description: 'Clean interfaces with purposeful whitespace that let content breathe and users focus.',
            },
            {
              title: 'Consistency',
              description: 'Similar actions look and behave similarly. Users learn once, apply everywhere.',
            },
            {
              title: 'Purposeful Design',
              description: 'Every element serves a function. No decoration without meaning.',
            },
          ].map((principle) => (
            <div key={principle.title} className="flex gap-4 p-4 border border-gray-200 rounded-lg">
              <div className="w-1 bg-gray-900 rounded-full flex-shrink-0" />
              <div>
                <h4 className="font-medium text-gray-900 text-sm">{principle.title}</h4>
                <p className="text-sm text-gray-500 mt-1">{principle.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Design Stack */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Technology Stack</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { name: 'Next.js 15', desc: 'React Framework' },
            { name: 'Tailwind CSS', desc: 'Utility-first CSS' },
            { name: 'shadcn/ui', desc: 'Component Library' },
            { name: 'Lucide Icons', desc: 'Icon System' },
            { name: 'Radix UI', desc: 'Primitives' },
            { name: 'Observable Plot', desc: 'Data Visualization' },
            { name: 'Geist', desc: 'Typography' },
            { name: 'CVA', desc: 'Variant Management' },
          ].map((tech) => (
            <div key={tech.name} className="p-3 border border-gray-200 rounded-lg">
              <p className="font-medium text-gray-900 text-sm">{tech.name}</p>
              <p className="text-xs text-gray-500">{tech.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PHILOSOPHY SECTION
// ============================================================================
function PhilosophySection() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Design Philosophy</h2>
        <p className="text-lg text-gray-600">
          The guiding principles that shape every design decision in Narrative AI.
        </p>
      </div>

      {/* Core Values */}
      <div className="space-y-6">
        {[
          {
            number: '01',
            title: 'Content First',
            description: 'The interface should disappear, letting users focus entirely on their data, charts, and narratives. Chrome is minimized, content is maximized.',
            example: 'Our chat interface uses a clean, bubble-free design for AI responses, letting the content flow naturally without visual barriers.',
          },
          {
            number: '02',
            title: 'Progressive Disclosure',
            description: 'Show only what\'s needed at each moment. Advanced features reveal themselves when users are ready for them.',
            example: 'The Edit Drawer for charts starts collapsed, expanding only when users want to customize. Controls are grouped by category with expandable sections.',
          },
          {
            number: '03',
            title: 'Consistent Patterns',
            description: 'Similar actions should look and behave similarly across the entire application. Users learn once, apply everywhere.',
            example: 'All panels (sidebar, chat, files) use the same collapse/expand pattern with consistent icons and animations.',
          },
          {
            number: '04',
            title: 'Graceful Degradation',
            description: 'The interface should handle edge cases elegantly—empty states, loading states, and errors all receive thoughtful design attention.',
            example: 'Empty artifact views show helpful illustrations and guidance rather than blank screens.',
          },
          {
            number: '05',
            title: 'Spatial Awareness',
            description: 'Users should always know where they are in the application hierarchy and how to navigate to related areas.',
            example: 'The three-pane layout (navigation, content, chat) provides constant context while allowing focus on any single area.',
          },
        ].map((value) => (
          <Card key={value.number} className="overflow-hidden">
            <div className="flex">
              <div className="w-20 bg-gray-900 flex items-center justify-center">
                <span className="text-2xl font-bold text-white">{value.number}</span>
              </div>
              <CardContent className="flex-1 p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{value.title}</h3>
                <p className="text-gray-600 mb-4">{value.description}</p>
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                  <p className="text-sm text-blue-800">
                    <span className="font-semibold">Example: </span>
                    {value.example}
                  </p>
                </div>
              </CardContent>
            </div>
          </Card>
        ))}
      </div>

      {/* Inspiration */}
      <Card>
        <CardHeader>
          <CardTitle>Design Inspirations</CardTitle>
          <CardDescription>Products and philosophies that influenced our approach</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                name: 'Linear',
                influence: 'Keyboard-first interactions, smooth animations, and the belief that tools can be both powerful and beautiful.',
              },
              {
                name: 'Notion',
                influence: 'Flexible workspace layouts, block-based content, and the concept of everything being customizable.',
              },
              {
                name: 'Figma',
                influence: 'Collaborative canvas interactions, real-time feedback, and professional-grade tools with approachable UI.',
              },
              {
                name: 'Observable',
                influence: 'Data visualization excellence, reactive notebooks, and making complex data accessible.',
              },
            ].map((inspiration) => (
              <div key={inspiration.name} className="p-4 border rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">{inspiration.name}</h4>
                <p className="text-sm text-gray-600">{inspiration.influence}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================================
// COLORS SECTION
// ============================================================================
function ColorsSection() {
  const coreColors = [
    { name: 'Background', value: '#ffffff', dark: '#0a0a0a', usage: 'Primary surface color' },
    { name: 'Foreground', value: '#171717', dark: '#ededed', usage: 'Primary text color' },
    { name: 'Gray 50', value: '#f9fafb', usage: 'Secondary backgrounds, hover states' },
    { name: 'Gray 200', value: '#e5e7eb', usage: 'Borders, dividers' },
    { name: 'Gray 500', value: '#6b7280', usage: 'Muted text, icons' },
    { name: 'Gray 900', value: '#111827', usage: 'Active states, emphasis' },
  ];

  const semanticColors = [
    { name: 'Primary Blue', value: '#2563eb', usage: 'Primary actions, links, focus states' },
    { name: 'Success Green', value: '#22c55e', usage: 'Success states, confirmations' },
    { name: 'Warning Amber', value: '#f59e0b', usage: 'Warnings, caution states' },
    { name: 'Error Red', value: '#ef4444', usage: 'Errors, destructive actions' },
    { name: 'Purple', value: '#7c3aed', usage: 'Artifact references, special features' },
    { name: 'Cyan', value: '#06b6d4', usage: 'Information, highlights' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Color System</h2>
        <p className="text-lg text-gray-600">
          A restrained palette that prioritizes readability and lets content shine.
        </p>
      </div>

      {/* Core Neutrals */}
      <Card>
        <CardHeader>
          <CardTitle>Core Neutrals</CardTitle>
          <CardDescription>The foundation of our visual hierarchy</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {coreColors.map((color) => (
              <div key={color.name} className="space-y-2">
                <div 
                  className="h-20 rounded-lg border shadow-sm"
                  style={{ backgroundColor: color.value }}
                />
                <div>
                  <p className="font-medium text-sm">{color.name}</p>
                  <p className="text-xs text-gray-500 font-mono">{color.value}</p>
                  <p className="text-xs text-gray-400 mt-1">{color.usage}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Semantic Colors */}
      <Card>
        <CardHeader>
          <CardTitle>Semantic Colors</CardTitle>
          <CardDescription>Colors with specific meaning and purpose</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {semanticColors.map((color) => (
              <div key={color.name} className="space-y-2">
                <div 
                  className="h-20 rounded-lg shadow-sm"
                  style={{ backgroundColor: color.value }}
                />
                <div>
                  <p className="font-medium text-sm">{color.name}</p>
                  <p className="text-xs text-gray-500 font-mono">{color.value}</p>
                  <p className="text-xs text-gray-400 mt-1">{color.usage}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Preset Palettes */}
      <Card>
        <CardHeader>
          <CardTitle>Presentation Palettes</CardTitle>
          <CardDescription>Pre-designed color schemes for slides and dashboards</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {PRESET_COLOR_PALETTES.slice(0, 4).map((palette) => (
              <div key={palette.id} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium">{palette.name}</h4>
                  <Badge variant="outline">{palette.id}</Badge>
                </div>
                <div className="flex gap-2">
                  {[palette.primary, palette.secondary, palette.accent, palette.background, palette.text].map((color, i) => (
                    <div
                      key={i}
                      className="flex-1 h-12 rounded-md border"
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
                <div className="flex gap-1 mt-3">
                  {palette.chartColors.map((color, i) => (
                    <div
                      key={i}
                      className="w-6 h-6 rounded"
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Color Usage Guidelines */}
      <Card>
        <CardHeader>
          <CardTitle>Usage Guidelines</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">✓ Do</h4>
              <ul className="text-sm text-green-700 space-y-1">
                <li>• Use gray-50 for secondary backgrounds</li>
                <li>• Reserve blue for interactive elements</li>
                <li>• Use semantic colors consistently</li>
                <li>• Maintain sufficient contrast ratios</li>
              </ul>
            </div>
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <h4 className="font-semibold text-red-800 mb-2">✗ Don't</h4>
              <ul className="text-sm text-red-700 space-y-1">
                <li>• Use color as the only indicator</li>
                <li>• Mix too many accent colors</li>
                <li>• Use red for non-error states</li>
                <li>• Rely on subtle color differences</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================================
// TYPOGRAPHY SECTION
// ============================================================================
function TypographySection() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Typography</h2>
        <p className="text-lg text-gray-600">
          A clear typographic hierarchy that guides users through content.
        </p>
      </div>

      {/* Font Families */}
      <Card>
        <CardHeader>
          <CardTitle>Font Families</CardTitle>
          <CardDescription>Our primary typefaces for different contexts</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="p-6 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 mb-2">Primary Font</p>
            <p className="text-4xl font-semibold mb-2" style={{ fontFamily: 'system-ui, sans-serif' }}>
              Geist Sans
            </p>
            <p className="text-gray-600">
              A modern, geometric sans-serif designed for clarity and readability. Used for all UI text.
            </p>
            <p className="font-mono text-sm text-gray-500 mt-2">
              font-family: var(--font-geist-sans), system-ui, sans-serif
            </p>
          </div>

          <div className="p-6 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 mb-2">Monospace Font</p>
            <p className="text-4xl font-semibold mb-2 font-mono">
              Geist Mono
            </p>
            <p className="text-gray-600">
              Used for code snippets, data values, and technical content.
            </p>
            <p className="font-mono text-sm text-gray-500 mt-2">
              font-family: var(--font-geist-mono), monospace
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Type Scale */}
      <Card>
        <CardHeader>
          <CardTitle>Type Scale</CardTitle>
          <CardDescription>Consistent sizing for visual hierarchy</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {[
              { name: 'Display', size: '3rem (48px)', weight: 'Bold', class: 'text-5xl font-bold' },
              { name: 'Heading 1', size: '2.25rem (36px)', weight: 'Bold', class: 'text-4xl font-bold' },
              { name: 'Heading 2', size: '1.875rem (30px)', weight: 'Semibold', class: 'text-3xl font-semibold' },
              { name: 'Heading 3', size: '1.5rem (24px)', weight: 'Semibold', class: 'text-2xl font-semibold' },
              { name: 'Heading 4', size: '1.25rem (20px)', weight: 'Medium', class: 'text-xl font-medium' },
              { name: 'Body Large', size: '1.125rem (18px)', weight: 'Normal', class: 'text-lg' },
              { name: 'Body', size: '1rem (16px)', weight: 'Normal', class: 'text-base' },
              { name: 'Body Small', size: '0.875rem (14px)', weight: 'Normal', class: 'text-sm' },
              { name: 'Caption', size: '0.75rem (12px)', weight: 'Normal', class: 'text-xs' },
            ].map((type) => (
              <div key={type.name} className="flex items-baseline gap-6 pb-4 border-b last:border-0">
                <div className="w-32 flex-shrink-0">
                  <p className="text-sm font-medium text-gray-900">{type.name}</p>
                  <p className="text-xs text-gray-500">{type.size}</p>
                </div>
                <p className={`${type.class} text-gray-900`}>
                  The quick brown fox jumps over the lazy dog
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Available Fonts for Presentations */}
      <Card>
        <CardHeader>
          <CardTitle>Presentation Fonts</CardTitle>
          <CardDescription>Available font families for slides and dashboards</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {AVAILABLE_FONTS.slice(0, 9).map((font) => (
              <div key={font.family} className="p-4 border rounded-lg">
                <p className="text-2xl mb-1" style={{ fontFamily: font.family }}>Aa</p>
                <p className="text-sm font-medium">{font.family}</p>
                <Badge variant="outline" className="text-xs mt-1">{font.category}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================================
// LAYOUT SECTION
// ============================================================================
function LayoutSection() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Layout System</h2>
        <p className="text-lg text-gray-600">
          A flexible, three-pane architecture that adapts to user needs.
        </p>
      </div>

      {/* Main Layout */}
      <Card>
        <CardHeader>
          <CardTitle>Three-Pane Architecture</CardTitle>
          <CardDescription>The core layout pattern of Narrative AI</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-hidden">
            {/* Layout Mockup */}
            <div className="flex h-80 bg-gray-100">
              {/* Left Nav */}
              <div className="w-16 bg-white border-r flex flex-col items-center py-4 gap-2">
                <div className="w-10 h-10 rounded-lg bg-gray-100" />
                <div className="w-10 h-10 rounded-lg bg-gray-900" />
                <div className="w-10 h-10 rounded-lg bg-gray-100" />
              </div>
              {/* Sidebar */}
              <div className="w-48 bg-gray-50 border-r p-3">
                <div className="h-8 bg-white rounded mb-3" />
                <div className="space-y-2">
                  <div className="h-6 bg-white rounded" />
                  <div className="h-6 bg-gray-200 rounded" />
                  <div className="h-6 bg-white rounded" />
                </div>
              </div>
              {/* Main Content */}
              <div className="flex-1 p-4">
                <div className="h-8 bg-white rounded mb-4 w-48" />
                <div className="h-40 bg-white rounded shadow-sm" />
              </div>
              {/* Chat */}
              <div className="w-64 bg-gray-50 border-l p-3">
                <div className="h-8 bg-white rounded mb-3" />
                <div className="flex-1 space-y-2">
                  <div className="h-12 bg-white rounded" />
                  <div className="h-8 bg-blue-100 rounded ml-8" />
                </div>
              </div>
            </div>
            {/* Labels */}
            <div className="flex bg-gray-900 text-white text-xs">
              <div className="w-16 py-2 text-center border-r border-gray-700">Nav</div>
              <div className="w-48 py-2 text-center border-r border-gray-700">Sidebar</div>
              <div className="flex-1 py-2 text-center border-r border-gray-700">Main Content</div>
              <div className="w-64 py-2 text-center">Chat Panel</div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold mb-2">Resizable Panels</h4>
              <p className="text-sm text-gray-600">
                Sidebar (200-400px) and Chat (300-600px) panels can be resized by dragging the dividers.
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold mb-2">Collapsible Panels</h4>
              <p className="text-sm text-gray-600">
                Both sidebar and chat can collapse to 40px icons, maximizing content space.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Spacing System */}
      <Card>
        <CardHeader>
          <CardTitle>Spacing Scale</CardTitle>
          <CardDescription>Consistent spacing using Tailwind's default scale</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { name: 'xs', value: '4px', class: 'w-1' },
              { name: 'sm', value: '8px', class: 'w-2' },
              { name: 'md', value: '16px', class: 'w-4' },
              { name: 'lg', value: '24px', class: 'w-6' },
              { name: 'xl', value: '32px', class: 'w-8' },
              { name: '2xl', value: '48px', class: 'w-12' },
            ].map((space) => (
              <div key={space.name} className="flex items-center gap-4">
                <div className="w-16 text-sm font-medium">{space.name}</div>
                <div className="w-16 text-sm text-gray-500">{space.value}</div>
                <div className={`${space.class} h-4 bg-blue-500 rounded`} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Grid System */}
      <Card>
        <CardHeader>
          <CardTitle>Grid System</CardTitle>
          <CardDescription>12-column grid for slide layouts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg p-4 bg-gray-50">
            <div className="grid grid-cols-12 gap-2 mb-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="h-8 bg-blue-200 rounded text-center text-xs flex items-center justify-center">
                  {i + 1}
                </div>
              ))}
            </div>
            <p className="text-sm text-gray-600">
              Slides use a 12×9 grid with 16px gaps for element placement and alignment.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================================
// COMPONENTS SECTION
// ============================================================================
function ComponentsSection() {
  const [toggleEnabled, setToggleEnabled] = useState(false);
  const [selectedPalette, setSelectedPalette] = useState('corporate');
  const [activeTab, setActiveTab] = useState('colors');
  const [expandedSection, setExpandedSection] = useState(true);
  const [viewMode, setViewMode] = useState<'data' | 'design' | 'artifacts'>('artifacts');
  const [isLoading, setIsLoading] = useState(false);
  const [isPanelCollapsed, setIsPanelCollapsed] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const simulateLoading = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 2000);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Components</h2>
        <p className="text-lg text-gray-600">
          Reusable building blocks that maintain consistency across the application.
        </p>
      </div>

      {/* Buttons */}
      <Card>
        <CardHeader>
          <CardTitle>Buttons</CardTitle>
          <CardDescription>Primary interaction elements with multiple variants</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <p className="text-sm font-medium mb-3">Variants</p>
            <div className="flex flex-wrap gap-3">
              <Button>Default</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Destructive</Button>
              <Button variant="link">Link</Button>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium mb-3">Sizes</p>
            <div className="flex items-center gap-3">
              <Button size="sm">Small</Button>
              <Button size="default">Default</Button>
              <Button size="lg">Large</Button>
              <Button size="icon"><Settings className="h-4 w-4" /></Button>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium mb-3">With Icons (Cancel/Save Pattern)</p>
            <div className="flex gap-3 items-center">
              <Button variant="outline"><X className="h-4 w-4 mr-2" />Cancel</Button>
              <Button variant="secondary"><Save className="h-4 w-4 mr-2" />Save</Button>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium mb-3">Action Buttons</p>
            <div className="flex gap-3">
              <Button><Plus className="h-4 w-4 mr-2" />Add New</Button>
              <Button variant="destructive"><Trash2 className="h-4 w-4 mr-2" />Delete</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Toggle Switch with Label */}
      <Card>
        <CardHeader>
          <CardTitle>Toggle Switch</CardTitle>
          <CardDescription>Binary on/off controls with labels</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <Label htmlFor="toggle-demo" className="text-sm font-medium">Enable Feature</Label>
              <p className="text-xs text-gray-500 mt-1">Toggle this setting on or off</p>
            </div>
            <Switch 
              id="toggle-demo"
              checked={toggleEnabled} 
              onCheckedChange={setToggleEnabled} 
            />
          </div>
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <Label className="text-sm font-medium">Show Grid Lines</Label>
              <p className="text-xs text-gray-500 mt-1">Display alignment grid on canvas</p>
            </div>
            <Switch checked={true} />
          </div>
          <div className="flex items-center justify-between p-4 border rounded-lg opacity-50">
            <div>
              <Label className="text-sm font-medium">Disabled Toggle</Label>
              <p className="text-xs text-gray-500 mt-1">This option is currently unavailable</p>
            </div>
            <Switch disabled />
          </div>
        </CardContent>
      </Card>

      {/* Form Controls with Themed Select */}
      <Card>
        <CardHeader>
          <CardTitle>Form Controls</CardTitle>
          <CardDescription>Input elements with white backgrounds and themed dropdowns</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium mb-2 block">Text Input</Label>
              <Input 
                type="text" 
                placeholder="Enter text..."
              />
            </div>
            <div>
              <Label className="text-sm font-medium mb-2 block">Themed Select</Label>
              <Select defaultValue="option1">
                <SelectTrigger>
                  <SelectValue placeholder="Select an option" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="option1">Option 1</SelectItem>
                  <SelectItem value="option2">Option 2</SelectItem>
                  <SelectItem value="option3">Option 3</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium mb-2 block">Font Family</Label>
              <Select defaultValue="inter">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="inter">Inter</SelectItem>
                  <SelectItem value="roboto">Roboto</SelectItem>
                  <SelectItem value="opensans">Open Sans</SelectItem>
                  <SelectItem value="lato">Lato</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm font-medium mb-2 block">Chart Type</Label>
              <Select defaultValue="bar">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bar">Bar Chart</SelectItem>
                  <SelectItem value="line">Line Chart</SelectItem>
                  <SelectItem value="pie">Pie Chart</SelectItem>
                  <SelectItem value="scatter">Scatter Plot</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Selectable Cards (Color Palette Style) */}
      <Card>
        <CardHeader>
          <CardTitle>Selectable Cards</CardTitle>
          <CardDescription>Cards with selected and unselected states</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {[
              { id: 'corporate', name: 'Corporate', colors: ['#1e3a5f', '#3d5a80', '#98c1d9', '#e0fbfc', '#293241'] },
              { id: 'vibrant', name: 'Vibrant', colors: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7'] },
              { id: 'minimal', name: 'Minimal', colors: ['#2d3436', '#636e72', '#b2bec3', '#dfe6e9', '#ffffff'] },
              { id: 'nature', name: 'Nature', colors: ['#2d5016', '#4a7c23', '#7cb342', '#aed581', '#f1f8e9'] },
            ].map((palette) => (
              <div key={palette.id} className="relative">
                {/* Offset border for selected state */}
                {selectedPalette === palette.id && (
                  <div className="absolute -inset-1 border-2 border-gray-900 rounded-xl pointer-events-none" />
                )}
                <button
                  onClick={() => setSelectedPalette(palette.id)}
                  className={`relative w-full p-4 rounded-lg border text-left transition-all bg-white ${
                    selectedPalette === palette.id
                      ? 'border-gray-900'
                      : 'border-gray-300 hover:border-gray-900 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-medium text-sm">{palette.name}</span>
                    {/* Badge inside card for selected state */}
                    {selectedPalette === palette.id && (
                      <div className="w-5 h-5 bg-gray-900 rounded-full flex items-center justify-center">
                        <Check className="h-3 w-3 text-white" />
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1">
                    {palette.colors.map((color, i) => (
                      <div
                        key={i}
                        className="flex-1 h-8 rounded"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Tab Interface */}
      <Card>
        <CardHeader>
          <CardTitle>Tab Interface</CardTitle>
          <CardDescription>Organize content into switchable tabs</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="w-full">
            {/* Custom 2D Tab List with black border */}
            <div className="inline-flex border border-gray-900 rounded-lg overflow-hidden bg-white">
              {(['colors', 'typography', 'settings'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 text-sm font-medium transition-colors ${
                    activeTab === tab
                      ? 'bg-gray-900 text-white'
                      : 'text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
            {/* Tab Content */}
            <div className="p-4 border border-gray-900 rounded-lg mt-3">
              {activeTab === 'colors' && (
                <p className="text-sm text-gray-600">Color configuration options would appear here.</p>
              )}
              {activeTab === 'typography' && (
                <p className="text-sm text-gray-600">Typography settings would appear here.</p>
              )}
              {activeTab === 'settings' && (
                <p className="text-sm text-gray-600">General settings would appear here.</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* View Mode Toggle */}
      <Card>
        <CardHeader>
          <CardTitle>View Mode Toggle</CardTitle>
          <CardDescription>Segmented control for switching between views</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="inline-flex border border-gray-900 rounded-md p-1">
            {(['data', 'design', 'artifacts'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-6 py-1.5 text-sm font-medium text-gray-900 text-center ${
                  viewMode === mode
                    ? 'bg-white border border-gray-900 rounded-md'
                    : ''
                }`}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-3">Active: <span className="font-medium">{viewMode}</span></p>
        </CardContent>
      </Card>

      {/* Expandable Section */}
      <Card>
        <CardHeader>
          <CardTitle>Expandable Sections</CardTitle>
          <CardDescription>Collapsible content areas for progressive disclosure</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <button
            onClick={() => setExpandedSection(!expandedSection)}
            className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <span className="font-medium text-sm">Chart Options</span>
            <ChevronDown className={`h-4 w-4 transition-transform ${expandedSection ? '' : '-rotate-90'}`} />
          </button>
          {expandedSection && (
            <div className="p-4 border rounded-lg ml-2 space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm">Show Legend</Label>
                <Switch checked={true} />
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-sm">Show Grid</Label>
                <Switch checked={false} />
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-sm">Animate</Label>
                <Switch checked={true} />
              </div>
            </div>
          )}
          
          <button className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <span className="font-medium text-sm">Axis Settings</span>
            <ChevronDown className="h-4 w-4 -rotate-90" />
          </button>
          
          <button className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <span className="font-medium text-sm">Data Labels</span>
            <ChevronDown className="h-4 w-4 -rotate-90" />
          </button>
        </CardContent>
      </Card>

      {/* Empty State */}
      <Card>
        <CardHeader>
          <CardTitle>Empty States</CardTitle>
          <CardDescription>Helpful guidance when no content exists</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">No artifacts yet</h3>
            <p className="text-sm text-gray-500 mb-4">Start a conversation to generate charts and insights</p>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create First Artifact
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      <Card>
        <CardHeader>
          <CardTitle>Loading States</CardTitle>
          <CardDescription>Visual feedback during async operations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Button onClick={simulateLoading} disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Loading...
                </>
              ) : (
                'Click to Load'
              )}
            </Button>
            <Button variant="outline" disabled>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Processing...
            </Button>
          </div>
          
          <div className="p-6 border rounded-lg">
            <div className="flex items-center justify-center gap-3">
              <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
              <span className="text-sm text-gray-600">Loading design settings...</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contextual Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Contextual Actions</CardTitle>
          <CardDescription>Actions that appear on hover, keeping UI clean</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {['Project Alpha', 'Project Beta', 'Project Gamma'].map((project) => (
              <div
                key={project}
                className="group flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
                onMouseEnter={() => setHoveredItem(project)}
                onMouseLeave={() => setHoveredItem(null)}
              >
                <span className="text-sm font-medium">{project}</span>
                <div className={`flex gap-1 transition-opacity ${hoveredItem === project ? 'opacity-100' : 'opacity-0'}`}>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Settings className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Collapsible Panel */}
      <Card>
        <CardHeader>
          <CardTitle>Collapsible Panels</CardTitle>
          <CardDescription>Panels that minimize to icons for more workspace</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex border rounded-lg overflow-hidden h-48">
            {/* Collapsible Sidebar Demo */}
            <div className={`bg-gray-50 border-r transition-all duration-200 ${isPanelCollapsed ? 'w-12' : 'w-48'}`}>
              <div className="p-2 border-b flex items-center justify-between">
                {!isPanelCollapsed && <span className="text-sm font-medium">Sidebar</span>}
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8"
                  onClick={() => setIsPanelCollapsed(!isPanelCollapsed)}
                >
                  {isPanelCollapsed ? (
                    <PanelLeftOpen className="h-4 w-4" />
                  ) : (
                    <PanelLeftClose className="h-4 w-4" />
                  )}
                </Button>
              </div>
              {!isPanelCollapsed && (
                <div className="p-2 space-y-1">
                  <div className="h-6 bg-white rounded text-xs flex items-center px-2">Item 1</div>
                  <div className="h-6 bg-gray-200 rounded text-xs flex items-center px-2">Item 2</div>
                  <div className="h-6 bg-white rounded text-xs flex items-center px-2">Item 3</div>
                </div>
              )}
            </div>
            {/* Main Content */}
            <div className="flex-1 p-4 flex items-center justify-center text-sm text-gray-500">
              Main Content Area
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resize Handle */}
      <Card>
        <CardHeader>
          <CardTitle>Resize Handles</CardTitle>
          <CardDescription>Draggable dividers for adjusting panel sizes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex border rounded-lg overflow-hidden h-32">
            <div className="w-1/3 bg-gray-50 p-3 flex items-center justify-center text-sm text-gray-500">
              Panel A
            </div>
            <div className="w-1 bg-gray-200 hover:bg-blue-500 cursor-col-resize transition-colors flex items-center justify-center">
              <div className="w-0.5 h-8 bg-gray-400 rounded" />
            </div>
            <div className="flex-1 p-3 flex items-center justify-center text-sm text-gray-500">
              Panel B
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Hover over the divider to see the resize cursor. Blue highlight indicates draggable area.</p>
        </CardContent>
      </Card>

      {/* Badges */}
      <Card>
        <CardHeader>
          <CardTitle>Badges</CardTitle>
          <CardDescription>Status indicators and labels</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="destructive">Destructive</Badge>
            <Badge className="bg-green-600 text-white">Success</Badge>
            <Badge className="bg-yellow-500 text-white">Warning</Badge>
            <Badge className="bg-blue-600 text-white">Info</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Icons */}
      <Card>
        <CardHeader>
          <CardTitle>Icons</CardTitle>
          <CardDescription>Lucide icons used throughout the application</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-6 md:grid-cols-8 gap-4">
            {[
              { icon: PanelLeft, name: 'Panel' },
              { icon: MessageSquare, name: 'Chat' },
              { icon: BarChart3, name: 'Chart' },
              { icon: Settings, name: 'Settings' },
              { icon: Palette, name: 'Design' },
              { icon: Type, name: 'Text' },
              { icon: Layout, name: 'Layout' },
              { icon: Layers, name: 'Layers' },
              { icon: Grid3X3, name: 'Grid' },
              { icon: Eye, name: 'View' },
              { icon: Zap, name: 'Action' },
              { icon: ChevronRight, name: 'Navigate' },
              { icon: Plus, name: 'Add' },
              { icon: Trash2, name: 'Delete' },
              { icon: Loader2, name: 'Loading' },
              { icon: Check, name: 'Check' },
            ].map(({ icon: Icon, name }) => (
              <div key={name} className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-gray-100 transition-colors">
                <Icon className="h-5 w-5 text-gray-700" />
                <span className="text-xs text-gray-500">{name}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================================
// PATTERNS SECTION
// ============================================================================
function PatternsSection() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Design Patterns</h2>
        <p className="text-lg text-gray-600">
          Recurring solutions to common design challenges in Narrative AI.
        </p>
      </div>

      {/* Pattern Cards */}
      {[
        {
          title: 'Collapsible Panels',
          description: 'Panels that can minimize to icons, giving users control over their workspace.',
          implementation: 'Use PanelLeftClose/PanelLeftOpen icons. Collapsed state shows 40px bar with key actions.',
          usage: 'ProjectsSidebar, ChatPane',
        },
        {
          title: 'View Mode Toggles',
          description: 'Segmented controls that switch between different views of the same content.',
          implementation: 'Button group with active state (bg-black text-white) and inactive (ghost with hover:bg-black/5).',
          usage: 'ActiveThreadPane (Data, Design, Artifacts, Slides)',
        },
        {
          title: 'Expandable Sections',
          description: 'Content that reveals progressively, reducing initial cognitive load.',
          implementation: 'Chevron icons (▼/▶) with smooth height transitions. Default some sections expanded.',
          usage: 'EditDrawer categories, Project tree',
        },
        {
          title: 'Empty States',
          description: 'Helpful guidance when no content exists, with clear calls to action.',
          implementation: 'Centered layout with icon, heading, description, and optional action button.',
          usage: 'No thread selected, No artifacts, Empty chat',
        },
        {
          title: 'Loading States',
          description: 'Visual feedback during async operations.',
          implementation: 'Loader2 icon with animate-spin class. Centered with descriptive text.',
          usage: 'Data loading, Message sending, Design loading',
        },
        {
          title: 'Contextual Actions',
          description: 'Actions that appear on hover or selection, keeping the UI clean.',
          implementation: 'opacity-0 group-hover:opacity-100 transition. Use group class on parent.',
          usage: 'Thread delete buttons, Element toolbars',
        },
        {
          title: 'Resize Handles',
          description: 'Draggable dividers for adjusting panel sizes.',
          implementation: '4px wide div with cursor-col-resize. Blue highlight on hover.',
          usage: 'WorkspaceLayout panel dividers',
        },
        {
          title: 'Tabbed Interfaces',
          description: 'Organize related content into switchable tabs.',
          implementation: 'Border-bottom indicator for active tab. Sub-tabs use smaller text and bg-gray-50.',
          usage: 'DesignSettingsDialog (Colors, Typography, Settings)',
        },
      ].map((pattern) => (
        <Card key={pattern.title}>
          <CardHeader>
            <CardTitle className="text-lg">{pattern.title}</CardTitle>
            <CardDescription>{pattern.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Implementation</p>
                <p className="text-sm text-gray-700">{pattern.implementation}</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-xs font-semibold text-blue-600 uppercase mb-2">Used In</p>
                <p className="text-sm text-blue-800">{pattern.usage}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ============================================================================
// INTERACTIONS SECTION
// ============================================================================
function InteractionsSection() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Interactions</h2>
        <p className="text-lg text-gray-600">
          Motion and feedback that make the interface feel alive and responsive.
        </p>
      </div>

      {/* Transitions */}
      <Card>
        <CardHeader>
          <CardTitle>Transitions</CardTitle>
          <CardDescription>Smooth state changes that guide attention</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { name: 'Default', duration: '150ms', easing: 'ease', usage: 'Button hovers, color changes' },
              { name: 'Smooth', duration: '200ms', easing: 'ease-in-out', usage: 'Panel collapse/expand' },
              { name: 'Bounce', duration: '300ms', easing: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)', usage: 'Attention-grabbing elements' },
            ].map((transition) => (
              <div key={transition.name} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="w-24">
                  <p className="font-medium text-sm">{transition.name}</p>
                  <p className="text-xs text-gray-500">{transition.duration}</p>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600">{transition.usage}</p>
                </div>
                <div 
                  className="w-12 h-12 bg-blue-500 rounded-lg hover:bg-blue-600 hover:scale-110 cursor-pointer"
                  style={{ 
                    transition: `all ${transition.duration} ${transition.easing}` 
                  }}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Hover States */}
      <Card>
        <CardHeader>
          <CardTitle>Hover States</CardTitle>
          <CardDescription>Visual feedback on interactive elements</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 border rounded-lg text-center">
              <div className="w-full h-12 bg-gray-100 hover:bg-gray-200 rounded-lg mb-2 transition-colors cursor-pointer flex items-center justify-center">
                <span className="text-sm text-gray-600">Hover me</span>
              </div>
              <p className="text-xs text-gray-500">Background change</p>
            </div>
            <div className="p-4 border rounded-lg text-center">
              <div className="w-full h-12 bg-white border hover:border-blue-500 rounded-lg mb-2 transition-colors cursor-pointer flex items-center justify-center">
                <span className="text-sm text-gray-600">Hover me</span>
              </div>
              <p className="text-xs text-gray-500">Border highlight</p>
            </div>
            <div className="p-4 border rounded-lg text-center">
              <div className="w-full h-12 bg-white shadow-sm hover:shadow-md rounded-lg mb-2 transition-shadow cursor-pointer flex items-center justify-center">
                <span className="text-sm text-gray-600">Hover me</span>
              </div>
              <p className="text-xs text-gray-500">Shadow elevation</p>
            </div>
            <div className="p-4 border rounded-lg text-center">
              <div className="w-full h-12 bg-blue-500 hover:bg-blue-600 rounded-lg mb-2 transition-colors cursor-pointer flex items-center justify-center">
                <span className="text-sm text-white">Hover me</span>
              </div>
              <p className="text-xs text-gray-500">Color darken</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Focus States */}
      <Card>
        <CardHeader>
          <CardTitle>Focus States</CardTitle>
          <CardDescription>Accessibility-friendly focus indicators</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              All interactive elements use <code className="bg-gray-100 px-1 rounded">focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2</code> for keyboard navigation.
            </p>
            <div className="flex gap-4">
              <Button>Tab to focus</Button>
              <input 
                type="text" 
                placeholder="Tab to focus"
                className="px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Micro-interactions */}
      <Card>
        <CardHeader>
          <CardTitle>Micro-interactions</CardTitle>
          <CardDescription>Small details that enhance the experience</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                name: 'Loading Spinner',
                description: 'Animated spinner for async operations',
                demo: (
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm text-gray-500">Loading...</span>
                  </div>
                ),
              },
              {
                name: 'Success Checkmark',
                description: 'Confirmation of completed actions',
                demo: (
                  <div className="flex items-center gap-2 text-green-600">
                    <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
                      <span className="text-xs">✓</span>
                    </div>
                    <span className="text-sm">Saved</span>
                  </div>
                ),
              },
              {
                name: 'Tooltip',
                description: 'Contextual information on hover',
                demo: (
                  <div className="relative group inline-block">
                    <Button variant="outline" size="sm">Hover me</Button>
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      Helpful tooltip
                    </div>
                  </div>
                ),
              },
              {
                name: 'Badge Counter',
                description: 'Notification indicators',
                demo: (
                  <div className="relative inline-block">
                    <Button variant="outline" size="icon">
                      <MessageSquare className="h-4 w-4" />
                    </Button>
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      3
                    </div>
                  </div>
                ),
              },
            ].map((interaction) => (
              <div key={interaction.name} className="p-4 border rounded-lg">
                <h4 className="font-medium mb-1">{interaction.name}</h4>
                <p className="text-sm text-gray-500 mb-4">{interaction.description}</p>
                <div className="flex items-center justify-center p-4 bg-gray-50 rounded">
                  {interaction.demo}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Animation Classes */}
      <Card>
        <CardHeader>
          <CardTitle>Animation Classes</CardTitle>
          <CardDescription>Tailwind utilities for common animations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium">Class</th>
                  <th className="text-left py-2 font-medium">Usage</th>
                  <th className="text-left py-2 font-medium">Example</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { class: 'animate-spin', usage: 'Loading indicators', example: '🔄' },
                  { class: 'animate-pulse', usage: 'Skeleton loaders', example: '💫' },
                  { class: 'animate-bounce', usage: 'Attention grabbers', example: '⬆️' },
                  { class: 'transition-all', usage: 'General transitions', example: '↔️' },
                  { class: 'transition-colors', usage: 'Color changes only', example: '🎨' },
                  { class: 'transition-opacity', usage: 'Fade effects', example: '👻' },
                ].map((anim) => (
                  <tr key={anim.class} className="border-b">
                    <td className="py-2 font-mono text-blue-600">{anim.class}</td>
                    <td className="py-2 text-gray-600">{anim.usage}</td>
                    <td className="py-2">{anim.example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
