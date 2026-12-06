# Project Context — Cycle Social App

Ultimo aggiornamento: 2026-12-06

## 1. Visione & Obiettivo Prodotto
Applicazione mobile/web per le donne dedicata a:
- **Condivisione social del ciclo mestruale** in modo sicuro, empatico e non tossico.
- **Cerchie ristrette e amiche invitate** con controllo granulare su cosa mostrare, commenti di supporto sotto le note della cerchia e badge affettuoso/ludico *"Utero Dominante del mese"*.
- **Community anonima basata sulle fasi del ciclo** con reazioni empatiche qualitative (niente like maniacali, classifiche, streak punitive o metriche competitive).
- **Diario privato** strettamente protetto per riflessioni, umore e sintomi.
- **Goal sincronizzati con le fasi del ciclo** (*mestruale, follicolare, ovulatoria, luteale*), con adattamento gentile al livello di energia e zero penalità.

## 2. Metodo Ingegneristico
- **Vertical Slices**: ogni step consegna schema DB + policy RLS + logica di dominio + UI + test automatici.
- **Privacy by Design & by Default**: nessuna esposizione implicita; dati sanitari e diario isolati dal livello social.
- **Test automatici obbligatori ad ogni slice**: unit test di dominio, contract/client test e component/screen test UI.

## 3. Stack & Scelte Architetturali (MVP)
- **Client**: React Native + Expo SDK 58 (`~58.1.1`), Expo Router (`~58.0.34`), React `19.3.0`, React Native `0.88.1`, TypeScript strict (`~6.0.3`), NativeWind v4 (`^4.2.7`) + TailwindCSS (`^3.4.19`). Target: iOS, Android e Web.
- **Backend & DB**: Supabase (PostgreSQL + Auth + Row Level Security).
  - Strategia ambiente attuale: migrazioni SQL locali (`supabase/migrations/`) + test unit/contract offline + modalità demo locale automatica quando `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY` non sono ancora configurate.
  - Mai inserire chiavi `service_role` nel client Expo.
- **Qualità & Testing**:
  - `npm run typecheck` (`tsc --noEmit`)
  - `npm run lint` (`expo lint`, ESLint 9 + `eslint-config-expo` con regole React Compiler)
  - `npm test` (`jest --runInBand` con `jest-expo` ~58.0.16 e `@testing-library/react-native` ^14.1.1 — in RNTL v14 `render` e `fireEvent.*` sono asincroni e richiedono `await`).

## 4. Garanzie Privacy-by-Design
1. **Separazione dati clinici/privati**: `cycle_logs`, `diary_entries` e `cycle_goals` usano `ENABLE ROW LEVEL SECURITY` + `FORCE ROW LEVEL SECURITY` esclusivamente owner-only (`auth.uid() = user_id`).
2. **Privacy by default**: ogni profilo nasce con `default_visibility = 'private'` e `community_opt_in = false` (enforced nella policy `INSERT` di `profiles` e nel trigger `handle_new_user()`).
3. **Consenso esplicito dati sanitari**: constraint DB `profiles_onboarding_requires_consent` + validazione di dominio `validateOnboardingInput()` impediscono il completamento dell'onboarding senza consenso esplicito.
4. **Reset atomico della privacy**: funzione SQL `reset_my_privacy_to_private()` + azione UI one-tap *"Torna tutto Privato"*.
5. **Proiezioni minime verso le Cerchie**: `createCircleProjection()` in `src/domain/cycle/cycleEngine.ts` restituisce `null` se `visibility === 'private'` ed espone solo `{ phase, supportMood }`, escludendo date cliniche, giorno esatto del ciclo e note private. Anche il calcolo *"Utero Dominante del mese"* legge **solo** gli stati esplicitamente condivisi nella cerchia in modalità non privata.
6. **Anonimato strutturale in Community (Slice 5)**: nessun `user_id` leggibile dai client nei feed anonimi.
7. **Anti-tossicità by design**: niente contatori pubblici di popolarità o ranking competitivi.

## 5. Stato Avanzamento Vertical Slices
- [x] **Slice 0 – Fondamenta & Cycle Engine** (completata)
  - Scaffolding Expo Router + TypeScript strict + NativeWind v4 + Jest/RNTL + ESLint.
  - Migrazione `supabase/migrations/202612030001_privacy_foundation.sql` (`cycle_phase`, `sharing_visibility`, `profiles`, `cycle_logs`, RLS strict).
  - Client & tipi Supabase (`src/lib/supabase/client.ts`, `src/lib/supabase/database.types.ts`, `.env.example`).
  - Motore puro del ciclo in UTC (`src/domain/cycle/cycleEngine.ts`, `phaseMetadata.ts`, `types.ts`).
  - Card & Home screen (`src/components/cycle/PhaseOverviewCard.tsx`, `src/app/index.tsx`).
