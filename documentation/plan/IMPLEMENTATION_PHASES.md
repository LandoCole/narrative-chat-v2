# Implementation Phases

## Overview

6-phase implementation plan over 12 weeks to deliver the Narrative Data Scientist MVP. Each phase builds on the previous with clear deliverables and acceptance criteria.

---

## Phase 1: Foundation (Weeks 1-2)

### Goals
- Set up project infrastructure
- Create core catalogs
- Build Agent 1 and Chart Type Resolver

### Tasks

**Week 1: Project Setup**
- [ ] Initialize Next.js frontend project
- [ ] Initialize FastAPI backend project
- [ ] Install dependencies (Observable Plot, Zustand, AI SDK)
- [ ] Set up environment variables
- [ ] Create project structure (folders, files)
- [ ] Set up Git repository

**Week 2: Core Catalogs & Agent 1**
- [ ] Create chart catalog JSON (10 charts with contracts)
- [ ] Create theme catalog JSON (5 themes)
- [ ] Implement Agent 1 (Intent Parser)
- [ ] Implement Chart Type Resolver tool
- [ ] Write unit tests for Agent 1
- [ ] Test: User input → parsed intent → chart type match

### Deliverables
- Working project structure
- Chart and theme catalogs
- Agent 1 functional with tests
- Chart Type Resolver functional

### Acceptance Criteria
- ✅ User prompt correctly parsed into structured intent
- ✅ Chart type correctly matched from intent
- ✅ Data contract returned for matched chart
- ✅ All 10 chart types can be resolved

---

## Phase 2: Data Pipeline (Weeks 3-4)

### Goals
- Build Agent 2 (Data Transformer)
- Implement Jupyter kernel execution
- Build error repair loop
- Implement validation layer

### Tasks

**Week 3: Agent 2 & Jupyter**
- [ ] Implement Agent 2 (Data Transformer)
- [ ] Set up Jupyter kernel manager
- [ ] Implement kernel execution
- [ ] Handle stdout, stderr, results
- [ ] Write unit tests for Agent 2

**Week 4: Error Handling & Validation**
- [ ] Implement error repair loop (5 attempts)
- [ ] Build data contract validator
- [ ] Implement error context extraction
- [ ] Create user-friendly error messages
- [ ] Test: Intent → Python code → validated data

### Deliverables
- Agent 2 functional
- Jupyter kernel execution working
- Error repair loop functional
- Data validation working

### Acceptance Criteria
- ✅ Python code generated from intent
- ✅ Code executes in Jupyter kernel
- ✅ Errors automatically repaired (up to 5 attempts)
- ✅ Data validated against contract
- ✅ User-friendly errors after 5 failures

---

## Phase 3: Chart Generation (Weeks 5-6)

### Goals
- Build Theme Resolver
- Build Agent 3 (Chart Spec Builder)
- Create ChartCard component
- Implement Observable Plot rendering

### Tasks

**Week 5: Theme Resolver & Agent 3**
- [ ] Implement Theme Resolver (simple lookup)
- [ ] Implement Agent 3 (Chart Spec Builder)
- [ ] Write unit tests for Agent 3
- [ ] Test chart spec generation

**Week 6: Frontend Chart Rendering**
- [ ] Create ChartCard component
- [ ] Integrate Observable Plot
- [ ] Implement chart rendering
- [ ] Add chart actions (Edit, Remix, Delete, Export)
- [ ] Test: Data → chart spec → rendered chart

### Deliverables
- Theme Resolver functional
- Agent 3 functional
- ChartCard component working
- Charts rendering in browser

### Acceptance Criteria
- ✅ Theme correctly applied to chart
- ✅ Chart spec generated from data
- ✅ All 10 chart types render correctly
- ✅ Charts are interactive (tooltips work)
- ✅ Chart actions are functional

---

## Phase 4: Editing (Weeks 7-8)

### Goals
- Build Agent 4 (Controls Generator)
- Create EditDrawer component
- Implement live chart updates
- Implement save/cancel logic

### Tasks

**Week 7: Agent 4 & Edit Controls**
- [ ] Implement Agent 4 (Controls Generator)
- [ ] Create EditControl components (text, color, number, select, toggle)
- [ ] Write unit tests for Agent 4
- [ ] Test control generation

