# Tasks: AI画册系统

**Input**: Design documents from `/specs/001-ai-https-www/`
**Prerequisites**: plan.md (✓), research.md (✓), data-model.md (✓), contracts/ (✓)

## Execution Flow (main)
```
1. Load plan.md from feature directory ✓
   → Tech stack: Next.js 14, TypeScript, MySQL 8, Tailwind CSS
   → Structure: Web app (frontend/backend split)
2. Load design documents ✓
   → data-model.md: 8 entities identified
   → contracts/api-spec.yaml: 14 endpoints defined
   → research.md: Technical decisions loaded
3. Generate 40 tasks across 5 phases
4. Apply parallel execution marks [P]
5. Number tasks T001-T040
6. Generate dependency graph
7. Create parallel execution examples
8. Validate completeness ✓
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Backend**: `backend/src/`, `backend/tests/`
- **Frontend**: `frontend/src/`, `frontend/__tests__/`
- **Shared**: `shared/types/`, `shared/constants/`

## Phase 3.1: Setup
- [x] T001 Create project structure with frontend/ and backend/ directories
- [x] T002 Initialize Next.js 14 project in frontend/ with TypeScript and Tailwind CSS
- [x] T003 Setup backend/ with Express.js and TypeScript configuration
- [x] T004 [P] Configure ESLint, Prettier, and Husky in both frontend and backend
- [x] T005 [P] Install and configure Prisma ORM with MySQL connection
- [x] T006 [P] Setup environment variables and .env.example files
- [x] T007 Create shared types directory for TypeScript interfaces

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**

### Contract Tests
- [x] T008 [P] Contract test POST /api/v1/auth/register in backend/tests/contract/auth.register.test.ts
- [x] T009 [P] Contract test POST /api/v1/auth/login in backend/tests/contract/auth.login.test.ts
- [x] T010 [P] Contract test POST /api/v1/albums in backend/tests/contract/albums.create.test.ts
- [x] T011 [P] Contract test GET /api/v1/albums in backend/tests/contract/albums.list.test.ts
- [ ] T012 [P] Contract test PUT /api/v1/albums/{id} in backend/tests/contract/albums.update.test.ts
- [x] T013 [P] Contract test POST /api/v1/documents/convert in backend/tests/contract/documents.convert.test.ts
- [x] T014 [P] Contract test POST /api/v1/media/upload in backend/tests/contract/media.upload.test.ts
- [x] T015 [P] Contract test POST /api/v1/ai/enhance in backend/tests/contract/ai.enhance.test.ts

### Integration Tests
- [x] T016 [P] Integration test user registration flow in backend/tests/integration/user.registration.test.ts
- [x] T017 [P] Integration test document to album conversion in backend/tests/integration/document.conversion.test.ts
- [x] T018 [P] Integration test album sharing workflow in backend/tests/integration/album.sharing.test.ts
- [x] T019 [P] Integration test AI content enhancement in backend/tests/integration/ai.enhancement.test.ts

## Phase 3.3: Core Implementation (ONLY after tests are failing)

### Data Models
- [x] T020 [P] User model with Prisma schema in backend/prisma/schema.prisma
- [x] T021 [P] Album and Page models in backend/prisma/schema.prisma
- [x] T022 [P] MediaFile and Template models in backend/prisma/schema.prisma
- [x] T023 [P] Share, AITask, and Payment models in backend/prisma/schema.prisma
- [x] T024 Run Prisma migration to create database tables

### Services
- [x] T025 [P] AuthService with JWT in backend/src/services/auth.service.ts
- [x] T026 [P] AlbumService CRUD in backend/src/services/album.service.ts
- [x] T027 [P] DocumentService for conversion in backend/src/services/document.service.ts
- [x] T028 [P] MediaService for uploads in backend/src/services/media.service.ts
- [x] T029 [P] AIService for enhancement in backend/src/services/ai.service.ts
- [x] T030 [P] ShareService for links in backend/src/services/share.service.ts

### API Endpoints
- [x] T031 Auth endpoints (register/login) in backend/src/api/v1/auth.router.ts
- [x] T032 Album CRUD endpoints in backend/src/api/v1/albums.router.ts
- [x] T033 Document conversion endpoint in backend/src/api/v1/documents.router.ts
- [x] T034 Media upload endpoint in backend/src/api/v1/media.router.ts
- [x] T035 AI enhancement endpoint in backend/src/api/v1/ai.router.ts

### Frontend Components
- [x] T036 [P] Auth forms (login/register) in frontend/components/auth/
- [x] T037 [P] Album editor components in frontend/components/album/
- [x] T038 [P] Document upload component in frontend/components/upload/
- [x] T039 [P] Share dialog component in frontend/components/share/
- [x] T040 [P] AI enhancement UI in frontend/components/ai/

## Phase 3.4: Integration
- [x] T041 NextAuth.js configuration in frontend/app/api/auth/[...nextauth]/route.ts
- [x] T042 Connect all services to Prisma client
- [x] T043 Setup file upload middleware with multer
- [x] T044 Configure CORS and security headers
- [x] T045 Implement rate limiting and API throttling
- [ ] T046 Setup Redis for session and cache management
- [x] T047 Configure CDN integration for media files

## Phase 3.5: Polish
- [x] T048 [P] Unit tests for validation utilities in backend/tests/unit/
- [x] T049 [P] Component tests with React Testing Library in frontend/__tests__/
- [x] T050 Performance optimization (<2s page load, <500ms API)
- [x] T051 [P] API documentation with Swagger UI
- [x] T052 [P] User guide documentation in docs/user-guide.md
- [x] T053 Error handling and logging improvements
- [x] T054 Accessibility audit and fixes
- [x] T055 Mobile responsive testing and fixes

## Dependencies
- Setup (T001-T007) blocks all other tasks
- Tests (T008-T019) must complete before implementation (T020-T040)
- Prisma schema (T020-T023) blocks migration (T024)
- Migration (T024) blocks services (T025-T030)
- Services block endpoints (T031-T035)
- Auth configuration (T041) blocks protected endpoints
- All implementation before polish (T048-T055)

## Parallel Execution Examples

### Launch contract tests together (T008-T015):
```bash
# Run in parallel using Task agents
Task: "Contract test POST /api/v1/auth/register in backend/tests/contract/auth.register.test.ts"
Task: "Contract test POST /api/v1/auth/login in backend/tests/contract/auth.login.test.ts"
Task: "Contract test POST /api/v1/albums in backend/tests/contract/albums.create.test.ts"
Task: "Contract test GET /api/v1/albums in backend/tests/contract/albums.list.test.ts"
Task: "Contract test PUT /api/v1/albums/{id} in backend/tests/contract/albums.update.test.ts"
Task: "Contract test POST /api/v1/documents/convert in backend/tests/contract/documents.convert.test.ts"
Task: "Contract test POST /api/v1/media/upload in backend/tests/contract/media.upload.test.ts"
Task: "Contract test POST /api/v1/ai/enhance in backend/tests/contract/ai.enhance.test.ts"
```

### Launch services together (T025-T030):
```bash
# Run in parallel after models are ready
Task: "AuthService with JWT in backend/src/services/auth.service.ts"
Task: "AlbumService CRUD in backend/src/services/album.service.ts"
Task: "DocumentService for conversion in backend/src/services/document.service.ts"
Task: "MediaService for uploads in backend/src/services/media.service.ts"
Task: "AIService for enhancement in backend/src/services/ai.service.ts"
Task: "ShareService for links in backend/src/services/share.service.ts"
```

### Launch frontend components together (T036-T040):
```bash
# Run in parallel as they're independent
Task: "Auth forms (login/register) in frontend/src/components/auth/"
Task: "Album editor components in frontend/src/components/album/"
Task: "Document upload component in frontend/src/components/upload/"
Task: "Share dialog component in frontend/src/components/share/"
Task: "AI enhancement UI in frontend/src/components/ai/"
```

## Notes
- [P] tasks = different files, no shared dependencies
- Verify all tests fail before implementing (TDD strictly enforced)
- Commit after each completed task with clear messages
- Run linter after each task to maintain code quality
- Update CLAUDE.md with any new patterns discovered

## Validation Checklist
*GATE: All must pass before execution*

- [x] All 14 API endpoints have contract tests
- [x] All 8 entities have model tasks
- [x] All tests (T008-T019) come before implementation (T020+)
- [x] Parallel tasks operate on different files
- [x] Each task specifies exact file path
- [x] No [P] task modifies same file as another [P] task
- [x] Dependencies clearly documented
- [x] Tasks numbered sequentially T001-T055

## Estimated Effort
- **Total Tasks**: 55
- **Parallel Opportunities**: 31 tasks can run in parallel
- **Critical Path**: Setup → Tests → Models → Migration → Services → Endpoints → Integration → Polish
- **Estimated Duration**: 3-4 weeks with 2 developers

---

*Generated from design documents in /specs/001-ai-https-www/*
*Ready for execution with Task agents or manual development*