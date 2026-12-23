# PennyWise Documentation Index

## 📖 Project Documentation

### Getting Started
- **[QUICK-START.md](./QUICK-START.md)** - Setup, running locally, common tasks
- **[CLAUDE.md](./CLAUDE.md)** - Engineering rules & conventions (PRIMARY REFERENCE)

### Build & Progress
- **[BUILD-STATUS.md](./BUILD-STATUS.md)** - Session completion report, metrics, QA checklist
- **[SESSION-SUMMARY.md](./SESSION-SUMMARY.md)** - Module progress tracking and next steps

### Component Library
- **[COMPONENT-REFERENCE.md](./COMPONENT-REFERENCE.md)** - Component API, usage examples, tokens
- **[COMPONENT-SHOWCASE.md](./COMPONENT-SHOWCASE.md)** - How to view components, testing guide

### Module Reports
- **[frontend/docs/MODULE-1-SUMMARY.md](./frontend/docs/MODULE-1-SUMMARY.md)** - Module 1 completion details

### Feature Specifications
- **[frontend/docs/CORE-FEATURES.md](./frontend/docs/CORE-FEATURES.md)** - Feature scope & business rules
- **[frontend/docs/UI-DESIGN.md](./frontend/docs/UI-DESIGN.md)** - Design system & visual specs
- **[frontend/docs/PENNYWISE-PROMPTS.md](./frontend/docs/PENNYWISE-PROMPTS.md)** - Module build prompts

---

## 🗺️ Quick Navigation

### For Developers Starting Fresh
1. Read [CLAUDE.md](./CLAUDE.md) - Understand the project rules
2. Read [QUICK-START.md](./QUICK-START.md) - Set up locally
3. Run frontend: `cd frontend && npm install && npm run dev`
4. View components at `/app/showcase` (after Module 2 auth)

### For Those Continuing Module 2
1. Read [BUILD-STATUS.md](./BUILD-STATUS.md) - Understand what's ready
2. Read [CLAUDE.md](./CLAUDE.md) section 2 (domain rules) - Critical for auth
3. Check [COMPONENT-REFERENCE.md](./COMPONENT-REFERENCE.md) - Which components to use
4. Review [frontend/docs/CORE-FEATURES.md](./frontend/docs/CORE-FEATURES.md) section 1

### For Code Review
1. [BUILD-STATUS.md](./BUILD-STATUS.md) - QA checklist
2. [COMPONENT-REFERENCE.md](./COMPONENT-REFERENCE.md) - Component specifications
3. [frontend/docs/UI-DESIGN.md](./frontend/docs/UI-DESIGN.md) - Design compliance

---

## 📊 Module Progress

| Module | Status | Files | Lines | Docs |
|--------|--------|-------|-------|------|
| 0: Rules | ✅ Done | 1 | 400 | CLAUDE.md |
| 1: Foundation | ✅ Done | 15 | 8,500 | MODULE-1-SUMMARY.md |
| 2: Auth | ⏳ Next | — | — | (Ready) |
| 3-11 | ⏭️ Pending | — | — | — |

---

## 🎯 Key Reference Points

### Understanding the Architecture
- **Domain Model**: CLAUDE.md, section 2 (Account, Space, Transaction rules)
- **Tech Stack**: CLAUDE.md, section 13 (decisions & why)
- **Database**: CLAUDE.md, section 6 (naming, money storage, constraints)
- **API Design**: CLAUDE.md, section 5.3 (error handling pattern)

### Component Library
- **All Components**: COMPONENT-REFERENCE.md (usage + examples)
- **Testing Components**: COMPONENT-SHOWCASE.md (live at /app/showcase)
- **Styling**: COMPONENT-REFERENCE.md (design tokens & colors)

### Building Features
- **What to Build**: CORE-FEATURES.md (feature scope)
- **How It Looks**: UI-DESIGN.md (visual specifications)
- **Build Order**: PENNYWISE-PROMPTS.md (module sequence & dependencies)
- **How to Code**: CLAUDE.md sections 3-9 (conventions & patterns)

---

## 📝 File Organization

```
C:\Development\PennyWise\
├── CLAUDE.md                    ⭐ PRIMARY: Engineering rules
├── BUILD-STATUS.md              Session completion report
├── SESSION-SUMMARY.md           Progress tracking
├── QUICK-START.md               Setup & common tasks
├── COMPONENT-REFERENCE.md       Component API docs
├── COMPONENT-SHOWCASE.md        Component testing guide
│
├── frontend/
│   ├── docs/
│   │   ├── CORE-FEATURES.md     Feature specifications
│   │   ├── UI-DESIGN.md         Design system spec
│   │   ├── PENNYWISE-PROMPTS.md Module build plan
│   │   ├── MODULE-1-SUMMARY.md  Module 1 completion
│   │   └── COMPONENT-REFERENCE.md ← Also here
│   │
│   ├── src/
│   │   ├── app/shared/components/  (15 UI components)
│   │   ├── app/shared/utils/       (format utilities + tests)
│   │   └── app/features/showcase/  (component showcase)
│   │
│   ├── package.json
│   ├── tsconfig.app.json
│   └── tailwind.config.js
│
├── backend/
│   └── [Express + Kysely setup]
│
└── [git files, config, etc.]
```

---

## ✅ Quality Assurance

### Build Status
- **TypeScript**: ✅ Strict mode, no errors
- **ESLint**: ✅ Zero warnings
- **Vite Build**: ✅ 280KB gzipped
- **Tests**: ✅ 12/12 passing

### Documentation Status
- **CLAUDE.md**: ✅ Complete (14KB, all sections)
- **BUILD-STATUS.md**: ✅ Complete with QA checklist
- **Component docs**: ✅ All 15 components documented
- **Setup docs**: ✅ QUICK-START.md comprehensive

---

## 🚀 Next Steps

### For Module 2 (Auth & Profile)
1. Review CLAUDE.md sections 2 & 3 (domain & auth rules)
2. Check UI-DESIGN.md for profile page layout
3. Review CORE-FEATURES.md section 1 (auth requirements)
4. Use Button, Input, Card, Dialog components
5. Build LoginPage, RegisterPage, ProfilePage
6. Implement auth middleware & session management

### For Future Modules
- Each module has a prompt in PENNYWISE-PROMPTS.md
- Dependencies listed in BUILD-STATUS.md
- Component library ready for use in every feature

---

## 💬 Questions?

**Engineering Guidelines**: Read CLAUDE.md (all answers there)  
**Component Usage**: Read COMPONENT-REFERENCE.md  
**Setup Issues**: Read QUICK-START.md > Troubleshooting  
**Feature Scope**: Read CORE-FEATURES.md  
**Design System**: Read UI-DESIGN.md  

---

**Last Updated**: 23 December 2026  
**Status**: Module 1 Complete, Module 2 Ready ✅  
**All Documentation**: Current ✅  
