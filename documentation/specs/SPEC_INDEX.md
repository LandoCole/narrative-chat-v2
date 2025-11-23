# Narrative Data Scientist - Specification Index

## Overview

This directory contains the complete specification for the Narrative Data Scientist MVP. All specifications follow a contract-first approach to ensure reliable implementation.

---

## Specification Documents

### Core Specifications

1. **[ARCHITECTURE.md](./ARCHITECTURE.md)**
   - System architecture overview
   - Multi-agent pipeline design
   - Key principles and design decisions
   - Technology stack rationale

2. **[DATA_CONTRACTS.md](./DATA_CONTRACTS.md)**
   - TypeScript/Zod schemas for all data structures
   - Thread, Message, ChartCard, Badge interfaces
   - Chart data contracts (10 chart types)
   - API request/response schemas

3. **[AGENT_SPECIFICATIONS.md](./AGENT_SPECIFICATIONS.md)**
   - Agent 1: Intent Parser & Router
   - Agent 2: Data Transformation Planner
   - Agent 3: Chart Spec Builder
   - Agent 4: Edit Controls Generator
   - Chart Type Resolver Tool
   - Theme Template Resolver Tool
   - Complete with system prompts, I/O specs, AI SDK implementations

4. **[API_SPECIFICATION.md](./API_SPECIFICATION.md)**
   - All backend API endpoints
   - Request/response formats
   - Error codes and handling
   - Authentication (future)

5. **[UI_SPECIFICATIONS.md](./UI_SPECIFICATIONS.md)**
   - Component specifications
   - User interactions
   - Layout and responsive design
   - Accessibility requirements

6. **[CHART_CATALOG.md](./CHART_CATALOG.md)**
   - 10 core Observable Plot charts
   - Data contracts for each chart
   - Demo code examples
   - Use cases and best practices

---

## Implementation Documents

### Planning

7. **[../plan/IMPLEMENTATION_PHASES.md](../plan/IMPLEMENTATION_PHASES.md)**
   - 6 phases over 12 weeks
   - Week-by-week breakdown
   - Dependencies and milestones
   - Acceptance criteria per phase

8. **[../plan/TESTING_STRATEGY.md](../plan/TESTING_STRATEGY.md)**
   - Unit test specifications
   - Integration test scenarios
   - End-to-end test workflows
   - Manual testing checklist

9. **[../plan/DEPLOYMENT_PLAN.md](../plan/DEPLOYMENT_PLAN.md)**
   - Development environment setup
   - Staging deployment
   - Production deployment (Railway)
   - Environment variables

---

## Supporting Documentation

### Technical Details

10. **[../docs/TECH_STACK.md](../docs/TECH_STACK.md)**
    - Detailed technology choices
    - Version requirements
    - Installation instructions
    - Configuration

11. **[../docs/USER_WORKFLOWS.md](../docs/USER_WORKFLOWS.md)**
    - End-to-end user journeys
    - Workflow diagrams
    - Expected behaviors
    - Edge cases

12. **[../docs/ERROR_HANDLING.md](../docs/ERROR_HANDLING.md)**
    - Error scenarios
    - Recovery strategies
    - User-facing error messages
    - Logging and debugging

13. **[../docs/STATE_MANAGEMENT.md](../docs/STATE_MANAGEMENT.md)**
    - Zustand store design
    - State flow diagrams
    - Action specifications
    - Persistence strategy

---

## Examples & Templates

### Reference Materials

14. **[../examples/agent_prompts/](../examples/agent_prompts/)**
    - Complete system prompts for all agents
    - Prompt templates with variables
    - Few-shot examples

15. **[../examples/sample_data/](../examples/sample_data/)**
    - Test CSV files
    - Sample datasets for each chart type
    - Edge case data (nulls, empty, etc.)

16. **[../examples/sample_outputs/](../examples/sample_outputs/)**
    - Expected agent outputs
    - Chart spec examples
    - Python code examples
    - Validation test cases

---

## How to Use This Documentation

### For Implementation
1. Start with **ARCHITECTURE.md** for system overview
2. Review **DATA_CONTRACTS.md** for all schemas
3. Implement agents following **AGENT_SPECIFICATIONS.md**
4. Build API per **API_SPECIFICATION.md**
5. Create UI per **UI_SPECIFICATIONS.md**
6. Test against **TESTING_STRATEGY.md**

### For Validation
- All code must conform to contracts in **DATA_CONTRACTS.md**
- All agents must match specs in **AGENT_SPECIFICATIONS.md**
- All API endpoints must match **API_SPECIFICATION.md**
- All UI components must match **UI_SPECIFICATIONS.md**

### For Testing
- Unit tests based on **DATA_CONTRACTS.md** schemas
- Integration tests based on **AGENT_SPECIFICATIONS.md** flows
- E2E tests based on **USER_WORKFLOWS.md** scenarios

---

## Specification Status

| Document | Status | Last Updated | Reviewer |
|----------|--------|--------------|----------|
| ARCHITECTURE.md | ✅ Complete | 2025-11-23 | - |
| DATA_CONTRACTS.md | ✅ Complete | 2025-11-23 | - |
| AGENT_SPECIFICATIONS.md | ✅ Complete | 2025-11-23 | - |
| API_SPECIFICATION.md | ✅ Complete | 2025-11-23 | - |
| UI_SPECIFICATIONS.md | ✅ Complete | 2025-11-23 | - |
| CHART_CATALOG.md | ✅ Complete | 2025-11-23 | - |
| IMPLEMENTATION_PHASES.md | ✅ Complete | 2025-11-23 | - |
| TESTING_STRATEGY.md | ✅ Complete | 2025-11-23 | - |
| DEPLOYMENT_PLAN.md | ✅ Complete | 2025-11-23 | - |
| TECH_STACK.md | ✅ Complete | 2025-11-23 | - |
| USER_WORKFLOWS.md | ✅ Complete | 2025-11-23 | - |
| ERROR_HANDLING.md | ✅ Complete | 2025-11-23 | - |
| STATE_MANAGEMENT.md | ✅ Complete | 2025-11-23 | - |

---

## Version Control

- **Current Version**: 1.0.0
- **Last Major Update**: 2025-11-23
- **Next Review**: Before Phase 1 implementation

---

## Contributing

When updating specifications:
1. Update the relevant spec document
2. Update this index if adding/removing docs
3. Update the status table above
4. Increment version if breaking changes
5. Document changes in spec document changelog

---

## Questions or Issues?

If specifications are unclear or incomplete:
1. Document the gap in the relevant spec
2. Propose a solution
3. Get approval before implementing
4. Update spec to reflect decision
