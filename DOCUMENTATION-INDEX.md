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
- **[frontend/docs/MODULE-2-AUTHENTICATION.md](./frontend/docs/MODULE-2-AUTHENTICATION.md)** - Module 2 completion details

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

### For Those Continuing Module 3
1. Read [frontend/docs/MODULE-2-AUTHENTICATION.md](./frontend/docs/MODULE-2-AUTHENTICATION.md) - Understand auth system
2. Read [CLAUDE.md](./CLAUDE.md) section 2 (domain rules) - Critical for spaces
3. Check [COMPONENT-REFERENCE.md](./COMPONENT-REFERENCE.md) - Which components to use
4. Review [frontend/docs/CORE-FEATURES.md](./frontend/docs/CORE-FEATURES.md) section 2 (spaces)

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
| 2: Auth | ✅ Done | 5 | 2,100 | MODULE-2-AUTHENTICATION.md |
| 3: Spaces | ⏳ Next | — | — | (Ready) |
| 4-11 | ⏭️ Pending | — | — | — |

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

### Authentication System
- **Overview**: MODULE-2-AUTHENTICATION.md (auth flow, security, testing)
- **API Contract**: Module 2 doc > Backend section
- **Frontend Integration**: Module 2 doc > Frontend section
- **Session Management**: Module 2 doc > State Management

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
│   │   ├── CORE-FEATURES.md           Feature specifications
│   │   ├── UI-DESIGN.md               Design system spec
│   │   ├── PENNYWISE-PROMPTS.md       Module build plan
│   │   ├── MODULE-1-SUMMARY.md        Module 1 completion
│   │   ├── MODULE-2-AUTHENTICATION.md Module 2 completion
│   │   └── COMPONENT-REFERENCE.md     (Also here)
│   │
│   ├── src/
│   │   ├── app/shared/components/  (15 UI components)
│   │   ├── app/shared/utils/       (format utilities + tests)
│   │   ├── app/features/auth/      (LoginPage, RegisterPage, store, hooks)
│   │   ├── app/features/settings/  (SettingsPage with profile)
│   │   └── app/features/showcase/  (component showcase)
│   │
│   ├── package.json
│   ├── tsconfig.app.json
│   └── tailwind.config.js
│
├── backend/
│   ├── src/modules/auth/         (auth service, controller, routes)
│   ├── src/db/repositories/users (user CRUD)
│   └── [Express + Kysely setup]
│
└── [git files, config, etc.]
```

---

## ✅ Quality Assurance

### Build Status (Module 2)
- **TypeScript**: ✅ Strict mode, no errors
- **ESLint**: ✅ Zero warnings
- **Frontend Build**: ✅ 283.78 KB gzipped
- **Backend TypeCheck**: ✅ No errors
- **Tests**: ✅ 12/12 passing (Module 1)

### Documentation Status
- **CLAUDE.md**: ✅ Complete (14KB, all sections)
- **BUILD-STATUS.md**: ✅ Complete with QA checklist
- **Component docs**: ✅ All 15 components documented
- **Setup docs**: ✅ QUICK-START.md comprehensive
- **Module 2 docs**: ✅ MODULE-2-AUTHENTICATION.md complete

---

## 🚀 Next Steps

### For Module 3 (Spaces & Members)
1. Review CLAUDE.md section 2 (Space domain rules)
2. Check CORE-FEATURES.md section 2 (spaces spec)
3. Review UI-DESIGN.md (space UI patterns)
4. Build Space model, migration, repository
5. Implement space creation, invitation, member management
6. Add role-based access control (Viewer, Editor, Owner)

### For Future Modules
- Each module has a prompt in PENNYWISE-PROMPTS.md
- Dependencies listed in that prompt
- Component library ready for use in every feature

---

## 💬 Questions?

**Engineering Guidelines**: Read CLAUDE.md (all answers there)  
**Component Usage**: Read COMPONENT-REFERENCE.md  
**Setup Issues**: Read QUICK-START.md > Troubleshooting  
**Feature Scope**: Read CORE-FEATURES.md  
**Design System**: Read UI-DESIGN.md  
**Authentication Details**: Read MODULE-2-AUTHENTICATION.md  

---

**Last Updated**: 23 December 2026  
**Status**: Module 2 Complete, Module 3 Ready ✅  
**All Documentation**: Current ✅  