**Week 8: EditDrawer & Live Updates**
- [ ] Create EditDrawer component
- [ ] Implement live chart updates
- [ ] Implement save/cancel logic
- [ ] Add control grouping
- [ ] Test: Edit controls → chart updates

### Deliverables
- Agent 4 functional
- EditDrawer component working
- Live chart updates working
- Save/cancel functional

### Acceptance Criteria
- ✅ Edit controls generated for chart
- ✅ Controls grouped logically
- ✅ Chart updates live as controls change
- ✅ Save commits changes
- ✅ Cancel reverts to original

---

## Phase 5: Thread Management (Weeks 9-10)

### Goals
- Build SpoolWindow component
- Implement thread minimize/expand
- Build InputField with badges
- Implement remix functionality

### Tasks

**Week 9: Thread Components**
- [ ] Create SpoolWindow component
- [ ] Create Thread component (minimized/expanded)
- [ ] Create MessageBubble component
- [ ] Implement thread minimize/expand
- [ ] Implement active thread switching

**Week 10: Input & Remix**
- [ ] Create InputField component
- [ ] Create BadgeSelector component
- [ ] Create Badge component
- [ ] Implement remix functionality
- [ ] Test: Multi-thread workflows

### Deliverables
- SpoolWindow functional
- Thread management working
- InputField with badges working
- Remix functional

### Acceptance Criteria
- ✅ Threads display vertically
- ✅ Click to expand/minimize threads
- ✅ Only one thread active at a time
- ✅ Input connected to active thread
- ✅ Badges add/remove correctly
- ✅ Remix creates duplicate thread

---

## Phase 6: Polish & Export (Weeks 11-12)

### Goals
- Implement code toggle
- Build notebook export
- Add loading states
- Implement error messaging UI
- Final testing & bug fixes

### Tasks

**Week 11: Polish**
- [ ] Implement code toggle in ChartCard
- [ ] Add loading states (spinners, skeletons)
- [ ] Add error messaging UI
- [ ] Implement file upload
- [ ] Add responsive design

**Week 12: Export & Testing**
- [ ] Build notebook export (ipynb/html)
- [ ] Final end-to-end testing
- [ ] Bug fixes
- [ ] Performance optimization
- [ ] Documentation updates

### Deliverables
- Code toggle working
- Notebook export working
- All loading states implemented
- Error UI polished
- MVP complete

### Acceptance Criteria
- ✅ Code toggle shows/hides Python code
- ✅ Notebook exports to ipynb format
- ✅ Notebook exports to html format
- ✅ All loading states present
- ✅ Error messages user-friendly
- ✅ All MVP features working
- ✅ No critical bugs

---

## Dependencies

### Phase Dependencies
- Phase 2 depends on Phase 1 (needs Agent 1 output)
- Phase 3 depends on Phase 2 (needs validated data)
- Phase 4 depends on Phase 3 (needs rendered charts)
- Phase 5 depends on Phase 4 (needs full chart workflow)
- Phase 6 depends on Phase 5 (needs all features)

### External Dependencies
- OpenAI API access
- Jupyter kernel installation
- Observable Plot library
- Vercel AI SDK

---

## Risk Mitigation

### High-Risk Areas
1. **Jupyter Kernel Stability**: Test thoroughly, implement restart logic
2. **LLM Response Quality**: Extensive prompt engineering, validation
3. **Error Repair Success Rate**: Monitor and tune repair prompts
4. **Chart Rendering Performance**: Limit data points, optimize rendering

### Mitigation Strategies
- Build error repair early (Phase 2)
- Test with real datasets throughout
- Monitor LLM token usage
- Implement fallbacks for failures

---

## Success Metrics

### Phase 1
- Agent 1 accuracy: >90% correct intent parsing
- Chart type matching: >85% correct matches

### Phase 2
- Code execution success: >80% on first attempt
- Error repair success: >90% within 5 attempts

### Phase 3
- Chart rendering: 100% of 10 chart types
- Chart generation time: <5 seconds

### Phase 4
- Control generation: <2 seconds
- Live updates: <100ms latency

### Phase 5
- Thread switching: <200ms
- Remix success: 100%

### Phase 6
- Export success: 100%
- Overall user flow: <10 seconds end-to-end

---

## Changelog

### Version 1.0.0 (2025-11-23)
- Initial implementation phases
- 6 phases over 12 weeks
- Clear deliverables and acceptance criteria