- [x] **Slice 1 – Core, Auth, Ciclo & Profilo** (completata e testata)
  - Logica dominio in `src/domain/cycle` e `src/domain/profile`.
  - Repositories, context e provider in `src/features/auth`.
  - UI Stitch screens: `src/app/index.tsx`, `src/app/profile.tsx`.
  - Dominio profilo (`src/domain/profile/types.ts`, `profileValidation.ts`): sanitizzazione nome, validazione coerente durata ciclo/flusso, blocco onboarding senza consenso.
  - Auth & Repository (`src/features/auth/authService.ts`, `profileRepository.ts`, `AuthContext.tsx`): doppia implementazione `Supabase*` e `LocalDemo*`/`InMemory*` con contract tests condivisi.
  - UI & Routing (`src/app/profile.tsx`, `src/components/auth/AuthForm.tsx`, `PrivacyOnboardingForm.tsx`, `PrivacyProfileCard.tsx`, tab `Oggi` e `Profilo` in `src/components/app-tabs.tsx` e `app-tabs.web.tsx`).
- [x] **Slice 2 – Tracking Ciclo & Diario Privato** (completata e verificata)
  - CRUD `cycle_logs` e nuova tabella `diary_entries` owner-only, UI calendario/sintomi/diario (`src/app/diary.tsx`, `TrackingContext.tsx`).
- [x] **Slice 3 – Goal Sincronizzati con le Fasi** (completata e verificata)
  - Motore puro stile AI Studio (`src/domain/goals/types.ts`, `src/domain/goals/goalsEngine.ts`): `CycleGoal`, match energetico (`low`, `medium`, `high`), transizioni non punitive (`active`, `paused_gently`, `completed`), adattamento automatico alla fase attuale (`adaptGoalToCurrentPhase`) e suggerimenti curati per ciascuna fase (`PHASE_GOAL_SUGGESTIONS`).
  - Repository & Provider (`src/features/goals/goalsRepository.ts`, `GoalsContext.tsx`, contract test).
  - Tab dedicata Stitch `src/app/goals.tsx` registrata in `app-tabs.tsx` / `app-tabs.web.tsx` e testata in `src/app/__tests__/goals.test.tsx`.
- [x] **Slice 4 – Cerchie di Fiducia / Trusted Circles** (completata e verificata)
  - Tabelle/modelli `circles`, `circle_memberships`, `circle_invites`, `circle_shared_states`, inviti revocabili e reazioni empatiche (`src/domain/circles/`, `src/features/circles/`, `src/app/circles.tsx`).
- [ ] **Slice 4.5 – Rifiniture Core, Previsioni & Interazioni Cerchia** (planned)
  - Modifica della durata media del ciclo e del flusso direttamente dal tab `Profilo` in qualsiasi momento dopo la registrazione.
  - Previsione esplicita della prossima mestruazione e della finestra ovulatoria stimata in `cycleEngine.ts` e nella UI (`Oggi` / `PhaseOverviewCard`).
  - Commenti empatici di supporto sotto le note condivise nella cerchia ristretta (in particolare per chi condivide la fase mestruale; nessun DM privato).
  - Badge ludico *"Utero Dominante del mese"* nella cerchia: identifica la prima persona della cerchia ad entrare in fase mestruale nel mese solare corrente, calcolato esclusivamente sugli stati condivisi in modalità non privata.
- [ ] **Slice 5 – Community Anonima per Fase** (planned)
  - Spunti e riflessioni anonime filtrati per fase senza esposizione `user_id`, segnalazione/moderazione base, reazioni empatiche non tossiche.
- [ ] **Slice 6 – Persistenza Reale Supabase & Row-Level Security** (planned)
  - Migrazioni SQL complete e adapter `Supabase*Repository` per `tracking`, `goals`, `circles` (inclusi commenti di supporto) e `community`, con fallback automatico in modalità demo.

## 6. Mappa File Principali
- `docs/architecture.md` — Principi architetturali e piano slice.
- `supabase/migrations/202612030001_privacy_foundation.sql` — Schema e RLS iniziali (`profiles`, `cycle_logs`).
- `supabase/migrations/202612030002_auth_profile_privacy.sql` — Consenso dati sanitari, trigger signup e reset privacy RPC.
- `src/domain/cycle/` — Motore puro calcolo fasi, previsioni e proiezione cerchie privacy-by-design.
- `src/domain/profile/` — Tipi profilo, sanitizzazione e validazione consenso/onboarding.
- `src/domain/goals/` — Motore puro goal sincronizzati con le fasi e adattamento energetico (`goalsEngine.ts`).
- `src/domain/circles/` — Proiezioni minime cerchia, inviti revocabili, commenti di supporto e badge mensile.
- `src/features/auth/`, `tracking/`, `goals/`, `circles/` — Repository, Provider React Context e contract tests.
- `src/app/` — Tab principali (`index.tsx` Oggi, `diary.tsx` Diario, `goals.tsx` Goal, `circles.tsx` Cerchie, `profile.tsx` Profilo).