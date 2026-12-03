# Project Context — Cycle Social App

Ultimo aggiornamento: 2026-12-03

## 1. Visione & Obiettivo Prodotto
Applicazione mobile/web per le donne dedicata a:
- **Condivisione social del ciclo mestruale** in modo sicuro, empatico e non tossico.
- **Cerchie ristrette e amiche invitate** con controllo granulare su cosa mostrare.
- **Community anonima basata sulle fasi del ciclo** con reazioni empatiche qualitative (niente like maniacali, classifiche, streak punitive o metriche competitive).
- **Diario privato** strettamente protetto per riflessioni, umore e sintomi.
- **Goal sincronizzati con le fasi del ciclo** (*mestruale, follicolare, ovulatoria, luteale*), con adattamento gentile al livello di energia.

## 2. Metodo Ingegneristico
- **Vertical Slices**: ogni step consegna schema DB + policy RLS + logica di dominio + UI + test automatici.
- **Privacy by Design & by Default**: nessuna esposizione implicita; dati sanitari e diario isolati dal livello social.
- **Test automatici obbligatori ad ogni slice**: unit test di dominio, contract/client test e component/screen test UI.

## 3. Stack & Scelte Architetturali (MVP)
- **Client**: React Native + Expo SDK 58 (`~58.1.1`), Expo Router (`~58.0.34`), React `19.3.0`, React Native `0.88.1`, TypeScript strict (`~6.0.3`), NativeWind v4 (`^4.2.7`) + TailwindCSS (`^3.4.19`). Target: iOS, Android e Web.
- **Backend & DB**: Supabase (PostgreSQL + Auth + Row Level Security).
  - Strategia ambiente attuale: migrazioni SQL locali (`supabase/migrations/`) + test unit/contract offline; collegamento a progetto Supabase Cloud tramite `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_ANON_KEY` (mai chiavi `service_role` nel client).
- **Qualità & Testing**:
  - `npm run typecheck` (`tsc --noEmit`)
  - `npm run lint` (`expo lint`, ESLint 9 + `eslint-config-expo`)
  - `npm test` (`jest` con `jest-expo` ~58.0.16 e `@testing-library/react-native` ^14.1.1 — nota: in RNTL v14 `render` e `fireEvent.*` sono asincroni e richiedono `await`).

## 4. Garanzie Privacy-by-Design
1. **Separazione dati clinici/privati**: `cycle_logs` e `profiles` usano `ENABLE ROW LEVEL SECURITY` + `FORCE ROW LEVEL SECURITY` esclusivamente owner-only (`auth.uid() = id` / `auth.uid() = user_id`).
2. **Privacy by default**: ogni profilo nasce con `default_visibility = 'private'` e `community_opt_in = false` (enforced anche nella policy `INSERT` di `profiles`).
3. **Proiezioni minime verso le Cerchie**: `createCircleProjection()` in `src/domain/cycle/cycleEngine.ts` restituisce `null` se `visibility === 'private'` ed espone solo `{ phase, supportMood }`, escludendo date cliniche, giorno esatto del ciclo e note private.
4. **Anonimato strutturale in Community (Slice 5)**: nessun `user_id` leggibile dai client nei feed anonimi.
5. **Anti-tossicità by design**: niente contatori pubblici di popolarità o ranking competitivi.

## 5. Stato Avanzamento Vertical Slices
- [x] **Slice 0 – Fondamenta & Cycle Engine** (completata e verificata)
  - Scaffolding Expo Router + TypeScript strict + NativeWind v4 + Jest/RNTL + ESLint.
  - Migrazione iniziale `supabase/migrations/202612030001_privacy_foundation.sql` (`cycle_phase`, `sharing_visibility`, `profiles`, `cycle_logs`, RLS strict).
  - Client & tipi Supabase (`src/lib/supabase/client.ts`, `src/lib/supabase/database.types.ts`, `.env.example`).
  - Motore puro del ciclo in UTC (`src/domain/cycle/cycleEngine.ts`, `phaseMetadata.ts`, `types.ts`) immune ai cambi DST.
  - Card & Home screen Slice 0 (`src/components/cycle/PhaseOverviewCard.tsx`, `src/app/index.tsx`).
  - Test verdi: 4 suite / 13 test (`cycleEngine.test.ts`, `client.test.ts`, `PhaseOverviewCard.test.tsx`, `index.test.tsx`).
- [ ] **Slice 1 – Auth & Profilo Privacy-First** (prossimo step)
  - Supabase Auth, onboarding minimo, repository profili tipizzato (online + offline/mock contract tests), gestione preferenze privacy.
- [ ] **Slice 2 – Tracking Ciclo & Diario Privato**
  - CRUD `cycle_logs` e nuova tabella `diary_entries` owner-only, UI calendario/sintomi/diario.
- [ ] **Slice 3 – Goal Sincronizzati con le Fasi**
  - Tabella `cycle_goals`, suggerimenti energetici per fase e completamento non punitivo.
- [ ] **Slice 4 – Cerchie Ristrette & Amiche Invitate**
  - Tabelle `circles`, `circle_memberships`, `circle_invites`, `circle_shared_states`, inviti revocabili e reazioni empatiche.
- [ ] **Slice 5 – Community Anonima per Fase**
  - Post anonimi filtrati per fase senza esposizione `user_id`, segnalazione/moderazione base, reazioni empatiche non tossiche.

## 6. Mappa File Principali (Slice 0)
- `docs/architecture.md` — Principi architetturali e piano slice.
- `supabase/migrations/202612030001_privacy_foundation.sql` — Schema e RLS iniziali.
- `src/domain/cycle/types.ts` — Tipi di dominio (`CyclePhase`, `CycleSnapshot`, `CircleCycleProjection`, `SharingVisibility`, `SupportMood`).
- `src/domain/cycle/phaseMetadata.ts` — Copy empatico e guida energetica/goal per ogni fase.
- `src/domain/cycle/cycleEngine.ts` — Calcolo puro fasi e proiezione privacy-by-design.
- `src/lib/supabase/client.ts` & `database.types.ts` — Wrapper client Supabase safe per offline/test.
- `src/components/cycle/PhaseOverviewCard.tsx` — Card riepilogo fase e stato privacy.
- `src/app/index.tsx` & `_layout.tsx` — Schermata iniziale Slice 0 con simulatore locale.
