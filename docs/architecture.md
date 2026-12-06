# Architettura & Privacy-by-Design (MVP)

## Principi Guida
1. **Separazione dei dati clinici/privati**: `cycle_logs`, sintomi e `diary_entries` sono rigorosamente *owner-only* tramite PostgreSQL RLS (`auth.uid() = user_id` + `FORCE ROW LEVEL SECURITY`). Nessuna query social o pubblica legge queste tabelle.
2. **Privacy by Default**: ogni nuovo profilo nasce con `default_visibility = 'private'` e `community_opt_in = false`.
3. **Proiezioni minime per le Cerchie**: quando un'utente sceglie di condividere il proprio stato con una cerchia ristretta, il backend espone solo una proiezione esplicita e revocabile (es. fase corrente e bisogno di supporto), mai le date cliniche o il diario.
4. **Anonimato strutturale in Community**: i post anonimi basati sulla fase non espongono `user_id` verso i client (`SELECT` su vista/funzione filtrata senza colonna autore), evitando correlazioni tra post diversi della stessa persona.
5. **Design non tossico**: nessuna metrica competitiva, nessun contatore pubblico di like o classifiche; solo reazioni empatiche qualitative.

## Roadmap a Vertical Slices

### Design Tokens (Stitch Export)
- Palette avorio `#FAF8F5`, bianco `#FFFFFF`, bordo `#EAE4DC`, antracite `#1F2421`, terracotta `#D96B52`, verde salvia `#5E7A6A`
- Tokens will be consolidated into `tailwind.config.js` and applied across screens.
- **Slice 0 (corrente)**: Scaffolding Expo Router + TypeScript strict + NativeWind + Jest/RNTL, schema Supabase privacy-by-default (`profiles`, `cycle_logs`), Cycle Domain Engine puro con unit test.
- **Slice 1**: Supabase Auth + Onboarding Privacy-First + Repository contratto/offline per profili.
- **Slice 2 – Tracking Ciclo & Diario Privato (completata e verificata, 57/57 Jest tests green)**:
- **Slice 3**: Goal sincronizzati con le fasi del ciclo (in progress – tab Intenzioni per fase, check‑in gentili).
- **Slice 4**: Cerchie di Fiducia / Trusted Circles (completed – UI Stitch, provider, inviti revocabili, reazioni empatiche e supporto cuore).
- **Slice 5**: Community anonima basata sulle fasi (in progress – post anonimi filtrati per fase, pseudonimo, moderazione base).
- **Slice 6**: Persistenza Reale Supabase & Row-Level Security (in progress – migrazione SQL e adapter Supabase per tutti i domini).
